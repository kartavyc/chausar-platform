import { FakeClientAiDefault, fakeClientAiConsent } from './fake-client-ai-consent';
import { ownerError } from './owner-errors';
import { INTERNAL_LINE_CODES, refusalTravel } from '../../../../platform/runtime/owner-flag';
import { shownLine } from '../../../../platform/runtime/venture/core/shown-line';
import { QUEUE_FIXED_WORDS } from '../../../../platform/runtime/venture/views/queue-words';
import { fakePlanView } from './fake-plan-view';
import type { QueueItemView, WayToEarnLite } from './types';
import { rejectFakeAgentApproval } from './fake-agent-approval';
import { FakeAgentSettings } from './fake-agent-settings';
import { FakePacks } from './fake-packs';
import { FakePreferences, PREFERENCE_METHODS } from './fake-preferences';
import { FakeWorkProgress } from './fake-work-progress';
import {withSellerCards} from './fake-seller-cards';
import {percentBps} from '../../../../platform/runtime/venture/money/rate-core';
import {fakeYoutubeForIdea,fakeYoutubePlan} from './fake-youtube-plan';
import { fakeCaPlan, fakeCaForIdea } from './fake-ca-plan';
/**
 * The fake engine for `npm run dev:ui` and for tests. It answers the same methods with the same shapes and keeps the
 * same rules the real engine keeps: decide once, refuse a stale digest and hand back the new version, refuse an
 * approval before the draft was viewed (VIEW_FIRST), refuse loosening an always-ask step (GATE_FLOOR), refuse
 * opening a passphrase business without it. Figures are fixed sample text; nothing is computed for display.
 */

import { AGENTS, BOOKS, BUSINESSES, CLIENTS, CONNECTORS, EVIDENCE, JOURNAL, QUEUE, RECEIPTS, RUNS, SPEND, SPEND_MICROS } from './fixtures';
import { countryProfile } from '../../../../platform/runtime/venture/core/countries';
import { familyOf, isFamilyId } from '../../../../platform/runtime/venture/core/families';
import { clientPhone, PHONE_REFUSED } from '../../../../platform/runtime/venture/clients/phone';
import { COUNTRIES, CUSTODY_ERROR_WORDS, NEW_BUSINESS_ROWS, SAMPLE_MOVE_CODE, SAMPLE_PASSPHRASE, SAMPLE_RECOVERY_CODE, SERVICE_LABELS, type FakeBusiness } from './fixtures';
import { UNIT_CHOICE_LINE, isOfferUnit, modelOfUnit } from '../../../../platform/runtime/venture/core/offer-units';
import { fakeOrderAgents } from './fake-order-agents';
import type { BackupLite, BlueprintViewLite, InterviewAnswer, KeptShownLite, OfferLite, InterviewQuestionLite, ServiceType, WorkspaceCreated } from './types';
import { createStatusStore } from './client';
import { fakeRunReceipt } from './fake-model-receipt';
import { fakeCountrySuggestion } from './fake-country';
import { FakeFirstRun, FIRST_RUN_METHODS, type AboutCallLite } from './fake-first-run';
import type { ModelStatusLite, MotionPreferenceLite, WorkKindLite } from './types';
import { fakeOwnPlanLead } from './fake-own-plan';
import { QUEUE_VIEWS } from './fixtures';
import { FakeBusinessDesk, SAMPLE_MOVE_FORMAT } from './fake-business';
import { FakeUpdates } from './fake-updates';
import { FakeWorkDesk } from './fake-work';
import { FakeMoney } from './fake-money';
import { FakeExtrasDesk } from './fake-extras';
import { FakeFindCustomersDesk } from './fake-find-customers';
import { EARLIER_DEFAULT, EARLIER_MAX, earlierList } from '../../../../platform/runtime/venture/journal/earlier-list';
import { MAP_PLACES_ONLY, planHasPlaces } from '../../../../platform/runtime/venture/customers/find-brief';
// 4Z3: which currency leads spend, as the engine's money/spend.ts.
import { rupeesAt, rupeesLead, spendLead, spendSettings } from './fake-lead';
import { FakePostingDesk } from './fake-posting';
import { FakePracticeDesk } from './fake-practice';
import { FakeBankDesk } from './fake-bank';
import { FakeWiringDesk } from './fake-wiring';
import { FakeAgentsDesk } from './fake-agents';
// W6 6G2: retiring an agent, the Retired shelf and Bring back.
import { FakeRetireDesk } from './fake-retire';
// W6 6H1: mini apps and their bridge (fake-apps.ts).
import { FakeAppsDesk } from './fake-apps';
import { FakeLayoutDesk } from './fake-layout';
import { FakeFindDesk } from './fake-find';
import { FakeChiefDesk } from './fake-chief';
import { FakeNetworkDesk } from './fake-network';
import { FakeNotifyDesk } from './fake-notify';
import { FakeW4Desk } from './fake-w4';
// Ink v2 wave 5 (package 5-0): every playbook's desk, and the kit's methods (5A1 to 5A6).
import { FakePlaybooksDesk } from './fake-playbooks';
import { FakeKitChainDesk } from './fake-kit-chain';
import { FakeKitSalesDesk } from './fake-kit-sales';
import { FakeKitRulesDesk } from './fake-kit-rules';
import { FakeKitMediaDesk } from './fake-kit-media';
import { FakeKitReportDesk } from './fake-kit-report';
import { FakeKitConnectDesk } from './fake-kit-connect';
import { FakeWebPeopleDesk } from './fake-web-people';
// Wave 6 (6G3, 6G4): the CRM and dated memory (fake-crm.ts, fake-memory.ts).
import { FakeCrmDesk } from './fake-crm';
import { FakeMemoryDesk } from './fake-memory';
// Wave 6 (6I1): push-to-talk (fake-talk.ts).
import { FakeTalkDesk } from './fake-talk';
// Wave 6 (6J2): feedback, the opt-in report with its preview (fake-feedback.ts).
import { FakeFeedbackDesk } from './fake-feedback';
import { AUTO_LOCKED_WORDS } from './fake-4j22a';
import { fakeWays } from './fake-start';
import { fakeKitForIdea, fakeKitPlan } from './fake-kit-plans';
import PLAYBOOK_PICKS from './fixtures-playbook-picks.json';
import { classifiedBy, type PlaybookPicks } from '../../../../platform/runtime/venture/core/service-keywords';
import { fakeSocialForIdea, fakeSocialPlan } from './fake-social-plan';
import { fakeSocialRevisionDueRows } from './fake-social-revision-due';
import { withTruth } from './fake-setup';
import { fakeLaunchAdvance, fakeLaunchStatus, type LaunchFacts } from './fake-launch';
import { FakeRulesAttest } from './fake-rules-attest';
import type { ComplianceLite } from './types';
import type { TeamListView } from './types';
import { SIDE_WORK_ANSWERS, complianceOf, complianceSized, professionCompliance, readSizeFor, type ProfessionCompliance } from '../../../../platform/runtime/venture/core/compliance-data';
import type { SizeAnswers } from '../../../../platform/runtime/venture/core/business-size';
import { HARD_STOP_WORDS } from '../../../../platform/runtime/venture/policy/hard-stops';
import { COUNTRY_TIME_ZONES } from '../../../../platform/runtime/venture/local-day-data';
/** The business's own calendar day (as the engine's local-day.ts reads it from the country's time zone). */
const localDayAt = (instant: string, country: { code: string }) => new Intl.DateTimeFormat('en-CA', { timeZone: COUNTRY_TIME_ZONES[country.code] ?? 'UTC', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(instant));
import { withPriceGuide } from './fake-price-ranges';
import { createFakeBackground, type FakeBackgroundStart } from './fake-background';
import { introLine } from '../../../../platform/runtime/venture/agents/intro-core';
import type { DeliveryLite, InvoiceLite, OrderLite, ReceiptLite } from './types';
import { EngineError, type HostedMeLite, type AgentView, type ClientLite, type EngineClient, type EvidenceItem, type MethodName, type ParamsOf, type Posture, type QueueAction, type QueueActionId, type QueueDecision, type QueueRow, type ResultOf, type RunDetail, type VentureRunEvent, type RunStopReason } from './types';

const clone = <T>(value: T): T => structuredClone(value);

/** FNV-1a over canonical JSON: enough for a fake digest. The real engine uses sha256. */
export function digestOf(value: unknown): string {
  const text = JSON.stringify(value, (_k, v: unknown) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v as Record<string, unknown>).sort(([a], [b]) => a.localeCompare(b))) : v));
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) { hash ^= text.charCodeAt(i); hash = Math.imul(hash, 0x01000193) >>> 0; }
  return hash.toString(16).padStart(8, '0');
}

const DONE_LINES: Partial<Record<QueueAction['id'], string>> = {
  approve: 'Approved', deny: 'Denied', later: 'Moved to later', answer: 'Answered', 'send-to-ca': 'Sent to your CA',
  issue: 'Issued', connect: 'Opened Connections', 'set-prices': 'Opened prices', keep: 'Kept on this computer', 'run-again': 'Started again',
};
const RECEIPTED = new Set(['price', 'quote', 'invoice']);

/** C7: the version the fake runs as (package.json). */
export const FAKE_VERSION = '0.1.0-preview.1';

export interface FakeOptions {
  /** C5 task 19: how big the open business is, for the store-size line. */
  storeBytes?: number;
  /** C7: the version this computer last saw What's new for; left out, the running one (a fresh install shows nothing). */
  seenVersion?: string;
  /** An opt-in synthetic UI example, never evidence of a live model run. */
  agentProgress?: boolean;
  /** C5 task 1: the demo team has not met its agents yet, so Team introduces each once. */
  newTeam?: boolean;
  latencyMs?: number; now?: () => string;
  /** A computer with no business yet and no vault open: the first run. */
  fresh?: boolean;
  /** false: this computer has no protected storage, so a new vault needs a passphrase (DEVICE_KEYS_UNAVAILABLE). */
  deviceKeys?: boolean;
  /** Answer as the hosted web server does: server custody, no folder, the recovery code always shown once. */
  hosted?: boolean;
  /** The queue to start with, in place of the sample QUEUE (for example [] for "Nothing needs you."). */
  queue?: Omit<QueueRow, 'digest'>[];
  /** The businesses on this computer start closed: none is open (Welcome back). `?closed` in the dev page's address. */
  closed?: boolean;
  /** Keep only these sample businesses on this computer, by id (for example ['lumen']). */
  only?: string[];
  /** These sample businesses have lost this computer's key: only the recovery code opens them (for example ['ledgerline']). */
  keyMissing?: string[];
  /**
   * W4 4E4: the pipeline's sample is dated so a follow-up is late, two replies wait and a call just ended (the mailbox
   * and the calendar set): Today shows its follow-up, reply and notes cards. `?due` in the dev page's address.
   */
  pipelineDue?: boolean;
  /**
   * W4 4J21: the open business is a temporary one on the hosted app (4J23), started without an account: 'temporary', or
   * 'ending' in its last day. It answers as the hosted server does. `?trial` or `?trial-ending` in the dev page's address.
   */
  trial?: 'temporary' | 'ending';
  /**
   * One-shot A5: answer as the installed desktop app's start at login and keep running (fake-background.ts), so the
   * client has getBackground and setBackground. `?installed` in the dev page's address (a computer not asked yet).
   */
  background?: FakeBackgroundStart;
  /** One-shot C3 task 9: how long each step of long work takes here; the fake's latency if left out. */
  workDelayMs?: number;
  /** One-shot C3: the app's animations preference on this computer at start (fake-preferences.ts); 'system' if left out. */
  motion?: MotionPreferenceLite;
}

/** A business on this computer, as the fake keeps it. `passphrase` only for one locked with a passphrase (sample only). */
interface HeldBusiness extends FakeBusiness { recovery: 'made' | 'not-made'; passphrase?: string | undefined }
interface HeldVenture { originalCountry?: ReturnType<typeof countryProfile>; workingName: string; serviceType: ServiceType | null; idea: string; countryCode: string; launchStage?: string }
/** Answered with no vault open, as the engine answers them before its vault check (CUSTODY_PRE_VAULT_METHODS too). */
/** The long methods and the job each is (platform/runtime/work-progress.ts). */
const FAKE_WORK: Readonly<Record<string, WorkKindLite>> = {
  'venture.about.read': 'about', 'venture.ai.tools': 'ai-tools', 'venture.simulation.run': 'rehearse', 'venture.improve.run': 'improve', 'venture.build.brief': 'brief',
  'venture.goals.suggest': 'goal-suggest', 'venture.drills.run': 'drills', 'workspace.backups.restore': 'restore', 'workspace.transfer.import': 'move-in', 'venture.network.import': 'import',
};
const BEFORE_VAULT = new Set([
  'workspace.status', 'workspace.list', 'workspace.open', 'workspace.create', 'workspace.lock', 'venture.countries', 'venture.preview',
  'app.preferences.get', 'app.preferences.set',
  'venture.country.suggest',
  'workspace.recover', 'workspace.restore', 'workspace.transfer.import', 'workspace.backups.list',
  // One-shot C4 task 38: a move file's name and day, read with its code before moving it here.
  'workspace.transfer.peek',
  // Ink v2 wave 4 (4J8): the Start gallery's ways to earn, a pre-vault method on the engine too.
  'venture.playbooks.list',
  // W6 6C6: the profession's rules, shown when onboarding picks it, before any vault exists.
  'venture.compliance.get',
  // C7: What's new, once per version, answered by the engine before any vault.
  'whatsNew.get', 'whatsNew.seen',
]);
/** The recovery codes the sample opens with: the one made at creation and the one Keep this business makes. */
const SAMPLE_CODES = new Set([SAMPLE_RECOVERY_CODE, 'R4KD9QXM2HTW7PLB3NCF6YJV']);
/** TRANSFER.maxTextChars in workspace-custody-contracts.ts. */
const MOVE_MAX_CHARS = 1_900_000;
const UNLOCK_FAILED = 'Unable to unlock vault. Check your credential or restore a valid backup.';
const NO_KEYRING = 'This computer has no keyring Chausar can use, so Chausar asks for a passphrase.';
const NOT_ONBOARDING = Symbol('not onboarding');
/** A flag in the dev page's address, such as ?fresh. Never true in tests, which have no query. */
function devAsks(flag: string): boolean {
  try { return typeof location !== 'undefined' && new URLSearchParams(location.search).has(flag); } catch { return false; }
}

/**
 * The engine's classifyIdea (core/service-types.ts): the playbook the idea picks gives its service type, else the
 * keywords. One shared function (core/service-keywords.ts classifiedBy) over the fixture of the registry's phrases.
 */
function classify(idea: string): ServiceType {
  return classifiedBy(idea, PLAYBOOK_PICKS as PlaybookPicks[]);
}

/**
 * The queue in the engine's order (views/queue.ts): the plan, price and setup rows lead, plan first, whatever their
 * times; then every other row oldest first; locked businesses last.
 */
const LEAD_RANK: Partial<Record<QueueRow['kind'], number>> = { plan: 0, price: 0, setup: 1 };
const queueGroup = (row: QueueRow) => (row.kind === 'locked' ? 2 : row.kind in LEAD_RANK ? 0 : 1);
export const queueOrder = (a: QueueRow, b: QueueRow) => queueGroup(a) - queueGroup(b)
  || (queueGroup(a) === 0 ? (LEAD_RANK[a.kind] ?? 0) - (LEAD_RANK[b.kind] ?? 0) : 0)
  || (a.kind === 'locked' ? 0 : a.createdAt.localeCompare(b.createdAt));

