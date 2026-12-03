// Chausar venture launcher, core (P1): the blueprint (the one-page plan).
// Code makes the structure (offers and their pricing, steps, approval count, back office, starter connectors)
// from the interview; a model or the templates only write words into named slots. The structure is hashed before
// the model writes and again inside the write, so nothing moves while it writes (APPROVAL_STALE otherwise).
import { shownLine } from './shown-line.ts';
import { UNIT_CHOICE_LINE, isOfferUnit, modelOfUnit, type OfferUnit } from './offer-units.ts';
import { authorize, check, ChausarError, type Context, internalCheck } from '../../contracts.ts';
import {
  activateTerm, bpsPercent, copiedTokens, digest, exactPayload, percentBps, requireAppChannel, requireVenture, singleLine,
  tidyWords, ventureAction, type VentureTx,
} from '../records.ts';
import { APPROVAL_COUNT, INTERVIEW_IDS, OFFER_IDS, SECOND_OFFER_MODEL, SERVICE_TYPE_LABELS, STARTER_CONNECTORS, STEP_IDS, STEP_PLAN } from '../contracts.ts';
import type {
  BackOffice, BlueprintModelOutput, BlueprintRecord, BlueprintStep, BlueprintView, CountryProfile, InterviewRecord, Json,
  Labelled, ModelTask, Offer, PlanFlagshipStep, PricingModel, ServiceType, TermRecord, VentureDeps, VentureRecord, VentureStatus,
} from '../contracts.ts';
import type {
  ApprovalBlockId, CompositionRecord, NoteBlockId, OfferBlockId, PageBlockId, StepBlockId, ToolBlockId,
} from '../onboarding-contracts.ts';
import { WORD_CAPS } from '../onboarding-contracts.ts';
import { APPROVAL_BLOCKS, OFFER_BLOCKS, STEP_BLOCKS, allowedPricingWords } from './blocks.ts';
import { interviewDone, isPricingModel, priceQuestionText, storedQuestion, taxRateQuestion, UNIT_OF } from './interview.ts';
import { blueprintView, compositionOf, interviewOf, latestBlueprint, nextBlueprintVersion } from './lookups.ts';
import { offerWords, serviceTemplate } from './service-types.ts';
import { cleanSacCode, cleanTaxId, cleanTaxState, withTaxInvoiceFields } from './tax-fields.ts';
import { DEFAULT_WORKING_NAME, labelled, modelLine, noMarkup, optionalFlag, ownerPrice, styledWords, toldByYou, wordCap } from './words.ts';
import { flagshipPlan, flagshipStarterIds, type FlagshipPlan } from '../playbooks/plan.ts';
import { flagshipDelivery } from '../playbooks/steps.ts';
import type { OwnerOfferRecord } from '../contracts.ts';
import { addOwnerOffer, liveOwnerOffers, ownerOfferInput, removeOwnerOffer, syncOwnerOffers } from './owner-offers.ts';
import { recordDecision } from '../journal/decisions.ts';
import { applyShareChange } from '../money/share-price.ts';
import { countryProfile } from './countries.ts';
import { blueprintCountry } from './country-history.ts';
import { ABOUT_INSTRUCTIONS } from './about.ts';
import { acceptOwnerPrice, applyOwnerPrice, ownerPriceShape, ownerPriceUnchanged } from './owner-price.ts';
import { applyOwnerTaxNo, ownerTaxNoShape, ownerTaxNoUnchanged } from './owner-tax.ts';
import type { ModelCallRecord } from '../contracts.ts';
import { ownerProfileOf } from './owner.ts';
import { hiredRecords } from '../agents/hire-store.ts';
import { isRetired } from '../agents/retired.ts';

// ---------------------------------------------------------------------------
// Flagship playbooks (playbooks/plan.ts): their words are fixed engine words on the plan
// ---------------------------------------------------------------------------

/** A flagship playbook's offer names and descriptions, in plan order. The AI never rewrites them. */
export function flagshipOfferWords(plan: FlagshipPlan): { name: Labelled<string>; description: Labelled<string> }[] {
  return plan.offers.map(offer => ({ name: labelled(offer.name, 'assumption', 'engine'), description: labelled(offer.description, 'assumption', 'engine') }));
}

/** A flagship playbook's approvals on the plan, in its own words. */
export function flagshipApprovalLines(plan: FlagshipPlan): Labelled<string>[] {
  return plan.approvals.map(item => labelled(item.words, 'assumption', 'engine'));
}

/**
 * The steps a flagship playbook delivers with, as the plan lists them: each step's own title, fixed engine words, and
 * who does it (playbooks/steps.ts). They are the steps that run, so the plan the owner accepts names them.
 */
export function flagshipStepLines(plan: FlagshipPlan): PlanFlagshipStep[] {
  return (flagshipDelivery(plan.id)?.plan ?? []).map(step => ({ id: step.id, title: labelled(step.title, 'assumption', 'engine'), doneBy: step.doneBy, who: step.who }));
}

/** The flagship plan a structure was made from: its offers keep the playbook's offer ids. Null for every other plan. */
function structureFlagship(structure: Pick<BlueprintStructure, 'offers'> | undefined, venture: Pick<VentureRecord, 'idea'>): FlagshipPlan | null {
  return structure?.offers.some(offer => offer.playbookOffer) ? flagshipPlan(venture.idea) : null;
}

/** Words for each structure offer from its playbook offer, so the words follow the offer, never its position. */
function flagshipWordsFor(structure: Pick<BlueprintStructure, 'offers'>, plan: FlagshipPlan): { name: Labelled<string>; description: Labelled<string> }[] {
  const words = flagshipOfferWords(plan);
  return structure.offers.map((offer, index) => words[plan.offers.findIndex(item => item.key === offer.playbookOffer)] ?? words[index]);
}

/**
 * True when a working name is no name the owner gave: the default, or the plan's own label (a screen that names the
 * workspace after the plan's label, such as "YouTube channel" or "Creative studio"). The plan marks it an assumption.
 */
export function isPlanLabelName(name: string, labels: readonly (string | null | undefined)[]): boolean {
  const key = (value: string) => value.replace(/\s+/g, ' ').trim().toLowerCase();
  return name === DEFAULT_WORKING_NAME || labels.some(label => !!label && key(label) === key(name));
}

// ---------------------------------------------------------------------------
// Structure (pure, code-made)
// ---------------------------------------------------------------------------

/** The library blocks of a composed plan. Present only for composed ventures, so template structure hashes are unchanged. */
export type StructureBlocks = {
  offers: OfferBlockId[];
  steps: StepBlockId[];
  approvals: ApprovalBlockId[];
  pages: PageBlockId[];
  tools: ToolBlockId[];
  notes: NoteBlockId[];
};
export type BlueprintStructure = {
  serviceType: ServiceType;
  /**
   * playbookOffer: present only on a flagship playbook's plan, so every other structure hash is unchanged. owner: an
   * offer the owner added (4J8), always after the plan's own offers; present only on those.
   */
  offers: { id: string; pricing: Offer['pricing']; playbookOffer?: string; owner?: true }[];
  steps: { id: string; doneBy: BlueprintStep['doneBy']; capability: BlueprintStep['capability']; note: string }[];
  approvals: number;
  backOffice: BackOffice;
  starterConnectorIds: string[];
  blocks?: StructureBlocks;
};

/** A record is composed when any offer or step carries a block. Template records carry none. */
export function isComposedRecord(blueprint: Pick<BlueprintRecord, 'offers' | 'deliverySteps'>): boolean {
  return blueprint.offers.some(offer => offer.block !== undefined) || blueprint.deliverySteps.some(step => step.block !== undefined);
}

export const COMPOSED_TEMPLATE_REFUSED = "This plan was made with your AI. Built-in words don't fit it.";
export const COMPOSED_NEEDS_AI = 'This plan was made with your AI. Connect an AI to rewrite it.';

const has = (record: Record<string, unknown>, key: string) => Object.hasOwn(record, key);

/** unit: the unit the offer is priced in (core/offer-units.ts), when it is one of that model's; else the model's own. */
export function offerPricing(model: PricingModel, unitPriceMinor: string | null, unit?: OfferUnit): Offer['pricing'] {
  return { model, quantityUnit: unit && modelOfUnit(unit) === model ? unit : UNIT_OF[model], unitPriceMinor, unitPriceLabel: unitPriceMinor === null ? 'not-set' : 'told-by-you', defaultQuantity: '1' };
}

export function starterConnectorIds(country: CountryProfile): string[] {
  return STARTER_CONNECTORS.map(id => (id === '<payment-rail>' ? country.paymentRails[0] : id));
}

/** Who does each step comes from STEP_PLAN, copied, never chosen by a model. */
export function stepPlan(): BlueprintStructure['steps'] {
  return STEP_PLAN.map(step => ({ id: step.id, doneBy: step.doneBy, capability: step.capability, note: step.note }));
}

