import {playbookLabel} from '../../text/playbook-label';
import { useId, useState, type FormEvent } from 'react';
import { useT } from '../../text';
import { useEngine, useResource } from '../../engine/context';
import { Button } from '../../parts/Button';
import { cx } from '../../parts/cx';
import { EmptyState } from '../../parts/EmptyState';
import { Field } from '../../parts/Field';
import { Figure } from '../../parts/Figure';
import { Icon } from '../../parts/Icon';
import { ProgressBar } from '../../parts/ProgressBar';
import { Tile } from '../../parts/Tile';
import { SERVICE_TYPES, type BlueprintLite, type BlueprintPatchLite, type BlueprintViewLite, type ChecklistItemLite } from '../../engine/types';
import { LabelTag, PendingPlanRows, TileSection, messageOf, quoteAgain, totalOf, usePlan } from './shared';
import { RulesSection } from './RulesSection';
import { Recipes } from './Recipes';
import s from './Business.module.css';
import fields from '../../parts/Field.module.css';
import { Fold } from '../../parts/Fold';
import { Select } from '../../parts/Select';
import { LoadingPlace } from '../../parts/Skeleton';
import { useRoute } from '../../shell/navigation';

/**
 * Plan and playbook (venture.blueprint.get) in the D look: the plan's name and one line with who it is for, how far
 * setup has come (venture.get's own done and total, catalogue U6 and U18), the offers as cards priced only by the
 * calculator's receipts, the playbook's steps with who does each (a flagship playbook's own steps, the ones that run,
 * when its plan has them), what the owner approves, the back office and the platform rules.
 * Simple first (founder, 23 Oct): the back office says the invoice currency at rest; a business registered for tax
 * keeps its registration and the fields a tax invoice still needs one fold away, and a business that is not
 * registered never sees a tax field at all.
 * The playbook shows by its human label ("YouTube channel") when the engine's pick carries one, else the service type.
 * Change plan writes a new draft version (venture.blueprint.update); accepting it is a row on Today, shown here too.
 */
export function PlanView() {
  const t = useT();
  const plan = usePlan();
  const route = useRoute();
  const [changing, setChanging] = useState(route.query.edit === '1');

  if (plan.error) return <p className={s.problem} role="alert">{t('business.failed', { message: plan.error.message })}</p>;
  if (plan.data === undefined) return <LoadingPlace shape="settings" />;
  if (plan.data === null) {
    return <EmptyState title={t('business.noPlan')} line={t('business.noPlanLine')} actions={[{ label: t('business.start'), href: '#/onboarding' }]} />;
  }
  const view = plan.data;
  const bp = view.blueprint;
  // The playbook's own label when the idea picked a flagship playbook; else the service type's label.
  const kind = playbookLabel(t,view.playbook) ?? (SERVICE_TYPES.includes(bp.serviceType) ? t(`business.kind.${bp.serviceType}`) : bp.serviceType);
  const version = t(bp.status === 'accepted' ? 'business.versionAccepted' : 'business.versionDraft', { version: bp.version });

  return (
    <div className={s.page}>
      <PendingPlanRows onDecided={plan.reload} />
      <div className={s.split} data-ratio="8-4">
        <Tile as="section" labelledBy="business-plan-name">
          <div className={s.body}>
            <p className={s.kind}>{kind} · {version}{bp.source === 'template' ? ` · ${t('business.fromTemplates')}` : ''}</p>
            <h2 id="business-plan-name" tabIndex={-1} className={s.name}>{bp.name.value}<LabelTag line={bp.name} /></h2>
            <p className={s.lead}>{bp.oneLiner.value}<LabelTag line={bp.oneLiner} /></p>
            <p className={s.line}>{t('business.for', { customer: bp.customer.value })}<LabelTag line={bp.customer} /></p>
            {changing ? (
              <ChangeForm plan={bp} onDone={() => { setChanging(false); plan.reload(); }} onCancel={() => setChanging(false)} />
            ) : (
              <div className={s.buttons}><Button size="sm" onClick={() => setChanging(true)}>{t('business.change')}</Button></div>
            )}
          </div>
        </Tile>
        <Setup />
      </div>
      {bp.approach && <TileSection title={t('business.approach')}><p className={s.workingApproach} data-content="">{bp.approach.value}</p><LabelTag line={bp.approach} /></TileSection>}
      {bp.offers.length > 0 && <Offers view={view} />}
      <div className={bp.offers.length ? s.split : s.column}>
        {bp.offers.length > 0 && <TileSection title={t('business.steps')}>
          {bp.flagshipSteps ? (
            // A flagship playbook's plan lists the steps that run on every order, in its own words, and who does each.
            <ol className={s.flow}>
              {bp.flagshipSteps.map((step) => (
                <li key={step.id} className={s.flowStep}>
                  {step.title.value}
                  <span className={s.stepWho}>{t(`business.who.${step.doneBy}`, { who: step.who })}</span>
                </li>
              ))}
            </ol>
          ) : (
            <>
              <ol className={s.flow}>
                {bp.deliverySteps.map((step) => (
                  <li key={step.id} className={s.flowStep}>
                    {step.title.value}<LabelTag line={step.title} />
                    <span className={s.stepWho}>{step.doneBy === 'you' && step.capability === 'planned' ? t('business.who.youPlanned') : `${t(`business.doneBy.${step.doneBy}`)} · ${t(`business.capability.${step.capability}`)}`}</span>
                  </li>
                ))}
              </ol>
              <Fold summary={t('business.stepsMore')} className={s.fold}>
                <div className={s.foldBody}>
                  {bp.deliverySteps.map((step) => <p key={step.id} className={s.line}>{step.title.value}: {step.note}</p>)}
                </div>
              </Fold>
            </>
          )}
        </TileSection>}
        <div className={s.column}>
          <TileSection title={t('business.approvals')}>
            <ul className={s.checks}>
              {bp.approvals.map((line, i) => (
                <li key={i}><span className={s.tick} aria-hidden="true"><Icon name="check" size={14} /></span><span>{line.value}</span></li>
              ))}
            </ul>
          </TileSection>
          {bp.offers.length > 0 && <BackOffice plan={bp} />}
        </div>
      </div>
      <RulesSection />
      <Recipes />
    </div>
  );
}