export class FakeEngine {
  /** W6 6C1, 6C2, 6C7: the tools' own sign-in, About you and what the business needs (fake-first-run.ts). */
  readonly firstRun = new FakeFirstRun({
    hosted: () => this.hosted,
    aiStatus: () => this.desk.request('venture.ai.status', {}) as ModelStatusLite,
    venture: () => {
      const venture = this.open ? this.ventures.get(this.current) : undefined;
      if (!venture) return null;
      const owner = this.answerNow('venture.owner.get', {}) as { familyId?: string; needs?: string[]; way?: { customer: string; reach: string } };
      return {
        idea: venture.idea, country: countryProfile(venture.countryCode), familyId: owner.familyId ?? null, needs: owner.needs ?? [], leadSources: this.findCustomers.leadSources(owner.way),
        // As find-target.ts mapNoteOf: the one line when the kept way's customers are not places on a map.
        mapNote: planHasPlaces(owner.way) === false ? MAP_PLACES_ONLY : null,
      };
    },
    countries: COUNTRIES,
    classify,
    planLabels: Object.values(SERVICE_LABELS),
  });
  /** One-shot C3 task 9: the long methods' steps, and the ones running now (a job's own answer comes through request). */
  private readonly workSteps: FakeWorkProgress;
  private readonly inWork = new Set<string>();
  /** One-shot C3: the app's own preferences, before any business (app.preferences.*). */
  private preferences = new FakePreferences();
  private readonly packs = new FakePacks({ current: () => this.current, exists: () => this.ventures.has(this.current), changed: () => this.emit({ type: 'queue.changed', businessId: this.current, at: this.now() }) });
  private readonly agentSettings = new FakeAgentSettings({ current: () => this.current, exists: () => this.ventures.has(this.current), agents: () => (this.agents[this.current] ?? []).filter(agent => agent.kind !== 'code').map(({ id, name }) => ({ id, name })), changed: () => this.emit({ type: 'queue.changed', businessId: this.current, at: this.now() }) });
  private rows: QueueRow[];
  private decided = new Set<string>();
  /** C5 task 20: what the owner last decided, for the next backup's label. */
  private lastDecided: string | null = null;
  private runs: RunDetail[];
  private agents: Record<string, AgentView[]>;
  private clients: Record<string, ClientLite[]>;
  private evidence: EvidenceItem[];
  /** The action journal; Resolve settles an unknown outcome in it, in the engine's words. */
  private journal = clone(JOURNAL);
  private clientSeq = 1;
  private current = 'lumen';
  private scheduledSession = 0;
  private receiptSeq = 421;
  private seq = 40;
  private listeners = new Set<(event: VentureRunEvent) => void>();
  private readonly latencyMs: number;
  private readonly now: () => string;
  // Onboarding: the businesses on this computer, whether a vault is open, and each new business's interview.
  private businesses: HeldBusiness[];
  private ventures = new Map<string, HeldVenture>();
  /** A1 final check: each business's About you read calls, handed over at venture.create (core/blueprint.ts aboutReadCalled). */
  private aiReads = new Map<string, AboutCallLite[]>();
  private interviews = new Map<string, InterviewQuestionLite[]>();
  private open = true;
  private closedByOwner = false;
  private readonly deviceKeys: boolean;
  private readonly hosted: boolean;
  private readonly trial: 'temporary' | 'ending' | null;
  /** A5: the sample computer's start at login, when this fake answers as the installed app. */
  readonly background: ReturnType<typeof createFakeBackground> | null;
  /** Your AI, plan and prices, website build: fake-business.ts. */
  private readonly desk: FakeBusinessDesk;
  // C5 task 33: the rehearsal is a build with no release key (fake-updates.ts).
  private readonly updates = new FakeUpdates();
  /** Orders, delivery runs, invoices and client files: fake-work.ts. */
  private readonly work: FakeWorkDesk;
  /** Invoices and payments, the books' open invoices: fake-money.ts. Public so a test can change a draft (money.touch). */
  readonly money: FakeMoney;
  /** Money at a glance, tax working, spend settings, the CA page, leads, bank imports, site edits, links: fake-extras.ts. */
  private readonly extras: FakeExtrasDesk;
  /** Finding customers, for every business: the view, the owner's own start and a search's run once approved: fake-find-customers.ts. */
  private readonly findCustomers: FakeFindCustomersDesk;
  /**
   * Ink v2 wave 2: posting and the client's answer (fake-posting.ts), practice and the judge (fake-practice.ts), bank
   * statements in the books (fake-bank.ts), and transcripts, the calendar file and platform rules (fake-wiring.ts).
   */
  private readonly posting: FakePostingDesk;
  private readonly practice: FakePracticeDesk;
  private readonly bank: FakeBankDesk;
  private readonly wiring: FakeWiringDesk;
  /**
   * Ink v2 wave 4 (registered empty by package 4-0; each U package fills its own): agent chat and notes
   * (fake-agents.ts), Chats (fake-chief.ts), the network and the pipeline (fake-network.ts), notifications
   * (fake-notify.ts), and the rest (fake-w4.ts).
   */
  private readonly agentsDesk: FakeAgentsDesk;
  /** W6 6G2: who is retired, who took over their steps, and the Retired shelf. */
  private readonly retire: FakeRetireDesk = new FakeRetireDesk({
    current: () => this.current, now: () => this.now(), hosted: () => this.hosted, digest: digestOf,
    agents: () => this.agents[this.current] ?? [], ask: (method, p) => this.answerNow(method, p), runs: () => this.runs,
    rows: () => this.rows.filter((row) => !this.decided.has(row.id)),
  });
  /** W6 6H3: each place's layout as data; public so tests and the demo can act as the owner's AI (ai(), go()). */
  readonly layoutDesk: FakeLayoutDesk = new FakeLayoutDesk({ current: () => this.current, now: () => this.now(), changed: () => this.emit({ type: 'queue.changed', businessId: this.current, at: this.now() }) });
  private readonly chief: FakeChiefDesk;
  /** C2: the command bar's find over the fake's own lists and Chats (fake-find.ts). */
  private readonly findDesk = new FakeFindDesk({
    current: () => this.current,
    read: (method, params) => this.request(method, params),
    chats: () => this.chief.searchable(),
  });
  /** W6 6H1: mini apps, their grants, versions, pins, notes and calculator receipts. */
  private readonly apps: FakeAppsDesk;
  private readonly network: FakeNetworkDesk;
  private readonly notify: FakeNotifyDesk;
  private readonly w4: FakeW4Desk;
  /** Tests (A2): a native AI job went quiet and the watchdog stopped it, as agent-runtime/runner.ts does. */
  quietStop(runId: string): void { this.w4.quietStop(runId); }
  /** Tests (A2 second review): a native AI job ran past its time limit and the watchdog stopped it. */
  timeStop(runId: string): void { this.w4.timeStop(runId); }
  /** Tests (A3, S3): the owner's AI call in Chats fails from now on (null turns it off), as chief/answer.ts meets it. */
  chatAiFails(failure: { reason: string | null } | null): void { this.chief.failAi(failure); }
  /** C1 task 13: what Codex lists as its models here (`codex debug models`), or null for no list. */
  codexModels(list: string[] | null): void { this.agentSettings.setCodexModels(list); }
  /** C5 task 5: Chats answers as with no AI connected. */
  chatWithoutAi(on = true): void { this.chief.withoutAi(on); }
  /** Tests (A3, S2): one of the open business's drafts as a run left it (a failed check, for one). */
  reviseDelivery(runId: string, change: (run: DeliveryLite) => DeliveryLite): DeliveryLite { return this.work.reviseRun(this.current, runId, change); }
  /**
   * Ink v2 wave 5 (registered by package 5-0; each package fills its own file): every playbook's desk
   * (fake-playbooks.ts, one fake-<id>.ts each), and the kit's methods: the chain (fake-kit-chain.ts, 5A1), sales
   * (fake-kit-sales.ts, 5A2), ideas (fake-kit-rules.ts, 5A3), media (fake-kit-media.ts, 5A4), reports
   * (fake-kit-report.ts, 5A5) and the shared connectors (fake-kit-connect.ts, 5A6).
   */
  private readonly w5: readonly { handles(method: string): boolean; request(method: string, p: Record<string, unknown>): unknown }[];

  /** C7: the running version, as package.json names it, and the version this computer last saw What's new for. */
  readonly version = FAKE_VERSION;
  private seenVersion: string;
  constructor(options: FakeOptions = {}) {
    this.seenVersion = options.seenVersion ?? FAKE_VERSION;
    // `npm run dev:ui` can show the first run: add ?fresh to the address (and ?no-keys for a computer without
    // protected storage). Tests pass the options instead.
    const fresh = options.fresh ?? devAsks('fresh');
    this.rows = (options.queue ?? QUEUE).map((seed) => ({ ...clone(seed), digest: digestOf(seed) }));
    this.runs = clone(RUNS);
    if(options.agentProgress ?? devAsks('agent-progress')) {
      const sample=this.runs.find(run=>run.runId==='31');
      if(sample){sample.progress='indeterminate';sample.steps=[];sample.agentProgress={model:'Synthetic example',messages:[{id:'sample-message',text:'Synthetic example: I am checking the supplied brief.',label:'model-estimate'}],tools:[{id:'sample-tool',name:'read_order',status:'running'}]};}
    }
    this.agents = clone(AGENTS);
    for (const [business, list] of Object.entries(this.agents)) this.metAgents[business] = new Set(options.newTeam ? [] : list.map((agent) => agent.id));
    this.clients = clone(CLIENTS);
    this.evidence = clone(EVIDENCE);
    this.latencyMs = options.latencyMs ?? 0;
    this.workSteps = new FakeWorkProgress((event) => this.emit(event), () => this.now(), () => (this.open ? this.current : ''), options.workDelayMs ?? this.latencyMs);
    // `?motion-off` in the dev page's address: the owner turned animations off (the walk's --motion=off).
    this.preferences = new FakePreferences(options.motion ?? (devAsks('motion-off') ? 'off' : 'system'));
    this.now = options.now ?? (() => new Date().toISOString());
    this.businesses = BUSINESSES.filter((b) => !options.only || options.only.includes(b.id)).map((b): HeldBusiness => ({
      ...clone(b), recovery: 'made',
      ...(options.keyMissing?.includes(b.id) ? { opens: 'key-missing' as const } : {}),
      ...(b.opens === 'needs-passphrase' ? { passphrase: SAMPLE_PASSPHRASE } : {}),
    }));
    for (const b of BUSINESSES) this.ventures.set(b.id, { workingName: b.name, serviceType: b.serviceType, idea: '', countryCode: 'IN' });
    this.deviceKeys = options.deviceKeys ?? !devAsks('no-keys');
    this.trial = options.trial ?? (devAsks('trial-ending') ? 'ending' : devAsks('trial') ? 'temporary' : null);
    this.background = options.background ? createFakeBackground(options.background) : devAsks('installed') ? createFakeBackground() : null;
    this.hosted = (options.hosted ?? false) || this.trial !== null;
    this.desk = new FakeBusinessDesk({
      quote: quote => this.network.rememberQuote(quote),
      country: id => countryProfile(this.ventures.get(id)?.countryCode ?? 'IN'),
      acceptCountry: (id, code) => {
        const venture = this.ventures.get(id);
        if (venture && venture.countryCode !== code) {
          venture.originalCountry ??= countryProfile(venture.countryCode);
          venture.countryCode = code;
        }
      },
      orders:()=>this.work.request('venture.order.list',{}) as OrderLite[],
      invoices: () => this.money.request('venture.invoice.list', {}) as InvoiceLite[],
      current: () => this.current, now: () => this.now(), receiptId: () => `R-0${this.receiptSeq++}`,
      businessName: (id) => this.businesses.find((b) => b.id === id)?.name ?? id,
      rows: () => this.rows, setRows: (rows) => { this.rows = rows; }, digest: digestOf,
      settle: (id) => { this.decided.add(id); }, emit: (event) => this.emit(event),
      business: (id) => this.businesses.find((b) => b.id === id) ?? null, deviceKeys: () => this.deviceKeys && !this.hosted, storeBytes: () => options.storeBytes ?? 4_300_000, lastDecided: () => this.lastDecided,
      // 4H2: the hosted app lists the command-line presets as unavailable (models/presets.ts availabilityOf).
      hosted: () => this.hosted,
      // W6 6C1: the sample Codex, once its own sign-in finished, can connect (models/cli-status.ts 'unverified').
      codexSignedIn: () => this.firstRun.codexSignedIn(),
      // Fix round 6: the main model an agent job runs on, from the business's AI settings.
      jobModel: (provider, codexCli) => this.agentSettings.jobModel(provider, codexCli),
      // Your AI's "This month" line, in the business's currency from the spend settings' rate.
      monthLine: (biz, micros, estimate) => this.extras.monthLine(biz, micros, estimate),
      // A3 (L1): the preset list words Codex from this look, as models/presets.ts availabilityOf does.
      codexLook: () => this.firstRun.codexLook(),
    }, { fresh });
    this.work = new FakeWorkDesk({
      careerSource:id=>{const desk=this.w5?.find((desk):desk is FakePlaybooksDesk=>desk instanceof FakePlaybooksDesk);if(!desk)throw new EngineError('CAREER_APPROVAL_REQUIRED','Create and approve this order exact rendered pack in the career desk.');return desk.careerSource(id);},
      formsSource:id=>{const desk=this.w5.find((desk):desk is FakePlaybooksDesk=>desk instanceof FakePlaybooksDesk)!;return desk.formsSource(id);},
      testingSource:id=>{const desk=this.w5.find((desk):desk is FakePlaybooksDesk=>desk instanceof FakePlaybooksDesk)!;return desk.testingSource(id);},
      r5Report:id=>{const desk=this.w5.find((desk):desk is FakePlaybooksDesk=>desk instanceof FakePlaybooksDesk)!;return desk.r5Report(this.desk.acceptedPlanFor(this.current)?.playbook?.id??'',id);},
      phoneReport:id=>{const desk=this.w5.find((desk):desk is FakePlaybooksDesk=>desk instanceof FakePlaybooksDesk)!;return desk.phoneReport(id);},
      devReport:id=>{const desk=this.w5.find((desk):desk is FakePlaybooksDesk=>desk instanceof FakePlaybooksDesk)!;return desk.devReport(id);},
      signoffBlock:run=>{const desk=this.w5?.find((desk):desk is FakePlaybooksDesk=>desk instanceof FakePlaybooksDesk);return desk?desk.signoffBlock(run):null;},
      vaBrief:(id,expected)=>{const desk=this.w5?.find((desk):desk is FakePlaybooksDesk=>desk instanceof FakePlaybooksDesk);if(!desk)throw new EngineError('APPROVAL_STALE','Approve the current client room brief and start this work again.');return desk.vaBrief(id,expected);},
      rows:()=>this.rows,setRows:rows=>{this.rows=rows;},
      hosted: () => this.hosted,
      fingerprint: digestOf, recruitDigest: digestOf,
      receipt:id=>this.findReceipt(id),
      current: () => this.current, now: () => this.now(), clients: () => this.clients[this.current] ?? [],
      checkClient: (p) => this.addClient(p, true),
      country:()=>{const country=this.ventureView()?.venture.country;if(!country)throw new EngineError('VENTURE_NOT_FOUND','Start a business first.');return country;},
      plan: () => this.desk.acceptedPlanFor(this.current),
      runs: () => this.runs, agentName: () => this.agents[this.current]?.[0]?.name ?? 'Agent', emit: (event) => this.emit(event),
      // 4J3: the invoices an order's stage steps read (read only when the order list is asked for, after money exists).
      invoices: () => this.money.request('venture.invoice.list', {}) as InvoiceLite[],
      ask: (method, params) => this.answerNow(method, params),
    }, { fresh });
    this.money = new FakeMoney({
      orderSnapshot: id => this.work.invoiceSnapshot(this.current, id),
      now: () => this.now(), business: () => this.current, clients: () => this.clients[this.current] ?? [],
      orders: () => this.work.request('venture.order.list', {}) as OrderLite[],
      changed: () => this.emit({ type: 'queue.changed', businessId: this.current, at: this.now() }),
      // 4J5: the credit note cards it puts on Today.
      rows: () => this.rows, setRows: (rows: QueueRow[]) => { this.rows = rows; }, digest: digestOf,
      // 4J20: the money views read the owner's rupee rate from the spend settings.
      ask: (method, p) => this.answerNow(method, p),
    });
    this.extras = new FakeExtrasDesk({
      ledger: () => this.money.ledger(), ask: (method, params) => this.answerNow(method, params),
      plan: () => this.desk.acceptedPlanFor(this.current) ?? this.desk.blueprintFor(this.current),
      draftText: id=>{const run=(this.work.request('venture.delivery.list',{}) as DeliveryLite[]).find(item=>item.id===id);return run?.editedText??run?.renderedText??null;},
      digest: digestOf,
      current: () => this.current, now: () => this.now(), businessName: (id) => this.businesses.find((b) => b.id === id)?.name ?? id,
      playbook: (id) => this.desk.playbook(id), owed: () => this.money.owed(), hosted: () => this.hosted, emit: (event) => this.emit(event),
    }, { fresh });
    // The wave 2 desks share one host: Today's rows, and other desks' answers for the records they read.
    const waveHost = {
      noteDecision: (subject: string, action: string, reason: string) => this.w4.noteDecision(subject, action, reason),
      // A2 review: the Codex setup Your AI shows, from the first run's Codex (fake-first-run.ts).
      codexSetup: () => this.firstRun.connectionsSetup(),
      nativeCanResume:(run:RunDetail)=>this.work.nativeCanResume(run),
      nativeStop:(run:RunDetail,reason?:RunStopReason,line?:string)=>this.work.nativeStop(run,reason,line),
      nativeRestart:(run:RunDetail,resume:boolean)=>this.work.nativeRestart(run,resume),
      draftText: (id:string)=>{const run=(this.work.request('venture.delivery.list',{}) as DeliveryLite[]).find(item=>item.id===id);return run?.editedText??run?.renderedText??null;},
      sharedDraftDigest:(id:string)=>this.extras.sharedDraftDigest(this.current,id),
      socialClientAnswer:(id:string)=>this.posting.socialClientAnswer(id),
      current: () => this.current, now: () => this.now(), emit: (event: VentureRunEvent) => this.emit(event), hosted: () => this.hosted,
      // The engine's teamNames: the names the plan's own team takes, from the idea (agents/order-agents.ts).
      joinNames: () => { const idea = this.ventures.get(this.current)?.idea; if (!idea) return []; const own = fakeOrderAgents(idea, classify); return [...own.agents.map((agent) => agent.name), ...(own.code ?? [])]; },
      rows: () => this.rows, setRows: (rows: QueueRow[]) => { this.rows = rows; }, digest: digestOf,
      // The rows still waiting, as venture.queue.list answers them: a card the owner decided is never a next step.
      waiting: () => this.rows.filter((row) => !this.decided.has(row.id)),
      ask: (method: string, p: Record<string, unknown>) => this.answerNow(method, p),
      // 5G: only screened imported mail words, through an internal host seam.
      scheduledPost: (id:string) => this.posting.scheduledSnapshot(id),
      moveScheduledPost: (id:string,binding:import('../../../../platform/runtime/venture/playbooks/social/scheduled-core').ScheduledPostBinding) => this.posting.moveScheduled(id,binding),
      scheduledSession:()=>this.scheduledSession,
      scheduledBusy:(id:string)=>this.posting.scheduledBusy(id),
      eraseScheduledPost:(id:string)=>this.posting.eraseScheduled(id),
      decideScheduledPost: (id:string,state:'approved'|'rejected'|'applied') => this.posting.decideScheduled(id,state),
      uploadFingerprint: (id: string) => this.work.uploadFingerprint(this.current, id),
      siteCaptureClient:(name:string,email:string)=>{let client=(this.clients[this.current]??[]).find(c=>c.email?.toLowerCase()===email);if(!client){client={id:`c-site-${this.clientSeq++}`,at:this.now(),name,email,countryCode:null,taxId:null,stateCode:null,note:null};this.clients[this.current]=[client,...(this.clients[this.current]??[])];}this.network.captureSiteClient({id:client.id,name:client.name,email});return client;},
      keepTranslationFile:(orderId:string,file:{id:string;name:string;contentBase64:string;digest:string})=>this.work.keepTranslationFile(this.current,orderId,file),
      keepNarrationFetched:(orderId:string,file:{id:string;name:string;contentBase64:string;digest:string},source:{fileId:string;url:string;finalUrl:string;digest:string})=>this.work.keepNarrationFetched(this.current,orderId,file,source),
      keepVaReport:(routineId:string,title:string,text:string)=>this.chief.keepVaReport(routineId,title,text),
      eraseVaReports:()=>this.chief.eraseVaReports(),
      eraseVaCopies:(orderIds:readonly string[])=>{this.work.eraseCareerOrders(this.current,orderIds);const ids=this.work.eraseRecruitingCopies(this.current,orderIds,'Client data deleted.');this.extras.eraseRecruitingCopies(this.current,ids);this.w5?.find((desk):desk is FakeKitReportDesk=>desk instanceof FakeKitReportDesk)?.eraseRecruitingCopies(this.current,ids);},
      roomPrice:(orderId:string)=>this.work.roomPrice(this.current,orderId),
      narrationPrice: (orderId:string) => this.work.narrationPrice(this.current,orderId),
      orderFiles: (orderId: string) => this.work.orderFiles(this.current, orderId),
      keepSellerAsset: (asset:Omit<import('./types').AssetView,'stale'|'blocked'|'sourceLine'|'costLine'>) => this.w5?.find((desk): desk is FakeKitMediaDesk => desk instanceof FakeKitMediaDesk)?.recordSellerAsset(asset),
      eraseSellerAssets: (ids:readonly string[]) => this.w5?.find((desk): desk is FakeKitMediaDesk => desk instanceof FakeKitMediaDesk)?.eraseSellerAssets(ids),
      eraseSellerFiles: (ids:readonly string[]) => this.work.eraseSellerFiles(this.current,ids),
      recruitingReports:(orderId:string)=>this.w5?.find((desk):desk is FakeKitReportDesk=>desk instanceof FakeKitReportDesk)?.recruitingReports(this.current,orderId)??{reports:[],shares:[]},
      recruitingMail:(threadIds:readonly string[])=>this.w5?.find((desk):desk is FakeKitConnectDesk=>desk instanceof FakeKitConnectDesk)?.recruitingMail(threadIds)??[],
      eraseRecruitingMail:(threadIds:readonly string[])=>this.w5?.find((desk):desk is FakeKitConnectDesk=>desk instanceof FakeKitConnectDesk)?.eraseRecruitingMail(threadIds),
      recruitingBlocked:(email:string|null,personId:string|null)=>this.extras.isBlocked(this.current,email)||this.network.recruitingBlocked(email,personId),
      influencerOutreach:(input:Parameters<FakeExtrasDesk['influencerOutreach']>[1])=>{if(this.network.recruitingBlocked(input.email,null))throw new EngineError('LEADS_BLOCKED','This creator asked not to be contacted.');return this.extras.influencerOutreach(this.current,input);},
      eraseInfluencerCopies:(orderIds:readonly string[])=>{const files=orderIds.flatMap(id=>this.work.orderFiles(this.current,id).map(f=>f.id));this.work.eraseSellerFiles(this.current,files);this.work.eraseInfluencerOrders(this.current,orderIds);const ids=this.work.eraseRecruitingCopies(this.current,orderIds,'Campaign evidence was deleted. Start with new approved sources.');this.extras.eraseRecruitingCopies(this.current,ids);this.w5?.find((desk):desk is FakeKitReportDesk=>desk instanceof FakeKitReportDesk)?.eraseRecruitingCopies(this.current,ids);this.posting.eraseRunCopies(ids);},
      eraseInfluencerLeads:(ids:readonly string[])=>this.extras.eraseInfluencerLeads(this.current,ids),
      eraseR5Copies:(orderIds:readonly string[])=>{this.work.eraseInfluencerOrders(this.current,orderIds);const ids=this.work.eraseRecruitingCopies(this.current,orderIds,'Monitored or channel evidence was deleted. Start with new approved sources.');this.extras.eraseRecruitingCopies(this.current,ids);this.w5?.find((desk):desk is FakeKitReportDesk=>desk instanceof FakeKitReportDesk)?.eraseRecruitingCopies(this.current,ids);this.posting.eraseRunCopies(ids);},
      erasePhoneCopies:(orderIds:readonly string[])=>{this.work.eraseInfluencerOrders(this.current,orderIds);const ids=this.work.eraseRecruitingCopies(this.current,orderIds,'Call evidence was deleted. Start with new approved sources.');this.extras.eraseRecruitingCopies(this.current,ids);this.w5?.find((desk):desk is FakeKitReportDesk=>desk instanceof FakeKitReportDesk)?.eraseRecruitingCopies(this.current,ids);this.posting.eraseRunCopies(ids);},
      eraseDevCopies:(orderIds:readonly string[])=>{this.work.eraseInfluencerOrders(this.current,orderIds);const ids=this.work.eraseRecruitingCopies(this.current,orderIds,'Developer source was deleted. Start with new approved sources.');this.extras.eraseRecruitingCopies(this.current,ids);this.w5?.find((desk):desk is FakeKitReportDesk=>desk instanceof FakeKitReportDesk)?.eraseRecruitingCopies(this.current,ids);this.posting.eraseRunCopies(ids);},
      eraseTranslationCopies:(orderIds:readonly string[])=>{this.work.eraseInfluencerOrders(this.current,orderIds);const ids=this.work.eraseRecruitingCopies(this.current,orderIds,'Translation source was deleted. Start with new approved sources.');this.extras.eraseRecruitingCopies(this.current,ids);this.w5?.find((desk):desk is FakeKitReportDesk=>desk instanceof FakeKitReportDesk)?.eraseRecruitingCopies(this.current,ids);this.posting.eraseRunCopies(ids);},
      eraseTenderIntake:(orderIds:readonly string[])=>this.work.eraseTenderIntake(this.current,orderIds),
      eraseYoutubeIdeaSources:(sources:readonly string[])=>this.kitRules()?.eraseSources(this.current,sources),
      eraseCareerCopies:(orderIds:readonly string[])=>{this.work.eraseCareerOrders(this.current,orderIds);const ids=this.work.eraseRecruitingCopies(this.current,orderIds,'Client data deleted.');this.extras.eraseRecruitingCopies(this.current,ids);this.w5?.find((desk):desk is FakeKitReportDesk=>desk instanceof FakeKitReportDesk)?.eraseRecruitingCopies(this.current,ids);this.posting.eraseRunCopies(ids);},
      eraseAppTestingCopies:(orderIds:readonly string[])=>{this.work.eraseCareerOrders(this.current,orderIds);const ids=this.work.eraseRecruitingCopies(this.current,orderIds,'Client data deleted.');this.extras.eraseRecruitingCopies(this.current,ids);this.w5?.find((desk):desk is FakeKitReportDesk=>desk instanceof FakeKitReportDesk)?.eraseRecruitingCopies(this.current,ids);this.posting.eraseRunCopies(ids);},
      eraseFormsCopies:(orderIds:readonly string[])=>{this.work.eraseCareerOrders(this.current,orderIds);const ids=this.work.eraseRecruitingCopies(this.current,orderIds,'Client data deleted.');this.extras.eraseRecruitingCopies(this.current,ids);this.w5?.find((desk):desk is FakeKitReportDesk=>desk instanceof FakeKitReportDesk)?.eraseRecruitingCopies(this.current,ids);this.posting.eraseRunCopies(ids);},
      eraseRecruitingCopies:(orderIds:readonly string[])=>{const ids=this.work.eraseRecruitingCopies(this.current,orderIds);this.extras.eraseRecruitingCopies(this.current,ids);this.w5?.find((desk):desk is FakeKitReportDesk=>desk instanceof FakeKitReportDesk)?.eraseRecruitingCopies(this.current,ids);},
      socialChain:(orderId:string)=>this.work.narrationChain.view(orderId)??this.work.articleChain.view(orderId)??this.work.socialChain.view(orderId),
      supportImported: (mail: import('./fake-w4').SupportImportedMail) => this.w5?.find((desk): desk is FakePlaybooksDesk => desk instanceof FakePlaybooksDesk)?.importSupportMail(mail),
      supportThread: (id: string) => this.w5?.find((desk): desk is FakeKitConnectDesk => desk instanceof FakeKitConnectDesk)?.supportThread(id) ?? null,
      // 5K1: read stored payment parts, never parse the formatted UI payment view.
      paymentFacts: () => {
        const ledger = this.money.ledger();
        return ledger.payments.map(payment => ({ id: payment.id, invoiceId: payment.invoiceId, amountMinor: String(payment.amount), receivedOn: payment.receivedOn, state: payment.state, currency: ledger.invoices.find(invoice => invoice.id === payment.invoiceId)?.currency ?? 'INR' }));
      },
      // 4J6: the businesses on this computer, as workspace.list lists them (fake-across.ts).
      businesses: () => this.businesses.map((b) => ({ id: b.id, name: b.name, opens: b.opens })),
      // 4F3: the runs, which Stop, Resume and the round gate change (fake-run-controls.ts).
      runs: () => this.runs,
      // 4J21: a temporary business refuses links (TRIAL_LIMIT), as the hosted app does.
      trial: () => this.trial !== null,
      reviseDelivery: (runId: string, revise: (run: DeliveryLite) => DeliveryLite) => this.work.reviseRun(this.current, runId, revise),
      keepMadeTranscript: (p: Record<string, unknown>) => this.work.keepMade(this.current, p),
      // 4J2: Make a copy keeps the owner's new draft with the others (fake-4j2.ts).
      keepDelivery: (run: DeliveryLite) => this.work.keepRun(this.current, run),
      // 4J22a: the chain counts the journal's entries, and verify reads a stored receipt (fake-4j22a.ts).
      acceptedOffers:()=>this.desk.acceptedOffersFor(this.current),
      journal: () => this.journal, receipt: (id: string) => this.findReceipt(id),
      workReceipt:(id:string)=>this.w5?.find((desk):desk is FakePlaybooksDesk=>desk instanceof FakePlaybooksDesk)?.workReceipt(id),
    };
    // Ink v2 wave 5: made first, so a desk below that asks another desk during its own setup finds them.
    this.w5 = [
      new FakePlaybooksDesk(waveHost), new FakeKitChainDesk(waveHost, { fresh }), new FakeKitSalesDesk(waveHost, { fresh }),
      new FakeKitRulesDesk(waveHost, { fresh }), new FakeKitMediaDesk(waveHost, { fresh }), new FakeKitReportDesk(waveHost, { fresh }),
      new FakeKitConnectDesk(waveHost, { fresh }),
      // Wave 6 (6F3, 6F8): web search, the page reader and people search (fake-web-people.ts).
      new FakeWebPeopleDesk(waveHost),
      // Wave 6 (6G3, 6G4): the CRM (field history, companies, timelines, lists) and dated memory.
      new FakeCrmDesk({
        ...waveHost, clients: () => this.clients[this.current] ?? [],
        people: () => this.network.privacyFacts().map((person) => ({ id: person.id, name: person.names[0] ?? 'Someone in your network', clientId: person.clientId })),
        editClient: (clientId, field, value) => this.editClientField(clientId, field, value),
        touches: (match) => this.network.clientTouches(match),
      }),
      new FakeMemoryDesk({ ...waveHost, clients: () => this.clients[this.current] ?? [] }),
      // Wave 6 (6I1): push-to-talk, the notice, the services and reading an answer aloud.
      new FakeTalkDesk(waveHost),
      // Wave 6 (6J2): feedback, the opt-in report, its preview, short questions and Delete my reports.
      new FakeFeedbackDesk(waveHost),
    ];
    this.posting = new FakePostingDesk(waveHost, { fresh });
    this.practice = new FakePracticeDesk(waveHost, { fresh });
    this.bank = new FakeBankDesk(waveHost, { fresh });
    this.wiring = new FakeWiringDesk(waveHost, { fresh });
    // 4B3: a request on the floor in an agent's chat is a proposal the Chats desk raises to Today.
    // W6 6G2: a retired agent's chat reads on the Retired shelf and takes no new words.
    this.agentsDesk = new FakeAgentsDesk(waveHost, { fresh, floor: (input) => this.chief.draftFromAgent(input), retired: (agentId) => this.retire.retiredAgent(agentId), consentGiven: () => { try { this.w4.afterChatConsent(); } catch { /* the consent stands */ } } });
    // 4C2: the Chats desk reads the one chat consent the agents' desk keeps (it needs no agent).
    this.chief = new FakeChiefDesk(waveHost, { fresh, consent: () => this.agentsDesk.chatConsent() });
    this.findCustomers = new FakeFindCustomersDesk({
      current: () => this.current, now: () => this.now(), digest: digestOf, ask: (method, params) => this.answerNow(method, params as Record<string, unknown>), emit: (event) => this.emit(event),
      raise: (input) => this.chief.draftOwned(input), cards: () => this.chief.findCards(),
      about: () => this.ventures.get(this.current)?.idea ?? '',
    });
    this.chief.attachFind({ gate: (input, title, line) => this.findCustomers.gate(input, title, line), facts: (input) => this.findCustomers.facts(input), run: (id, input, title) => this.findCustomers.run(id, input, title) });
    this.apps = new FakeAppsDesk({
      current: () => this.current, now: () => this.now(), hosted: () => this.hosted, digest: digestOf,
      clients: () => this.clients[this.current] ?? [], orders: () => this.work.request('venture.order.list', {}) as OrderLite[],
      currency: () => this.ventureView()?.venture.country?.currency ?? 'INR', invoices: () => this.money.appInvoices(),
      propose: (input) => this.chief.draftFromApp({ kind: input.kind, title: input.title, line: input.line, target: input.target }),
      openRows: () => this.rows.filter((row) => !this.decided.has(row.id)).map((row) => row.id),
    }, { fresh });
    this.network = new FakeNetworkDesk(waveHost, { fresh, meetings: this.chief, ...(options.pipelineDue === undefined ? {} : { due: options.pipelineDue }) });
    this.notify = new FakeNotifyDesk(waveHost, { fresh });
    // 4J22b: an idea's Start drafts through the Chats desk; an imported agent file and a persona version speak in the agent's chat.
    this.w4 = new FakeW4Desk(waveHost, {
      fresh,
      extras: {
        draftIdea: (input) => this.chief.draftFromIdea(input), draftImport: (input) => this.agentsDesk.draftImport(input), say: (agent, text) => this.agentsDesk.say(agent, text),
        waitingMail: () => this.network.waitingMail(),
        // 5A3: venture.ideas.list adds the idea pipeline the kit rules desk keeps.
        pipelineIdeas: () => this.kitRules()?.pipeline() ?? [],
      },
    });
    if (fresh) {
      this.rows = []; this.runs = []; this.agents = {}; this.clients = {}; this.evidence = [];
      this.businesses = []; this.ventures.clear(); this.open = false; this.current = '';
    } else if (options.closed ?? devAsks('closed')) {
      this.open = false; this.current = '';
    }
  }

