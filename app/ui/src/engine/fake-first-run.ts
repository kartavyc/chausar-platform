/**
 * Wave 6 first run in the fake engine, answering as the engine does:
 *   venture.ai.tools / .login.start / .login.cancel  each tool's own sign-in (platform/runtime/venture/models/login.ts):
 *       a sample Codex that is installed and signed out, whose device login prints a sample code and OpenAI's link,
 *       and finishes after three looks; Claude Code not installed. Nothing here starts a process.
 *   venture.about.read / .pick / .families           About you (core/about.ts), from the same families file. Without an
 *       AI it is the keyword guess; with one, a synthetic AI answer from the same guess and the family's own offers. A
 *       LinkedIn export is read from the same Profile.csv rules; a resume PDF is refused as on a computer with no PDF
 *       reader.
 *   venture.needs.list                                what the business needs (core/needs-data.ts), the same data: the
 *       kept plan's needs with their ways, or the field's list when none was kept.
 */
import { EngineError, type AboutReadLite, type FamilyTileLite, type CountryLite, type ModelStatusLite, type NeedsListLite, type ToolLite, type ToolsLite, type CodexSetupLite } from './types';
import { familyIdeaWith, familyOf, familyTiles, isFamilyId, keywordFamilyWith, type FamilyId } from '../../../../platform/runtime/venture/core/families';
import { NEED_IDS, businessFamily, businessNeeds, keptNeeds, neededGroups, ownerNeeds } from '../../../../platform/runtime/venture/core/needs-data';
import type { FindSourceView } from '../../../../platform/runtime/venture/customers/find-words';
import { PROFESSIONS } from '../../../../platform/runtime/venture/core/professions';
import { profileEntry, profileTextFromCsv } from '../../../../platform/runtime/venture/core/profile-csv';
import { pdfText } from '../../../../platform/runtime/venture/core/pdf-text-core';
import { isRefusal } from '../../../../platform/runtime/venture/refusal-brand';
import { keptTeamWith } from '../../../../platform/runtime/venture/agents/team-proposal';
import { aboutBefore, cardOffersHeld, cardOffersKept, cardTeamKept, saidSoFar, type AboutBefore } from '../../../../platform/runtime/venture/core/about-before';
import { ownIdea, ownOfferFrom } from '../../../../platform/runtime/venture/core/own-offer';
import { fallbackBusinessName, keptBusinessName, ownBusinessName } from '../../../../platform/runtime/venture/core/business-name';
import { followUpReply } from '../../../../platform/runtime/venture/core/about-reply';
import { unitPart } from '../../../../platform/runtime/venture/core/offer-units';
import { fakeOrderAgents } from './fake-order-agents';
import { PROFESSION_COMPLIANCE } from '../../../../platform/runtime/venture/core/compliance-data';
import { fakeTeamCheck } from './fake-hire';

export const FIRST_RUN_METHODS: ReadonlySet<string> = new Set([
  'venture.ai.tools', 'venture.ai.login.start', 'venture.ai.login.cancel',
  'venture.about.read', 'venture.about.pick', 'venture.about.families', 'venture.needs.list',
  // A2: the owner's yes to the Codex found on this computer (engine.ts answers it with or without a business).
  'venture.ai.setup.trust',
]);
/**
 * A2: the sample program digests: the Codex that comes with Chausar, and an owner's own Codex found on the search path.
 * A2 second review: an npm Codex is shown as the native codex.exe behind npm's shim, as codex-trust.ts shows it.
 */