/** The back office before the owner answers: not registered, an assumption made by the engine. */
export function previewBackOffice(country: CountryProfile): BackOffice {
  return withTaxInvoiceFields({
    currency: country.currency,
    taxMode: country.tax.mode,
    taxLabel: country.tax.label,
    taxRegistered: labelled(false, 'assumption', 'engine'),
    taxRateBps: '0',
    taxRateBy: 'not-registered',
    taxId: null,
    taxState: null,
    sacCode: null,
    lutConfirmed: false,
    invoiceKind: country.tax.invoiceKind,
    taxInvoiceReady: false,
    taxInvoiceMissing: [],
    paymentRail: country.paymentRails[0],
    invoicePrefix: 'INV',
  }, country);
}

/** Starter connectors for a composed plan: the builder, GitHub, the country's payment rail, the plan's tools, the books. */
export function composedStarterIds(country: CountryProfile, tools: readonly string[]): string[] {
  return [...new Set(['lovable', 'github', country.paymentRails[0], ...tools, 'chausar-books'])];
}

/**
 * The code-made structure from the venture and its interview answers, and for a composed venture its composition:
 * offer_1 is priced from the interview as today, offer_2 onwards from the owner's pricing before the vault, and the
 * steps come from the composition's step blocks and the block library. An idea that picks a flagship playbook takes
 * that playbook's offers (each keeps its playbook offer id), approval count, connectors and base service type
 * (playbooks/plan.ts), composed or not. Pure.
 */
export function structureOf(venture: VentureRecord, interview: InterviewRecord, composition: CompositionRecord | null = null, owned: readonly OwnerOfferRecord[] = []): BlueprintStructure {
  return withOwnerOffers(planStructure(venture, interview, composition), owned);
}

/**
 * Ink v2 wave 4 (4J8): the offers the owner added, after the plan's own, each priced as the owner chose to charge it and
 * with no price yet (carryOver keeps a price the owner set). With none, the structure is unchanged, so no hash moves.
 */
function withOwnerOffers(structure: BlueprintStructure, owned: readonly OwnerOfferRecord[]): BlueprintStructure {
  if (!owned.length) return structure;
  return { ...structure, offers: [...structure.offers, ...owned.map(record => ({ id: record.offerId, pricing: offerPricing(record.pricingModel, null, record.unit), owner: true as const, ...(record.youtubeService?{playbookOffer:record.youtubeService}:{}) }))] };
}

function planStructure(venture: VentureRecord, interview: InterviewRecord, composition: CompositionRecord | null): BlueprintStructure {
  const country = venture.country;
  const flagship = flagshipPlan(venture.idea);
  const type = flagship?.serviceType ?? (composition ? composition.family : venture.serviceType ?? interview.serviceType.value);
  const answerOf = (id: string) => interview.questions.find(q => q.id === id);
  const chosen = answerOf(INTERVIEW_IDS.pricingModel)?.answer?.choiceId;
  const model: PricingModel = isPricingModel(chosen) ? chosen : flagship?.offers[0].model ?? 'monthly';
  const price = answerOf(INTERVIEW_IDS.price)?.answerMinor ?? null;
  const taxAnswer = answerOf(INTERVIEW_IDS.tax)?.answer ?? null;
  const registered = taxAnswer?.yes === true;
  const rate = answerOf(INTERVIEW_IDS.taxRate)?.answerBps ?? null;
  const standard = country.tax.standardRateBps;
  const backOffice = previewBackOffice(country);
  // Only the owner's own yes or no is told by you. A default a screen filled in is an assumption until the owner
  // confirms it on the plan; with no answer at all the preview's own assumption stays.
  if (taxAnswer?.assumed === true) backOffice.taxRegistered = labelled(false, 'assumption', 'template');
  else if (typeof taxAnswer?.yes === 'boolean') backOffice.taxRegistered = toldByYou(registered);
  if (registered) {
    backOffice.taxRateBps = rate ?? '0';
    backOffice.taxRateBy = rate !== null && standard !== '0' && rate === standard ? 'country-table' : 'told-by-you';
  }
  withTaxInvoiceFields(backOffice, country);
  if (composition) {
    const output = composition.output;
    // A flagship playbook's offers and approvals replace the ones the AI picked; its pages, tools and steps stay.
    const offers: { block: OfferBlockId; pricingModel: PricingModel; playbookOffer?: string }[] = flagship
      ? flagship.offers.map(offer => ({ block: offer.block, pricingModel: offer.model, playbookOffer: offer.key }))
      : output.offers.map(offer => ({ block: offer.block, pricingModel: offer.pricingModel }));
    const approvals: ApprovalBlockId[] = flagship ? flagship.approvals.map(item => item.block) : [...output.approvals];
    const tools = output.tools.map(tool => tool.block);
    return {
      serviceType: type,
      offers: offers.map((offer, index) => {
        const id = `offer_${index + 1}`;
        const own = offer.playbookOffer ? { playbookOffer: offer.playbookOffer } : {};
        if (index === 0) return { id, pricing: offerPricing(model, price), ...own };
        const kept = composition.pricing.find(item => item.id === id);
        return { id, pricing: offerPricing(kept?.model ?? offer.pricingModel, kept?.unitPriceMinor ?? null), ...own };
      }),
      steps: output.steps.map((step, index) => {
        const data = STEP_BLOCKS[step.block];
        return { id: `step_${index + 1}`, doneBy: data.doneBy, capability: data.capability, note: data.note };
      }),
      approvals: approvals.length,
      backOffice,
      starterConnectorIds: composedStarterIds(country, flagship ? [...flagship.connectors, ...tools] : tools),
      blocks: {
        offers: offers.map(offer => offer.block),
        steps: output.steps.map(step => step.block),
        approvals,
        pages: output.pages.map(page => page.block),
        tools,
        notes: [...output.notes],
      },
    };
  }
  if (flagship) {
    return {
      serviceType: type,
      offers: flagship.offers.map((offer, index) => ({
        id: `offer_${index + 1}`, pricing: index === 0 ? offerPricing(model, price) : offerPricing(offer.model, null), playbookOffer: offer.key,
      })),
      steps: stepPlan(),
      approvals: flagship.approvals.length,
      backOffice,
      starterConnectorIds: flagshipStarterIds(flagship, country),
    };
  }
  return {
    serviceType: type,
    offers: [
      { id: OFFER_IDS[0], pricing: offerPricing(model, price) },
      { id: OFFER_IDS[1], pricing: offerPricing(SECOND_OFFER_MODEL[type], null) },
    ],
    steps: stepPlan(),
    approvals: APPROVAL_COUNT,
    backOffice,
    starterConnectorIds: starterConnectorIds(country),
  };
}

export function structureFromBlueprint(blueprint: BlueprintRecord): BlueprintStructure {
  const structure: BlueprintStructure = {
    serviceType: blueprint.serviceType,
    offers: blueprint.offers.map(o => ({ id: o.id, pricing: o.pricing, ...(o.playbookOffer ? { playbookOffer: o.playbookOffer } : {}), ...(o.addedByOwner ? { owner: true as const } : {}) })),
    steps: blueprint.deliverySteps.map(s => ({ id: s.id, doneBy: s.doneBy, capability: s.capability, note: s.note })),
    approvals: blueprint.approvals.length,
    backOffice: blueprint.backOffice,
    starterConnectorIds: blueprint.starterConnectorIds,
  };
  // A composed record hashes its blocks too, so a rewrite can change words but never the block structure.
  if (isComposedRecord(blueprint)) {
    structure.blocks = {
      offers: blueprint.offers.filter(o => !o.addedByOwner).map(o => o.block as OfferBlockId),
      steps: blueprint.deliverySteps.map(s => s.block as StepBlockId),
      approvals: [...(blueprint.approvalBlocks ?? [])],
      pages: (blueprint.pages ?? []).map(p => p.block),
      tools: (blueprint.tools ?? []).map(t => t.block),
      notes: (blueprint.notes ?? []).map(n => n.block),
    };
  }
  return structure;
}

/** Digest of the whole blueprint except id, at, digest and status, so accepting a version keeps its digest. */
export function blueprintDigest(blueprint: BlueprintRecord): string {
  const { id: _id, at: _at, digest: _digest, status: _status, ...rest } = blueprint;
  return digest(rest);
}

function seal(blueprint: BlueprintRecord): BlueprintRecord {
  blueprint.structureHash = digest(structureFromBlueprint(blueprint));
  blueprint.digest = blueprintDigest(blueprint);
  return blueprint;
}

/**
 * Owner settings the interview never asks for (registration number, state, SAC code, LUT, the second offer's
 * pricing) are kept from the previous version. Once the plan was accepted the interview is closed, so every
 * owner setting on the previous version is kept.
 */