  subscribe(listener: (event: VentureRunEvent) => void): () => void {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  }

  emit(event: VentureRunEvent): void {
    // Events move the chief's plan: a queue change keeps it before the screens read again (the engine keeps it in the
    // same commit as the write, chief/plan.ts keepPlan).
    if (event.type === 'queue.changed' && this.open && event.businessId === this.current) { try { this.w4?.keepPlan(); } catch { /* the next read gives the plan */ } }
    this.seq += 1;
    for (const listener of [...this.listeners]) listener(event);
  }

  /** Test and demo helper: the row changes after the owner opened it, so its digest changes too. */
  touch(id: string): QueueRow {
    const row = this.rows.find((r) => r.id === id);
    if (!row) throw new EngineError('NOT_FOUND', 'No such row.');
    const { digest: _old, ...rest } = row;
    const seed = { ...rest, line: `${rest.line ?? ''} Updated after the client replied.`.trim(), change: rest.change ? { ...rest.change, after: `${rest.change.after} (revised)` } : undefined };
    if (!seed.change) delete seed.change;
    const next = { ...seed, digest: digestOf(seed) } as QueueRow;
    this.rows = this.rows.map((r) => (r.id === id ? next : r));
    this.emit({ type: 'queue.changed', businessId: row.businessId, at: this.now() });
    return clone(next);
  }

  /** A long method as a job: its answer first (a refusal shows no steps), then its steps, as frames and on the list. */
  private longWork(method: string, params: unknown, kind: WorkKindLite): Promise<unknown> {
    const answer = () => {
      this.inWork.add(method);
      return this.request(method, params).finally(() => this.inWork.delete(method));
    };
    if (kind === 'rehearse') {
      const scenarios = this.practice.handles('venture.simulation.scenarios') ? this.practice.request('venture.simulation.scenarios', {}) as { id: string; source: string }[] : [];
      const ids = scenarios.filter((scenario) => scenario.source === 'template').map((scenario) => scenario.id);
      return this.workSteps.run(kind, ids, answer, (run, step) => (run as { episodes?: { scenarioId: string; passed: boolean }[] }).episodes?.filter((episode) => episode.scenarioId === step).every((episode) => episode.passed) ?? true);
    }
    return this.workSteps.run(kind, kind === 'ai-tools' ? ['claude-code', 'codex'] : null, answer);
  }

