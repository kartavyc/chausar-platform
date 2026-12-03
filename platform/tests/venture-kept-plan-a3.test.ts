import { validateSuggestOutput, planChanges } from '../runtime/venture/core/suggest.ts';
// One-shot A3 (S1 in the W6 hands-on report): the AI-written plan is the plan that is kept. Through the real engine and
// the owner's connected AI: About you reads the owner's words, the card shows its offers and the name the owner kept,
// and "Keep this plan" makes the business and its first plan from exactly that card. The plan page (venture.blueprint.get),
// the business (venture.get) and Today (venture.queue.list) then show that name and those offers, labelled as the AI's
// words, and none of the field template's offers.
import test from 'node:test';
import assert from 'node:assert/strict';
import { FAMILIES } from '../runtime/venture/core/families.ts';
import { engineFor, connectPair, PASSPHRASE } from './fixtures/venture/compose-unit/harness.ts';
import { anthropicEntry } from './fixtures/venture/compose-unit/plans.ts';

const WORDS = 'I run a small weekend photography studio in Pune. Birthday parties, product photos for shops, and a monthly plan for shops.';
const AI = {
  familyId: 'creative',
  offers: [
    { name: 'Birthday party photography', line: 'Candid photos of the party, edited and shared.' },
    { name: 'Shop product photos', line: 'Clean photos of what a shop sells.' },
    { name: 'Monthly photo support', line: 'Fresh photos for a shop every month.' },
  ],
  countryCode: 'IN', evidence: 'studio in Pune',
  oneLiner: 'Build my photography practice around weekend shoots.',
  customer: 'Local families and independent shops.',
};
const NAME = 'Pune Frames Studio';

test('keeps the owner purpose and audience instead of replacing them with the field template', async t => {
  const { engine } = await engineFor(t);
  await engine.request('workspace.create', { name: NAME, passphrase: PASSPHRASE, pack: 'services' });
  await engine.request('venture.create', { idea: 'I want to manage content and sponsorships for an influencer.', countryCode: 'IN' });
  await interview(engine);
  const shown = { name: 'Creator manager', by: 'template', offers: [{ name: 'Brand partnerships', line: 'Manage sponsorship briefs and deliverables.' }],
    oneLiner: 'Manage content, collaborations and brand deals for an influencer.', customer: 'An independent creator and their brand partners.' };
  const { blueprint } = await engine.request('venture.blueprint.draft', { useTemplate: true, shown }) as any;
  assert.equal(blueprint.oneLiner.value, shown.oneLiner);
  assert.equal(blueprint.customer.value, shown.customer);
  assert.equal(blueprint.customer.by, 'owner');
  assert.equal(blueprint.status, 'draft');
  assert.equal(blueprint.offers[0].pricing.unitPriceMinor, null);
  const first = blueprint.deliverySteps[0];
  const changed = await engine.request('venture.blueprint.update', {
    basedOn: { blueprintId: blueprint.id, digest: blueprint.digest },
    patch: { steps: [{ id: first.id, title: 'Collect the creator goals and brand briefs' }] },
  }) as any;
  assert.equal(changed.blueprint.deliverySteps[0].title.value, 'Collect the creator goals and brand briefs');
  assert.equal(changed.blueprint.deliverySteps[0].doneBy, first.doneBy);
  assert.equal(changed.blueprint.deliverySteps[0].capability, first.capability);
  await assert.rejects(engine.request('venture.blueprint.update', { patch: { steps: [{ id: first.id, title: 'Publish automatically', doneBy: 'agent' }] } }), { code: 'INVALID_VENTURE_REQUEST' });
});

/** The template interview answered as the first run answers it (places/onboarding/flow.ts answerFor). */
async function interview(engine: { request(method: string, payload?: unknown): Promise<any> }) {
  let view = await engine.request('venture.interview.next', { useTemplate: true });
  const asked = new Set<string>();
  for (let guard = 0; guard < 12; guard++) {
    const question = view.interview.questions.find((q: any) => q.answer === null && !asked.has(q.id));
    if (!question) break;
    asked.add(question.id);
    const answer = question.id === 'q_pricing_model' ? { choiceId: question.choices[0].id }
      : question.id === 'q_tax' ? { yes: false, assumed: true }
        : question.id === 'q_tax_rate' ? { rate: question.prefill }
          : { skipped: true };
    view = await engine.request('venture.interview.answer', { questionId: question.id, answer });
  }
}