const BUNDLED_SHA = 'b'.repeat(64);
const OWN_SHA = 'c'.repeat(64);
/** The engine's words (platform/runtime/codex-trust.ts SETUP_WORDS), word for word. */
const SETUP = {
  bundled: { state: 'trusted', origin: 'bundled', path: String.raw`C:\Program Files\Chausar\resources\codex\bin\codex.exe`, version: '0.166.0', sha256: BUNDLED_SHA, line: 'Uses the Codex 0.166.0 that comes with Chausar.' },
  review: { state: 'review', origin: null, path: String.raw`~\AppData\Roaming\npm\node_modules\@openai\codex\node_modules\@openai\codex-win32-x64\vendor\x86_64-pc-windows-msvc\bin\codex.exe`, version: '0.166.0', sha256: OWN_SHA, line: 'Codex 0.166.0 is on this computer and has what Chausar needs. Use it?' },
  owner: { state: 'trusted', origin: 'owner', path: String.raw`~\AppData\Roaming\npm\node_modules\@openai\codex\node_modules\@openai\codex-win32-x64\vendor\x86_64-pc-windows-msvc\bin\codex.exe`, version: '0.166.0', sha256: OWN_SHA, line: 'Uses your Codex 0.166.0, which you chose.' },
} as const satisfies Record<string, CodexSetupLite>;
/**
 * A2 second review, as app/desktop/codex-choice.cjs: main's own dialog for the owner's choice, its words from the held
 * review's real program (the path that is hashed and run, not the one shown from ~).
 */
const OWN_PROGRAM = String.raw`C:\Users\owner\AppData\Roaming\npm\node_modules\@openai\codex\node_modules\@openai\codex-win32-x64\vendor\x86_64-pc-windows-msvc\bin\codex.exe`;
const DIALOG = {
  title: 'Use Codex with Chausar?',
  detail: (version: string, path: string) => [
    "Codex is OpenAI's tool that your ChatGPT plan runs through. It is already on this computer.",
    'Chausar will use it for your AI work. Chausar never sees your password.',
    `Version ${version}, at ${path}`,
  ].join('\n\n'),
  buttons: ['Use this Codex', 'Cancel'],
} as const;
const NOT_CHOSEN = "Nothing changed. Codex wasn't chosen.";
/** A synthetic one-time code in Codex's own shape. Never a real code. */
export const FAKE_DEVICE_CODE = ['WXYZ', '12345'].join('-');
const DEVICE_LINK = 'https://auth.openai.com/codex/device';
const LOGIN_LINE = "Chausar starts each tool's own sign-in. It never sees your password or login files.";
const PROFILE_LINK_WORDS = 'Chausar never opens profile links. Ask LinkedIn for your data export (Settings, Data privacy, Get a copy of your data) and add the ZIP it sends you.';
const NO_PDF_READER = 'Chausar could not read that PDF. Paste a few lines about your work instead.';
const FILE_MAX_BASE64 = Math.ceil((1024 * 1024) / 3) * 4;
const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/;

export interface FirstRunHost {
  hosted: () => boolean;
  /** The draft desk's AI status (venture.ai.status). */
  aiStatus: () => ModelStatusLite;
  /** The open business: its idea, country, the family and the needs kept with it, and its lead sources; or null. */
  venture: () => { idea: string; country: { code: string; paymentRails?: readonly string[] } | null; familyId: string | null; needs?: readonly string[]; leadSources?: readonly FindSourceView[]; mapNote?: string | null } | null;
  countries: readonly CountryLite[];
  /** The fake's own idea classifier (fake.ts classify), as the engine passes classifyIdea. */
  classify: (idea: string) => string;
  /** The built-in plans' own labels ("Service business"), as the engine's SERVICE_TYPE_LABELS: never a business name. */
  planLabels: readonly string[];
}