  async request(method: string, params: unknown = {}): Promise<unknown> {
    if (this.latencyMs > 0) await new Promise((resolve) => setTimeout(resolve, this.latencyMs));
    const p = (params ?? {}) as Record<string, unknown>;
    if (PREFERENCE_METHODS.has(method)) return this.preferences.request(method, p);
    // One-shot C3 task 9: which step long work is on, as the engine says it.
    if (method === 'venture.work.list') return this.workSteps.list();
    const job = FAKE_WORK[method];
    if (job && !this.inWork.has(method)) return this.longWork(method, params, job);
    if (this.updates.handles(method)) return this.updates.request(method, p);
    if (!this.open && !BEFORE_VAULT.has(method) && !method.startsWith('venture.ai.') && !method.startsWith('venture.about.')) throw new EngineError('VAULT_LOCKED', 'This business is closed. Open it first.');
    // C4 task 33: the Undo of the owner's own price (core/owner-price.ts) belongs to the plan's desk, before the queue's own undo.
    if (method === 'venture.queue.undo' && typeof p.rowId === 'string' && p.rowId.startsWith('price-set:')) return this.desk.undoOwnerPrice(p.rowId);
    if (FIRST_RUN_METHODS.has(method)) return this.firstRun.request(method, p);
    // draft/desk.ts: with a business open the draft desk answers nothing, so the AI is never reused behind it.
    if (method === 'venture.ai.reuse' && this.open && this.ventures.has(this.current)) throw new EngineError('VENTURE_EXISTS', 'Your business already has its AI settings under Trust.');
    if (method === 'venture.queue.undo' && typeof p.rowId === 'string') {
      // B4 task 7, as views/queue-actions.ts: a price taken back; any other undo is the approvals desk's.
      const price = this.desk.undoPress(p.rowId);
      if (price) {
        this.decided.delete(p.rowId);
        this.w4.noteDecision(price.subject, 'undo', price.line);
        this.emit({ type: 'queue.changed', businessId: this.current, at: this.now() });
        return { restored: price.restored, line: price.line };
      }
    }
    if (method.startsWith('venture.client.aiConsent.')) return this.clientAiConsent(method, params);
    if (method === 'venture.client.aiDefault.get' || method === 'venture.client.aiDefault.set') return this.aiDefault.request(method, params, this.current, this.now());
    if (method === 'venture.accountant.get') return this.accountants[this.current] ?? { email: null, whatsapp: null, at: null };
    if (method === 'venture.accountant.set') return this.setAccountant(p);
    if (method === 'venture.accountant.schedule.get') return this.packSchedule();
    if (method === 'venture.accountant.schedule.set') return this.setPackSchedule(p);
    if (method === 'venture.accountant.pack.done') return this.packDone(p);
    if (method === 'venture.agentApproval.decide') return rejectFakeAgentApproval(params);
    if (method === 'venture.agentSettings.get' || method === 'venture.agentSettings.set') return this.agentSettings.request(method, params);
    if (method === 'venture.mcpCredential.set') return this.agentSettings.credential(params);
    // W6 6F1, 6F2: OAuth sign-in (no protected storage in the demo), the curated server list, playbook packs.
    if (method === 'venture.mcpOAuth.start') return this.agentSettings.oauth(params);
    if (method === 'venture.mcpRegistry.list') return this.agentSettings.registry(params);
    if (FakePacks.answers(method)) return this.packs.request(method, params);
    // W6 6C4: the two launch stages, Practice and Live, as delivery/launch.ts answers them.
    if (method === 'venture.launch.status' || method === 'venture.launch.advance') return this.launch(method, p);
    // W6 6C5 and 6C6: owner attestation of locked rules; the side-work question and the regulator's switch-offs.
    if (method === 'venture.rules.locks') { if (Object.keys(p).length) throw new EngineError('INVALID_VENTURE_REQUEST', 'Send the required fields and nothing else.'); return this.rulesAttest.locks(); }
    if (method === 'venture.rules.attest') return this.rulesAttest.attest(p);
    // W6 6G2: the check before retiring an agent, retiring it and Bring back (fake-retire.ts).
    if (this.retire.handles(method)) return this.retire.request(method, p);
    // W6 6H1: mini apps (fake-apps.ts).
    if (this.apps.handles(method)) return this.apps.request(method, p);
    // W6 6H3: a place's layout (fake-layout.ts).
    if (this.layoutDesk.handles(method)) return this.layoutDesk.request(method, p);
    // C2: the command bar's find (fake-find.ts).
    if (this.findDesk.handles(method)) return this.findDesk.request(method, params);
    if (method === 'venture.compliance.get' || method === 'venture.compliance.set') return this.compliance(method, p);
    this.refuseRegulator(method, p);
    this.guardInternalShare(method, p);
    const started = this.onboarding(method, p);
    if (started !== NOT_ONBOARDING) return started;
    // Invoices and payments answer from one desk.
    if (FakeMoney.answers(method)) return this.money.request(method, p);
    switch (method) {
      case 'venture.queue.list': return this.queueList(p.scope === 'current' ? 'current' : 'all');
      case 'venture.queue.decide': {
        // Round 6: each decided row reaches the decision record as the engine's views/queue.ts records the click.
        const row = this.rows.find((item) => item.id === p.id);
        const noted = (out: QueueDecision): QueueDecision => {
          if (row && out.outcome === 'done') this.w4.noteClick(row, p.action as QueueActionId, out.line);
          return out;
        };
        const out = this.decide(p as ParamsOf<'venture.queue.decide'>);
        return out instanceof Promise ? out.then(noted) : noted(out);
      }
      case 'venture.queue.view': {
        // 5A2: a sales proposal's row reads its five sections from the kit sales desk (fake-kit-sales.ts).
        const view = QUEUE_VIEWS.find((v) => v.kind === p.kind && v.id === p.id) ?? this.kitSales()?.view(p.kind, p.id) ?? this.posting.queueView(p.kind,p.id) ?? this.work.r5Delivery.queueView(p.kind,p.id) ?? this.work.phoneDelivery.queueView(p.kind,p.id) ?? this.work.devDelivery.queueView(p.kind,p.id) ?? this.work.careerDelivery.queueView(p.kind,p.id) ?? this.work.vaDelivery.queueView(p.kind,p.id) ?? this.work.narrationChain.queueView(p.kind,p.id) ?? this.work.youtubeServices.queueView(p.kind,p.id) ?? this.work.articleChain.queueView(p.kind,p.id) ?? this.work.socialChain.queueView(p.kind,p.id) ?? this.work.templateDraftView(this.current, this.businesses.find((b) => b.id === this.current)?.name ?? '', p.kind, p.id) ?? this.keptPlanView(p.kind, p.id);
        if (!view) throw new EngineError('VIEW_NOT_FOUND', 'This is not on this computer any more.');
        // 4J2: as on the engine, the rows that open this were read in their present versions (fake-4j2.ts), only when
        // the owner opened it (4J19: opened: true; a card drawing its preview leaves no mark).
        if (p.opened !== undefined && p.opened !== true) throw new EngineError('INVALID_VENTURE_REQUEST', 'opened is true when the owner opened it, or left out.');
        if (p.opened === true) this.w4.markViewed({ id: p.id, kind: p.kind });
        return clone(view);
      }
      case 'venture.runs.list': {
        const state = p.state ?? 'all';
        // The open business's runs only, as the engine reads them from that business's own vault (views/runs.ts allRuns).
        const runs = this.runs.filter((r) => r.businessId === this.current && (state === 'all' || (state === 'active' ? r.state === 'active' || r.state === 'waiting' : r.state === 'done' || r.state === 'failed')));
        // 4F3: the scope, notes, gate and calls in flight are the run sheet's (venture.runs.get), as on the engine.
        // Round 5: the searches for customers open now, Chausar's own work beside the runs, as views/runs.ts lists them.
        return { runs: runs.map(({ steps: _s, question: _q, error: _e, scope: _c, steer: _n, gate: _g, live: _l, ...summary }) => clone(summary)), searches: state === 'done' ? [] : this.findCustomers.open() };
      }
      case 'venture.runs.get': {
        const run = this.runs.find((r) => r.runId === p.runId && r.businessId === this.current);
        if (!run) throw new EngineError('RUN_NOT_FOUND', 'That job was not found.');
        // 4F3: the scope's cap in rupees at the owner's rate, read when asked, as the engine's views/runs.ts does.
        // W6 6G5 (D44): with the run's model receipt, as the engine's runs.get adds it.
        const view = this.w4.runView(run);
        return clone({ ...view, modelReceipt: fakeRunReceipt(view) });
      }
      case 'venture.team.list': return this.teamView();
      case 'venture.team.introduced': return this.introduced(p);
      case 'venture.team.gate': return this.gate(p as ParamsOf<'venture.team.gate'>);
      case 'venture.team.posture': return this.posture(p as ParamsOf<'venture.team.posture'>);
      case 'venture.spend.list': return { rows: this.spendRows(), ...this.spendTotal() };
      // 4J22a: a break the owner accepted in the record shows as an entry first, as the engine's journal list has it.
      case 'venture.journal.list': return { entries: clone([...this.w4.quality.breakEntries(), ...this.journal]).slice(0, typeof p.limit === 'number' ? p.limit : undefined) };
      // Round 6: what Today's Earlier lists, as journal/earlier.ts answers it, from the same three records.
      case 'venture.earlier.list': {
        if (Object.keys(p).some((key) => key !== 'limit')) throw new EngineError('INVALID_VENTURE_REQUEST', 'Send the required fields and nothing else.');
        if (p.limit !== undefined && !(Number.isInteger(p.limit) && (p.limit as number) >= 1 && (p.limit as number) <= EARLIER_MAX)) throw new EngineError('INVALID_VENTURE_REQUEST', `limit must be a whole number from 1 to ${EARLIER_MAX}.`);
        const journal = [...this.w4.quality.breakEntries(), ...this.journal];
        return { entries: earlierList({ journal, decisions: this.w4.ownDecisions(), searches: this.findCustomers.ended() }, typeof p.limit === 'number' ? p.limit : EARLIER_DEFAULT) };
      }
      case 'venture.journal.resolve': return this.resolveJournal(p as ParamsOf<'venture.journal.resolve'>);
      case 'venture.evidence.list': return { items: clone(this.evidence).filter((e) => typeof p.subject !== 'string' || e.subject === p.subject) };
      case 'venture.evidence.apply': return this.applyEvidence(String(p.id ?? ''));
      case 'venture.evidence.dismiss': return this.dismissEvidence(String(p.id ?? ''));
      case 'venture.client.list': return clone(this.clients[this.current] ?? []);
      // B3: as the engine's client-added, one queue.changed tells every screen.
      case 'venture.client.add': { const client = this.addClient(p); this.emit({ type: 'queue.changed', businessId: this.current, at: this.now() }); return client; }
      case 'venture.events': return { events: [], lastSeq: this.seq, firstSeq: 0, frames: [] };
      case 'venture.get': return this.ventureView();
      case 'venture.playbooks.list': {
        // 4J8: the ways to earn; the open business is "You run this" on its own way.
        const venture = this.open ? this.ventures.get(this.current) : undefined;
        return fakeWays(p, venture ? { businessId: this.current, name: venture.workingName, playbook: this.desk.playbook(this.current)?.id ?? null } : null);
      }
      case 'venture.receipt.get': {
        const receipt = this.findReceipt(String(p.id));
        if (!receipt) throw new EngineError('RECEIPT_NOT_FOUND', 'This receipt is not on this computer.');
        // 4J10 (via 4J22a): a stored receipt comes with the business's signature on it, as the engine's getReceipt sends it.
        const signature = this.w4.quality.signature(receipt);
        return clone(signature ? { ...receipt, signature } : receipt);
      }
      case 'venture.books.summary': return this.money.books(clone(BOOKS[this.current] ?? BOOKS.lumen!), p.period, !BOOKS[this.current]);
      case 'venture.connectors.list': return withTruth(this.posting.connectorCards(withSellerCards(clone(CONNECTORS))), this.hosted);
      case 'workspace.list': return {
        complete: true,
        businesses: this.businesses.map((b) => ({ folder: b.id, name: b.name, demo: true, unlock: b.opens === 'needs-passphrase' ? 'passphrase' : 'this-computer', opens: b.opens, recovery: b.recovery, openedAt: b.id === this.current ? this.now() : null, listedFrom: 'card' })),
      };
      case 'workspace.open': {
        // On this computer a business opens by its folder; the hosted server opens one by its id on the account.
        const business = this.businesses.find((b) => b.id === (this.hosted ? p.businessId : p.folder));
        if (!business) throw new EngineError('WORKSPACE_NOT_FOUND', 'No business in that folder.');
        const typed = typeof p.passphrase === 'string';
        if (business.opens === 'needs-passphrase' && !typed) throw new EngineError('PASSPHRASE_REQUIRED', CUSTODY_ERROR_WORDS.PASSPHRASE_REQUIRED);
        // A typed passphrase opens only a business locked with that passphrase, as Vault.open checks it.
        if (typed && (business.opens !== 'needs-passphrase' || (business.passphrase !== undefined && p.passphrase !== business.passphrase))) throw new EngineError('UNLOCK_FAILED', UNLOCK_FAILED);
        if (business.opens === 'key-missing') throw new EngineError('DEVICE_KEY_FAILED', CUSTODY_ERROR_WORDS.DEVICE_KEY_FAILED);
        this.endPlaybookSession();
        this.scheduledSession++;
    this.current = business.id;
        this.open = true;
        this.closedByOwner = false;
        // engine.ts workspace.open: a draft left from before goes when a business opens.
        this.desk.clearDraft();
        this.emit({ type: 'queue.changed', businessId: business.id, at: this.now() });
        return { workspace: { id: business.id, name: business.name } };
      }
      default:
        // The plan page's read carries the kept plan beside the record (core/blueprint.ts blueprintGet).
        if (method === 'venture.blueprint.get') return this.withKeptPlan(this.desk.request(method, p) as BlueprintViewLite | null);
        if (this.desk.handles(method)) return this.desk.request(method, p);
        if (this.work.handles(method)) return this.work.request(method, p);
        if(method==='venture.share.list')return this.shareView(p);
        if(method==='venture.share.revoke'&&typeof p.id==='string'){const extra=this.w5?.find((desk):desk is FakePlaybooksDesk=>desk instanceof FakePlaybooksDesk)?.revokeShare(p.id);if(extra)return extra;}
        if (this.findCustomers.handles(method)) return this.findCustomers.request(method, p);
        if (this.extras.handles(method)) {
          const answer = this.extras.request(method, p);
          if (method === 'venture.leads.recordSend' && typeof p.leadId === 'string') this.network.recordLeadSend(p.leadId);
          return answer;
        }
        if (method === 'venture.posting.limits.set' && params === null) throw new EngineError('INVALID_VENTURE_REQUEST', 'Send one request object.');
        if (this.posting.handles(method)) return this.posting.request(method, p);
        if (this.practice.handles(method)) return this.practice.request(method, p);
        if (this.bank.handles(method)) return this.bank.request(method, p);
        if (this.wiring.handles(method)) return this.wiring.request(method, p);
        if (this.network.handles(method)) return this.networkAnswer(method, p);
        for (const desk of [this.agentsDesk, this.chief, this.network, this.notify, this.w4, ...(this.w5 ?? [])]) if (desk.handles(method)) return desk.request(method, p);
        throw new EngineError('METHOD_NOT_ALLOWED', 'The sample business can\'t do that yet.');
    }
  }

  /** Another desk's answer at once, with no latency: what the wave 2 desks read (orders, runs, files, invoices). */
  /** A stored receipt by id, from whichever desk made it (venture.receipt.get, and 4J22a's verify). */
  private findReceipt(id: string): ReceiptLite | undefined {
    return this.work.orderReceipt(this.current,id) ?? this.w5?.find((desk):desk is FakePlaybooksDesk=>desk instanceof FakePlaybooksDesk)?.receipt(id) ?? RECEIPTS.find((r) => r.id === id) ?? this.desk.receipt(id) ?? this.money.receipt(id) ?? this.w4.receipt(id) ?? this.network.receipt(id)
      ?? this.extras.receipt(id) ?? this.kitSales()?.receipt(id) // 5A2: a GO card's maximum loss
      ?? this.apps?.receipt(id); // W6 6H1: an amount a mini app asked the calculator for
  }

  /**
   * The sample month's spend total as money/spend.ts listSpend sends it: the sample spend ($0.72, the total Team
   * and Money send) with its words, in rupees too at the owner's rate when one is set, and 4Z3: as the owner's currency
   * leads it.
   */
  /**
   * The sample's calls as money/spend.ts spendRow sends them: each figure in rupees too at the owner's rate when one is
   * set, and 4Z3: each as the owner's currency leads it.
   */
  private spendRows() {
    // The sample calls belong to the sample businesses; a business the owner made has made no paid call yet.
    if (!this.sampleBusiness()) return [];
    const { rate, choice } = spendSettings(() => this.answerNow('venture.spend.policy.get', {}));
    return clone(SPEND).map((row) => {
      const micros = SPEND_MICROS[row.id];
      if (!micros) return row;
      const settled = micros.settled;
      return {
        ...row,
        ...(rate ? { reservedRupees: rupeesAt(micros.reserved, rate), ...(settled !== undefined ? { settledRupees: rupeesAt(settled, rate) } : {}) } : {}),
        reservedLead: spendLead(micros.reserved, rate?.perUsd ?? null, rupeesLead(choice)),
        ...(settled !== undefined ? { settledLead: spendLead(settled, rate?.perUsd ?? null, rupeesLead(choice)) } : {}),
      };
    });
  }

  /** Whether the open business is one of the samples (fixtures.ts BUSINESSES), whose paid calls the fixtures hold. */
  private sampleBusiness(): boolean {
    return BUSINESSES.some((business) => business.id === this.current);
  }

  private spendTotal() {
    const { rate, choice } = spendSettings(() => this.answerNow('venture.spend.policy.get', {}));
    if (!this.sampleBusiness()) {
      // As money/spend.ts listSpend with no paid call: on the owner's own AI plan the words lead.
      const ownPlan = fakeOwnPlanLead((method, params) => this.answerNow(method, params), 0, false);
      return {
        total: '$0.00 this month', ...(rate ? { totalRupees: rupeesAt(0, rate) } : {}),
        totalLead: ownPlan ?? spendLead(0, rate?.perUsd ?? null, rupeesLead(choice), ' this month'),
      };
    }
    const words = ' this month (includes estimates)';
    return {
      total: `$0.72${words}`, ...(rate ? { totalRupees: rupeesAt(719_800, rate) } : {}),
      totalLead: spendLead(719_800, rate?.perUsd ?? null, rupeesLead(choice), words),
    };
  }

  private guardInternalShare(method: string, p: Record<string, unknown>): void {
    if (method === 'venture.share.create') {
      const orders = this.work.request('venture.order.list', {}) as OrderLite[];
      const run = (this.work.request('venture.delivery.list', {}) as DeliveryLite[]).find(item => item.id === p.deliveryId);
      if (orders.some(order => order.internal && (order.id === p.orderId || order.id === run?.orderId)) || (this.clients[this.current] ?? []).some(client => client.self && client.id === p.clientId)) throw new EngineError('INTERNAL_ORDER', 'Your own shop work has no client share link.');
    }
  }

  private readonly rulesAttest = new FakeRulesAttest({
    current: () => this.current,
    playbook: () => { const pick = this.desk.playbook(this.current); return pick ? { id: pick.id, label: pick.label } : null; },
    today: () => localDayAt(this.now(), { code: this.ventures.get(this.current)?.countryCode ?? 'IN' }),
    now: () => this.now(),
    changed: () => this.emit({ type: 'queue.changed', businessId: this.current, at: this.now() }),
  });
  private readonly complianceRecords = new Map<string, NonNullable<ComplianceLite['recorded']>>();
  /** W6 (3 November 2026): the size answer kept with each business's compliance record, by business. */
  private readonly complianceSizes = new Map<string, SizeAnswers | null>();

  /** venture.compliance.get and .set, as core/compliance.ts answers them (with the size, core/business-size.ts). */
  private compliance(method: string, p: Record<string, unknown>): ComplianceLite {
    const keys = Object.keys(p);
    const all = ['profession', 'sideWork', 'digest', 'size'];
    const sizeOnly = method === 'venture.compliance.set' && keys.length === 1 && keys[0] === 'size';
    const allowed = method === 'venture.compliance.get' ? ['profession', 'size'] : all;
    const required = sizeOnly ? ['size'] : method === 'venture.compliance.set' ? ['profession', 'sideWork', 'digest'] : !this.open ? ['profession'] : [];
    if (!keys.every((key) => allowed.includes(key)) || !required.every((key) => Object.hasOwn(p, key))) throw new EngineError('INVALID_VENTURE_REQUEST', 'Send the required fields and nothing else.');
    const recorded = this.open ? this.complianceRecords.get(this.current) ?? null : null;
    const saved = recorded ? this.complianceSizes.get(this.current) ?? null : null;
    const sizeOf = (item: ProfessionCompliance, value: unknown): SizeAnswers => {
      const read = readSizeFor(item, value);
      if ('problem' in read) throw new EngineError('INVALID_VENTURE_REQUEST', read.problem);
      return read.answers;
    };
    // The saved size counts only for the recorded profession; judge (a preview of picked ranges) is kept nowhere.
    const viewOf = (item: ProfessionCompliance, record: typeof recorded, size: SizeAnswers | null, judge?: SizeAnswers): ComplianceLite => {
      const own = record && record.professionId === item.id ? size : null;
      return { ...complianceSized(item, own, judge ?? own), recorded: record ? { ...record } : null };
    };
    if (sizeOnly) {
      if (!this.ventures.get(this.current)) throw new EngineError('VENTURE_NOT_FOUND', 'Start a business first.');
      if (!recorded) throw new EngineError('INVALID_VENTURE_REQUEST', 'Answer the side-work question first.');
      const item = professionCompliance(recorded.professionId);
      if (!item) throw new EngineError('INVALID_VENTURE_REQUEST', 'Choose a profession.');
      const size = sizeOf(item, p.size);
      this.complianceSizes.set(this.current, size);
      this.emit({ type: 'queue.changed', businessId: this.current, at: this.now() });
      return viewOf(item, recorded, size);
    }
    const item = professionCompliance(p.profession ?? recorded?.professionId);
    if (!item) throw new EngineError('INVALID_VENTURE_REQUEST', 'Choose a profession.');
    const pure = complianceOf(item);
    if (method === 'venture.compliance.get') return viewOf(item, recorded, saved, p.size === undefined ? undefined : sizeOf(item, p.size));
    if (typeof p.sideWork !== 'string' || !(SIDE_WORK_ANSWERS as readonly string[]).includes(p.sideWork)) throw new EngineError('INVALID_VENTURE_REQUEST', 'Answer the side-work question.');
    const size = p.size === undefined ? undefined : sizeOf(item, p.size);
    if (p.digest !== pure.digest) throw new EngineError('APPROVAL_STALE', 'The rules for this profession changed. Read them again.');
    if (!this.ventures.get(this.current)) throw new EngineError('VENTURE_NOT_FOUND', 'Start a business first.');
    const next = { professionId: item.id, sideWork: p.sideWork as 'no-day-job' | 'allowed' | 'not-allowed' | 'not-sure', acknowledgedOn: localDayAt(this.now(), { code: this.ventures.get(this.current)?.countryCode ?? 'IN' }) };
    // Left out, the size answer already saved for this profession is kept.
    const kept = size ?? (recorded?.professionId === item.id ? saved : null);
    this.complianceRecords.set(this.current, next);
    this.complianceSizes.set(this.current, kept);
    this.emit({ type: 'queue.changed', businessId: this.current, at: this.now() });
    return viewOf(item, next, kept);
  }