test('A3 S1: Keep this plan keeps the AI card: its name and offers reach the plan page, the business and Today', async t => {
  const { engine } = await engineFor(t, { responses: [anthropicEntry('decide', AI, [WORDS, 'familyId', 'untrusted'])] });
  await connectPair(engine);
  const read = await engine.request('venture.about.read', { text: WORDS }) as any;
  assert.equal(read.source, 'ai');
  assert.deepEqual(read.offers, AI.offers);
  // The card the owner saw: the AI's offers, and the name they kept.
  const card = { name: NAME, by: 'model', callId: read.callId, oneLiner: read.oneLiner, customer: read.customer, offers: read.offers.map((offer: any) => ({ name: offer.name, line: offer.line })) };

  await engine.request('workspace.create', { name: NAME, passphrase: PASSPHRASE, pack: 'services' });
  await engine.request('venture.create', { idea: read.idea, countryCode: 'IN', workingName: NAME });
  await interview(engine);
  await engine.request('venture.blueprint.draft', { useTemplate: true, shown: card });

  // The plan page.
  const plan = (await engine.request('venture.blueprint.get', {}) as any).blueprint;
  assert.equal(plan.name.value, NAME);
  assert.deepEqual(plan.customer, { value: AI.customer, label: 'assumption', by: 'model' });
  assert.equal(plan.oneLiner.value, AI.oneLiner);
  assert.deepEqual(plan.offers.map((offer: any) => offer.name.value), AI.offers.map(offer => offer.name), 'exactly the card offers, in order');
  assert.equal(plan.source, 'model', 'labelled as the AI\'s words, not "Written from built-in templates"');
  const template = FAMILIES.find(family => family.id === 'creative')!.offers.map(offer => offer.name);
  for (const offer of plan.offers) assert.ok(!template.includes(offer.name.value), `${offer.name.value} is not a template offer`);
  assert.ok(!JSON.stringify(plan).includes('Creative studio'), 'the field name is not the plan\'s name');

  // The business.
  const business = await engine.request('venture.get', {}) as any;
  assert.equal(business.venture.workingName, NAME);

  // Today: the plan waits for the owner under that name.
  const today = await engine.request('venture.queue.list', {}) as any;
  const row = today.rows.find((item: any) => item.kind === 'plan');
  assert.ok(row, 'the kept plan waits on Today');
  assert.equal(row.title, 'Your plan is ready. Read it.');
  assert.equal(row.businessName, NAME);
});


test('a creator can keep a discovery draft before deciding what to sell, without invented template offers', async t => {
  const { engine } = await engineFor(t);
  await engine.request('workspace.create', { name: 'My creator plan', passphrase: PASSPHRASE, pack: 'services' });
  await engine.request('venture.create', { idea: 'I am a creator focusing on my content and audience before choosing revenue streams.', countryCode: 'IN' });
  await interview(engine);
  const { blueprint } = await engine.request('venture.blueprint.draft', { useTemplate: true, shown: {
    name: 'My creator plan', by: 'template', offers: [], approach: 'Review stream retention each week and test a stronger opening using the existing schedule.', oneLiner: 'Build a sustainable content workflow.', customer: 'My own audience.',
  } }) as any;
  assert.deepEqual(blueprint.offers, []);
  assert.match(blueprint.approach.value, /stream retention/);
  const revised = await engine.request('venture.blueprint.update', { patch: { approach: 'Protect streaming time. Review one existing stream and choose a focused retention experiment.' } }) as any;
  assert.match(revised.blueprint.approach.value, /Protect streaming time/);
  assert.equal(revised.blueprint.approach.by, 'owner');
  const suggested = validateSuggestOutput({ oneLiner: blueprint.oneLiner.value, customer: blueprint.customer.value, approach: 'Use the existing stream schedule to test a clearer opening and review retention together.', addOffers: [] }, blueprint, []);
  assert.match(planChanges(blueprint, suggested).patch.approach!, /existing stream/);
  const view = await engine.request('venture.queue.view', { kind: 'plan', id: revised.blueprint.id }) as any;
  assert.ok(JSON.stringify(view).includes('Protect streaming time'));
  assert.equal(blueprint.oneLiner.value, 'Build a sustainable content workflow.');
  assert.equal(blueprint.status, 'draft');
});