const invalid = (message: string) => new EngineError('INVALID_VENTURE_REQUEST', message);
function exact(p: Record<string, unknown>, allowed: readonly string[], required: readonly string[] = []) {
  if (p === null || typeof p !== 'object' || Array.isArray(p)) throw invalid('Send one request object.');
  if (Object.keys(p).some((key) => !allowed.includes(key)) || required.some((key) => !Object.hasOwn(p, key))) throw invalid('Send the required fields and nothing else.');
}
function plain(value: unknown, field: string, min: number, max: number): string {
  if (typeof value !== 'string') throw invalid(`${field} must be text.`);
  const text = value.replace(/\r\n/g, '\n').trim();
  if (text.length < min || text.length > max) throw invalid(`${field} must be between ${min} and ${max} characters.`);
  if (CONTROL.test(text)) throw invalid(`${field} contains characters Chausar cannot keep.`);
  return text;
}
function bytesOf(value: unknown): Uint8Array {
  if (typeof value !== 'string' || value.length === 0 || value.length > FILE_MAX_BASE64 || !/^[A-Za-z0-9+/]+={0,2}$/.test(value)) throw invalid('Add a file of at most 1 MB.');
  const raw = atob(value);
  const bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  return bytes;
}
/** Only a stored Profile.csv can be read without inflating; the app sends exactly that (onboarding/linkedin.ts). */
function profileText(contentBase64: unknown): string {
  const entry = profileEntry(bytesOf(contentBase64));
  if (entry.method !== 0) throw invalid('Profile.csv in that ZIP could not be read.');
  return profileTextFromCsv(new TextDecoder('utf-8', { fatal: true }).decode(entry.packed));
}

/**
 * One-shot A5: the synthetic AI's pick of the owner's exact profession, as the engine's checked pick looks. It stands
 * in for the model: the first profession of the guessed field whose own name (a part of its label, such as "home
 * chef" in "Home chef or tiffin") is in the owner's words, else none, so the owner chooses. Only catalogue professions.
 */
function professionPick(familyId: FamilyId | null, words: string): AboutReadLite['profession'] {
  if (!familyId) return null;
  const text = ` ${words.toLowerCase().replace(/[^a-z]+/g, ' ')} `;
  const found = PROFESSIONS.find((item) => item.family === familyId && item.label.toLowerCase().split(/[(),]| or /).map((part) => part.replace(/[^a-z]+/g, ' ').trim()).some((part) => part.length >= 4 && text.includes(` ${part} `)));
  return found ? { id: found.id, label: found.label } : null;
}
/** A stand-in way to earn for the offers named, as plain as the real one must be: no prices, no links. */
function standInWay(offers: string[]): { customer: string; reach: string; teamDoes: string; youDo: string; firstWeek: string[] } {
  return {
    customer: 'Small businesses and people nearby who need this done well.',
    reach: 'A short list of likely customers, then a first message you send to each one.',
    teamDoes: 'Drafts each message and quote, keeps the list of leads and reminds you what is due.',
    youDo: 'Set your prices, approve and send each message, and do the work only you can do.',
    firstWeek: [`Make ${offers[0]} ready to sell, with your own price.`, 'Approve the first list of likely customers.', 'Send the first messages.'],
  };
}

/** A stand-in for what the stand-in way needs from outside: it finds customers, writes to them and is paid. */
const STAND_IN_NEEDS = ['find-customers', 'write-to-customers', 'payments'];

/**
 * A stand-in for the small team the AI proposes beside the way (agents/team-proposal.ts), written as the real one is
 * asked to be: one act to a job and to a duty, said to the owner ("you"). The same keptTeamWith checks it and gives each
 * card its digest, so venture.agents.hire.team takes these cards as it takes the engine's.
 */
function standInTeam(): unknown[] {
  return [
    { name: 'Asha', job: 'Lists likely customers for you.', duties: ['Lists likely customers from public sources', 'Flags the ones that fit your offer'], reads: ['plan', 'trackers'] },
    { name: 'Kabir', job: 'Drafts quotes for your approval.', duties: ['Drafts a quote for each enquiry', 'Prepares a first message for your approval'], reads: ['plan', 'clients'] },
    { name: 'Meera', job: 'Keeps track of replies.', duties: ['Tracks who replied', 'Summarises open orders each week'], reads: ['clients', 'orders', 'trackers'] },
  ];
}

/**
 * A stand-in for the business name the AI proposes (core/business-name.ts): the place the owner named after "in" and
 * the field's first word, held to the engine's own check; no name when the words name no place.
 */
function standInName(words: string, label: string): string | null {
  const place = /\bin ([A-Z][a-z]+(?: [A-Z][a-z]+)?)\b/.exec(words)?.[1];
  return place ? keptBusinessName(`${place} ${label.split(' ')[0]} Studio`) : null;
}
/** A refusal from the shared checks, said as the engine says it. */
function refused(error: unknown): never { const known = error as { code: string; message: string }; throw new EngineError(known.code, known.message); }