  /** The regulator's switch-offs, as core/compliance.ts refuseRegulatorForbidden refuses them. */
  private refuseRegulator(method: string, p: Record<string, unknown>): void {
    const tool = method === 'venture.outreach.draft' || method === 'venture.outreach.open' || method === 'venture.leads.draft' ? 'outreach' : method === 'venture.posting.propose' ? 'advertising' : null;
    const recorded = tool && this.open ? this.complianceRecords.get(this.current) : undefined;
    if (!tool || !recorded) return;
    const exact = method === 'venture.leads.draft' ? [['leadId', 'subject', 'body', 'postalAddress'], ['leadId', 'subject', 'body']] : method === 'venture.posting.propose' ? [['draftId', 'account'], ['draftId']] : null;
    if (exact && (!Object.keys(p).every((key) => exact[0]!.includes(key)) || !exact[1]!.every((key) => Object.hasOwn(p, key)))) throw new EngineError('INVALID_VENTURE_REQUEST', 'Send the required fields and nothing else.');
    const off = professionCompliance(recorded.professionId)?.switchedOff.find((entry) => entry.tool === tool);
    if (off) throw new EngineError('REGULATOR_FORBIDS', `${off.line} ${HARD_STOP_WORDS}`);
  }

  private launchFacts(): LaunchFacts {
    const venture = this.ventures.get(this.current);
    const main = (this.answerNow('venture.models.status', {}) as { tiers?: { main?: { presetId?: string; usable?: boolean } } } | undefined)?.tiers?.main;
    const runs = this.answerNow('venture.delivery.list', {}) as DeliveryLite[];
    return {
      stored: venture?.launchStage ?? 'rehearsal', accepted: !!this.desk.acceptedPlanFor(this.current),
      connected: !!main && main.usable !== false && main.presetId !== 'built-in-templates',
      acceptedDeliveries: runs.filter((run) => run.verdict?.choice === 'accepted' && run.servedBy === 'model' && !run.practice).length,
    };
  }

  private launch(method: string, p: Record<string, unknown>) {
    const venture = this.ventures.get(this.current);
    if (!venture) throw new EngineError('VENTURE_NOT_FOUND', 'Start a business first.');
    if (method === 'venture.launch.advance') {
      const stored = fakeLaunchAdvance(this.launchFacts(), p);
      if (stored !== (venture.launchStage ?? 'rehearsal')) { venture.launchStage = stored; this.emit({ type: 'queue.changed', businessId: this.current, at: this.now() }); }
    } else if (Object.keys(p).length) throw new EngineError('INVALID_VENTURE_REQUEST', 'Send the required fields and nothing else.');
    return fakeLaunchStatus(this.launchFacts());
  }

  /** A business's name as the owner knows it: its venture's working name, else the name its vault was made with. */
  private businessName(id: string): string {
    return this.ventures.get(id)?.workingName ?? this.businesses.find((b) => b.id === id)?.name ?? 'your other business';
  }

  /** core/venture.ts sellsOf: what the accepted plan sells, by its first offer's own name; nothing before a plan is accepted. */
  private sellsOf(): { sells?: string } {
    const name = this.desk.acceptedPlanFor(this.current)?.blueprint.offers[0]?.name.value.trim() ?? '';
    return name ? { sells: name } : {};
  }

  /** core/venture.ts fieldOf: the field the owner kept (venture.owner.set { familyId }), by its own label. */
  private fieldOf(): { field?: { id: string; label: string } } {
    let id: string | undefined;
    try { id = (this.answerNow('venture.owner.get', {}) as { familyId?: string | null } | null)?.familyId ?? undefined; } catch { id = undefined; }
    return id && isFamilyId(id) ? { field: { id, label: familyOf(id).label } } : {};
  }

  private ventureView() {
        const venture = this.ventures.get(this.current);
        const playbook = this.desk.playbook(this.current);
        // 4J20: the business's country (its code and currency), as the engine's venture record carries it.
        return venture ? { venture: { id: `venture_${this.current}`, workingName: venture.workingName, serviceType: venture.serviceType, launchStage: venture.launchStage ?? 'rehearsal', country: venture.countryCode ? countryProfile(venture.countryCode) : null, ...(venture.originalCountry ? { originalCountry: clone(venture.originalCountry) } : {}) }, ...this.w4.setupProgress(), ...(playbook ? { playbook } : {}), ...this.sellsOf(), ...this.fieldOf(), ...this.w4.pausedField() } : null;
        }

  private shareView(p:Record<string,unknown>){const method='venture.share.list';const base=this.extras.request(method,p) as {links:import('./types').ShareLink[];shares:import('./types').ShareLink[]};const extra=this.w5?.find((desk):desk is FakePlaybooksDesk=>desk instanceof FakePlaybooksDesk)?.sharedLinks(typeof p.deliveryId==='string'?p.deliveryId:undefined)??[];const openPosts=typeof p.deliveryId==='string'?this.posting.openPosts(p.deliveryId):[];const answer=typeof p.deliveryId==='string'?this.posting.socialClientAnswer(p.deliveryId)?.answer:null;return {...base,links:[...base.links,...extra],shares:[...base.shares,...extra],...(openPosts.length?{posts:openPosts,clientApproval:true,answer:answer??null}: {})};}

