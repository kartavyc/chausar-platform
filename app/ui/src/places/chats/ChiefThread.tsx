/**
 * One chat with Chausar as chief of staff (D-Chats `.cv-head`, `.cv-body`, `.cv-comp`; spec 5.4): the head with the
 * mark, the chat's title (the owner's first question) and Pin; the thread; the composer with suggestions that fill it
 * and never send, and the footer line. The chief's answer is the engine's typed parts: words as it wrote them, each
 * figure through Figure with the receipt its tool returned, and any number the AI wrote with the "model estimate"
 * label; then the calculator's worked table when the answer carries one, the engine's lines for what it left out
 * (counts by code are plain words here too), where a message to an agent went, and the plan card.
 *
 * Sending asks the engine (venture.chief.thread.send). The first message waits for the chat consent: when the engine
 * refuses it, the consent is read once from the thread list (venture.chief.threads carries the one consent per
 * business, needed or stale, with its text and digest) and shown with the message that waits; Agree and send agrees by
 * exactly that digest, never one read later, and sends. No agent is needed for it. If the engine says the words changed
 * meanwhile (APPROVAL_STALE), it says so and shows the consent as it stands now, to agree again. A key or an id
 * number is refused in the engine's words and the box is emptied, so it is never sent again by accident; any other
 * refusal (C4 task 30) stays in the thread as a bubble marked "Not sent" with Try again and the engine's reason under it.
 *
 * W6 6G1 (D42): the head's Chat actions are Pin, Snooze (the engine's presets, each with its wake time) or Wake now, and
 * Settle or Reopen. Each change shows the engine's words with Undo, which sends the request the engine returned. A chat
 * that waits for the owner (a step to decide, or the chief's question) keeps Snooze and Settle locked and says why.
 *
 * W6 6I1 (D45): push-to-talk under the box puts the spoken words in the box unsent, as if typed; each answer can be read
 * aloud from the engine's checked words (PushToTalk.tsx, ReadAloud.tsx).
 */

import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { useT, type T } from '../../text';
import { useEngine, useResource } from '../../engine/context';
import { EngineError, type ChatPart, type ChiefCounted, type ChiefMessageView, type ChiefSnoozeOption, type ChiefThreadStateInput, type ChiefThreadSummary, type VentureRunEvent } from '../../engine/types';
import { goTo, navigate } from '../../shell/navigation';
import { useClock, useOwnerZone } from '../../shell/clock';
import { dayKeyIn, formatMonth, formatTime, weekdayIn } from '../../../../../platform/runtime/owner-format';
import { ChausarAvatar } from '../../parts/Avatar';
import { Button } from '../../parts/Button';
import { ConsentWords } from '../../parts/ConsentWords';
import { ChatThread, type ThreadEntry } from '../../parts/ChatThread';
import { useUnsent } from '../../parts/useUnsent';
import { Composer } from '../../parts/Composer';
import { cx } from '../../parts/cx';
import { Figure } from '../../parts/Figure';
import { InlineError } from '../../parts/InlineError';
import { ModelEstimate } from '../../parts/ModelEstimate';
import { DEPT_OF } from '../team/departments';
import { PlanCard, type AgentLookup } from './PlanCard';
import { ChangeNotice } from './ChangeNotice';
import { PushToTalk } from './PushToTalk';
import { ReadAloud } from './ReadAloud';
import { PickTime } from './PickTime';
import s from './Chats.module.css';
import { Reveal } from '../../parts/RevealBlock';

/** The thread reads again when Chausar answers anywhere, and when a proposal's card moves on Today. */
const THREAD_EVENTS = (event: VentureRunEvent) => event.type === 'chief.message' || event.type === 'queue.changed' || event.type === 'proposal.created';
const SUGGESTIONS = ['chats.suggest.invoiced', 'chats.suggest.waiting', 'chats.suggest.spend'] as const;
/** 6G1: a snooze choice's wake time in the owner's zone: 6:42 pm today, else the weekday and the time ("Mon 9:00 am"). */
function wakeOf(at: string, now: Date, zone: string): string {
  const date = new Date(at);
  if (Number.isNaN(date.getTime())) return '';
  const time = formatTime(date, zone);
  if (dayKeyIn(date, zone) === dayKeyIn(now, zone)) return time;
  return `${weekdayIn(date, zone)} ${time}`;
}

const codeOf = (error: unknown) => (error instanceof EngineError ? error.code : null);
const messageOf = (error: unknown) => (error instanceof Error ? error.message : String(error));