/** The field tiles with their professions in the catalogue's order, as core/about.ts aboutFamilies lists them. */
function familiesWithProfessions(): FamilyTileLite[] {
  return familyTiles().map((tile) => ({ ...tile, professions: PROFESSIONS.filter((item) => item.family === tile.id).map(({ id, label }) => ({ id, label })) }));
}

/** A1 final check and A2: one AI About you read, by its call id, with the offers it answered. */
export type AboutCallLite = { callId: string; offers: { name: string; line: string }[]; oneLiner?: string; customer?: string };

export class FakeFirstRun {
  private readonly host: FirstRunHost;
  private codex: { signedIn: 'yes' | 'no'; login: ToolLite['login']; looks: number } = { signedIn: 'no', login: { state: 'idle', code: null, link: null, line: null }, looks: 0 };

  constructor(host: FirstRunHost) { this.host = host; }

  /** A2: which Codex setup this fake computer has: the bundled one in use, unless a test found the owner's own. */
  private setup: CodexSetupLite = { ...SETUP.bundled };
  /** Tests: the owner's own Codex is found and no setup is in use yet, so Chausar asks the owner first. */
  reviewCodex(): void { this.setup = { ...SETUP.review }; this.heldReview = true; }
  /** A2 review: whether a review of the owner's own Codex is held for its yes, as codex-trust.ts holds reviews. */
  private heldReview = false;
  /**
   * A2 review: the setup Your AI shows. A2 second review: the same as the first run's, the Codex that comes with Chausar
   * in use, unless a test found the owner's own Codex (reviewCodex), which then waits for the owner's yes.
   */
  connectionsSetup(): CodexSetupLite {
    return { ...this.setup };
  }
  /** A2: the tiny test call's failure in the engine's words, or null when it passes. */
  private testProblem: string | null = null;
  /**
   * Tests (A2 second review): how the owner answers main's own dialog: 'use' (the default, "Use this Codex"), 'cancel'
   * (Cancel or Escape), or 'missing' (a route with no desktop main process, such as the local web page).
   */
  codexDialog(answer: 'use' | 'cancel' | 'missing'): void { this.dialogAnswer = answer; }
  private dialogAnswer: 'use' | 'cancel' | 'missing' = 'use';
  /** Tests: the dialogs main showed, in order. */
  readonly dialogs: { title: string; detail: string; buttons: string[] }[] = [];
  /** Tests: the sample Codex says it is signed in, but its tiny test call fails with these words. */
  failTest(line: string): void { this.testProblem = line; }

  /** Whether Codex can be used: a setup in use, as the engine's tools view needs. */
  codexTrusted(): boolean { return this.setup.state === 'trusted'; }

  /** Whether the sample Codex says it is signed in (its presets can then connect). */
  codexSignedIn(): boolean { return this.codex.signedIn === 'yes' && this.codexTrusted() && !this.testProblem; }

  /** A3 (L1): what the engine's availability reads of this Codex: a setup in use, its own sign-in and its version. */
  codexLook(): { trusted: boolean; signedIn: 'yes' | 'no'; version: string | null } {
    return { trusted: this.codexTrusted(), signedIn: this.codex.signedIn, version: this.setup.version };
  }

  /** Tests: the sample Codex is already signed in. */
  signIn(): void { this.codex = { signedIn: 'yes', login: { state: 'idle', code: null, link: null, line: null }, looks: 0 }; }

  request(method: string, p: Record<string, unknown>): unknown {
    if (method === 'venture.ai.setup.trust') return this.trust(p);
    if (method !== 'venture.needs.list' && this.host.hosted()) throw new EngineError('HOSTED_NOT_AVAILABLE', 'The hosted web app adds your AI after you keep your business.');
    switch (method) {
      case 'venture.ai.tools': exact(p, []); return this.tools();
      case 'venture.ai.login.start': return this.start(this.cli(p));
      case 'venture.ai.login.cancel': return this.cancel(this.cli(p));
      case 'venture.about.read': return this.read(p);
      case 'venture.about.pick': return this.pick(p);
      case 'venture.about.families': exact(p, []); return { families: familiesWithProfessions() };
      case 'venture.needs.list': return this.needs(p);
      default: throw new EngineError('NOT_BUILT_YET', 'This part of Chausar is not built yet.');
    }
  }