/** How far setup has come, from the engine's own count (venture.get done and total); what is left waits on Today. */
function Setup() {
  const t = useT();
  const venture = useResource('venture.get', {}, { refreshOn: (event) => event.type === 'queue.changed' });
  const data = venture.data;
  if (!data || data.total <= 0) return null;
  const done = data.done >= data.total;
  return (
    <TileSection title={t('business.setup.title')} more={done ? undefined : { href: '#/today?show=setup', label: t('business.setup.left') }}>
      <ProgressBar progress={{ done: data.done, total: data.total }} tone="working" />
      {/* W4 4J21: with the steps listed by name, "each step that is left waits on Today" goes; the links say it. */}
      {(done || !data.checklist?.length) && <p className={s.note}>{t(done ? 'business.setup.done' : 'business.setup.line')}</p>}
      {data.checklist && data.checklist.length > 0 && <Checklist items={data.checklist} />}
    </TileSection>
  );
}

/** How many of the steps left show at rest; every step is one fold away. */
const NEXT_STEPS = 3;

/**
 * The setup steps by name (W4 4J21, from 4J8's checklistFor): the next steps left, each linking where it is done, and
 * every step, done or not, one fold away. Names and links are the engine's.
 */
function Checklist({ items }: { items: ChecklistItemLite[] }) {
  const t = useT();
  const nextId = useId();
  const left = items.filter((item) => !item.done).slice(0, NEXT_STEPS);
  return (
    <>
      {left.length > 0 && (
        <>
          <p id={nextId} className="sr-only">{t('business.owner.nextSteps')}</p>
          <ul className={s.list} aria-labelledby={nextId} data-setup-next="">
            {left.map((item) => <li key={item.id}><a className={s.link} href={item.link}>{item.label}</a></li>)}
          </ul>
        </>
      )}
      <Fold summary={t('business.owner.allSteps', { count: String(items.length) })} className={s.fold}>
        <ul className={cx(s.foldBody, s.list)}>
          {items.map((item) => (
            <li key={item.id} className={cx(s.line, s.checkItem)}>
              {item.done && <span data-done="" className={s.tick}><Icon name="check" size={14} /><span className="sr-only">{t('business.owner.stepDone')}</span></span>}
              <a className={s.link} href={item.link}>{item.label}</a>
            </li>
          ))}
        </ul>
      </Fold>
    </>
  );
}

/**
 * The back office. At rest only the invoice currency; a business registered for tax keeps its registration and what
 * a tax invoice still needs one fold away. A business not registered for tax sees no tax line at all.
 */
function BackOffice({ plan }: { plan: BlueprintLite }) {
  const t = useT();
  const office = plan.backOffice;
  return (
    <TileSection title={t('business.backOffice')}>
      <p className={s.line}>{t('business.invoicesIn', { currency: office.currency })}</p>
      {office.taxRegistered.value && (
        <Fold summary={t('business.taxDetails')} className={s.fold}>
          <div className={s.foldBody}>
            <p className={s.line} data-tax-line="">{t('business.taxRegisteredLine', { tax: office.taxLabel })}<LabelTag line={office.taxRegistered} /></p>
            {office.taxInvoiceMissing.length > 0 && (
              <p className={s.note} data-tax-line="">{t('business.taxMissing', { list: office.taxInvoiceMissing.join(', ') })}</p>
            )}
          </div>
        </Fold>
      )}
    </TileSection>
  );
}