export function carryOver(structure: BlueprintStructure, previous: BlueprintRecord | null, interviewClosed: boolean, country: CountryProfile): BlueprintStructure {
  if (!previous) return structure;
  const next = structuredClone(structure);
  const backOffice = next.backOffice, before = previous.backOffice;
  backOffice.taxId = before.taxId;
  backOffice.taxState = before.taxState;
  backOffice.sacCode = before.sacCode;
  backOffice.lutConfirmed = before.lutConfirmed;
  // The structure's own offer ids: offer_2 onwards always keep their pricing; offer_1 too once the interview is closed.
  const ids = next.offers.map(o => o.id);
  for (const id of interviewClosed ? ids : ids.slice(1)) {
    const was = previous.offers.find(o => o.id === id);
    const offer = next.offers.find(o => o.id === id);
    if (was && offer) offer.pricing = structuredClone(was.pricing);
  }
  // 5A2: the first offer's share stays while the open interview holds no fixed price for it (money/share-price.ts).
  const first = next.offers[0], firstWas = first ? previous.offers.find(o => o.id === first.id) : undefined;
  // The unit the owner prices the first offer in stays while the open interview still charges it the same way.
  if (!interviewClosed && first && firstWas && firstWas.pricing.model === first.pricing.model) first.pricing = { ...first.pricing, quantityUnit: firstWas.pricing.quantityUnit };
  if (!interviewClosed && first && firstWas?.pricing.share && first.pricing.unitPriceMinor === null) first.pricing = { ...first.pricing, share: structuredClone(firstWas.pricing.share) };
  if (interviewClosed) {
    backOffice.taxRegistered = structuredClone(before.taxRegistered);
    backOffice.taxRateBps = before.taxRateBps;
    backOffice.taxRateBy = before.taxRateBy;
  }
  withTaxInvoiceFields(backOffice, country);
  return next;
}

const STATUS_ORDER: readonly VentureStatus[] = ['interview', 'blueprint', 'build', 'rehearsal', 'live'];
/** Moves the venture status forward to at least `wanted`; never back. */
export function statusAtLeast(current: VentureStatus, wanted: VentureStatus): VentureStatus {
  return STATUS_ORDER.indexOf(current) >= STATUS_ORDER.indexOf(wanted) ? current : wanted;
}

// ---------------------------------------------------------------------------
// Words (model or template)
// ---------------------------------------------------------------------------

export const BLUEPRINT_INSTRUCTIONS = "Write the words for a one-page service business plan. The structure is fixed: keep every id exactly as given and write only names, descriptions and titles. Name and describe each offer to fit how it is charged, as given by its pricingModel: per month, per project or per hour. Step three is the step an agent drafts from the client's message; the other steps are done by the owner for now. Never write digits, prices, percentages or amounts. Plain words, no dashes, no hype.";

export const BLUEPRINT_SCHEMA: Json = {
  type: 'object', additionalProperties: false,
  required: ['name', 'oneLiner', 'customer', 'offers', 'steps', 'approvals'],
  properties: {
    name: { type: 'string', description: 'Business name. No digits.' },
    oneLiner: { type: 'string', description: 'One sentence. No digits or prices.' },
    customer: { type: 'string', description: 'Who it is for. No digits.' },
    offers: {
      type: 'array', items: {
        type: 'object', additionalProperties: false,
        required: ['id', 'name', 'description'],
        properties: {
          id: { type: 'string', enum: ['offer_1', 'offer_2'] },
          name: { type: 'string', description: 'Offer name. No digits or prices.' },
          description: { type: 'string', description: 'One sentence. No digits or prices.' },
        },
      },
    },
    steps: {
      type: 'array', items: {
        type: 'object', additionalProperties: false,
        required: ['id', 'title'],
        properties: {
          id: { type: 'string', enum: ['step_1', 'step_2', 'step_3', 'step_4'] },
          title: { type: 'string', description: 'Short step title. No digits.' },
        },
      },
    },
    approvals: { type: 'array', items: { type: 'string', description: 'Something the owner approves. No digits.' } },
  },
};

/**
 * The ids a plan's words are written for: the template's, or a composed plan's own (whose approvals are fixed words).
 * flagship: a flagship playbook's plan, whose offers and approvals are the playbook's fixed words, so the model writes
 * neither (playbooks/plan.ts).
 */
export type BlueprintIds = { offers: readonly string[]; steps: readonly string[]; approvals: number; composed: boolean; flagship?: true };
export const TEMPLATE_IDS: BlueprintIds = Object.freeze({ offers: OFFER_IDS, steps: STEP_IDS, approvals: APPROVAL_COUNT, composed: false });

export function idsOf(structure: BlueprintStructure): BlueprintIds {
  const flagship = structure.offers.some(offer => offer.playbookOffer);
  if (!structure.blocks && !flagship) return TEMPLATE_IDS;
  return {
    offers: structure.offers.filter(o => !o.owner).map(o => o.id), steps: structure.steps.map(s => s.id), approvals: structure.approvals, composed: !!structure.blocks,
    ...(flagship ? { flagship: true as const } : {}),
  };
}

/** Composed plans keep the onboarding word caps and refuse markup, as when they were composed. */
function planWords(value: unknown, field: string, max: number, allowed: readonly string[], cap: number | null): string {
  const words = styledWords(value, field, max, allowed);
  if (cap === null) return words;
  wordCap(words, field, cap);
  return noMarkup(words, field);
}

/**
 * Local authority over the blueprint words. Ids must come back exactly, in order (the structure's own ids); every
 * string is checked words. A composed plan's approvals are fixed words, so the model writes none; a flagship playbook's
 * offers and approvals are the playbook's own words, so the model writes neither.
 */
export function validateBlueprintOutput(raw: unknown, allowed: readonly string[], ids: BlueprintIds = TEMPLATE_IDS): BlueprintModelOutput {
  const code = 'MODEL_OUTPUT_REJECTED';
  const composed = ids.composed;
  const caps = (key: keyof typeof WORD_CAPS) => (composed ? WORD_CAPS[key] : null);
  const keys = ids.flagship ? ['name', 'oneLiner', 'customer', 'steps']
    : composed ? ['name', 'oneLiner', 'customer', 'offers', 'steps'] : ['name', 'oneLiner', 'customer', 'offers', 'steps', 'approvals'];
  const body = exactPayload(raw, keys, keys, code);
  const name = planWords(body.name, 'business name', 60, allowed, caps('name'));
  const oneLiner = planWords(body.oneLiner, 'one line summary', 160, allowed, caps('oneLiner'));
  const customer = planWords(body.customer, 'customer line', 200, allowed, caps('customer'));
  check(ids.flagship || (Array.isArray(body.offers) && body.offers.length === ids.offers.length), code, 'The AI changed the offers in the plan.');
  const offers = ids.flagship ? [] : (body.offers as unknown[]).map((item, index) => {
    const offer = exactPayload(item, ['id', 'name', 'description'], ['id', 'name', 'description'], code);
    check(offer.id === ids.offers[index], code, 'The AI changed the offers in the plan.');
    return { id: ids.offers[index], name: planWords(offer.name, 'offer name', 60, allowed, caps('offerName')), description: planWords(offer.description, 'offer description', 200, allowed, caps('offerDescription')) };
  });
  check(Array.isArray(body.steps) && body.steps.length === ids.steps.length, code, 'The AI changed the steps in the plan.');
  const steps = (body.steps as unknown[]).map((item, index) => {
    const step = exactPayload(item, ['id', 'title'], ['id', 'title'], code);
    check(step.id === ids.steps[index], code, 'The AI changed the steps in the plan.');
    return { id: ids.steps[index], title: planWords(step.title, 'step title', 80, allowed, caps('stepTitle')) };
  });
  if (composed || ids.flagship) return { name, oneLiner, customer, offers, steps, approvals: [] };
  check(Array.isArray(body.approvals) && body.approvals.length === ids.approvals, code, 'The AI changed what you approve.');
  const approvals = (body.approvals as unknown[]).map(item => styledWords(item, 'approval', 120, allowed));
  return { name, oneLiner, customer, offers, steps, approvals };
}

/** The blueprint schema for these ids: id enums from the structure's own ids; no approvals for a composed plan. */
export function blueprintSchema(ids: BlueprintIds): Json {
  const schema = structuredClone(BLUEPRINT_SCHEMA) as any;
  schema.properties.offers.items.properties.id.enum = [...ids.offers];
  schema.properties.steps.items.properties.id.enum = [...ids.steps];
  if (ids.composed) {
    delete schema.properties.approvals;
    schema.required = schema.required.filter((key: string) => key !== 'approvals');
    schema.properties.name.description = 'Business name, four words or fewer. No numbers.';
    schema.properties.offers.items.properties.name.description = 'Offer name, four words or fewer. No numbers or prices.';
    schema.properties.steps.items.properties.title.description = 'Step title, four words or fewer. No numbers.';
  }
  if (ids.flagship) {
    // A flagship playbook's offers and approvals are its own words: the model is asked for neither.
    delete schema.properties.offers;
    delete schema.properties.approvals;
    schema.required = schema.required.filter((key: string) => key !== 'offers' && key !== 'approvals');
  }
  return schema;
}