  private cli(p: Record<string, unknown>): 'codex' | 'claude-code' {
    exact(p, ['cli'], ['cli']);
    if (p.cli !== 'codex' && p.cli !== 'claude-code') throw invalid('Choose Codex or Claude Code.');
    return p.cli;
  }

  private codexView(): ToolLite {
    // A2, as models/login.ts: the tool's own "signed in" counts once the tiny test call worked; a Codex not chosen is not tried.
    const said = this.codex.signedIn, chosen = this.setup.state === 'trusted';
    const tested = said === 'yes' && chosen ? (this.testProblem ? { tested: 'failed' as const, problem: this.testProblem } : { tested: 'passed' as const }) : {};
    const signedIn = said === 'yes' && (!chosen || this.testProblem) ? 'unknown' as const : said;
    return { cli: 'codex', label: 'Codex', found: true, signedIn, login: { ...this.codex.login }, setup: { ...this.setup }, ...tested };
  }

  /**
   * A2, as engine.ts and codex-trust.ts record: only the exact Codex shown, in the app, here. A2 second review, as the
   * desktop main process answers it (codex-choice.cjs): only the window's cli and sha256 go on; a Codex already in use
   * is answered without a dialog; else main shows its own dialog from the held review, and only "Use this Codex"
   * records it. A route without main (the hosted app, the local web page) is refused.
   */
  private trust(p: Record<string, unknown>): { setup: CodexSetupLite } {
    if (this.host.hosted() || this.dialogAnswer === 'missing') throw new EngineError('APP_APPROVAL_REQUIRED', 'Do this inside the Chausar app.');
    const asked = { cli: p.cli, sha256: p.sha256 };
    if (asked.cli !== 'codex' || typeof asked.sha256 !== 'string' || !/^[a-f0-9]{64}$/.test(asked.sha256)) throw invalid('Choose the Codex Chausar showed you.');
    if (this.setup.state === 'trusted' && this.setup.sha256 === asked.sha256) return { setup: { ...this.setup } };
    if (!this.heldReview || asked.sha256 !== OWN_SHA) throw new EngineError('CODEX_SETUP_CHANGED', 'That Codex changed since you looked at it. Check it again.');
    this.dialogs.push({ title: DIALOG.title, detail: DIALOG.detail(SETUP.review.version, OWN_PROGRAM), buttons: [...DIALOG.buttons] });
    if (this.dialogAnswer === 'cancel') throw new EngineError('CODEX_NOT_CHOSEN', NOT_CHOSEN);
    this.setup = { ...SETUP.owner };
    this.heldReview = false;
    return { setup: { ...this.setup } };
  }
  private claudeView(): ToolLite {
    return { cli: 'claude-code', label: 'Claude Code', found: false, signedIn: 'unknown', login: { state: 'idle', code: null, link: null, line: 'Install Claude Code with its own installer, then check again.' } };
  }

  private tools(): ToolsLite {
    const login = this.codex.login;
    if (login.state === 'starting') this.codex.login = { state: 'waiting', code: FAKE_DEVICE_CODE, link: DEVICE_LINK, line: null };
    else if (login.state === 'waiting' && ++this.codex.looks >= 3) this.codex = { signedIn: 'yes', login: { state: 'signed-in', code: null, link: null, line: null }, looks: 0 };
    return { tools: [this.codexView(), this.claudeView()], line: LOGIN_LINE };
  }

  private start(cli: 'codex' | 'claude-code'): ToolLite {
    if (cli === 'claude-code') throw new EngineError('CLI_UNAVAILABLE', 'Install Claude Code with its own installer, then check again.');
    if (this.codex.signedIn === 'yes' || this.codex.login.state === 'starting' || this.codex.login.state === 'waiting') return this.codexView();
    this.codex.login = { state: 'starting', code: null, link: null, line: null };
    this.codex.looks = 0;
    return this.codexView();
  }