/** Each offer as a card with its price only as the receipt's total, or why there is none and where to set it. */
function Offers({ view }: { view: BlueprintViewLite }) {
  const t = useT();
  const headingId = useId();
  return (
    <section aria-labelledby={headingId}>
      <div className={s.groupHead}>
        <h2 id={headingId} className={s.groupTitle}>{t('business.offers')}</h2>
      </div>
      <ul className={s.cards}>
        {view.blueprint.offers.map((offer) => <OfferCard key={offer.id} view={view} offerId={offer.id} />)}
      </ul>
    </section>
  );
}

function OfferCard({ view, offerId }: { view: BlueprintViewLite; offerId: string }) {
  const t = useT();
  const titleId = useId();
  const offer = view.blueprint.offers.find((o) => o.id === offerId)!;
  const receipt = view.offerReceipts[offer.id] ?? null;
  const total = totalOf(receipt);
  const notSet = offer.pricing.unitPriceMinor === null;
  return (
    <Tile as="li" card labelledBy={titleId} className={s.offer}>
      <h3 id={titleId} className={s.offerTitle}><span data-offer-name="">{offer.name.value}</span><LabelTag line={offer.name} /></h3>
      <p className={s.line}>{offer.description.value}</p>
      <div className={s.price}>
        {receipt && total ? (
          <>
            <Figure value={total} receiptId={receipt.id} size="tile" />
            <span className={s.unit}>{t(`business.unit.${offer.pricing.quantityUnit}`)}</span>
          </>
        ) : (
          <>
            <span className={s.quiet}>{notSet ? t('business.priceNotSet') : t('business.notPriced')}</span>
            <a className={s.link} href="#/business/prices">{notSet ? t('business.setPrice') : t('business.workOut')}</a>
          </>
        )}
      </div>
    </Tile>
  );
}