/**
 * Template words for the plan; the name is the owner's working name. Each offer is worded for how it is charged in
 * the structure (the owner's choice for offer_1), so an hourly offer never reads 'Monthly ...'. An idea that picks a
 * flagship playbook takes its summary as the one line, and its offers and approvals stay the playbook's (labelWords).
 */
export function templateWords(venture: VentureRecord, type: ServiceType, models?: readonly PricingModel[]): BlueprintModelOutput {
  const template = serviceTemplate(type);
  const flagship = flagshipPlan(venture.idea);
  return {
    name: venture.workingName,
    oneLiner: flagship?.oneLiner ?? template.oneLiner,
    customer: template.customer,
    offers: OFFER_IDS.map((id, index) => {
      const words = models?.[index] ? offerWords(type, index, models[index]) : template.offers[index];
      return { id, name: words.name, description: words.description };
    }),
    steps: STEP_IDS.map((id, index) => ({ id, title: template.steps[index] })),
    approvals: [...template.approvals],
  };
}

const OPENING_IDS: readonly string[] = [INTERVIEW_IDS.first, INTERVIEW_IDS.second];

/** The owner's answers to the opening questions, as words for the model: the chosen label or the typed text. */
export function openingAnswers(interview: InterviewRecord): { question: string; answer: string }[] {
  const answers: { question: string; answer: string }[] = [];
  for (const q of interview.questions) {
    if (!OPENING_IDS.includes(q.id) || !q.answer || q.answer.skipped) continue;
    const answer = q.kind === 'choice' ? q.choices.find(c => c.id === q.answer?.choiceId)?.label : q.answer.text;
    if (answer) answers.push({ question: q.text, answer });
  }
  return answers;
}

function typedAnswers(interview: InterviewRecord): string[] {
  return interview.questions.filter(q => OPENING_IDS.includes(q.id) && typeof q.answer?.text === 'string').map(q => q.answer?.text as string);
}

/** For a composed plan: which step is the drafting step and that approvals are fixed, in place of step three. */
export const COMPOSED_BLUEPRINT_INSTRUCTIONS = "Write the words for a one-page service business plan. The structure is fixed: keep every id exactly as given and write only names, descriptions and titles. Name and describe each offer to fit how it is charged, as given by its pricingModel: per month, per project or per hour. The step whose doneBy is agent-then-you is the step an agent drafts from the client's message; the other steps are done by the owner. Keep a business name, offer names and step titles to four words or fewer. Never write numbers in digits or in words, prices, percentages, amounts, links or markup. Plain words, no dashes, no hype.";

/** For a flagship playbook's plan: its offers and approvals are fixed, so only the name, summary, customer and steps are written. */
export const FLAGSHIP_BLUEPRINT_INSTRUCTIONS = "Write the words for a one-page service business plan that follows the named playbook. The offers and what the owner approves are fixed by the playbook, so write only the business name, the one line summary, the customer line and the step titles, keeping every step id exactly as given. The step whose doneBy is agent-then-you is the step an agent drafts from the client's message; the other steps are done by the owner. Never write digits, prices, percentages or amounts. Plain words, no dashes, no hype.";

export function blueprintTask(venture: VentureRecord, interview: InterviewRecord, structure: BlueprintStructure, template: () => BlueprintModelOutput): ModelTask<BlueprintModelOutput> {
  const allowed = copiedTokens(venture.idea, ...typedAnswers(interview));
  const ids = idsOf(structure);
  const flagship = ids.flagship ? structureFlagship(structure, venture) : null;
  return {
    purpose: 'blueprint',
    instructions: flagship ? FLAGSHIP_BLUEPRINT_INSTRUCTIONS : ids.composed ? COMPOSED_BLUEPRINT_INSTRUCTIONS : BLUEPRINT_INSTRUCTIONS,
    input: {
      idea: venture.idea,
      serviceType: structure.serviceType,
      ...(flagship ? { playbook: flagship.label } : {}),
      country: venture.country.name,
      answers: openingAnswers(interview),
      structure: {
        offers: structure.offers.filter(o => !o.owner).map(o => ({ id: o.id, pricingModel: o.pricing.model })),
        steps: structure.steps.map(s => ({ id: s.id, doneBy: s.doneBy })),
        approvals: ids.composed || flagship ? 0 : APPROVAL_COUNT,
      },
    },
    schemaName: 'venture-blueprint',
    schema: blueprintSchema(ids),
    validate: raw => validateBlueprintOutput(raw, allowed, ids),
    template,
    containsClientData: false,
    maxOutputTokens: 4096,
  };
}

/** Who the business is for, in the owner's own words, when they typed it as text. */
export function ownerCustomer(interview: InterviewRecord): string | null {
  const q = interview.questions.find(x => OPENING_IDS.includes(x.id) && x.field === 'customer' && typeof x.answer?.text === 'string');
  if (!q) return null;
  const words = tidyWords(q.answer?.text as string);
  return words.length >= 2 && words.length <= 200 ? words : null;
}

type PlanWords = {
  name: Labelled<string>;
  oneLiner: Labelled<string>;
  customer: Labelled<string>;
  offers: { name: Labelled<string>; description: Labelled<string> }[];
  steps: Labelled<string>[];
  approvals: Labelled<string>[];
  /** A flagship playbook's own delivery steps, fixed engine words; absent on every other plan. */
  flagshipSteps?: PlanFlagshipStep[];
};

function labelWords(output: BlueprintModelOutput, by: 'model' | 'template', venture: VentureRecord, interview: InterviewRecord, structure?: BlueprintStructure, owned: readonly OwnerOfferRecord[] = []): PlanWords {
  // A number in the model's words makes the line a model estimate; template words hold no numbers.
  const allowed = copiedTokens(venture.idea, ...typedAnswers(interview));
  const say = (value: string) => (by === 'model' ? modelLine(value, allowed) : labelled(value, 'assumption', by));
  // A flagship playbook's offers and approvals are its own fixed words; a composed plan's approvals are the approval
  // blocks' fixed words. Neither is ever model words.
  const flagship = structureFlagship(structure, venture);
  const approvals = flagship ? flagshipApprovalLines(flagship)
    : structure?.blocks ? structure.blocks.approvals.map(block => labelled(APPROVAL_BLOCKS[block].words, 'assumption', 'engine'))
      : output.approvals.map(say);
  // A working name that is only the plan's own label (a screen named the workspace after it) is no name the owner gave.
  const type = structure?.serviceType ?? interview.serviceType.value;
  const name = by === 'model'
    ? say(output.name)
    : isPlanLabelName(venture.workingName, [flagship?.label ?? flagshipPlan(venture.idea)?.label, SERVICE_TYPE_LABELS[type]])
      ? labelled(venture.workingName, 'assumption', 'template') : toldByYou(venture.workingName);
  const typed = ownerCustomer(interview);
  return {
    name,
    oneLiner: say(output.oneLiner),
    customer: typed ? toldByYou(typed) : say(output.customer),
    offers: [
      ...(flagship && structure ? flagshipWordsFor({ offers: structure.offers.filter(o => !o.owner) }, flagship) : output.offers.map(o => ({ name: say(o.name), description: say(o.description) }))),
      // 4J8: the offers the owner added keep the owner's own words; Rewrite with AI never writes them.
      ...(structure?.offers ?? []).filter(o => o.owner).map(o => {
        const record = owned.find(item => item.offerId === o.id);
        check(record, 'APPROVAL_STALE', 'Your plan changed while its words were being written. Write it again.');
        return { name: toldByYou(record.name), description: toldByYou(record.description) };
      }),
    ],
    steps: output.steps.map(s => say(s.title)),
    approvals,
    ...(flagship ? { flagshipSteps: flagshipStepLines(flagship) } : {}),
  };
}

/**
 * One blueprint version from a structure and words. A composed plan carries its block ids onto offers and steps, and
 * keeps the previous version's pages, tools, notes, composition and approval blocks unchanged.
 */