  /** C5 task 16: the CA's contact per business (money/accountant.ts). */
  private readonly accountants: Record<string, { email: string | null; whatsapp: string | null; at: string | null }> = {};
  private setAccountant(p: Record<string, unknown>) {
    if (Object.keys(p).some((key) => key !== 'email' && key !== 'whatsapp')) throw new EngineError('INVALID_VENTURE_REQUEST', 'Send the required fields and nothing else.');
    const email = typeof p.email === 'string' && p.email.trim() ? p.email.trim() : null;
    if (email && !/^[^\s@,;<>"]{1,64}@[^\s@,;<>"]{1,190}\.[^\s@,;<>".]{2,}$/.test(email)) throw new EngineError('INVALID_VENTURE_REQUEST', 'Give an email address like name@example.com.');
    const whatsapp = typeof p.whatsapp === 'string' ? p.whatsapp.replace(/[\s()+-]/g, '') : '';
    if (whatsapp && !/^\d{6,15}$/.test(whatsapp)) throw new EngineError('INVALID_VENTURE_REQUEST', 'Give a WhatsApp number with its country code, like 919876543210.');
    return (this.accountants[this.current] = { email, whatsapp: whatsapp || null, at: this.now() });
  }

  /** C5 task 17: the monthly pack's standing order, as money/ca-pack.ts answers (midnight on the 1st in India). */
  private readonly packOrders: Record<string, { on: boolean; at: string }> = {};
  private packSchedule() {
    const order = this.packOrders[this.current];
    const now = new Date(this.now());
    const next = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + (now.getUTCDate() === 1 && now.getUTCHours() < 18 ? 0 : 1), 0, 18, 30));
    return { on: order?.on === true, at: order?.at ?? null, next: order?.on === true ? next.toISOString() : null };
  }
  private setPackSchedule(p: Record<string, unknown>) {
    if (Object.keys(p).length !== 1 || typeof p.on !== 'boolean') throw new EngineError('INVALID_VENTURE_REQUEST', 'Send on as true or false.');
    this.packOrders[this.current] = { on: p.on, at: this.now() };
    return this.packSchedule();
  }
  private packDone(p: Record<string, unknown>) {
    if (Object.keys(p).length !== 1 || typeof p.month !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])$/.test(p.month)) throw new EngineError('INVALID_VENTURE_REQUEST', 'Choose a month like 2026-10.');
    const before = this.rows.length;
    this.rows = this.rows.filter((row) => !row.id.startsWith(`ca-pack:${p.month}:`));
    if (this.rows.length === before) return { done: false };
    this.emit({ type: 'queue.changed', businessId: this.current, at: this.now() });
    return { done: true };
  }

  /** C5 task 7: Allow AI for new clients. */
  private readonly aiDefault = new FakeClientAiDefault();

  private clientAiConsent(method:string, payload:unknown) {
    return fakeClientAiConsent(method,payload,{clients:this.clients[this.current]??[],ventureId:"venture_"+this.current,now:()=>this.now(),changed:()=>{this.work.recheckAiConsent();this.emit({type:'queue.changed',businessId:this.current,at:this.now()});}});
  }

  /** venture.team.list as the engine sends it; W6 6G2: retired agents on the Retired shelf, their steps with whoever took over. */
  /**
   * The kept plan as the engine's planView reads it (fake-plan-view.ts): this business's own plan, the way to earn kept
   * with it and the agents the owner hired, retired ones left out.
   */
  private keptPlanView(kind: unknown, id: unknown): QueueItemView | null {
    if (kind !== 'plan') return null;
    const plan = this.desk.blueprintFor(this.current)?.blueprint;
    if (!plan || plan.id !== id) return null;
    const { way, team } = this.keptPlan();
    // The agents that do each order (the engine's agents/order-agents.ts): a playbook's own when the plan carries its offers, else the one delivery agent.
    const idea = this.ventures.get(this.current)?.idea ?? '';
    const own = fakeOrderAgents(idea, () => plan.serviceType);
    const order = own.flagship && !plan.offers.some((offer) => offer.playbookOffer) ? fakeOrderAgents('', () => plan.serviceType) : own;
    const accepted = this.desk.acceptedPlanFor(this.current) !== null;
    return fakePlanView(this.businesses.find((b) => b.id === this.current)?.name ?? '', plan, way, team, { agents: order.agents, joined: accepted });
  }

  /** The way to earn kept with this business, or null, and the agents the owner hired, retired ones left out. */
  private keptPlan(): { way: WayToEarnLite | null; team: { name: string; job: string; duties: string[] }[] } {
    let way: WayToEarnLite | null = null;
    try { way = (this.answerNow('venture.owner.get', {}) as { way?: WayToEarnLite }).way ?? null; } catch { way = null; }
    const team = this.teamView().agents.filter((agent) => agent.hired).map((agent) => ({ name: agent.name, job: agent.role, duties: [...agent.hired!.duties] }));
    return { way, team };
  }

  /** venture.blueprint.get as the engine answers it: `kept` only once a way was kept or an agent hired. */
  private withKeptPlan(view: BlueprintViewLite | null): BlueprintViewLite | null {
    if (!view) return view;
    const kept = this.keptPlan();
    return kept.way || kept.team.length ? { ...view, kept } : view;
  }

  private teamView(): TeamListView {
    // Before the plan is accepted the team is the hired agents only (views/team.ts). A sample business has its plan's agents.
    const planAgents = clone(this.agents[this.current] ?? []);
    const view = this.retire.withShelf(this.w4.teamList(this.retire.agentsNow(planAgents), this.runs.filter((run) => run.businessId === this.current), planAgents.length > 0 || !!this.desk.acceptedPlanFor(this.current)));
    // C5 task 1 (agents/intro.ts): the agents not met yet on this business, each with its code-written line.
    const met = this.metAgents[this.current] ?? new Set<string>();
    return { ...view, introduce: view.agents.filter((agent) => agent.kind !== 'code' && !met.has(agent.id)).map((agent) => ({ agentId: agent.id, line: introLine(agent.name, agent.role) })) };
  }

  /** C5 task 1: the agents met per business (venture-team-intro); a fresh fake has met every demo agent already. */
  private readonly metAgents: Record<string, Set<string>> = {};

  /** C5 task 1 venture.team.introduced: as agents/intro.ts, the same refusal and the ids met so far. */
  private introduced(p: Record<string, unknown>): { met: string[] } {
    const ids = p.agentIds;
    if (!Array.isArray(ids) || ids.length === 0 || ids.length > 50 || !ids.every((id) => typeof id === 'string' && /^[a-z0-9_-]{1,64}$/i.test(id))) throw new EngineError('INVALID_VENTURE_REQUEST', 'Name the agents you have met.');
    const met = (this.metAgents[this.current] ??= new Set<string>());
    for (const id of ids as string[]) met.add(id);
    return { met: [...met].sort() };
  }

  private answerNow(method: string, p: Record<string, unknown>): unknown {
    // W6 6G2: the retire methods answer inside another desk's request too (agent chat reads the shelf).
    if (this.retire.handles(method)) return this.retire.request(method, p);
    if (method === 'venture.agentApproval.decide') throw new EngineError('APP_APPROVAL_REQUIRED','Approve this inside the Chausar app.');
    if (method === 'venture.client.aiConsent.agree' || method === 'venture.client.aiConsent.withdraw') throw new EngineError('APP_APPROVAL_REQUIRED','Approve this inside the Chausar app.');
    if (method === 'venture.client.aiConsent.get') return this.clientAiConsent(method,p);
    if (method === 'venture.agentSettings.get') return this.agentSettings.request(method, p);
    if (method === 'venture.books.summary') return this.money.books(clone(BOOKS[this.current] ?? BOOKS.lumen!), p.period, !BOOKS[this.current]);
    if(method==='venture.share.list')return this.shareView(p);
    if (method === 'venture.get') return this.ventureView();
    // W6 6C5: the fake's own rule gates read the open business's attestations, as the engine's guards do.
    if (method === 'venture.rules.locks') return this.rulesAttest.locks();
    this.guardInternalShare(method, p);
    if (FakeMoney.answers(method)) return this.money.request(method, p);
    if (method === 'venture.connectors.list') return withTruth(this.posting.connectorCards(withSellerCards(clone(CONNECTORS))), this.hosted);
    // 4B3: agent chat reads the team (whose steps an agent owns) and the clients (whom a note is about).
    if (method === 'venture.team.list') return this.teamView();
    if (method === 'venture.client.list') return clone(this.clients[this.current] ?? []);
    // 4E4: a pipeline card moved to Won makes its client, as the engine's move does through addClient.
    if (method === 'venture.client.add') return this.addClient(p);
    // 4J2: a set approval decides each item as Today does (fake-4j2.ts).
    if (method === 'venture.queue.decide') return this.decide(p as ParamsOf<'venture.queue.decide'>);
    if (this.network.handles(method)) return this.networkAnswer(method, p);
    for (const desk of [this.desk, this.work, this.extras, this.posting, this.practice, this.bank, this.wiring, this.agentsDesk, this.chief, this.network, this.notify, this.w4, ...(this.w5 ?? [])]) {
      if (desk.handles(method)) return desk.request(method, p);
    }
    throw new EngineError('METHOD_NOT_ALLOWED', 'The sample business can\'t do that yet.');
  }

  /** 5A2: drafts follow the engine's Forget and import Undo, only after the network change succeeds. */
  private networkAnswer(method: string, p: Record<string, unknown>): unknown {
    if (method !== 'venture.network.forget' && method !== 'venture.network.importUndo') return this.network.request(method, p);
    const before = this.network.privacyFacts();
    const answer = this.network.request(method, p);
    const kept = new Set(this.network.privacyFacts().map(person => person.id));
    const gone = before.filter(person => !kept.has(person.id));
    if (gone.length) {
      this.posting.forgetPeople(gone);
      this.work.socialChain.forgetPeople(gone, method === 'venture.network.forget');
      this.kitSales()?.forgetPeople(gone, method === 'venture.network.forget');
      for (const desk of this.w5 ?? []) if (desk instanceof FakePlaybooksDesk || desk instanceof FakeKitConnectDesk) desk.forgetPeople(gone, method === 'venture.network.forget');
      for (const desk of this.w5 ?? []) if (desk instanceof FakeCrmDesk || desk instanceof FakeMemoryDesk) desk.forgetPeople(gone, method === 'venture.network.forget');
    }
    if (method === 'venture.network.forget') this.emit({ type: 'privacy.forgotten', businessId: this.current, at: this.now() });
    return answer;
  }
  /** 5A2: the desk that keeps sales proposals and GO cards. */
  private kitSales(): FakeKitSalesDesk | undefined {
    return this.w5?.find((desk): desk is FakeKitSalesDesk => desk instanceof FakeKitSalesDesk);
  }

  /** 5A3: the desk that keeps the idea pipeline. */
  private kitRules(): FakeKitRulesDesk | undefined {
    return this.w5?.find((desk): desk is FakeKitRulesDesk => desk instanceof FakeKitRulesDesk);
  }

  private async queueList(scope: 'current' | 'all') {
    this.w4.quality.syncVaRows();
    this.network.syncRows(); // 4E4: follow-ups come due as the clock moves; replies and calls wait as the engine lists them
    this.chief.syncRows(); // 4C2: a proposal's card is made again from what it acts on now (only Dismiss once its gate fails)
    if (this.open && this.current) this.kitRules()?.syncRows(); // 5A3: a published idea's grade row comes due as the clock moves
    this.rows = this.rows.filter(row => !row.id.startsWith('social-revision:')&&!row.id.startsWith('tender-gap:')&&!row.id.startsWith('watch-source:'));
    for (const business of this.businesses) {
      if (business.opens !== 'with-this-computer' && !(this.open && business.id === this.current)) continue;
      const plan = this.desk.blueprintFor(business.id);
      this.rows.push(...fakeSocialRevisionDueRows({countryCode:this.ventures.get(business.id)?.countryCode??'IN',businessId: business.id, businessName: business.name, now: this.now(), orders: this.work.ordersFor(business.id), offers: plan?.blueprint.offers ?? [], digest: digestOf}));
      for(const desk of this.w5??[])if(desk instanceof FakePlaybooksDesk)for(const notice of desk.watchNotices({businessId:business.id,orders:this.work.ordersFor(business.id),offers:this.desk.acceptedOffersFor(business.id)})){
        const row={id:notice.subject+':'+notice.version,businessId:business.id,businessName:business.name,kind:'notice' as const,createdAt:notice.createdAt,title:notice.title,line:notice.line,actions:[{id:'open' as const,label:'Open monitored sources',primary:true},{id:'later' as const,label:'Later',primary:false}],notice:{probe:'drafts' as const,severity:'medium' as const,link:notice.link}};
        this.rows.push({...row,digest:digestOf(row)});
      }
      for(const desk of this.w5??[])if(desk instanceof FakePlaybooksDesk)for(const notice of await desk.tenderNotices({businessId:business.id,orders:this.work.ordersFor(business.id),files:orderId=>this.work.orderFiles(business.id,orderId)})){
        const row={id:notice.subject+':'+notice.version,businessId:business.id,businessName:business.name,kind:'notice' as const,createdAt:notice.createdAt,title:notice.title,line:notice.line,actions:[{id:'open' as const,label:'Open tender desk',primary:true},{id:'later' as const,label:'Later',primary:false}],notice:{probe:'drafts' as const,severity:'medium' as const,link:notice.link}};
        this.rows.push({...row,digest:digestOf(row)});
      }
    }
    // C4 (T22): a bill due today or overdue in the open business, as a notice whose only action is Open.
    this.rows = this.rows.filter((row) => !row.id.startsWith('bill-due:'));
    const openBusiness = this.open ? this.businesses.find((b) => b.id === this.current) : undefined;
    if (openBusiness) for (const due of this.money.billDueRows()) {
      const row = { id: `${due.subject}:${due.version}`, businessId: openBusiness.id, businessName: openBusiness.name, kind: 'notice' as const, createdAt: due.createdAt, title: due.title, actions: [{ id: 'open' as const, label: 'Open', primary: true }], notice: { probe: 'bill' as const, severity: 'medium' as const, link: due.link } };
      this.rows.push({ ...row, digest: digestOf(row) });
    }
    // A vault may be locked while its source files are read asynchronously.
    this.rows=this.rows.filter(row=>!row.id.startsWith('tender-gap:')||this.businesses.some(b=>b.id===row.businessId&&(b.opens==='with-this-computer'||this.open&&b.id===this.current)));
    const rows =this.rows.filter((r) => !this.decided.has(r.id) && (scope === 'all' || r.businessId === this.current)).sort(queueOrder);
    // B3, as views/queue.ts summaryOf: a locked business's row is only "open it", so it is not counted as needing you.
    const open = rows.filter((r) => r.kind !== 'locked');
    const businesses = new Set(open.map((r) => r.businessId)).size;
    const count = String(open.length);
    const summary = open.length === 0 ? 'Nothing needs you.' : `${count} ${open.length === 1 ? 'needs' : 'need'} you, across ${businesses} ${businesses === 1 ? 'business' : 'businesses'}`;
    // W6 6G2: a card naming a retired agent says "(retired)" after its name.
    return { rows: clone(rows).map((row) => this.retire.rowName(row)), summary, needsYou: open.length, businesses };
  }

  private decide(p: ParamsOf<'venture.queue.decide'>): QueueDecision|Promise<QueueDecision> {
    const row = this.rows.find((r) => r.id === p.id);
    if (!row) return { outcome: 'refused', line: 'This is no longer here.', reason: 'RESOLVED_ELSEWHERE' };
    if (this.decided.has(row.id)) return { outcome: 'refused', line: 'You decided this already.', reason: 'ALREADY_DECIDED' };
    if (p.digest !== row.digest) return { outcome: 'stale', line: 'This click did not run anything. Here is the new version.', latest: clone(row) };
    // C4 task 13: as views/queue.ts: a draft waiting for review takes a Reject also when its row lists Read and Approve only.
    const action = row.actions.find((a) => a.id === p.action) ?? (p.action === 'deny' && row.kind === 'draft' && row.viewRef?.kind === 'draft' ? { id: 'deny' as const, label: 'Reject', primary: false } : undefined);
    if (!action) return { outcome: 'refused', line: 'That is not a choice for this row.', reason: 'INVALID_ACTION' };
    if (action.requiresView && p.viewed !== true) return { outcome: 'refused', line: 'Open it and read it first.', reason: 'VIEW_FIRST' };
    if (row.kind === 'locked') return { outcome: 'refused', line: 'This business opens with its passphrase.', reason: 'PASSPHRASE_REQUIRED' };
    if (action.id === 'answer' && !(p.answer ?? '').trim()) return { outcome: 'refused', line: 'Write an answer first.', reason: 'ANSWER_REQUIRED' };
    // 4E4: a next step from meeting notes with no day takes the day as Approve's answer (chief/proposals.ts).
    if (row.needs?.answer === 'day' && action.id === 'approve' && !/^\d{4}-\d{2}-\d{2}$/.test(p.answer?.trim() ?? '')) return { outcome: 'refused', line: 'Pick the day for this step first.', reason: 'INVALID_VENTURE_REQUEST' };
    if (row.id.startsWith('social-revision:') && action.id === 'open') return {outcome: 'refused', reason: 'NOT_A_DECISION', line: 'Open Work to review the social revisions.'};
    if (row.id.startsWith('tender-gap:') && action.id === 'open') return {outcome: 'refused', reason: 'NOT_A_DECISION', line: 'Open Work to review the tender sources.'};
    if (row.id.startsWith('bill-due:') && action.id === 'open') return { outcome: 'refused', reason: 'NOT_A_DECISION', line: 'Open Money, then Bills.' };
    if(row.id.startsWith('narration-stage:')&&action.id==='approve')return this.work.narrationChain.decide(row,action.id).then(line=>{this.decided.add(row.id);return {outcome:'done' as const,line:line??'Done'};});
    const va=this.w4.quality.decideVa(row,action.id);if(va){this.decided.add(row.id);this.emit({type:'queue.changed',businessId:row.businessId,at:this.now()});return {outcome:'done',line:va};}
    const social=this.work.r5Delivery.decide(row,action.id)??this.work.phoneDelivery.decide(row,action.id)??this.work.devDelivery.decide(row,action.id)??this.work.careerDelivery.decide(row,action.id)??this.work.vaDelivery.decide(row,action.id)??this.work.youtubeServices.decide(row,action.id)??this.work.articleChain.decide(row,action.id)??this.work.socialChain.decide(row,action.id);
    if(social){this.decided.add(row.id);this.emit({type:'queue.changed',businessId:row.businessId,at:this.now()});return {outcome:'done',line:social};}
    const openPost=this.posting.decideOpen(row.id,action.id);if(openPost){if(openPost.outcome==='done')this.decided.add(row.id);return openPost;}
    this.decided.add(row.id);
    // 4J5: Issue or Cancel on a credit note's card does what the engine does, and says it in the engine's words.
    const credited = row.id.startsWith('credit:') ? this.money.decideCredit(row.id, action.id) : null;
    if (credited) {
      this.emit({ type: 'queue.changed', businessId: row.businessId, at: this.now() });
      return { outcome: 'done', line: credited };
    }
    // 4C2: Approve or Not now on a proposal's card from Chats (fake-chief.ts), in the engine's words.
    const proposed = this.chief.decide(row, action.id);
    if (proposed) {
      this.emit({ type: 'queue.changed', businessId: row.businessId, at: this.now() });
      return { outcome: 'done', line: proposed };
    }
    // 4F3: Resume, Run again and the round gate's Continue and Stop on a run-control row, in the engine's words.
    let controlled:ReturnType<FakeW4Desk['decideRunControl']>;
    try{controlled=this.w4.decideRunControl(row, action.id, p.answer);}catch(error){this.decided.delete(row.id);throw error;}
    if (controlled) {
      if(controlled instanceof Promise)return controlled.then(line=>{this.emit({type:'queue.changed',businessId:row.businessId,at:this.now()});return {outcome:'done' as const,line};},error=>{this.decided.delete(row.id);throw error;});
      this.emit({ type: 'queue.changed', businessId: row.businessId, at: this.now() });
      return { outcome: 'done', line: controlled };
    }
    // 4E4: I sent it on a follow-up, a reply's answer, or No notes after a call, in the engine's words.
    const networked = this.network.decide(row, action.id);
    if (networked) {
      this.emit({ type: 'queue.changed', businessId: row.businessId, at: this.now() });
      return { outcome: 'done', line: networked };
    }
    // 5A2: Approve on a sales proposal's row (fake-kit-sales.ts), in the engine's words.
    const sold = this.kitSales()?.decide(row, action.id);
    if (sold) {
      this.emit({ type: 'queue.changed', businessId: row.businessId, at: this.now() });
      return { outcome: 'done', line: sold };
    }
    if (action.id === 'approve' && row.viewRef?.kind === 'plan') {
      // B4 task 7: one price accepted on one press can be taken back (venture.queue.undo below).
      const undoable = this.desk.pressed(row.id, row.businessId, row.viewRef.id);
      this.desk.accept(row.businessId, row.viewRef.id);
      this.emit({ type: 'queue.changed', businessId: row.businessId, at: this.now() });
      // B3, as views/queue.ts planRows: the plan's line, or the price's own (one-shot A4), with no receipt.
      return { outcome: 'done', line: row.kind === 'price' ? `${row.title} accepted.` : QUEUE_FIXED_WORDS.planAccepted, ...(undoable ? { undoable: true as const } : {}) };
    }
    // C4 task 13: a draft's Approve or Reject moves its run, as the engine's review does (views/queue.ts). A sample row whose draft isn't listed moves nothing.
    if (row.kind === 'draft' && row.viewRef?.kind === 'draft' && (action.id === 'approve' || action.id === 'deny')) {
      const verdict = action.id === 'deny' ? 'rejected' : 'accepted';
      const runId = row.viewRef.id;
      try {
        let prior: DeliveryLite | undefined;
        // The status and the verdict move together, as the engine's review sets them (delivery/run-machine.ts).
        this.reviseDelivery(runId, (run) => { prior = clone(run); const choice = verdict === 'accepted' && run.editedText ? 'edited' : verdict; return { ...run, status: choice, verdict: { choice, reason: verdict === 'rejected' ? 'other' : null, at: this.now() }, awaitingYou: false, canAccept: false, ...(verdict === 'rejected' ? { editedText: null } : {}) }; });
        // C4 task 15: a reject can be taken back, in the engine's words.
        if (verdict === 'rejected' && prior) {
          this.w4.noteReject(row, runId, prior);
          this.emit({ type: 'queue.changed', businessId: row.businessId, at: this.now() });
          return { outcome: 'done', line: 'Draft rejected. The agent learns from it.' };
        }
      } catch { /* not listed */ }
    }
    this.lastDecided = `you chose ${action.label}: ${row.title}`;
    // C5 task 22, as views/readable-copy.ts.
    if (row.id.startsWith('readable-copy:')) {
      this.emit({ type: 'queue.changed', businessId: row.businessId, at: this.now() });
      return { outcome: 'done', line: action.id === 'approve' ? 'The readable copy is deleted.' : "Kept. Chausar won't ask about this copy again." };
    }
    const receiptId = RECEIPTED.has(row.kind) && (action.id === 'approve' || action.id === 'issue') ? `R-0${this.receiptSeq++}` : undefined;
    if (action.id === 'run-again' && row.viewRef?.kind === 'run') this.restart(row.viewRef.id);
    if (action.id === 'send-to-ca' && row.viewRef?.kind === 'file') this.extras.sentToCa(row.viewRef.id);
    this.emit({ type: 'queue.changed', businessId: row.businessId, at: this.now() });
    const said = DONE_LINES[action.id] ?? 'Done';
    return receiptId ? { outcome: 'done', line: `${said} · ${receiptId}`, receiptId } : { outcome: 'done', line: said };
  }

  private restart(runId: string) {
    const run = this.runs.find((r) => r.runId === runId);
    if (!run) return;
    run.state = 'active';
    delete run.error;
    run.steps = run.steps.map((s) => (s.state === 'failed' ? { id: s.id, purpose: s.purpose, state: 'current', elapsed: 'now' } : s));
    this.emit({ type: 'run.started', businessId: run.businessId, runId, at: this.now() });
  }

  private gate(p: ParamsOf<'venture.team.gate'>) {
    const agent = (this.agents[this.current] ?? []).find((a) => a.id === p.agentId);
    if (!agent) throw new EngineError('AGENT_NOT_FOUND', 'No such agent in this business.');
    const step = agent.steps.find((s) => s.id === p.stepId);
    if (!step) throw new EngineError('STEP_NOT_FOUND', 'No such step for this agent.');
    if (step.floor && p.gate === 'auto') throw new EngineError('GATE_FLOOR', 'This step always asks you.');
    step.gate = p.gate;
    return { agent: clone(agent) };
  }

  /**
   * venture.team.posture with the engine's ladder: rehearsal, shadow, approve each, auto with spot checks. The top step
   * is built but locked (4J15): it is refused AUTO_LOCKED whatever the readiness says, as the engine refuses it.
   */
  private posture(p: ParamsOf<'venture.team.posture'>) {
    const agent = (this.agents[this.current] ?? []).find((a) => a.id === p.agentId);
    if (!agent) throw new EngineError('AGENT_NOT_FOUND', 'That agent was not found.');
    const ladder: readonly Posture[] = ['rehearsal', 'shadow', 'approve-each', 'auto-spot-check'];
    if (!ladder.includes(p.posture)) throw new EngineError('INVALID_VENTURE_REQUEST', 'Choose practice, practice on real orders, approve each or spot checks.');
    if (p.posture === 'auto-spot-check') throw new EngineError('AUTO_LOCKED', AUTO_LOCKED_WORDS);
    agent.posture = p.posture;
    this.emit({ type: 'queue.changed', businessId: this.current, at: this.now() });
    return { agent: clone(agent) };
  }

  /** venture.client.add with the engine's checks; each field the owner typed becomes verified, applied evidence. */
  /** dryRun (review of A1, row 10): the checks and the client as it would be, with nothing stored. */
  private addClient(p: Record<string, unknown>, dryRun = false): ClientLite {
    const text = (value: unknown) => (typeof value === 'string' && value.trim() ? value.trim() : null);
    const name = text(p.name);
    if (!name || name.length < 2 || name.length > 120 || /[\n\r\t]/.test(name)) throw new EngineError('INVALID_VENTURE_REQUEST', 'Client name must be between 2 and 120 characters.');
    const email = text(p.email);
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new EngineError('INVALID_VENTURE_REQUEST', 'Use an email address like name@example.com.');
    const taxId = text(p.taxId)?.toUpperCase().replace(/\s+/g, '') ?? null;
    if (taxId && !/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(taxId)) throw new EngineError('INVALID_TAX_ID', "Check the client's GSTIN.");
    const note = text(p.note);
    if (note && note.length > 500) throw new EngineError('INVALID_VENTURE_REQUEST', 'Note must be between 1 and 500 characters.');
    // One-shot C6: a phone or WhatsApp number, kept as typed, its WhatsApp digits worked out as the engine does.
    const typedPhone = text(p.phone);
    const reach = typedPhone === null ? null : this.phoneOf(typedPhone, text(p.countryCode));
    const client: ClientLite = {
      id: dryRun ? 'c-new-pending' : `c-new-${this.clientSeq++}`, at: this.now(), name, email, countryCode: text(p.countryCode), taxId,
      stateCode: taxId ? taxId.slice(0, 2) : text(p.stateCode), note, ...(reach ?? {}),
    };
    if (dryRun) return clone(client);
    const consent = this.aiDefault.consentFor(this.current, client.id, this.now());
    if (consent) client.aiConsent = consent;
    this.clients[this.current] = [client, ...(this.clients[this.current] ?? [])];
    const fields = { name: client.name, email: client.email, countryCode: client.countryCode, taxId: client.taxId, stateCode: client.stateCode, note: client.note, phone: client.phone ?? null };
    for (const [field, value] of Object.entries(fields)) {
      if (value === null) continue;
      this.evidence.unshift({ id: `ev-${client.id}-${field}`, subject: `client:${client.id}`, field, value, type: 'owner-entered', strength: 'verified', claim: 'observed', source: 'You entered this.', applied: true });
    }
    return clone(client);
  }

  /**
   * venture.evidence.apply with the engine's rules: a needs-your-data item has no value to apply, and weaker
   * evidence never replaces a verified stored value (EVIDENCE_WEAK). Applying settles the field's other items and
   * writes name, email and note through to the client.
   */
  private applyEvidence(id: string) {
    const item = this.evidence.find((e) => e.id === id);
    if (!item) throw new EngineError('EVIDENCE_NOT_FOUND', 'This evidence is not in this business.');
    if (item.applied) return { item: clone(item) };
    if (item.claim === 'needs-your-data') throw new EngineError('INVALID_VENTURE_REQUEST', "There's no value to apply: this asks for your data.");
    const peers = this.evidence.filter((e) => e.subject === item.subject && e.field === item.field);
    const stored = peers.find((e) => e.applied);
    if (stored && stored.strength === 'verified' && item.strength !== 'verified') throw new EngineError('EVIDENCE_WEAK', "A checked value is stored for this. Weaker evidence can't replace it.");
    for (const peer of peers) peer.applied = peer.id === item.id;
    if (item.subject.startsWith('client:') && (item.field === 'name' || item.field === 'email' || item.field === 'note')) {
      const clientId = item.subject.slice('client:'.length);
      for (const list of Object.values(this.clients)) {
        const client = list.find((c) => c.id === clientId);
        // W6 6G3: the owner applying a suggestion is a row in the client's field history, as the engine's ledger writes it.
        if (client && client[item.field] !== item.value) this.w5?.find((desk): desk is FakeCrmDesk => desk instanceof FakeCrmDesk)?.recordClientChange(clientId, item.field, client[item.field] ?? null, item.value, 'owner', item.id);
        if (client) client[item.field] = item.value;
      }
    }
    return { item: clone(item) };
  }
  /** W6 6G3: the owner's own value for a client field (venture.crm.client.edit), as owner-entered evidence written through. */
  private editClientField(clientId: string, field: 'name' | 'email' | 'note' | 'phone', value: string): void {
    const client = (this.clients[this.current] ?? []).find((c) => c.id === clientId);
    if (!client) return;
    const reach = field === 'phone' ? this.phoneOf(value, client.countryCode) : null;
    for (const item of this.evidence) if (item.subject === `client:${clientId}` && item.field === field) item.applied = false;
    this.evidence.unshift({ id: `ev-${clientId}-${field}-${this.clientSeq++}`, subject: `client:${clientId}`, field, value, type: 'owner-entered', strength: 'verified', claim: 'observed', source: 'You entered this.', applied: true });
    client[field] = value;
    if (reach) client.whatsapp = reach.whatsapp;
  }
  /** One-shot C6: the engine's own phone rules (clients/phone.ts), the business's country when the client has none. */
  private phoneOf(typed: string, country: string | null): { phone: string; whatsapp: string } {
    try { return clientPhone(typed, country ?? this.ventures.get(this.current)?.countryCode ?? 'IN'); }
    catch { throw new EngineError('INVALID_VENTURE_REQUEST', PHONE_REFUSED); }
  }
  /** venture.journal.resolve: the owner says what they found on an unknown outcome. Nothing is sent again. */
  private resolveJournal(p: ParamsOf<'venture.journal.resolve'>) {
    const entry = this.journal.find((e) => e.id === p.entryId);
    if (!entry) throw new EngineError('JOURNAL_NOT_FOUND', 'This action is not in the journal.');
    if (p.outcome !== 'sent' && p.outcome !== 'not-sent') throw new EngineError('INVALID_VENTURE_REQUEST', 'Say whether it went out: sent or not-sent.');
    if (entry.state !== 'outcome_unknown') throw new EngineError('JOURNAL_NOT_UNKNOWN', 'Only an action whose outcome is unknown can be settled. This one already has an outcome.');
    const sent = p.outcome === 'sent';
    entry.state = sent ? 'applied' : 'rejected';
    entry.line = sent ? 'You checked: it happened.' : 'You checked: it did not happen. Propose it again to do it.';
    if (p.note) entry.line = `${entry.line} Your note: ${p.note}`;
    entry.at = this.now();
    return { entry: clone(entry) };
  }
  /** venture.evidence.dismiss: the owner said no to a suggestion. A value in use stays; apply another one instead. */
  private dismissEvidence(id: string) {
    const item = this.evidence.find((e) => e.id === id);
    if (!item) throw new EngineError('EVIDENCE_NOT_FOUND', 'This evidence is not in this business.');
    if (item.applied) throw new EngineError('EVIDENCE_APPLIED', 'This value is in use. Apply a different one to replace it.');
    item.dismissed = true;
    return { item: clone(item) };
  }

  // -------------------------------------------------------------------------------------------------------------
  // Onboarding, in the engine's order: countries and the template preview before any vault; workspace.create makes
  // the vault (it refuses while one is open); then venture.create, the template interview and the plan inside it.
  // A new business gets the queue view's rows: the plan first, then Connect your AI, Set your prices and, when this
  // computer keeps the key and no recovery code exists yet, Keep this business.
  // -------------------------------------------------------------------------------------------------------------

  /** W4 4J21: the hosted session's `me` as the hosted server sends it (trials on in the sample), or null off hosted. */
  hostedMe(): HostedMeLite | null {
    return this.hosted ? { trials: true, trial: this.trial ? this.trialView() : null } : null;
  }

  /** The hosted session view of a temporary business (hosted/trial.ts trialView), in the hosted server's words. */
  private trialView() {
    const ending = this.trial === 'ending';
    const expiresAt = new Date(Date.parse(this.now()) + (ending ? 20 : 6 * 24 + 20) * 3_600_000).toISOString();
    return {
      temporary: true as const, line: 'This business is temporary until you add your email.', expiresAt, endsSoon: ending,
      warning: ending ? 'This business will be deleted within a day unless you add your email.' : null,
    };
  }

  private onboarding(method: string, p: Record<string, unknown>): unknown {
    switch (method) {
      case 'workspace.status': {
        const business = this.open ? this.businesses.find((b) => b.id === this.current) : undefined;
        return {
          open: this.open, workspace: business ? { name: business.name } : undefined,
          // The open business's folder, as workspace.list names it (engine.ts workspace.status).
          ...(business && !this.hosted ? { folder: business.id } : {}),
          unlock: business ? (business.opens === 'needs-passphrase' ? 'typed' : 'this-computer') : undefined,
          closedByOwner: this.closedByOwner, experimental: true,
          ...(this.hosted ? { hosted: { businesses: this.businesses.map((b) => ({ id: b.id, name: b.name })), ...(this.trial ? { trial: this.trialView() } : {}) } } : {}),
        };
      }
      // C7: as engine.ts answers them (whats-new-file.ts): { version, seen }; a mark for another version is refused.
      case 'whatsNew.get':
        if (Object.keys(p).length) throw new EngineError('INVALID_REQUEST', 'Send an empty request.');
        return { version: this.version, seen: this.seenVersion === this.version };
      case 'whatsNew.seen':
        if (Object.keys(p).length !== 1 || p.version !== this.version) throw new EngineError('INVALID_REQUEST', 'Mark the version Chausar is running.');
        this.seenVersion = this.version;
        return { version: this.version, seen: true };
      case 'workspace.lock': {
        this.endPlaybookSession();
        this.open = false;
        this.closedByOwner = true;
        // engine.ts closeVault: the draft desk's AI goes with the vault that closed.
        this.desk.clearDraft();
        return { locked: true };
      }
      case 'workspace.create': return this.createWorkspace(p);
      case 'workspace.backups.list': {
        if (this.open) return NOT_ONBOARDING;
        // No business open (Welcome back): every backup on this computer, newest first.
        const all: BackupLite[] = this.businesses.flatMap((b) => this.desk.backupsOf(b.id));
        return { backups: clone(all.sort((a, b) => b.at.localeCompare(a.at))), more: false };
      }
      case 'workspace.recover': return this.recover(p);
      case 'workspace.restore': return this.restoreAsNew(p);
      case 'workspace.transfer.import': return this.moveHere(p);
      case 'workspace.transfer.peek': return this.movePeek(p);
      case 'workspace.delete': return this.deleteBusiness(p);
      case 'venture.countries': return clone(COUNTRIES);
      case 'venture.country.suggest': return fakeCountrySuggestion(p, this.desk.request(this.open && this.ventures.has(this.current) ? 'venture.models.status' : 'venture.ai.status', {}) as ModelStatusLite, this.hosted, COUNTRIES);
      case 'venture.preview': {
        const idea = this.idea(p.idea);
        const type = classify(idea);
        const label = (value: string) => ({ value, label: 'assumption' as const, by: 'template' as const });
        return {
          idea, country: clone(this.country(p.countryCode)), serviceType: label(type), serviceLabel: SERVICE_LABELS[type],
          oneLiner: label(`A built-in ${SERVICE_LABELS[type].toLowerCase()} plan, not fitted to what you wrote.`), by: 'template', saved: false,
        };
      }
      case 'venture.create': {
        // core/venture.ts exactPayload: the idea, the country and a working name, and nothing else.
        if (Object.keys(p).some((key) => key !== 'idea' && key !== 'countryCode' && key !== 'workingName')) throw new EngineError('INVALID_VENTURE_REQUEST', 'Send the required fields and nothing else.');
        if (this.ventures.has(this.current)) throw new EngineError('VENTURE_EXISTS', 'This workspace already has a business. Chausar keeps one business per workspace.');
        const idea = this.idea(p.idea);
        const country = this.country(p.countryCode);
        const named = typeof p.workingName === 'string' ? p.workingName.trim() : null;
        if (p.workingName !== undefined && (named === null || named.length < 2 || named.length > 80)) throw new EngineError('INVALID_VENTURE_REQUEST', 'The working name must be between 2 and 80 characters.');
        const venture: HeldVenture = { workingName: named ?? 'My service business', serviceType: null, idea, countryCode: country.code };
        this.ventures.set(this.current, venture);
        this.aiReads.set(this.current, this.firstRun.takeAiReads());
        this.interviews.set(this.current, this.templateInterview(country.code));
        // The AI connected before the vault comes into the business, and the draft desk is wiped (the engine's handover).
        // A4 fix round (core/venture.ts): when the draft reused another business's Codex or Claude Code
        // (venture.ai.reuse), the decision says where it came from.
        const reusedFrom = this.desk.adoptDraft(this.current);
        if (reusedFrom) this.w4.chausarNote(`ai-setup:${reusedFrom}`, 'reuse-ai', `This business uses the same AI as ${this.businessName(reusedFrom)}.`);
        return { venture: { id: `venture_${this.current}`, workingName: venture.workingName, serviceType: null }, done: 0, total: 2 };
      }
      case 'venture.interview.next': {
        const questions = this.interviews.get(this.current);
        if (!questions) return NOT_ONBOARDING;
        return { interview: { questions: clone(questions) }, done: questions.every((q) => q.answer !== null) };
      }
      case 'venture.interview.answer': {
        const questions = this.interviews.get(this.current);
        if (!questions) return NOT_ONBOARDING;
        return this.answer(questions, p);
      }
      case 'venture.blueprint.draft': {
        const questions = this.interviews.get(this.current);
        if (!questions) return NOT_ONBOARDING;
        return withPriceGuide(this.draftPlan(questions, p.shown, p.useTemplate === true), this.ventures.get(this.current)?.countryCode ?? 'IN');
      }
      default: return NOT_ONBOARDING;
    }
  }

  private idea(value: unknown): string {
    const idea = typeof value === 'string' ? value.replace(/\r\n/g, '\n').trim() : '';
    if (idea.length < 10 || idea.length > 2000) throw new EngineError('INVALID_VENTURE_REQUEST', 'Your idea must be between 10 and 2000 characters.');
    return idea;
  }

  private country(code: unknown) {
    const country = COUNTRIES.find((c) => c.code === code);
    if (!country) throw new EngineError('UNKNOWN_COUNTRY', 'Choose a country from the list.');
    return country;
  }

  private createWorkspace(p: Record<string, unknown>): WorkspaceCreated {
    if (this.open) throw new EngineError('VAULT_OPEN', 'Lock the current workspace before creating another.');
    if (this.hosted && Object.keys(p).some((key) => key !== 'name' && key !== 'pack')) throw new EngineError('INVALID_REQUEST', 'Send only the name and the pack.');
    const name = typeof p.name === 'string' ? p.name.trim() : '';
    if (name.length < 2 || name.length > 100) throw new EngineError('INVALID_NAME', 'Give your business a name.');
    if (p.pack !== undefined && p.pack !== 'services') throw new EngineError('UNKNOWN_PACK', 'Choose an available business starter pack.');
    const typed = typeof p.passphrase === 'string';
    if (!this.hosted && !typed && !this.deviceKeys) throw new EngineError('DEVICE_KEYS_UNAVAILABLE', 'This computer has no keyring Chausar can use, so Chausar asks for a passphrase.');
    if (typed && ((p.passphrase as string).length < 12 || (p.passphrase as string).length > 1024)) throw new EngineError('WEAK_PASSPHRASE', 'Use a passphrase of 12 to 1024 characters.');
    const id = this.freeId(name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'business');
    const shown = typed || this.hosted;
    this.businesses.push({ id, name, serviceType: 'other', opens: typed ? 'needs-passphrase' : 'with-this-computer', recovery: shown ? 'made' : 'not-made', ...(typed ? { passphrase: p.passphrase as string } : {}) });
    this.endPlaybookSession();
    this.scheduledSession++;
    this.current = id;
    this.open = true;
    this.closedByOwner = false;
    const code = shown ? SAMPLE_RECOVERY_CODE : null;
    return { workspace: { name }, folder: id, unlock: typed ? 'passphrase' : 'this-computer', recoveryKit: code, recoveryCode: code, experimental: true };
  }

  // -------------------------------------------------------------------------------------------------------------
  // Custody with no business open: the recovery code, a backup opened as a new business, a business moved here. And
  // deleting the open business. The engine's rules: one business open at a time; a new passphrase only when this
  // computer can't keep the key (DEVICE_KEYS_UNAVAILABLE); the engine's own words for each refusal.
  // -------------------------------------------------------------------------------------------------------------

  /** A folder name not taken yet: slug, slug-2, slug-3. */
  private freeId(slug: string): string {
    let id = slug;
    for (let n = 2; this.businesses.some((b) => b.id === id); n++) id = `${slug}-${n}`;
    return id;
  }

  private notWhileOpen(): void {
    if (this.open) throw new EngineError('VAULT_OPEN', 'Lock the current workspace first.');
  }

  /** How a business opens after a new key: this computer's, or the new passphrase when it can't keep one. */
  private newKey(p: Record<string, unknown>): { opens: HeldBusiness['opens']; passphrase?: string } {
    if (typeof p.passphrase === 'string') {
      if (p.passphrase.length < 12 || p.passphrase.length > 1024) throw new EngineError('WEAK_PASSPHRASE', 'Use a passphrase of 12 to 1024 characters.');
      return { opens: 'needs-passphrase', passphrase: p.passphrase };
    }
    if (!this.deviceKeys) throw new EngineError('DEVICE_KEYS_UNAVAILABLE', NO_KEYRING);
    return { opens: 'with-this-computer' };
  }

  private endPlaybookSession(): void {
    this.w5?.find((desk):desk is FakePlaybooksDesk=>desk instanceof FakePlaybooksDesk)?.endSession();
  }

  private openHere(business: HeldBusiness): { workspace: { id: string; name: string } } {
    this.endPlaybookSession();
    this.scheduledSession++;
    this.current = business.id;
    this.open = true;
    this.closedByOwner = false;
    this.emit({ type: 'queue.changed', businessId: business.id, at: this.now() });
    return { workspace: { id: business.id, name: business.name } };
  }

  /** workspace.recover: the recovery code opens the business, and this computer keeps the key again. */
  private recover(p: Record<string, unknown>) {
    this.notWhileOpen();
    const business = this.businesses.find((b) => b.id === p.folder);
    if (!business) throw new EngineError('WORKSPACE_NOT_FOUND', 'No business in that folder.');
    if (typeof p.recoveryCode !== 'string' || !SAMPLE_CODES.has(p.recoveryCode) || business.recovery !== 'made') throw new EngineError('UNLOCK_FAILED', UNLOCK_FAILED);
    const key = this.newKey(p);
    business.opens = key.opens;
    business.passphrase = key.passphrase;
    business.recovery = 'made';
    return this.openHere(business);
  }

  /**
   * workspace.restore: a backup by its name, opened as a new business beside the original. It opens the way the
   * backup does: with the passphrase it was locked with, with this computer's key, or with the recovery code.
   */
  private restoreAsNew(p: Record<string, unknown>) {
    this.notWhileOpen();
    const source = this.businesses.find((b) => this.desk.backupsOf(b.id).some((backup) => backup.file === p.backupFile));
    if (!source) throw new EngineError('BACKUP_NOT_FOUND', CUSTODY_ERROR_WORDS.BACKUP_NOT_FOUND);
    const coded = typeof p.recoveryCode === 'string';
    let key: { opens: HeldBusiness['opens']; passphrase?: string };
    if (coded) {
      if (!SAMPLE_CODES.has(p.recoveryCode as string)) throw new EngineError('UNLOCK_FAILED', 'Unable to unlock backup. Check your credential or use a valid backup.');
      key = this.newKey(p);
    } else if (source.opens === 'needs-passphrase') {
      if (typeof p.passphrase !== 'string') throw new EngineError('PASSPHRASE_REQUIRED', CUSTODY_ERROR_WORDS.PASSPHRASE_REQUIRED);
      if (p.passphrase !== source.passphrase) throw new EngineError('UNLOCK_FAILED', 'Unable to unlock backup. Check your credential or use a valid backup.');
      key = { opens: 'needs-passphrase', passphrase: p.passphrase };
    } else if (source.opens === 'key-missing') {
      throw new EngineError('DEVICE_KEY_FAILED', CUSTODY_ERROR_WORDS.DEVICE_KEY_FAILED);
    } else {
      key = { opens: 'with-this-computer' };
    }
    const id = this.freeId(typeof p.folder === 'string' && p.folder ? p.folder : `${source.id}-restored`);
    const restored: HeldBusiness = { id, name: source.name, serviceType: source.serviceType, recovery: 'made', ...key };
    this.businesses.push(restored);
    const venture = this.ventures.get(source.id);
    if (venture) this.ventures.set(id, clone(venture));
    return { ...this.openHere(restored), folder: id };
  }

  /** C4 task 38, as the engine: the name and day inside a move file with the right code; a wrong code as import says it. Nothing written. */
  private movePeek(p: Record<string, unknown>) {
    if (Object.keys(p).some((key) => key !== 'fileText' && key !== 'transferCode')) throw new EngineError('INVALID_REQUEST', 'Send the move file and its code.');
    const text = typeof p.fileText === 'string' ? p.fileText : '';
    if (text.length > MOVE_MAX_CHARS) throw new EngineError('TRANSFER_TOO_LARGE', CUSTODY_ERROR_WORDS.TRANSFER_TOO_LARGE);
    let file: { backupFormat?: unknown; business?: unknown; name?: unknown; madeAt?: unknown };
    try { file = JSON.parse(text) as typeof file; } catch { file = {}; }
    if (file.backupFormat !== SAMPLE_MOVE_FORMAT || typeof file.business !== 'string' || typeof file.name !== 'string') throw new EngineError('TRANSFER_INVALID', CUSTODY_ERROR_WORDS.TRANSFER_INVALID);
    if (p.transferCode !== SAMPLE_MOVE_CODE) throw new EngineError('TRANSFER_CODE_WRONG', CUSTODY_ERROR_WORDS.TRANSFER_CODE_WRONG);
    return { name: file.name, movedOutAt: typeof file.madeAt === 'string' ? file.madeAt : null };
  }

  /** workspace.transfer.import: the move file and its code. A business already here is opened from the list instead. */
  private moveHere(p: Record<string, unknown>) {
    this.notWhileOpen();
    const text = typeof p.fileText === 'string' ? p.fileText : '';
    if (text.length > MOVE_MAX_CHARS) throw new EngineError('TRANSFER_TOO_LARGE', CUSTODY_ERROR_WORDS.TRANSFER_TOO_LARGE);
    let file: { backupFormat?: unknown; business?: unknown; name?: unknown };
    try { file = JSON.parse(text) as typeof file; } catch { file = {}; }
    if (file.backupFormat !== SAMPLE_MOVE_FORMAT || typeof file.business !== 'string' || typeof file.name !== 'string') throw new EngineError('TRANSFER_INVALID', CUSTODY_ERROR_WORDS.TRANSFER_INVALID);
    if (p.transferCode !== SAMPLE_MOVE_CODE) throw new EngineError('TRANSFER_CODE_WRONG', CUSTODY_ERROR_WORDS.TRANSFER_CODE_WRONG);
    if (this.businesses.some((b) => b.id === file.business)) throw new EngineError('TRANSFER_SAME_BUSINESS', CUSTODY_ERROR_WORDS.TRANSFER_SAME_BUSINESS);
    const key = this.newKey(p);
    const moved: HeldBusiness = { id: file.business, name: file.name, serviceType: 'other', recovery: 'made', ...key };
    this.businesses.push(moved);
    this.ventures.set(moved.id, { workingName: moved.name, serviceType: null, idea: '', countryCode: 'IN' });
    return { ...this.openHere(moved), folder: moved.id, unlock: key.opens === 'needs-passphrase' ? 'passphrase' : 'this-computer' };
  }

  /** workspace.delete: the business name exactly as the vault holds it; the business and its backups go, its exports stay. */
  private deleteBusiness(p: Record<string, unknown>) {
    const business = this.businesses.find((b) => b.id === this.current);
    if (!business) throw new EngineError('VAULT_LOCKED', 'This business is closed. Open it first.');
    if (p.confirmation !== business.name) throw new EngineError('CONFIRMATION_REQUIRED', 'Type the business name to delete it.');
    this.endPlaybookSession();
    this.businesses = this.businesses.filter((b) => b.id !== business.id);
    this.ventures.delete(business.id);
    this.desk.forgetAiSetup(business.id);
    const exportsKept = this.desk.exportsOf(business.id);
    // C4 task 37, as the engine: the name and how many backups went.
    const backupsRemoved = (this.desk.request('workspace.backups.list', {}) as { backups: { name: string | null }[] }).backups.filter((b) => b.name === business.name).length;
    this.desk.dropBackups(business.id);
    this.rows = this.rows.filter((r) => r.businessId !== business.id);
    this.open = false;
    this.current = '';
    return { deleted: true, name: business.name, backupsRemoved, copiesRemoved: [], exportsKept, externalCopies: 'Copies made outside this app must be removed by their owner.' };
  }

  private templateInterview(countryCode: string): InterviewQuestionLite[] {
    const india = countryCode === 'IN';
    return [
      { id: 'q_1', kind: 'choice', text: 'Who will your first clients be?', choices: [{ id: 'c_1', label: 'Small shops' }, { id: 'c_2', label: 'Cafes and restaurants' }], required: false, prefill: null, answer: null },
      { id: 'q_pricing_model', kind: 'choice', text: 'How will you charge?', choices: [{ id: 'monthly', label: 'Per month' }, { id: 'project', label: 'Per project' }, { id: 'hourly', label: 'Per hour' }], required: true, prefill: null, answer: null },
      { id: 'q_price', kind: 'money', text: 'What will you charge per month?', choices: [], required: false, prefill: null, answer: null },
      { id: 'q_tax', kind: 'yesno', text: india ? 'Are you registered for GST, so you charge it on your invoices?' : 'Do you charge any tax on your invoices?', choices: [], required: true, prefill: null, answer: null },
    ];
  }

  private answer(questions: InterviewQuestionLite[], p: Record<string, unknown>) {
    const question = questions.find((q) => q.id === p.questionId);
    if (!question) throw new EngineError('INVALID_VENTURE_REQUEST', 'There is no such question.');
    const answer = (p.answer ?? {}) as InterviewAnswer;
    if (answer.skipped === true) {
      if (question.required) throw new EngineError('INVALID_VENTURE_REQUEST', 'This question needs an answer.');
    } else if (question.kind === 'choice' && !question.choices.some((c) => c.id === answer.choiceId)) {
      throw new EngineError('INVALID_VENTURE_REQUEST', 'Choose one of the choices.');
    } else if (question.kind === 'yesno' && typeof answer.yes !== 'boolean') {
      throw new EngineError('INVALID_VENTURE_REQUEST', 'Answer yes or no.');
    }
    question.answer = clone(answer);
    if (question.id === 'q_tax') {
      const at = questions.findIndex((q) => q.id === 'q_tax_rate');
      if (answer.yes === true && at < 0) questions.push({ id: 'q_tax_rate', kind: 'rate', text: 'What GST rate do you charge, in percent?', choices: [], required: true, prefill: '18', answer: null });
      if (answer.yes !== true && at >= 0) questions.splice(at, 1);
    }
    return { interview: { questions: clone(questions) }, done: questions.every((q) => q.answer !== null) };
  }

  /**
   * The prices row in the engine's words (views/queue.ts): both offers start with no price, and tax counts as set only
   * when the owner answered it; left unanswered, Chausar assumed it and asks the owner to confirm.
   */
  private pricesRow(questions: InterviewQuestionLite[]): Pick<QueueRow, 'title' | 'line' | 'actions'> {
    const assumed = questions.find((q) => q.id === 'q_tax')?.answer?.assumed === true;
    const taxLabel = this.ventures.get(this.current)?.countryCode === 'IN' ? 'GST' : 'Tax';
    const noPrice = 'Monthly plan and One-off project have no price yet';
    const words = assumed ? NEW_BUSINESS_ROWS.prices.both : NEW_BUSINESS_ROWS.prices.set;
    const line = assumed ? `${noPrice}, and Chausar assumed you do not charge ${taxLabel}.` : `${noPrice}.`;
    return { title: words.title, line, actions: [{ id: 'set-prices', label: words.action, primary: true }] };
  }

  /** Review of A1 (row 3), as core/blueprint.ts shownOf: the card About you showed, checked before anything is drafted. */
  private shownOf(value: unknown): KeptShownLite | null {
    if (value === undefined) return null;
    const bad = () => new EngineError('INVALID_VENTURE_REQUEST', 'Send the required fields and nothing else.');
    if (!value || typeof value !== 'object' || Object.keys(value).some(key => !['by', 'name', 'offers', 'callId', 'oneLiner', 'customer'].includes(key)) || !['by', 'name', 'offers'].every(key => Object.hasOwn(value, key))) throw bad();
    const body = value as Record<string, unknown>;
    if (body.by !== 'model' && body.by !== 'template' && body.by !== 'owner') throw new EngineError('INVALID_VENTURE_REQUEST', 'Say who wrote the plan you kept: model, template or owner.');
    // A2, as core/blueprint.ts shownOf: the call id is checked right after who wrote it, before the name and offers.
    if (body.callId !== undefined && (typeof body.callId !== 'string' || !/^[A-Za-z0-9_-]{1,128}$/.test(body.callId))) throw new EngineError('INVALID_VENTURE_REQUEST', 'Send the id of the reading that wrote the plan.');
    const name = typeof body.name === 'string' ? body.name.replace(/\s+/g, ' ').trim() : '';
    if (name.length < 2 || name.length > 60) throw new EngineError('INVALID_VENTURE_REQUEST', 'The business name must be between 2 and 60 characters.');
    if (!Array.isArray(body.offers) || body.offers.length < 1 || body.offers.length > 3) throw new EngineError('INVALID_VENTURE_REQUEST', 'Keep one to 3 offers.');
    const offers = (body.offers as unknown[]).map((item) => {
      if (!item || typeof item !== 'object' || !['line,name', 'line,name,unit'].includes(Object.keys(item).sort().join(','))) throw bad();
      const offer = item as Record<string, unknown>;
      // As core/blueprint.ts shownOf: the unit the card showed, one of the engine's list; a card with none is per project.
      if (offer.unit !== undefined && !isOfferUnit(offer.unit)) throw new EngineError('INVALID_VENTURE_REQUEST', UNIT_CHOICE_LINE);
      const offerName = typeof offer.name === 'string' ? offer.name.replace(/\s+/g, ' ').trim() : '';
      if (offerName.length < 2 || offerName.length > 60) throw new EngineError('INVALID_VENTURE_REQUEST', 'The offer name must be between 2 and 60 characters.');
      if (typeof offer.line !== 'string' || offer.line.length > 200) throw new EngineError('INVALID_VENTURE_REQUEST', 'An offer line is at most 200 characters.');
      const line = offer.line.replace(/\s+/g, ' ').trim();
      if (/[\p{N}\p{Sc}]|:\/\//u.test(offerName) || /[\p{N}\p{Sc}]|:\/\//u.test(line)) throw new EngineError('INVALID_VENTURE_REQUEST', 'An offer is plain words with no amount or link. You set prices after the plan is kept.');
      return { name: offerName, line, ...(isOfferUnit(offer.unit) ? { unit: offer.unit } : {}) };
    });
    const details: { oneLiner?: string; customer?: string } = {};
    for (const [key, max, label] of [['oneLiner', 160, 'The one line summary'], ['customer', 200, 'Who it is for']] as const) {
      if (body[key] === undefined) continue;
      const value = body[key];
      if (typeof value === 'string' && /[\n\r\t]/.test(value.trim())) throw new EngineError('INVALID_VENTURE_REQUEST', `${label} must be one line.`);
      if (typeof value !== 'string' || value.trim().length < 2 || value.trim().length > max) throw new EngineError('INVALID_VENTURE_REQUEST', `${label} must be between 2 and ${max} characters.`);
      if (/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(value.trim())) throw new EngineError('INVALID_VENTURE_REQUEST', `${label} contains characters Chausar cannot keep.`);
      details[key] = value.trim();
    }
    return { name, by: body.by, ...(typeof body.callId === 'string' ? { callId: body.callId } : {}), offers, ...details };
  }

  private draftPlan(questions: InterviewQuestionLite[], rawShown?: unknown, useTemplate = true): BlueprintViewLite {
    const shown = this.shownOf(rawShown);
    // A1 re-review, as core/blueprint.ts: the kept card goes only with the built-in plan.
    if (shown && !useTemplate) throw new EngineError('INVALID_VENTURE_REQUEST', 'The plan you kept is saved with the built-in plan only.');
    if (!questions.every((q) => q.answer !== null)) throw new EngineError('INTERVIEW_INCOMPLETE', 'Answer the questions about your price and tax first.');
    if (shown && this.desk.blueprintFor(this.current)) throw new EngineError('PLAN_ALREADY_KEPT', 'Your plan is already saved. Change it on the plan page.');
    const venture = this.ventures.get(this.current)!;
    const business = this.businesses.find((b) => b.id === this.current)!;
    const kit = fakeKitForIdea(venture.idea);
    const type = kit?.registration.serviceType ?? classify(venture.idea);
    venture.serviceType = type;
    const at = this.now();
    const planId = `plan-${business.id}-1`;
    const label = <T,>(value: T) => ({ value, label: 'assumption' as const, by: 'template' as const });
    const oneLiner = `A built-in ${SERVICE_LABELS[type].toLowerCase()} plan, not fitted to what you wrote.`;
    if (!this.rows.some((r) => r.id === `q-plan-${business.id}`)) {
      const base = { businessId: business.id, businessName: business.name, createdAt: at };
      // views/queue.ts setupRows: the AI row only while templates serve both tiers, or while a connected AI cannot run.
      const ai = this.desk.aiState(business.id);
      const aiRow: Omit<QueueRow, 'digest'>[] = !ai ? [] : ai.kind === 'none'
        ? [{ ...base, id: `q-setup-ai-${business.id}`, kind: 'setup', title: NEW_BUSINESS_ROWS.ai.title, line: NEW_BUSINESS_ROWS.ai.line, actions: [{ id: 'connect', label: NEW_BUSINESS_ROWS.ai.action, primary: true }] }]
        : [{ ...base, id: `q-setup-ai-${business.id}`, kind: 'setup', title: QUEUE_FIXED_WORDS.aiAttention, line: ai.reason, actions: [{ id: 'connect', label: 'Open', primary: true }] }];
      const seeds: Omit<QueueRow, 'digest'>[] = [
        { ...base, id: `q-plan-${business.id}`, kind: 'plan', title: NEW_BUSINESS_ROWS.plan.title, line: oneLiner, viewRef: { kind: 'plan', id: planId },
          actions: [{ id: 'read', label: NEW_BUSINESS_ROWS.plan.read, primary: false }, { id: 'approve', label: NEW_BUSINESS_ROWS.plan.accept, primary: true, requiresView: true }] },
        ...aiRow,
        { ...base, id: `q-setup-prices-${business.id}`, kind: 'setup', ...this.pricesRow(questions), },
      ];
      if (business.recovery === 'not-made') {
        seeds.push({ ...base, id: `q-setup-keep-${business.id}`, kind: 'setup', title: NEW_BUSINESS_ROWS.keep.title, line: NEW_BUSINESS_ROWS.keep.line, actions: [{ id: 'keep', label: NEW_BUSINESS_ROWS.keep.action, primary: true }] });
      }
      this.rows.push(...seeds.map((seed) => ({ ...seed, digest: digestOf(seed) })));
      this.emit({ type: 'queue.changed', businessId: business.id, at });
    }
    const country = this.country(venture.countryCode);
    const india = country.code === 'IN';
    const offer = (id: string, name: string, model: 'monthly' | 'project', unit: 'month' | 'project') => ({
      id, name: label(name), description: label(`${name}, written from the built-in template.`),
      pricing: { model, quantityUnit: unit, unitPriceMinor: null, unitPriceLabel: 'not-set' as const, defaultQuantity: '1' },
    });
    const blueprint = {
      id: planId, at, version: 1, status: 'draft' as const, source: 'template' as const, digest: digestOf({ planId, at }), serviceType: type,
      name: label(venture.workingName), oneLiner: label(oneLiner), customer: label('Small businesses that want this done for them.'),
      offers: [offer('offer_1', 'Monthly plan', 'monthly', 'month'), offer('offer_2', 'One-off project', 'project', 'project')],
      deliverySteps: [
        { id: 'step_1', title: label('Collect what the client sends'), doneBy: 'you' as const, capability: 'planned' as const, note: 'You collect what the client sends and add the files to the order.' },
        { id: 'step_2', title: label('Do the work'), doneBy: 'you' as const, capability: 'planned' as const, note: 'You do the hands-on work.' },
        { id: 'step_3', title: label('Draft the reply'), doneBy: 'agent-then-you' as const, capability: 'drafts-now' as const, note: "An agent drafts a reply from the client's message. You check it." },
        { id: 'step_4', title: label('Send it'), doneBy: 'you' as const, capability: 'planned' as const, note: 'You send it to the client. Sending for you is planned.' },
      ],
      approvals: [label('Each draft before it goes to a client'), label('Prices and invoices')],
      backOffice: {
        currency: country.currency, taxLabel: india ? 'GST' : 'Tax',
        taxRegistered: questions.find((q) => q.id === 'q_tax')?.answer?.assumed === true
          ? { value: false, label: 'assumption' as const, by: 'template' as const }
          : { value: questions.find(q=>q.id==='q_tax')?.answer?.yes===true, label: 'told-by-you' as const, by: 'owner' as const },
        taxRateBps:questions.find(q=>q.id==='q_tax')?.answer?.yes===true&&questions.find(q=>q.id==='q_tax_rate')?.answer?.rate!==undefined?percentBps(questions.find(q=>q.id==='q_tax_rate')!.answer!.rate,'The tax rate'):'0',taxState:null,lutConfirmed:false,
        invoiceKind: india ? 'tax-invoice' as const : 'invoice' as const, taxInvoiceReady: false, taxInvoiceMissing: [], paymentRail: india ? 'razorpay' : 'paypal',
      },
      starterConnectorIds: [],
    };
    const templateView = { blueprint, offerReceipts: { offer_1: null, offer_2: null } };
    const view = kit ? fakeKitPlan(kit, templateView) : fakeSocialForIdea(venture.idea) ? fakeSocialPlan(templateView) : fakeCaForIdea(venture.idea) ? fakeCaPlan(templateView) : fakeYoutubeForIdea(venture.idea)?fakeYoutubePlan(templateView,this.hosted):templateView;
    // Review of A1 (row 3), as core/blueprint.ts applyShown: exactly the card's name and offers, by who wrote them, each
    // in the unit the card showed, with no price.
    if (shown) {
      // A1 re-review, as core/blueprint.ts: the AI's label only when this business holds the AI's about read.
      // A2: and only when the card's offers are the ones that read answered (core/blueprint.ts aboutReadCalled).
      const fold = (offers: readonly { name: string; line: string }[]) => JSON.stringify(offers.map((offer) => [offer.name.replace(/\s+/g, ' ').trim(), offer.line.replace(/\s+/g, ' ').trim()]));
      const read = shown.callId ? this.aiReads.get(business.id)?.find((call) => call.callId === shown.callId) : undefined;
      // As applyShown: offers the owner typed are told by the owner; the name and the one line stay the built-in plan's.
      const by = shown.by === 'owner' || (shown.by === 'model' && !(read && fold(read.offers) === fold(shown.offers))) ? 'template' as const : shown.by;
      const words = <T,>(value: T) => ({ value, label: 'assumption' as const, by });
      const offerWords = (value: string) => (shown.by === 'owner' ? { value, label: 'told-by-you' as const, by: 'owner' as const } : words(value));
      const template = (view.blueprint.offers as OfferLite[]).filter((offer) => !offer.addedByOwner);
      view.blueprint.name = words(shown.name);
      // One-shot B1 (A3 notes line 51), as applyShown: the one line from the kept offers, on the plan and its Today row.
      const line = shownLine(shown.offers.map((kept) => kept.name));
      if (line) view.blueprint.oneLiner = words(line);
      if (shown.oneLiner) view.blueprint.oneLiner = by === 'model' && read?.oneLiner === shown.oneLiner ? words(shown.oneLiner) : { value: shown.oneLiner, label: 'told-by-you', by: 'owner' };
      if (shown.customer) view.blueprint.customer = by === 'model' && read?.customer === shown.customer ? words(shown.customer) : { value: shown.customer, label: 'told-by-you', by: 'owner' };
      const planRow = this.rows.find((row) => row.id === `q-plan-${business.id}`);
      if (planRow) { planRow.line = view.blueprint.oneLiner.value; const { digest: _was, ...seed } = planRow; planRow.digest = digestOf(seed); }
      (view.blueprint as BlueprintViewLite['blueprint']).offers = shown.offers.map((kept, index) => ({
        id: `offer_${index + 1}`, ...(template[index]?.playbookOffer ? { playbookOffer: template[index]!.playbookOffer } : {}),
        name: offerWords(kept.name), description: offerWords(kept.line.length >= 2 ? kept.line : kept.name),
        pricing: { model: modelOfUnit(kept.unit ?? 'project'), quantityUnit: kept.unit ?? 'project' as const, unitPriceMinor: null, unitPriceLabel: 'not-set' as const, defaultQuantity: '1' },
      }));
      view.blueprint.source = (shown.oneLiner && view.blueprint.oneLiner.by === 'owner') || (shown.customer && view.blueprint.customer.by === 'owner') ? 'owner' : by;
      view.blueprint.digest = digestOf({ ...view.blueprint, digest: '' });
      view.offerReceipts = Object.fromEntries(view.blueprint.offers.map((offer) => [offer.id, null]));
    }
    this.desk.putBlueprint(business.id, view);
    return view;
  }
}