  private cancel(cli: 'codex' | 'claude-code'): ToolLite {
    if (cli === 'claude-code') return this.claudeView();
    if (this.codex.login.state === 'starting' || this.codex.login.state === 'waiting') this.codex.login = { state: 'cancelled', code: null, link: null, line: null };
    return this.codexView();
  }

  private family(id: FamilyId | null): AboutReadLite['family'] {
    if (!id) return null;
    const { label, line } = familyOf(id);
    return { id, label, line };
  }

  /**
   * A1 final check: the AI about-read calls since the last business was made, as the engine's draft desk holds them.
   * A2: each with the offers it answered, as the engine keeps them on the call record.
   */
  private aiReads: AboutCallLite[] = [];
  /** Hands the about-read calls over to the business being made (venture.create) and wipes them here, as the handover. */
  takeAiReads(): AboutCallLite[] { const reads = this.aiReads; this.aiReads = []; return reads; }

  private read(p: Record<string, unknown>): AboutReadLite {
    exact(p, ['text', 'attachment', 'before']);
    if (p.text === undefined && p.attachment === undefined) throw invalid('Write a few words about your work, or add your resume or LinkedIn export.');
    // A follow-up, as core/about.ts: what came before, checked by the engine's own aboutBefore; its message may be short.
    let before: AboutBefore | null = null;
    if (p.before !== undefined) { try { before = aboutBefore(p.before); } catch (error) { refused(error); } }
    const text = p.text === undefined ? '' : plain(p.text, 'What you do', before ? 1 : 10, 2000);
    if (/linkedin\.com\//i.test(text)) throw invalid(PROFILE_LINK_WORDS);
    let fileText = '';
    let file: AboutReadLite['file'];
    if (p.attachment !== undefined) {
      const attachment = p.attachment as Record<string, unknown>;
      exact(attachment, ['name', 'kind', 'contentBase64'], ['name', 'kind', 'contentBase64']);
      const name = plain(attachment.name, 'The file name', 1, 200);
      if (/[\r\n\t]/.test(name)) throw invalid('The file name must be one line.');
      if (attachment.kind !== 'resume-pdf' && attachment.kind !== 'linkedin-zip') throw invalid('Add a resume PDF or a LinkedIn data export ZIP.');
      if (attachment.kind === 'resume-pdf') {
        const bytes = bytesOf(attachment.contentBase64);
        if (String.fromCharCode(...bytes.subarray(0, 5)) !== '%PDF-') throw invalid('That file is not a PDF.');
        // One-shot A4 (row 9): read by Chausar's own PDF reader, as the engine does (the fake has no zlib, so a
        // compressed stream gives no text here).
        try { fileText = pdfText(bytes, { maxPages: 6, maxChars: 20_000 }); }
        catch (error) { throw new EngineError('TOOL_FAILED', isRefusal(error) ? error.message : NO_PDF_READER); }
        if (!fileText) throw new EngineError('TOOL_FAILED', 'That PDF has no text Chausar can read. Paste a few lines about your work instead.');
      } else fileText = profileText(attachment.contentBase64);
      file = { name, included: true, line: null };
    }
    const status = this.host.aiStatus();
    // Everything the owner said in this talk (core/about-before.ts saidSoFar): the guess and the idea come from all of it.
    const said = saidSoFar(before, text);
    const guessed = keywordFamilyWith(`${said}\n${fileText}`, this.host.classify);
    const ai = status.tiers.fast.presetId !== 'built-in-templates';
    // As the engine: a follow-up answer that names no field keeps the field on the card.
    const familyId = guessed ?? (ai && before ? before.plan.familyId : null);
    const offers = familyId ? familyOf(familyId).offers.map((offer) => ({ ...offer })) : [];
    const idea = familyId ? familyIdeaWith(familyId, said || offers.map((offer) => offer.name).join(', '), this.host.classify) : null;
    if (status.tiers.fast.presetId === 'built-in-templates') {
      // As core/about.ts: clear work outside the listed fields keeps the owner's words with no field, and the owner
      // names what they sell (core/own-offer.ts); in a follow-up the card's offers hold, since no AI changes them.
      const own = familyId ? null : ownIdea(said);
      const row = own ? ownOfferFrom(said) : null;
      const held = cardOffersHeld(before, familyId, familyId ? offers : row ? [row] : [], 3);
      const kept = familyId ? familyIdeaWith(familyId, said || held.map((offer) => offer.name).join(', '), this.host.classify) : own;
      // As core/about.ts: work outside the fields is named from the owner's own words, where code can take a name.
      const named = own ? fallbackBusinessName(said, held) : null;
      return { family: this.family(familyId), profession: null, offers: held, country: null, evidence: null, idea: kept, source: 'keywords', ...(file ? { file } : {}), ...(own ? { ownOffers: true as const } : {}), ...(named ? { name: named } : {}) };
    }
    if (!status.tiers.fast.usable) throw new EngineError('TIER_UNAVAILABLE', status.tiers.fast.reason);
    const source = `${said}\n${fileText}`;
    const found = this.host.countries.filter((country) => country.code !== 'XX').flatMap((country) => {
      const phrase = new RegExp(`\\b(?:I (?:live|am based|work) in (?:the )?|Location: [^\\n]*)${country.name}\\b`, 'i').exec(source)?.[0];
      return phrase ? [{ country, evidence: phrase }] : [];
    });
    const country = found.length === 1 ? found[0]! : null;
    // A1 final check: the AI read the owner, as the engine's draft desk records the call (handed over at venture.create).
    const callId = `modelcall_about_${this.aiReads.length + 1}`;
    // A follow-up keeps the offers still ticked on the card: the stand-in AI returns them as they are, and the engine's
    // own cardOffersKept holds the card's names and applies a rename the message asks for ("Call the first offer ...",
    // core/offer-rename.ts), as it does for the real AI.
    // Each with the unit the card prices it in (core/offer-units.ts), written only where it is not per project.
    const live = before?.plan.offers.filter((offer) => offer.kept).map((offer) => ({ name: offer.name, line: offer.line, ...unitPart(offer.unit) })) ?? [];
    const wrote = live.length ? live.slice(0, 3) : familyId ? offers.slice(0, 3) : [];
    const answered = cardOffersKept(before, text, wrote, 3);
    // As core/about.ts: the words the AI read are the idea as the owner wrote them, and they say who will do each order
    // (agents/order-agents.ts); the team is held to those agents and to work a hired agent can really do.
    const words = said.replace(/\s+/g, ' ').trim();
    const order = words.length >= 10 && words.length <= 2000 ? fakeOrderAgents(words, this.host.classify) : idea ? fakeOrderAgents(idea, this.host.classify) : null;
    const context = { offers: answered, orderAgents: order };
    // The card's agents hold through a follow-up (core/about-before.ts cardTeamKept, as the engine holds them).
    const kept = before?.plan.team.length ? cardTeamKept(before, text, keptTeamWith(fakeTeamCheck, before.plan.team.map(({ left: _left, ...card }) => card), context), (agent) => keptTeamWith(fakeTeamCheck, [agent], context)[0] ?? null) : null;
    // The name, as core/about.ts: the AI's (a stand-in here; a follow-up returns the card's) when it is no plan label,
    // else a plain one from the owner's words (core/business-name.ts). A read with offers is never left with a label.
    const proposed = before ? before.plan.name : familyId ? standInName(source, this.family(familyId)!.label) : null;
    const name = ownBusinessName(proposed, this.host.planLabels) ?? fallbackBusinessName(said, answered);
    this.aiReads.push({ callId, offers: answered.map((offer) => ({ name: offer.name, line: offer.line })) });
    // As core/about.ts ideaFor: the words the AI read are the idea as the owner wrote them.
    const read = familyId && words.length >= 10 && words.length <= 2000 ? words : idea;
    const way = familyId && answered.length ? before?.plan.way ?? standInWay(answered.map((offer) => offer.name)) : null;
    const team = way ? kept ?? keptTeamWith(fakeTeamCheck, standInTeam(), context) : [];
    const profession = professionPick(familyId, source);
    // As core/about.ts ownKindOfWork: a field, no pick, and no profession of the field that switches a tool off.
    const ownKind = familyId !== null && profession === null && !PROFESSION_COMPLIANCE.some((item) => item.family === familyId && item.switchedOff.length > 0);
    return {
      family: this.family(familyId), profession, offers: answered, country: country ? { ...country.country } : null, evidence: country?.evidence ?? null,
      idea: read, source: 'ai', callId, ...(file ? { file } : {}),
      // C5 task 6: a stand-in for the AI's own reply, as core/about.ts keeps it (as written, no links).
      ...(ownKind ? { ownKind: true as const } : {}),
      // A follow-up's reply is what really changed, by code (core/about-reply.ts); the stand-in AI asks nothing more.
      ...(before ? { reply: followUpReply({ before, said: text, after: { offers: answered, way, team }, reply: null }) } : familyId ? { reply: `You work in ${this.family(familyId)!.label}. I suggested offers to start; change any of them on the right.` } : {}),
      // The name the AI proposes, beside something to sell (core/business-name.ts); a follow-up keeps the card's.
      ...(name && answered.length ? { name } : {}),
      // A stand-in for the way to earn the AI proposes (core/way.ts), in the shape and limits keptWay holds it to. A follow-up keeps the card's.
      ...(way ? { way } : {}),
      // And for the team proposed beside it, carried only with a way; a follow-up returns the card's agents as they are.
      ...(way && team.length ? { team } : {}),
      // The agents that will do each order, beside the way (agents/order-agents.ts).
      ...(way && order?.agents.length ? { orderAgents: order.agents } : {}),
      // And for what that way needs from outside, checked as the engine checks it (core/needs-data.ts keptNeeds).
      ...(familyId && answered.length ? { needs: keptNeeds(STAND_IN_NEEDS) } : {}),
    };
  }

  private pick(p: Record<string, unknown>): AboutReadLite {
    exact(p, ['familyId', 'text'], ['familyId']);
    if (!isFamilyId(p.familyId)) throw invalid('Choose one of the listed fields.');
    const text = p.text === undefined ? '' : plain(p.text, 'What you do', 0, 2000);
    const family = familyOf(p.familyId);
    return { family: this.family(family.id), profession: null, offers: family.offers.map((offer) => ({ ...offer })), country: null, evidence: null, idea: familyIdeaWith(family.id, text, this.host.classify), source: 'tile' };
  }

  private needs(p: Record<string, unknown>): NeedsListLite {
    exact(p, []);
    const venture = this.host.venture();
    if (!venture) throw new EngineError('VENTURE_NOT_FOUND', 'Start a business first.');
    const familyId = businessFamily(venture.familyId, venture.idea, this.host.classify);
    // As core/needs.ts: the kept plan's needs when it has any, else the field's list.
    const kept = ownerNeeds(venture.needs);
    // As core/needs.ts: customers who are not places on a map get the map's one line on the need to find customers.
    const groups = kept.length ? neededGroups(kept, venture.country?.code ?? null, venture.country?.paymentRails ?? [], venture.leadSources ?? [], venture.mapNote ? { 'find-customers': venture.mapNote } : {}) : [];
    return {
      family: familyId ? { id: familyId, label: familyOf(familyId).label } : null,
      needs: groups.length ? [] : businessNeeds(familyId, venture.country?.code ?? null, venture.country?.paymentRails ?? []).map((need) => ({ ...need, connect: { ...need.connect } })),
      groups: groups.map((group) => ({ id: group.id, ways: group.ways.map((way) => ({ ...way, connect: { ...way.connect } })), note: group.note })),
      // As core/needs.ts: what the owner ticks and unticks, the needs kept now and the whole fixed list.
      chosen: kept, choices: [...NEED_IDS],
    };
  }
}