function assemble(tx: VentureTx, structure: BlueprintStructure, words: PlanWords, source: 'model' | 'template', modelCallIds: string[], version: number, previous: BlueprintRecord | null = null): BlueprintRecord {
  const blocks = structure.blocks;
  const record: BlueprintRecord = {
    ...tx.base('venture-blueprint'),
    ...(tx.venture ? { country: structuredClone(previous ? blueprintCountry(tx.venture, previous) : tx.venture.country) } : {}),
    version,
    status: 'draft',
    source,
    structureHash: '',
    digest: '',
    modelCallIds,
    serviceType: structure.serviceType,
    name: words.name,
    oneLiner: words.oneLiner,
    customer: words.customer,
    offers: structure.offers.map((o, index) => ({
      id: o.id, ...(blocks && blocks.offers[index] ? { block: blocks.offers[index] } : {}), ...(o.playbookOffer ? { playbookOffer: o.playbookOffer } : {}),
      ...(o.owner ? { addedByOwner: true as const } : {}),
      name: words.offers[index].name, description: words.offers[index].description, pricing: structuredClone(o.pricing),
    })),
    deliverySteps: structure.steps.map((s, index) => ({
      id: s.id, ...(blocks ? { block: blocks.steps[index] } : {}), title: words.steps[index], doneBy: s.doneBy, capability: s.capability, note: s.note,
    })),
    approvals: words.approvals,
    backOffice: structuredClone(structure.backOffice),
    starterConnectorIds: [...structure.starterConnectorIds],
    ...(words.flagshipSteps ? { flagshipSteps: words.flagshipSteps } : {}),
  };
  if (blocks && previous) {
    record.composition = structuredClone(previous.composition ?? null);
    record.approvalBlocks = [...(previous.approvalBlocks ?? blocks.approvals)];
    record.pages = structuredClone(previous.pages ?? []);
    record.tools = structuredClone(previous.tools ?? []);
    record.notes = structuredClone(previous.notes ?? []);
  }
  return seal(record);
}

// ---------------------------------------------------------------------------
// Terms
// ---------------------------------------------------------------------------

const TERM_WORDS: Readonly<Record<TermRecord['key'], { name: string; meaning: string }>> = Object.freeze({
  client: { name: 'Client', meaning: 'A person or business that buys from you.' },
  offer: { name: 'Offer', meaning: 'A service you sell, with the price and unit from your plan.' },
  order: { name: 'Order', meaning: 'A request from a client to buy one of your offers.' },
  deliverable: { name: 'Deliverable', meaning: 'The work you hand a client for an order, after you check it.' },
  invoice: { name: 'Invoice', meaning: 'The bill you send a client for an order.' },
  payment: { name: 'Payment', meaning: 'Money a client pays you against an invoice.' },
  'revision-round': { name: 'Revision round', meaning: 'A chance for the client to ask for changes to the work.' },
  'retainer-period': { name: 'Retainer period', meaning: 'The month that a monthly offer covers.' },
});

export function termKeysFor(blueprint: BlueprintRecord): TermRecord['key'][] {
  const keys: TermRecord['key'][] = ['client', 'offer', 'order', 'deliverable', 'invoice', 'payment'];
  if (['agency', 'studio', 'content'].includes(blueprint.serviceType)) keys.push('revision-round');
  if (blueprint.offers.find(o => o.id === OFFER_IDS[0])?.pricing.model === 'monthly') keys.push('retainer-period');
  return keys;
}

/** Business terms start proposed and turn active only when evidence arrives. Each key is made once. */
export function ensureTerms(tx: VentureTx, blueprint: BlueprintRecord): void {
  const existing = new Set(tx.list('venture-term').map(t => t.key));
  for (const key of termKeysFor(blueprint)) {
    if (existing.has(key)) continue;
    const term: TermRecord = { ...tx.base('venture-term'), key, name: TERM_WORDS[key].name, meaning: TERM_WORDS[key].meaning, lifecycle: 'proposed', evidence: [] };
    tx.put(term);
  }
}

// ---------------------------------------------------------------------------
// Owner edits
// ---------------------------------------------------------------------------

const PATCH_KEYS = ['countryCode', 'name', 'oneLiner', 'customer', 'taxRegistered', 'taxRate', 'taxId', 'taxState', 'sacCode', 'lutConfirmed', 'offers', 'addOffer', 'removeOffer', 'steps'] as const;
const DIGEST_TEXT = /^[a-f0-9]{64}$/;
const STALE_SUGGESTION = 'Your plan changed since this was suggested. Ask again, then apply it.';

/** The plan version a patch was made from (a suggestion's basedOn): its id and digest. */
function basedOnOf(value: unknown): { blueprintId: string; digest: string } {
  const body = exactPayload(value, ['blueprintId', 'digest'], ['blueprintId', 'digest']);
  check(typeof body.blueprintId === 'string' && /^[A-Za-z0-9_-]{1,100}$/.test(body.blueprintId), 'INVALID_VENTURE_REQUEST', 'Send the id of the plan the change was made from.');
  internalCheck(typeof body.digest === 'string' && DIGEST_TEXT.test(body.digest), 'INVALID_VENTURE_REQUEST', 'Send the digest of the plan the change was made from.');
  return { blueprintId: body.blueprintId, digest: body.digest };
}
const OFFER_PATCH_KEYS = ['id', 'name', 'description', 'unitPrice', 'pricingModel', 'unit', 'share'] as const;

/** What an edit changed that the open interview also holds, so the two stay the same. */
type InterviewMirror = { pricingModel?: PricingModel; price?: { text: string; minor: string } | null; tax?: boolean };

function applyOfferPatches(blueprint: BlueprintRecord, value: unknown, country: CountryProfile, mirror: InterviewMirror): void {
  const ids = blueprint.offers.map(o => o.id);
  check(Array.isArray(value) && value.length >= 1 && value.length <= ids.length, 'INVALID_VENTURE_REQUEST', 'Send one change for each offer you edit.');
  const seen = new Set<string>();
  for (const item of value as unknown[]) {
    const change = exactPayload(item, OFFER_PATCH_KEYS, ['id']);
    const id = change.id;
    check(typeof id === 'string' && ids.includes(id) && !seen.has(id), 'INVALID_VENTURE_REQUEST', `Name each offer once, as ${ids.join(' or ')}.`);
    seen.add(id);
    check(Object.keys(change).length > 1, 'INVALID_VENTURE_REQUEST', 'Send at least one change for the offer.');
    const offer = blueprint.offers.find(o => o.id === id);
    check(offer, 'OFFER_NOT_FOUND', 'That offer is not in your plan.');
    if (has(change, 'name')) offer.name = toldByYou(singleLine(change.name, 'The offer name', { min: 2, max: 60 }));
    if (has(change, 'description')) offer.description = toldByYou(singleLine(change.description, 'The offer description', { min: 2, max: 200 }));
    // The unit the offer is priced in (core/offer-units.ts): the way of charging follows from it.
    check(!(has(change, 'unit') && has(change, 'pricingModel')), 'INVALID_VENTURE_REQUEST', 'Send the unit or the way of charging, not both.');
    if (has(change, 'unit')) check(isOfferUnit(change.unit), 'INVALID_VENTURE_REQUEST', UNIT_CHOICE_LINE);
    const unit = has(change, 'unit') ? change.unit as OfferUnit : null;
    if (unit && modelOfUnit(unit) === offer.pricing.model) offer.pricing.quantityUnit = unit;
    else if (unit || has(change, 'pricingModel')) {
      const model = unit ? modelOfUnit(unit) : change.pricingModel;
      check(isPricingModel(model), 'INVALID_VENTURE_REQUEST', 'Choose per month, per project or per hour.');
      // A composed offer can only be priced the ways its block allows.
      if (offer.block) {
        const allowed = OFFER_BLOCKS[offer.block].allowed;
        check(allowed.includes(model), 'INVALID_VENTURE_REQUEST', `This offer can only be priced ${allowedPricingWords(allowed)}.`);
      }
      offer.pricing.model = model;
      offer.pricing.quantityUnit = unit ?? UNIT_OF[model];
      // Template words follow a new way of charging; the owner's own words and the AI's words stay as they are. A unit
      // the owner chose changes no words: it is how this offer is counted, whatever it is called.
      const index = unit ? -1 : OFFER_IDS.indexOf(id as typeof OFFER_IDS[number]);
      if (index >= 0) {
        const words = offerWords(blueprint.serviceType, index, model);
        if (!has(change, 'name') && offer.name.by === 'template') offer.name = labelled(words.name, 'assumption', 'template');
        if (!has(change, 'description') && offer.description.by === 'template') offer.description = labelled(words.description, 'assumption', 'template');
      }
      if (id === OFFER_IDS[0]) mirror.pricingModel = model;
    }
    if (has(change, 'unitPrice')) {
      if (change.unitPrice === null) {
        offer.pricing.unitPriceMinor = null;
        offer.pricing.unitPriceLabel = 'not-set';
        if (id === OFFER_IDS[0]) mirror.price = null;
      } else {
        const price = ownerPrice(change.unitPrice, country.currency);
        offer.pricing.unitPriceMinor = price.minor;
        offer.pricing.unitPriceLabel = 'told-by-you';
        if (id === OFFER_IDS[0]) mirror.price = price;
      }
    }
    // Ink v2 wave 5 (5A2): a share of an amount the client confirms later, in place of a fixed price (money/share-price.ts);
    // on the first offer the open interview then holds no fixed price either, so a rewrite does not bring one back.
    if (applyShareChange(offer, change) && id === OFFER_IDS[0]) mirror.price = null;
  }
}