/**
 * B1 fix round 2 (quality findings 2 and 6): the fake flags a refusal by the engine's rule (owner-flag.ts refusalTravel).
 * It has no vault of its own, so a code the engine throws only from its vault, sync and storage internals
 * (INTERNAL_LINE_CODES: a short passphrase, a missing name) travels as the engine's does, without the flag, and the app
 * says its line. B1 fix round 3 (review 3, finding 1c): that rule exactly, with nothing of the fake's own on top, so a
 * test on the fake sees what the engine would show; the fake's own refusals say plain words instead
 * (tests/engine/fake-refusals-b1.test.ts).
 */
export function fakeFlags(error: EngineError): boolean {
  const internal = INTERNAL_LINE_CODES.includes(error.code) ? false : undefined;
  return refusalTravel(error.code, error.message, internal) === 'owner';
}

/** An EngineClient over the fake engine. Its status line says the data is a sample. */
export function createFakeClient(engine: FakeEngine = new FakeEngine()): EngineClient & { engine: FakeEngine } {
  const status = createStatusStore({ state: 'ok' });
  return {
    engine,
    transport: 'fake',
    // One-shot B1: refusals in the owner's words at the same edge as the real client (owner-errors.ts). B1 fix round 1:
    // the fake's refusals carry the owner flag as the engine's transports send it (platform/runtime/owner-flag.ts).
    request<M extends MethodName>(method: M, params?: ParamsOf<M>) { return (engine.request(method, params) as Promise<ResultOf<M>>).catch((error: unknown) => { throw ownerError(error instanceof EngineError && fakeFlags(error) ? { code: error.code, message: error.message, reason: error.reason, owner: true } : error); }); },
    subscribe: (listener) => engine.subscribe(listener),
    status: () => status.get(),
    onStatus: (listener) => status.subscribe(listener),
    // W4 4J21: as the hosted page's client reads `me` from the session (client.ts hostedMe).
    ...(engine.hostedMe() ? { hostedMe: async () => structuredClone(engine.hostedMe()) } : {}),
    // A5: the installed app's start at login, as the desktop answers it.
    ...(engine.background ? { getBackground: engine.background.getBackground, setBackground: engine.background.setBackground, getAskLater: engine.background.getAskLater, setAskLater: engine.background.setAskLater } : {}),
  };
}