/** Name, one line and who it's for. Only what changed is sent; the engine writes a new draft version. */
function ChangeForm({ plan: initialPlan, onDone, onCancel }: { plan: BlueprintLite; onDone: () => void; onCancel: () => void }) {
  // Keep the version being edited even if a queue event refreshes the page. basedOn detects a stale save.
  const [plan] = useState(initialPlan);
  const t = useT();
  const client = useEngine();
  const business = useResource('venture.get', {});
  const countries = useResource('venture.countries', {});
  const initialCountry = plan.country?.code ?? business.data?.venture.country?.code ?? '';
  const [countryChoice, setCountryChoice] = useState<string | null>(null);
  const countryCode = countryChoice ?? initialCountry;
  const countryId = useId();
  const [name, setName] = useState(plan.name.value);
  const [oneLiner, setOneLiner] = useState(plan.oneLiner.value);
  const [approach, setApproach] = useState(plan.approach?.value ?? '');
  const [customer, setCustomer] = useState(plan.customer.value);
  const [offers, setOffers] = useState(plan.offers.map(offer => ({ id: offer.id, name: offer.name.value, description: offer.description.value })));
  const [steps, setSteps] = useState(plan.deliverySteps.map(step => ({ id: step.id, title: step.title.value })));
  /** C4 task 1: offers the owner added that are marked to take out, and a new offer's name. */
  const [takeOut, setTakeOut] = useState<readonly string[]>([]);
  const [newOffer, setNewOffer] = useState('');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  async function save(event: FormEvent) {
    event.preventDefault();
    const patch: BlueprintPatchLite = {};
    if (countryCode && countryCode !== initialCountry) patch.countryCode = countryCode;
    if (name.trim() && name.trim() !== plan.name.value) patch.name = name.trim();
    if (oneLiner.trim() && oneLiner.trim() !== plan.oneLiner.value) patch.oneLiner = oneLiner.trim();
    if (customer.trim() && customer.trim() !== plan.customer.value) patch.customer = customer.trim();
    if (approach.trim() && approach.trim() !== plan.approach?.value) patch.approach = approach.trim();
    const offerChanges = offers.filter(offer => !takeOut.includes(offer.id)).flatMap(offer => {
      const was = plan.offers.find(item => item.id === offer.id)!;
      const change: NonNullable<BlueprintPatchLite['offers']>[number] = { id: offer.id };
      if (offer.name.trim() !== was.name.value) change.name = offer.name.trim();
      if (offer.description.trim() !== was.description.value) change.description = offer.description.trim();
      return Object.keys(change).length > 1 ? [change] : [];
    });
    if (offerChanges.length) patch.offers = offerChanges;
    const stepChanges = steps.filter(step => step.title.trim() !== plan.deliverySteps.find(item => item.id === step.id)!.title.value).map(step => ({ ...step, title: step.title.trim() }));
    if (!plan.flagshipSteps && stepChanges.length) patch.steps = stepChanges;
    // C4 task 1: a new offer has no price yet (Set your prices names it); its one line is its name until the owner writes one.
    const adding = newOffer.trim();
    if (adding.length >= 2) patch.addOffer = { name: adding, description: adding, pricingModel: 'project' };
    if (Object.keys(patch).length === 0 && takeOut.length === 0) { setProblem(t('business.nothingChanged')); return; }
    setBusy(true);
    setProblem(null);
    try {
      // The engine takes out one offer per change: each one first, then the rest of the change.
      let current = plan;
      for (const id of takeOut) current = (await client.request('venture.blueprint.update', { patch: { removeOffer: { id } }, basedOn: { blueprintId: current.id, digest: current.digest } })).blueprint;
      if (Object.keys(patch).length > 0) await client.request('venture.blueprint.update', { patch, basedOn: { blueprintId: current.id, digest: current.digest } });
      await quoteAgain(client);
      onDone();
    } catch (error) {
      setProblem(t('business.saveFailed', { message: messageOf(error) }));
      setBusy(false);
    }
  }

  return (
    <form className={s.form} onSubmit={(event) => void save(event)}>
      <Select label={t('business.country')} id={countryId} value={countryCode} onChange={event => setCountryChoice(event.currentTarget.value)} hint={countryCode !== initialCountry ? t('business.countryChange') : undefined}>
          {(countries.data ?? []).map(country => <option key={country.code} value={country.code}>{country.name}</option>)}
      </Select>
      <Field label={t('business.fieldName')} value={name} maxLength={60} onChange={(event) => setName(event.currentTarget.value)} />
      <Field label={t('business.fieldOneLiner')} value={oneLiner} maxLength={160} onChange={(event) => setOneLiner(event.currentTarget.value)} />
      <Field multiline label={t('business.fieldCustomer')} value={customer} maxLength={200} rows={2} onChange={(event) => setCustomer(event.currentTarget.value)} />
      <Field multiline label={t('business.approach')} value={approach} minLength={10} maxLength={1600} rows={5} onChange={event => setApproach(event.currentTarget.value)} />
      {/* C4 task 1: the offers; one the owner added can be taken out (the plan's own stay), and a new one added. */}
      <fieldset className={cx(fields.field, s.editGroup)}>
        <legend className={fields.label}>{t('business.offers')}</legend>
        <ul className={s.editOffers}>
          {plan.offers.map((offer, index) => (
            <li key={offer.id}>
              {offer.addedByOwner ? (
                <label>
                  <input type="checkbox" checked={!takeOut.includes(offer.id)}
                    onChange={(event) => { const keep = event.currentTarget.checked; setTakeOut((was) => (keep ? was.filter((id) => id !== offer.id) : [...was, offer.id])); }} />
                  {' '}{offer.name.value}
                </label>
              ) : <span>{offer.name.value}</span>}
              {!takeOut.includes(offer.id) && <>
                <Field label={t('business.offerName', { number: index + 1 })} value={offers[index]!.name} required minLength={2} maxLength={60}
                  onChange={event => { const name = event.currentTarget.value; setOffers(was => was.map(item => item.id === offer.id ? { ...item, name } : item)); }} />
                <Field label={t('business.offerDescription', { number: index + 1 })} value={offers[index]!.description} required minLength={2} maxLength={200}
                  onChange={event => { const description = event.currentTarget.value; setOffers(was => was.map(item => item.id === offer.id ? { ...item, description } : item)); }} />
              </>}
            </li>
          ))}
        </ul>
      </fieldset>
      <Field label={t('business.addOffer')} value={newOffer} maxLength={60} onChange={(event) => setNewOffer(event.currentTarget.value)} />
      {!plan.flagshipSteps && <fieldset className={cx(fields.field, s.editGroup)}>
        <legend className={fields.label}>{t('business.steps')}</legend>
        <p className={s.note}>{t('business.editStepsHint')}</p>
        {steps.map((step, index) => <Field key={step.id} label={t('business.stepTitle', { number: index + 1 })} value={step.title} required minLength={2} maxLength={160}
          onChange={event => { const title = event.currentTarget.value; setSteps(was => was.map(item => item.id === step.id ? { ...item, title } : item)); }} />)}
      </fieldset>}
      {problem && <p className={s.problem} role="alert">{problem}</p>}
      <div className={s.buttons}>
        <Button onClick={onCancel}>{t('business.cancel')}</Button>
        <Button variant="primary" type="submit" disabled={busy}>{t('business.save')}</Button>
      </div>
    </form>
  );
}