export function applyTaxPatch(backOffice: BackOffice, patch: Record<string, unknown>, country: CountryProfile, mirror: InterviewMirror): void {
  const india = country.code === 'IN';
  for (const key of ['taxState', 'sacCode', 'lutConfirmed']) {
    if (has(patch, key)) check(india, 'INVALID_VENTURE_REQUEST', 'This setting is only for businesses in India.');
  }
  if (has(patch, 'taxRegistered')) {
    check(typeof patch.taxRegistered === 'boolean', 'INVALID_VENTURE_REQUEST', 'Say yes or no to charging tax.');
    const was = backOffice.taxRegistered.value;
    backOffice.taxRegistered = toldByYou(patch.taxRegistered);
    if (!patch.taxRegistered) {
      backOffice.taxRateBps = '0';
      backOffice.taxRateBy = 'not-registered';
    } else if (!was) {
      // The country prefill only exists where the table has a rate ('0' means it varies or is unknown). Without
      // one, a rate here would claim a source that does not exist, so the owner must give their own.
      check(country.tax.standardRateBps !== '0' || has(patch, 'taxRate'), 'INVALID_TAX_RATE', 'Enter the rate you charge when you turn tax on.');
      backOffice.taxRateBps = country.tax.standardRateBps;
      backOffice.taxRateBy = 'country-table';
    }
    mirror.tax = true;
  }
  if (has(patch, 'taxRate')) {
    const bps = percentBps(patch.taxRate, 'Your tax rate');
    check(backOffice.taxRegistered.value, 'INVALID_TAX_RATE', 'Turn tax on before you set a rate.');
    backOffice.taxRateBps = bps;
    backOffice.taxRateBy = 'told-by-you';
    mirror.tax = true;
  }
  if (has(patch, 'taxId')) backOffice.taxId = patch.taxId === null ? null : cleanTaxId(patch.taxId, country);
  if (has(patch, 'taxState')) backOffice.taxState = patch.taxState === null ? null : cleanTaxState(patch.taxState);
  if (has(patch, 'sacCode')) backOffice.sacCode = patch.sacCode === null ? null : cleanSacCode(patch.sacCode);
  if (has(patch, 'lutConfirmed')) {
    check(typeof patch.lutConfirmed === 'boolean', 'INVALID_VENTURE_REQUEST', 'Say yes or no to the LUT.');
    backOffice.lutConfirmed = patch.lutConfirmed;
  }
  if (india && backOffice.taxId) {
    // A GSTIN's first two digits are the state it is registered in.
    const code = backOffice.taxId.slice(0, 2);
    if ((has(patch, 'taxId') && !has(patch, 'taxState')) || backOffice.taxState === null) backOffice.taxState = code;
    check(backOffice.taxState === code, 'INVALID_TAX_ID', 'Your state must match the first two digits of your GSTIN.');
  }
}

/** Before acceptance the interview stays the source of price and tax answers, so a rewrite keeps the owner's edits. */
function mirrorIntoInterview(tx: VentureTx, venture: VentureRecord, blueprint: BlueprintRecord, mirror: InterviewMirror): void {
  if (mirror.pricingModel === undefined && mirror.price === undefined && mirror.tax === undefined) return;
  const interview = interviewOf(tx.state, venture.id);
  if (interview.questions.length === 0) return;
  const country = venture.country;
  const set = (id: string, answer: InterviewRecord['questions'][number]['answer'], minor: string | null, bps: string | null) => {
    const q = interview.questions.find(x => x.id === id);
    if (!q) return;
    q.answer = answer;
    q.answerMinor = minor;
    q.answerBps = bps;
    q.answeredAt = tx.now;
  };
  if (mirror.pricingModel !== undefined) {
    set(INTERVIEW_IDS.pricingModel, { choiceId: mirror.pricingModel }, null, null);
    const price = interview.questions.find(q => q.id === INTERVIEW_IDS.price);
    if (price) price.text = priceQuestionText(mirror.pricingModel, country.currency);
  }
  if (mirror.price !== undefined) set(INTERVIEW_IDS.price, mirror.price ? { amount: mirror.price.text } : { skipped: true }, mirror.price?.minor ?? null, null);
  if (mirror.tax !== undefined) {
    const backOffice = blueprint.backOffice;
    set(INTERVIEW_IDS.tax, { yes: backOffice.taxRegistered.value }, null, null);
    const hasRate = interview.questions.some(q => q.id === INTERVIEW_IDS.taxRate);
    if (backOffice.taxRegistered.value) {
      if (!hasRate) interview.questions.push(storedQuestion(taxRateQuestion(country)));
      set(INTERVIEW_IDS.taxRate, { rate: bpsPercent(backOffice.taxRateBps) }, null, backOffice.taxRateBps);
    } else if (hasRate) {
      interview.questions = interview.questions.filter(q => q.id !== INTERVIEW_IDS.taxRate);
    }
  }
  tx.replace(interview);
}

// ---------------------------------------------------------------------------
// Handlers
// ---------------------------------------------------------------------------

/** venture.blueprint.draft { useTemplate? } (prepare). "Rewrite with AI" is this call without useTemplate. */
/** A card offer: words only, never an amount, a currency or a link (core/about.ts keeps the same rule for the AI's). */
const NOT_IN_SHOWN = /[\p{N}\p{Sc}]|:\/\/|[\u0000-\u001F\u007F]/u;
type Shown = { name: string; by: 'model' | 'template' | 'owner'; callId: string | null; oneLiner?: string; customer?: string; offers: { name: string; line: string; unit: OfferUnit }[] };
/** The ids a kept card's offers take, in order (Offer.id: 'offer_1' .. 'offer_3'); About you shows at most three. */
const SHOWN_OFFER_IDS = ['offer_1', 'offer_2', 'offer_3'] as const;

/**
 * Review of A1 (row 3): the plan About you showed, kept on the first keep. by: who wrote its words, the AI's reading
 * ('model') or the keywords or a tile ('template'), or the owner ('owner'): with no AI and work outside the listed
 * fields the owner typed every offer on the card themselves (core/own-offer.ts), and they are kept as told by the owner.
 * Later edits go through venture.blueprint.update.
 */
function shownOf(value: unknown): Shown {
  const body = exactPayload(value, ['name', 'by', 'offers', 'callId', 'oneLiner', 'customer'], ['name', 'by', 'offers']);
  check(body.by === 'model' || body.by === 'template' || body.by === 'owner', 'INVALID_VENTURE_REQUEST', 'Say who wrote the plan you kept: model, template or owner.');
  // A1 final check: the About you read's own call, which the AI label is checked against.
  check(body.callId === undefined || (typeof body.callId === 'string' && /^[A-Za-z0-9_-]{1,128}$/.test(body.callId)), 'INVALID_VENTURE_REQUEST', 'Send the id of the reading that wrote the plan.');
  const name = singleLine(body.name, 'The business name', { min: 2, max: 60 });
  check(Array.isArray(body.offers) && body.offers.length >= 1 && body.offers.length <= SHOWN_OFFER_IDS.length, 'INVALID_VENTURE_REQUEST', `Keep one to ${SHOWN_OFFER_IDS.length} offers.`);
  const offers = (body.offers as unknown[]).map(item => {
    const offer = exactPayload(item, ['name', 'line', 'unit'], ['name', 'line']);
    // The unit the card showed for it; a card with none (a window from before units) is per project, as it was.
    check(offer.unit === undefined || isOfferUnit(offer.unit), 'INVALID_VENTURE_REQUEST', UNIT_CHOICE_LINE);
    const offerName = singleLine(offer.name, 'The offer name', { min: 2, max: 60 });
    check(typeof offer.line === 'string' && offer.line.length <= 200, 'INVALID_VENTURE_REQUEST', 'An offer line is at most 200 characters.');
    const line = (offer.line as string).replace(/\s+/g, ' ').trim();
    check(!NOT_IN_SHOWN.test(offerName) && !NOT_IN_SHOWN.test(line), 'INVALID_VENTURE_REQUEST', 'An offer is plain words with no amount or link. You set prices after the plan is kept.');
    return { name: offerName, line, unit: (offer.unit as OfferUnit | undefined) ?? 'project' };
  });
  return { name, by: body.by, callId: (body.callId as string | undefined) ?? null, offers,
    ...(body.oneLiner === undefined ? {} : { oneLiner: singleLine(body.oneLiner, 'The one line summary', { min: 2, max: 160 }) }),
    ...(body.customer === undefined ? {} : { customer: singleLine(body.customer, 'Who it is for', { min: 2, max: 200 }) }),
  };
}

/** Offers as the card folds them: each name and line with its spacing folded, in order. */
const foldedOffers = (offers: readonly { name: string; line: string }[]) => JSON.stringify(offers.map(offer => [offer.name.replace(/\s+/g, ' ').trim(), offer.line.replace(/\s+/g, ' ').trim()]));