export interface ChiefThreadProps {
  /** The chat to show; left out, a new chat. */
  threadId: string | undefined;
  /** Words handed over from Today or Start, each with its own count, go in the box, unsent; the bar's Ask row (send) sends them. */
  ask: { words: string; n: number; send: boolean } | null;
  /** The handed-over words that are sent are taken once, so coming back to this pane never sends them again. */
  onAskTaken: () => void;
  /** The list reads again (a chat was read, or a new one was made). */
  onListChanged: () => void;
  /** A phone shows the way back to the list. */
  phone: boolean;
}

export function ChiefThread({ threadId, ask, onAskTaken, onListChanged, phone }: ChiefThreadProps) {
  const t = useT();
  const zone = useOwnerZone();
  const clock = useClock();
  const engine = useEngine();
  const titleId = useId();
  const area = useRef<HTMLDivElement>(null);
  const view = useResource('venture.chief.thread.list', { threadId: threadId ?? '' }, { skip: !threadId, refreshOn: THREAD_EVENTS });
  const team = useResource('venture.team.list', {}, { refreshOn: () => false });
  /** What this pane sent before the engine's thread read lands (a new chat's first exchange). */
  const [sent, setSent] = useState<{ thread: ChiefThreadSummary; messages: ChiefMessageView[] } | null>(null);
  const [box, setBox] = useState<{ words: string; n: number }>({ words: '', n: 0 });
  /**
   * The owner's words on their way: shown in the chat they were written in the moment they are sent, until the engine
   * answers (its own copy of the message then takes their place), asks for the consent, or refuses them.
   */
  const [onWay, setOnWay] = useState<readonly { id: string; into: string | undefined; words: string; at: string }[]>([]);
  const onWayCount = useRef(0);
  /**
   * The consent as it was read at the refusal: its words and the digest Agree sends, the message that waits, and the
   * chat it was written in (into: left out, a new chat), so Agree sends it there and nowhere else.
   */
  const [consent, setConsent] = useState<{ stale: boolean; text: string; digest: string | null; words: string; problem: string | null; busy: boolean; into: string | undefined } | null>(null);
  const [refusal, setRefusal] = useState<string | null>(null);
  const [pinning, setPinning] = useState(false);
  /** 6G1: the last change, in the engine's words, with the request that undoes it; whether the snooze choices show. */
  const [change, setChange] = useState<{ threadId: string; line: string; undo: ChiefThreadStateInput } | null>(null);
  const [snoozing, setSnoozing] = useState(false);
  const [lockedNote, setLockedNote] = useState(false);

  // Words handed over arrive in the box, unsent, with the cursor in it. The bar's Ask row (F1) sends them once, in a new
  // chat, by this pane's own send: a consent refusal shows the card with the words waiting, and any other failure
  // leaves them in the box with its line.
  const sentAsk = useRef<unknown>(null);
  useEffect(() => {
    if (!ask) return;
    if (!ask.send) { setBox((was) => ({ words: ask.words, n: was.n + 1 })); return; }
    if (sentAsk.current === ask) return;
    sentAsk.current = ask;
    onAskTaken();
    void send(ask.words, true).catch((error: unknown) => {
      setBox((was) => ({ words: ask.words, n: was.n + 1 }));
      setRefusal(messageOf(error));
    });
    // Only a new handover starts this; send reads the pane as it stands.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ask]);
  useEffect(() => {
    if (box.n > 0) area.current?.querySelector<HTMLTextAreaElement>('form textarea')?.focus();
  }, [box.n]);

  // Reading a chat marks its answers read: the list's unread dots follow.
  const loadedId = view.data?.thread.id;
  const listChanged = useRef(onListChanged);
  listChanged.current = onListChanged;
  useEffect(() => {
    if (!loadedId) return;
    listChanged.current();
    // A chat opens at its newest message, once its answers (tables, plans) and the fonts have their height.
    let live = true;
    const toEnd = () => {
      const log = live ? area.current?.querySelector<HTMLElement>('[role="log"]') : null;
      if (log) log.scrollTop = log.scrollHeight;
    };
    const frame = requestAnimationFrame(toEnd);
    void document.fonts?.ready.then(toEnd);
    return () => { live = false; cancelAnimationFrame(frame); };
  }, [loadedId]);

  // One pane shows every chat in turn, so what belongs to one chat must not follow the owner into the next: the chat on
  // screen now (for a send that answers later), and how many sends are still out.
  const here = useRef(threadId);
  here.current = threadId;
  const sending = useRef(0);
  const shownFor = useRef(threadId);
  useEffect(() => {
    if (shownFor.current === threadId) return;
    shownFor.current = threadId;
    setRefusal(null);
    setSnoozing(false);
    setLockedNote(false);
    // A consent card left open belongs to the chat the owner came from: its words wait in the box, where they can be
    // sent here or changed, and the card closes. A send still out leaves a read-only box behind: this chat gets a fresh one.
    const waiting = consent && consent.into !== threadId ? consent.words : null;
    if (waiting !== null) setConsent(null);
    if (waiting !== null || sending.current > 0) setBox((was) => ({ words: waiting ?? '', n: was.n + 1 }));
    // Only a change of chat runs this; it reads the pane as it stands.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [threadId]);

  const shown = view.data && view.data.thread.id === threadId ? view.data : null;
  const fallback = sent && sent.thread.id === threadId ? sent : null;
  const thread = shown?.thread ?? fallback?.thread ?? null;
  const messages = shown?.messages ?? fallback?.messages ?? [];

  const agentOf: AgentLookup = (id) => {
    const agent = team.data?.agents.find((item) => item.id === id);
    return agent ? { name: agent.name, dept: agent.department ? DEPT_OF[agent.department] : undefined } : undefined;
  };

  const send = (words: string, newChat = false): Promise<void> => sendInto(words, newChat ? undefined : threadId, newChat);

  /** Sends the words into one chat (into: left out, a new chat), whichever chat is on screen when the answer comes. */
  async function sendInto(words: string, into: string | undefined, handedOver = false): Promise<void> {
    setRefusal(null);
    sending.current += 1;
    onWayCount.current += 1;
    const mark = { id: `on-way-${onWayCount.current}`, into, words, at: clock().toISOString() };
    setOnWay((was) => [...was, mark]);
    try {
      const result = await engine.request('venture.chief.thread.send', into ? { threadId: into, text: words } : { text: words });
      setSent({ thread: result.thread, messages: [...(into ? messages : []), ...result.added] });
      // A new chat opens once it exists, but only while the owner is still where they wrote it: an answer that comes
      // after they opened another chat never pulls them away from it.
      if (result.thread.id !== into && here.current === into) navigate({ place: 'chats', query: { thread: result.thread.id } });
      onListChanged();
    } catch (error) {
      const code = codeOf(error);
      if (code === 'CHAT_CONSENT_REQUIRED' || code === 'CHAT_CONSENT_STALE') { await askConsent(words, code === 'CHAT_CONSENT_STALE', messageOf(error), null, into); return; }
      if (code === 'CHAT_KEY_REFUSED') {
        // Handed over from the bar, the words are nowhere else: they wait in the box, where the owner can change them.
        if (handedOver) setBox((was) => ({ words, n: was.n + 1 }));
        setRefusal(messageOf(error));
        return;
      }
      throw new Error(messageOf(error));
    } finally {
      sending.current -= 1;
      setOnWay((was) => was.filter((one) => one.id !== mark.id));
    }
  }

  const unsent = useUnsent(send, { scope: threadId ?? '', now: clock });

  /**
   * Reads the consent once, as the thread list carries it, and shows it: its words and the digest Agree will send.
   * Where the list cannot be read, the refusal's own words show and Agree says why it cannot agree yet.
   */
  async function askConsent(words: string, stale: boolean, refusedWith: string, problem: string | null, into: string | undefined) {
    let text = refusedWith;
    let digest: string | null = null;
    try {
      const { consent: now } = await engine.request('venture.chief.threads', {});
      if (now.text) text = now.text;
      digest = now.digest;
      stale = now.state === 'stale' || (now.state !== 'needed' && stale);
    } catch {
      // The refusal's words stay; without the digest there is nothing to agree to yet.
    }
    // A second message written for the same chat while the card shows waits with the first; neither is dropped.
    setConsent((open) => ({ stale, text, digest, words: open && open.into === into && open.words !== words ? `${open.words}\n${words}` : words, problem, busy: false, into }));
  }

  /** Agrees by the digest of the words on screen, then sends the words that waited. */
  async function agree() {
    if (!consent) return;
    const words = consent.words;
    if (!consent.digest) { setConsent({ ...consent, problem: t('chats.consent.unread') }); return; }
    setConsent({ ...consent, busy: true, problem: null });
    try {
      await engine.request('venture.chats.consent', { digest: consent.digest });
    } catch (error) {
      // The words changed since they were read: say so, and show the consent as it stands now.
      if (codeOf(error) === 'APPROVAL_STALE') { await askConsent(words, consent.stale, consent.text, messageOf(error), consent.into); return; }
      setConsent({ ...consent, busy: false, problem: t('chats.consent.failed', { message: messageOf(error) }) });
      return;
    }
    setConsent(null);
    try {
      await sendInto(words, consent.into);
    } catch (error) {
      unsent.keep(words, error);
    }
  }

  function notNow() {
    if (!consent) return;
    setBox((was) => ({ words: consent.words, n: was.n + 1 }));
    setConsent(null);
  }

  /** 6G1: pins, snoozes, settles or brings the chat back; the engine's words and its Undo request show under the head. */
  async function setState(input: ChiefThreadStateInput) {
    setPinning(true);
    setSnoozing(false);
    setLockedNote(false);
    try {
      const result = await engine.request('venture.chief.thread.state', input);
      setChange({ threadId: input.threadId, line: result.line, undo: result.undo });
      view.reload();
      onListChanged();
    } catch (error) {
      setRefusal(t('chats.change.failed', { message: messageOf(error) }));
    } finally {
      setPinning(false);
    }
  }

  /** C4 task 8: a snooze to a time the owner picked; the engine's refusal comes back to show in place. */
  async function snoozeUntil(threadId: string, until: string): Promise<string | null> {
    setPinning(true);
    try {
      const result = await engine.request('venture.chief.thread.state', { threadId, state: 'snoozed', until });
      setSnoozing(false);
      setChange({ threadId, line: result.line, undo: result.undo });
      view.reload();
      onListChanged();
      return null;
    } catch (error) {
      return messageOf(error);
    } finally {
      setPinning(false);
    }
  }

  const snoozeOptions: readonly ChiefSnoozeOption[] = shown?.snooze ?? [];
  const waiting = thread?.waiting ?? false;
  const shownChange = change && change.threadId === threadId ? change : null;

  const entries: ThreadEntry[] = [...messages.map((message): ThreadEntry => (message.from === 'owner'
    ? { kind: 'owner', id: message.id, at: message.at, text: plainOf(message.parts) }
    : { kind: 'card', id: message.id, at: message.at, node: <ChiefAnswer message={message} threadId={thread?.id ?? null} agentOf={agentOf} onChanged={view.reload} /> })),
  ...onWay.filter((one) => one.into === threadId).map((one): ThreadEntry => ({ kind: 'owner', id: one.id, at: one.at, text: one.words })), ...unsent.entries];

  return (
    <section ref={area} className={s.pane} aria-labelledby={titleId}>
      <header className={s.paneHead}>
        {phone && <a className={s.back} href="#/chats">{t('chats.thread.back')}</a>}
        <ChausarAvatar size={40} />
        <div className={s.paneText}>
          <h2 id={titleId} className={s.paneTitle}>{thread ? <span data-content="">{thread.title}</span> : t('chats.thread.new')}</h2>
          <p className={s.paneRole}>{t('chats.thread.role')}</p>
        </div>
        <Button variant="quiet" size="sm" onClick={() => goTo('chats', undefined, { revise: 'plan' })}>{t('chats.revise.title')}</Button>
        {thread && (
          <div className={s.paneActions} role="group" aria-label={t('chats.thread.actions')}>
            <Button variant="quiet" size="sm" aria-pressed={thread.pinned} disabled={pinning}
              onClick={() => void setState({ threadId: thread.id, state: thread.pinned ? 'active' : 'pinned' })}>
              {t('chats.thread.pin')}
            </Button>
            {thread.state === 'snoozed' ? (
              <Button variant="quiet" size="sm" disabled={pinning} onClick={() => void setState({ threadId: thread.id, state: 'active' })}>{t('chats.thread.wake')}</Button>
            ) : (
              <Button variant="quiet" size="sm" disabled={pinning} aria-disabled={waiting || undefined} aria-expanded={waiting ? undefined : snoozing}
                onClick={() => { if (waiting) setLockedNote(true); else setSnoozing((was) => !was); }}>
                {t('chats.thread.snooze')}
              </Button>
            )}
            {thread.state === 'settled' ? (
              <Button variant="quiet" size="sm" disabled={pinning} onClick={() => void setState({ threadId: thread.id, state: 'active' })}>{t('chats.thread.reopen')}</Button>
            ) : (
              <Button variant="quiet" size="sm" disabled={pinning} aria-disabled={waiting || undefined}
                onClick={() => { if (waiting) setLockedNote(true); else void setState({ threadId: thread.id, state: 'settled' }); }}>
                {t('chats.thread.settle')}
              </Button>
            )}
          </div>
        )}
      </header>
      {/* One-shot C3 task 7: the snooze choices open in place and close the same way. */}
      <Reveal open={Boolean(thread && snoozing && !waiting && snoozeOptions.length > 0)}>
        {thread && <div className={cx(s.snooze, s.paneNote)} role="group" aria-label={t('chats.snooze.title')}>
          {snoozeOptions.map((option) => (
            <Button key={option.id} size="sm" disabled={pinning} onClick={() => void setState({ threadId: thread.id, state: 'snoozed', preset: option.id })}>
              <span data-preset="">{t(`chats.snooze.${option.id}`)}</span>
              <time data-num="" dateTime={option.until}>{wakeOf(option.until, clock(), zone)}</time>
            </Button>
          ))}
        </div>}
      </Reveal>
      {thread && snoozing && !waiting && <div className={s.paneNote}><PickTime busy={pinning} onPick={(until) => snoozeUntil(thread.id, until)} /></div>}
      {thread && waiting && lockedNote && <p className={cx(s.quiet, s.paneNote)}>{t('chats.thread.waiting')}</p>}
      {shownChange && <ChangeNotice className={s.paneNote} line={shownChange.line} busy={pinning} onUndo={() => void setState(shownChange.undo)} />}
      {threadId && view.error && !shown && !fallback ? (
        <p className={cx(s.problem, s.paneNote)} role="alert">{t('chats.thread.failed', { message: view.error.message })}</p>
      ) : entries.length > 0 ? (
        <ChatThread agent={{ name: t('chats.chief.name'), chausar: true }} entries={entries} className={s.log} />
      ) : (
        <p className={cx(s.quiet, s.paneNote)}>{threadId ? '' : t('chats.thread.start')}</p>
      )}
      {refusal && <InlineError className={s.paneNote}>{refusal}</InlineError>}
      {consent && <Consent stale={consent.stale} text={consent.text} words={consent.words} problem={consent.problem} busy={consent.busy} onAgree={() => void agree()} onNotNow={notNow} />}
      <div className={s.compose}>
        <Composer
          waitLabel={t('progress.writing')}
          key={box.n}
          initial={box.words}
          label={t('chats.composer.label')}
          placeholder={t('chats.composer.placeholder')}
          onSend={unsent.sendKeeping}
          shownInThread
          suggestions={SUGGESTIONS.map((key) => t(key))}
          hint={t('chats.composer.hint')}
        />
        <PushToTalk onHeard={(words) => setBox((was) => ({ words, n: was.n + 1 }))} />
      </div>
    </section>
  );
}

const plainOf = (parts: readonly ChatPart[]) => parts.map((part) => (part.kind === 'figure' ? part.display : part.text)).join(' ');

/** The consent before the first message (D's consent card): the engine's words, the message that waits, and the choice. */
function Consent({ stale, text, words, problem, busy, onAgree, onNotNow }: { stale: boolean; text: string; words: string; problem: string | null; busy: boolean; onAgree: () => void; onNotNow: () => void }) {
  const t = useT();
  const titleId = useId();
  return (
    <section className={s.consent} aria-labelledby={titleId}>
      <h3 id={titleId} className={s.consentTitle}>{t(stale ? 'chats.consent.titleStale' : 'chats.consent.title')}</h3>
      <ConsentWords line={t('consent.chatLine')} text={text} />
      <p className={s.consentWaits}>{t('chats.consent.waits')} <span data-content="">{words}</span></p>
      <div className={s.actions}>
        <Button disabled={busy} onClick={onNotNow}>{t('chats.consent.notNow')}</Button>
        <Button variant="primary" disabled={busy} onClick={onAgree}>{t('chats.consent.agree')}</Button>
      </div>
      {problem && <p className={s.problem} role="alert">{problem}</p>}
    </section>
  );
}

/** One answer from the chief: who and when, its parts, the worked table, what was left out, where it went, the plan. */
function ChiefAnswer({ message, threadId, agentOf, onChanged }: { message: ChiefMessageView; threadId: string | null; agentOf: AgentLookup; onChanged: () => void }) {
  const t = useT();
  const zone = useOwnerZone();
  const at = new Date(message.at);
  const time = Number.isNaN(at.getTime()) ? null : formatTime(at, zone);
  return (
    <div className={s.answer} data-chief-message="">
      <p className={s.who}>
        <span className={s.whoName}>{t('chats.chief.name')}</span>
        {time && <time data-num="" dateTime={message.at}>{time}</time>}
      </p>
      {message.parts.length > 0 && <p className={s.words} dir="auto">{partsOf(message.parts, t)}</p>}
      {message.worked.length > 0 && (
        <table className={s.worked}>
          <caption className={s.workedTitle}>{t('chats.worked.title')}</caption>
          <tbody>
            {message.worked.map((line) => (
              <tr key={`${line.receiptId}:${line.label}`}>
                <th scope="row" className={s.workedLabel}>{line.label}</th>
                <td className={s.workedValue}><Figure value={line.value} receiptId={line.receiptId} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {message.counted && <Counted counted={message.counted} />}
      {message.dropped.map((line) => <p key={line} className={s.dropped}>{line}</p>)}
      {message.routedTo && (
        <a className={s.routed} href={`#/team?sheet=agent:${message.routedTo.agent}`}>
          {t('chats.routed', { name: message.routedTo.name })}
        </a>
      )}
      {message.proposals.length > 0 && <PlanCard proposals={message.proposals} agentOf={agentOf} onChanged={onChanged} />}
      {/* C5 task 5: an answer written with no AI: its next step, set by code, opens Connections. */}
      {message.suggestion?.kind === 'connect-ai' && <p><Button onClick={() => goTo('connections')}>{t('chats.connect')}</Button></p>}
      {threadId && message.parts.length > 0 && <ReadAloud threadId={threadId} messageId={message.id} />}
    </div>
  );
}

/** The kinds the engine counts by code (delivery/fallbacks.ts), each with its words here; another kind is not shown. */
const COUNTED_KINDS = new Set(['clients', 'orders', 'invoices', 'runs', 'people', 'leads']);

/**
 * The counts by code (4J14, Q21) when the AI's answer failed or there is no AI: the label, then each kind with its
 * count and each month's new records, worded here in either language. Code counted them, so no "model estimate".
 */
function Counted({ counted }: { counted: ChiefCounted }) {
  const t = useT();
  const titleId = useId();
  const monthOf = (month: string) => formatMonth(month);
  return (
    <div className={s.counted} role="group" aria-labelledby={titleId} data-counted="">
      <p id={titleId} className={s.countedTitle}>{t('chats.counted.title')}</p>
      <ul className={s.countedList}>
        {counted.entities.filter((entity) => COUNTED_KINDS.has(entity.kind)).map((entity) => (
          <li key={entity.kind}>{t(`chats.counted.kind.${entity.kind}`, { count: entity.count })}</li>
        ))}
        {counted.months.map((month) => <li key={month.month}>{t('chats.counted.month', { month: monthOf(month.month), count: month.count })}</li>)}
      </ul>
    </div>
  );
}

const isWords = (part: ChatPart | undefined) => part?.kind === 'text' || part?.kind === 'estimate';

/**
 * The parts in order: words, receipted figures, and model-written numbers with their label. The AI's reply comes as one
 * part for each paragraph, so words after words start a new paragraph; anything else follows after a space.
 */
function partsOf(parts: readonly ChatPart[], t: T): ReactNode[] {
  return parts.flatMap((part, index) => {
    const gap = index === 0 ? [] : isWords(part) && isWords(parts[index - 1]) ? [<span key={`break-${index}`} className={s.paraBreak} />] : [' '];
    if (part.kind === 'figure') return [...gap, <Figure key={index} value={part.display} receiptId={part.receiptId} />];
    if (part.kind === 'estimate') {
      return [...gap, <span key={index} className={s.estimate}><span data-estimate="">{part.text}</span> <ModelEstimate /></span>];
    }
    // C7: a part of Chausar's guide, quoted as written there, with the link to read it in the guide.
    if (part.kind === 'guide') {
      return [...gap, <span key={index} className={s.guide} data-guide={part.anchor}>
        <strong>{part.title}</strong>
        <span className={s.guideText} data-content="">{part.text}</span>
        <a href={part.link} target="_blank" rel="noreferrer">{t('chats.guide.read')}</a>
      </span>];
    }
    return [...gap, <span key={index}>{part.text}</span>];
  });
}