/** The offers a call kept of its checked answer (ModelTask.keep), or null when it kept none in that shape. */
function keptOffers(call: ModelCallRecord): { name: string; line: string }[] | null {
  const kept = call.kept as { offers?: unknown } | undefined;
  if (!kept || typeof kept !== 'object' || !Array.isArray(kept.offers)) return null;
  return kept.offers.every(offer => offer && typeof offer === 'object' && typeof (offer as { name?: unknown }).name === 'string' && typeof (offer as { line?: unknown }).line === 'string')
    ? kept.offers as { name: string; line: string }[] : null;
}

/**
 * A1 final check: true when the About you read the card names is among this business's calls (copied from the draft at
 * venture.create) or the draft still held: that exact call, completed, with the About you instructions in what was sent.
 * A2 (A1 carry-over): and the card's offers are the ones that call answered, so owner-changed offers are never the AI's.
 */
function aboutReadCalled(calls: readonly ModelCallRecord[], shown: Shown): boolean {
  const call = shown.callId ? calls.find(row => row.id === shown.callId && row.purpose === 'decide' && row.status === 'completed' && row.payloadText.includes(ABOUT_INSTRUCTIONS.slice(0, 80))) : undefined;
  const answered = call ? keptOffers(call) : null;
  return !!answered && foldedOffers(answered) === foldedOffers(shown.offers);
}

/**
 * The kept card on the drafted record: its name and exactly its offers, each in the unit the card showed, with no price.
 * modelDetails: the purpose and audience the verified About you read answered; card words equal to them stay the AI's,
 * and any other the card kept are the owner's own.
 */
function applyShown(record: BlueprintRecord, shown: Shown, modelDetails?: { oneLiner?: unknown; customer?: unknown }): void {
  // The owner's own offers are told by the owner; the name and the one line beside them stay the built-in plan's.
  const by = shown.by === 'owner' ? 'template' : shown.by;
  const words = (value: string) => labelled(value, 'assumption', by);
  const offerWords = (value: string) => (shown.by === 'owner' ? toldByYou(value) : words(value));
  const template = record.offers.filter(offer => !offer.addedByOwner);
  const owned = record.offers.filter(offer => offer.addedByOwner);
  record.name = words(shown.name);
  // One-shot B1 (A3 notes line 51): the one line is the kept card's offers, never the template's line.
  const line = shownLine(shown.offers.map(kept => kept.name));
  if (line) record.oneLiner = words(line);
  record.offers = [...shown.offers.map((kept, index) => {
    const was = template[index];
    return {
      id: SHOWN_OFFER_IDS[index]!, ...(was?.playbookOffer ? { playbookOffer: was.playbookOffer } : {}),
      name: offerWords(kept.name), description: offerWords(kept.line.length >= 2 ? kept.line : kept.name), pricing: offerPricing(modelOfUnit(kept.unit), null, kept.unit),
    };
  }), ...owned];
  record.source = by;
  if (shown.oneLiner) record.oneLiner = shown.oneLiner === modelDetails?.oneLiner ? labelled(shown.oneLiner, 'assumption', 'model') : toldByYou(shown.oneLiner);
  if (shown.customer) record.customer = shown.customer === modelDetails?.customer ? labelled(shown.customer, 'assumption', 'model') : toldByYou(shown.customer);
  if ((shown.oneLiner && record.oneLiner.by === 'owner') || (shown.customer && record.customer.by === 'owner')) record.source = 'owner';
  seal(record);
}

export async function blueprintDraft(deps: VentureDeps, ctx: Context, payload: unknown): Promise<BlueprintView> {
  const body = exactPayload(payload, ['useTemplate', 'shown']);
  const useTemplate = optionalFlag(body, 'useTemplate');
  // Review of A1 (row 3): the plan About you showed is kept as it was shown, only on the first keep of a template plan.
  const shown = body.shown === undefined ? null : shownOf(body.shown);
  check(!shown || useTemplate, 'INVALID_VENTURE_REQUEST', 'The plan you kept is saved with the built-in plan only.');
  authorize(deps.store, ctx, 'prepare');
  const state = deps.store.read();
  const savedVenture = requireVenture(state);
  const latestPlan = latestBlueprint(state, savedVenture.id);
  const venture = { ...savedVenture, country: latestPlan ? blueprintCountry(savedVenture, latestPlan) : savedVenture.country };
  const composition = compositionOf(state, venture.id);
  // A composed plan has no built-in words that fit it: refuse before any work.
  check(!(composition && useTemplate), 'INVALID_VENTURE_REQUEST', COMPOSED_TEMPLATE_REFUSED);
  const interview = interviewOf(state, venture.id);
  check(interviewDone(interview), 'INTERVIEW_INCOMPLETE', 'Answer the questions about your price and tax first.');
  // 4J8: the offers the owner added stay on every rewrite, with their words and prices.
  const owned = liveOwnerOffers(state, venture.id);
  const fromInterview = digest(structureOf(venture, interview, composition, owned));
  const planned = carryOver(structureOf(venture, interview, composition, owned), latestPlan, venture.acceptedBlueprintId !== null || venture.country.code !== savedVenture.country.code, venture.country);
  const plannedHash = digest(planned);

  // With no AI serving the main tier the port takes the template route; for a composed plan that is a clear refusal,
  // never a record built from two template offers and four template steps.
  const fromTemplate = composition
    ? (): BlueprintModelOutput => { throw new ChausarError('NO_MODEL_CONNECTED', COMPOSED_NEEDS_AI); }
    : () => templateWords(venture, planned.serviceType, planned.offers.map(o => o.pricing.model));
  let output: BlueprintModelOutput;
  let by: 'model' | 'template';
  let callIds: string[] = [];
  if (useTemplate) {
    output = fromTemplate();
    by = 'template';
  } else {
    // Before any write. The task carries no amounts and no client data.
    const outcome = await deps.models.generate(ctx, blueprintTask(venture, interview, planned, fromTemplate));
    output = outcome.value;
    by = outcome.by;
    callIds = outcome.callId ? [outcome.callId] : [];
  }

  return ventureAction(deps, ctx, 'prepare', 'blueprint.draft', tx => {
    const savedCurrent = tx.venture as VentureRecord;
    const previous = latestBlueprint(tx.state, savedCurrent.id);
    const current = { ...savedCurrent, country: previous ? blueprintCountry(savedCurrent, previous) : savedCurrent.country };
    const currentInterview = interviewOf(tx.state, current.id);
    check(interviewDone(currentInterview), 'INTERVIEW_INCOMPLETE', 'Answer the questions about your price and tax first.');
    const ownedNow = liveOwnerOffers(tx.state, current.id);
    const structureNow = structureOf(current, currentInterview, compositionOf(tx.state, current.id), ownedNow);
    const stale = 'Your plan changed while its words were being written. Write it again.';
    check(digest(structureNow) === fromInterview, 'APPROVAL_STALE', stale);
    const structure = carryOver(structureNow, previous, current.acceptedBlueprintId !== null || current.country.code !== savedCurrent.country.code, current.country);
    check(digest(structure) === plannedHash, 'APPROVAL_STALE', stale);
    const words = labelWords(output, by, current, currentInterview, structure, ownedNow);
    const record = assemble(tx, structure, words, by, callIds, nextBlueprintVersion(tx.state, current.id), previous);
    if (shown) {
      // Kept once, on the first plan: a second keep (a retry after the plan was saved) changes nothing.
      check(!previous, 'PLAN_ALREADY_KEPT', 'Your plan is already saved. Change it on the plan page.');
      // A1 re-review: the AI's label only when this business holds the AI call that read the owner (handed over from the
      // draft at venture.create); on the window's word alone the words are labelled the template's, and the keep goes on.
      const calls = [...tx.list('venture-model-call'), ...(deps.draft?.ai()?.calls ?? [])];
      const verified = shown.by === 'model' && aboutReadCalled(calls, shown);
      const kept = verified ? calls.find(call => call.id === shown.callId)?.kept as { oneLiner?: unknown; customer?: unknown } | undefined : undefined;
      applyShown(record, shown.by === 'model' && !verified ? { ...shown, by: 'template' } : shown, kept);
    }
    tx.put(record);
    tx.touch({ blueprintId: record.id, status: statusAtLeast(current.status, 'blueprint') });
    tx.emit('blueprint-drafted', { blueprintId: record.id, version: record.version, source: record.source });
    return blueprintView(tx.state, record, deps.host);
  });
}

/** venture.blueprint.get {} (read): the newest version with its current offer receipts, or null. */
export async function blueprintGet(deps: VentureDeps, ctx: Context, payload: unknown): Promise<BlueprintView | null> {
  exactPayload(payload, []);
  authorize(deps.store, ctx);
  const state = deps.store.read();
  const venture = requireVenture(state);
  const latest = latestBlueprint(state, venture.id);
  if (!latest) return null;
  // The kept plan beside the record, so the plan page says who pays and who is on the team as the plan sheet does
  // (views/queue-view.ts planView). Only once something was kept: an older business reads exactly as before.
  const way = ownerProfileOf(state, venture.id).way ?? null;
  const team = hiredRecords(state, venture.id).filter(record => record.role && !isRetired(state, venture.id, record.id))
    .map(record => ({ name: record.role!.name, job: record.role!.job, duties: [...record.role!.duties] }));
  return { ...blueprintView(state, latest, deps.host), ...(way || team.length ? { kept: { way, team } } : {}) };
}

/**
 * venture.blueprint.update { patch, basedOn? } (prepare): owner edits make a new draft version. basedOn (4J8): refused
 * APPROVAL_STALE unless the newest plan of the open business is still that one. addOffer and removeOffer (4J8): an
 * offer the owner adds, with no price, or takes out again.
 */
export async function blueprintUpdate(deps: VentureDeps, ctx: Context, payload: unknown): Promise<BlueprintView> {
  const body = exactPayload(payload, ['patch', 'basedOn', 'ownerSave'], ['patch']);
  const patch = exactPayload(body.patch, PATCH_KEYS);
  const chosenCountry = has(patch, 'countryCode') ? countryProfile(patch.countryCode) : null;
  if (chosenCountry) requireAppChannel(ctx, 'venture.blueprint.update');
  check(Object.keys(patch).length > 0, 'INVALID_VENTURE_REQUEST', 'Send at least one change.');
  const basedOn = Object.hasOwn(body, 'basedOn') ? basedOnOf(body.basedOn) : null;
  const adding = has(patch, 'addOffer') ? ownerOfferInput(patch.addOffer) : null;
  // C4 task 33: the owner's own price in the app is the one press on that exact price (owner-price.ts), so it runs at the
  // approve level; every other change is prepared and waits on Today. The owner's own unit is the same kind of Save.
  const ownerPrice = ownerPriceShape(ctx, body, patch);
  // The owner's own "No, I do not charge tax" on Prices is the same kind of press (owner-tax.ts): where the accepted plan
  // already charges none, it changes only who said so, so it is accepted at once and the tax card leaves Today.
  const ownerTaxNo = ownerTaxNoShape(ctx, body, patch);
  return ventureAction(deps, ctx, ownerPrice || ownerTaxNo ? 'approve' : 'prepare', 'blueprint.update', tx => {
    const venture = tx.venture as VentureRecord;
    const latest = latestBlueprint(tx.state, venture.id);
    check(latest, 'BLUEPRINT_NOT_FOUND', 'Write your plan first.');
    const beforeCountry = blueprintCountry(venture, latest);
    const country = chosenCountry ?? beforeCountry;
    if (basedOn) check(latest.id === basedOn.blueprintId && latest.digest === basedOn.digest && latest.ventureId === venture.id, 'APPROVAL_STALE', STALE_SUGGESTION);
    const next: BlueprintRecord = { ...structuredClone(latest), ...tx.base('venture-blueprint'), country: structuredClone(country), version: nextBlueprintVersion(tx.state, venture.id), status: 'draft' };
    if (country.code !== beforeCountry.code) {
      next.backOffice = { ...previewBackOffice(country), invoicePrefix: latest.backOffice.invoicePrefix };
      next.offers = next.offers.map(offer => ({ ...offer, pricing: offerPricing(offer.pricing.model, null) }));
      next.starterConnectorIds = [...new Set(latest.starterConnectorIds.map(id => beforeCountry.paymentRails.includes(id) ? country.paymentRails[0] : id))];
    }
    const mirror: InterviewMirror = {};
    if (has(patch, 'name')) next.name = toldByYou(singleLine(patch.name, 'The business name', { min: 2, max: 60 }));
    if (has(patch, 'oneLiner')) next.oneLiner = toldByYou(singleLine(patch.oneLiner, 'The one line summary', { min: 2, max: 160 }));
    if (has(patch, 'customer')) next.customer = toldByYou(singleLine(patch.customer, 'Who it is for', { min: 2, max: 200 }));
    if (has(patch, 'steps')) {
      check(!next.flagshipSteps, 'INVALID_VENTURE_REQUEST', 'This work plan has fixed steps. Edit its offers and audience instead.');
      check(Array.isArray(patch.steps) && patch.steps.length >= 1 && patch.steps.length <= next.deliverySteps.length, 'INVALID_VENTURE_REQUEST', 'Send one change for each step you edit.');
      const seen = new Set<string>();
      for (const item of patch.steps as unknown[]) {
        const change = exactPayload(item, ['id', 'title'], ['id', 'title']);
        const step = next.deliverySteps.find(step => step.id === change.id);
        check(step && !seen.has(step.id), 'INVALID_VENTURE_REQUEST', 'Name each step in your plan once.');
        seen.add(step.id);
        step.title = toldByYou(singleLine(change.title, 'The step title', { min: 2, max: 160 }));
      }
    }
    if (has(patch, 'removeOffer')) removeOwnerOffer(tx, next, patch.removeOffer);
    if (has(patch, 'offers')) applyOfferPatches(next, patch.offers, country, mirror);
    if (adding) addOwnerOffer(tx, next, adding);
    // One-shot A1 (row 3): words the owner wrote make the plan theirs; a price or a tax setting changes no words.
    const offerWords = has(patch, 'offers') && Array.isArray(patch.offers) && (patch.offers as Record<string, unknown>[]).some(change => change && (Object.hasOwn(change, 'name') || Object.hasOwn(change, 'description')));
    if (has(patch, 'name') || has(patch, 'oneLiner') || has(patch, 'customer') || has(patch, 'steps') || offerWords || adding) next.source = 'owner';
    syncOwnerOffers(tx, next);
    applyTaxPatch(next.backOffice, patch, country, mirror);
    withTaxInvoiceFields(next.backOffice, country);
    seal(next);
    // The owner's own Save of the price or unit an offer already has: nothing changed, so no version is written.
    if (ownerPrice && ownerPriceUnchanged(venture, latest, next)) return blueprintView(tx.state, latest, deps.host);
    // The owner's No, said again on a plan that already holds it: nothing changed, so no version is written either.
    if (ownerTaxNo && ownerTaxNoUnchanged(venture, latest)) return blueprintView(tx.state, latest, deps.host);
    const decided = ownerPrice ? applyOwnerPrice(tx, venture, latest, next) : ownerTaxNo ? applyOwnerTaxNo(tx, venture, latest, next) : null;
    tx.put(next);
    if (venture.acceptedBlueprintId === null) mirrorIntoInterview(tx, venture, next, mirror);
    tx.touch({ blueprintId: next.id, status: statusAtLeast(venture.status, 'blueprint') });
    tx.emit('blueprint-drafted', { blueprintId: next.id, version: next.version, source: 'owner' });
    if (decided) acceptOwnerPrice(tx, next);
    const view = blueprintView(tx.state, next, deps.host);
    return decided ? { ...view, decided } : view;
  });
}

/** venture.blueprint.accept { digest } (approve, inside the app): accepts the newest draft whose digest matches. */
export async function blueprintAccept(deps: VentureDeps, ctx: Context, payload: unknown): Promise<BlueprintView> {
  requireAppChannel(ctx, 'venture.blueprint.accept');
  const body = exactPayload(payload, ['digest'], ['digest']);
  internalCheck(typeof body.digest === 'string' && /^[a-f0-9]{64}$/.test(body.digest), 'INVALID_VENTURE_REQUEST', 'Send the digest of the plan you read.');
  return ventureAction(deps, ctx, 'approve', 'blueprint.accept', tx => {
    const venture = tx.venture as VentureRecord;
    const latest = latestBlueprint(tx.state, venture.id);
    check(latest, 'BLUEPRINT_NOT_FOUND', 'Write your plan first.');
    check(latest.status === 'draft' && latest.digest === body.digest && blueprintDigest(latest) === latest.digest, 'APPROVAL_STALE', 'Your plan changed since you read it. Read it again, then accept.');
    const accepted = tx.replace<BlueprintRecord>({ ...latest, status: 'accepted' });
    const country = blueprintCountry(venture, accepted);
    tx.touch({ acceptedBlueprintId: accepted.id, status: statusAtLeast(venture.status, 'build'),
      ...(country.code !== venture.country.code ? { country: structuredClone(country), originalCountry: structuredClone(venture.originalCountry ?? venture.country) } : {}),
    });
    ensureTerms(tx, accepted);
    activateTerm(tx, 'offer', { recordId: accepted.id, kind: 'venture-blueprint' });
    // 4J1 (O17): who accepted the plan and when, wherever they did (journal/decisions.ts).
    // rowId: the Today row this version is shown as (views/queue.ts planRows), so a click there is listed once.
    recordDecision(tx, { subject: `plan:${venture.id}`, action: 'accept', ruleId: null, reason: `Plan version ${accepted.version} accepted.`, rowId: `plan:${venture.id}:${accepted.id}` });
    tx.emit('blueprint-accepted', { blueprintId: accepted.id, version: accepted.version, digest: accepted.digest });
    return blueprintView(tx.state, accepted, deps.host);
  });
}
