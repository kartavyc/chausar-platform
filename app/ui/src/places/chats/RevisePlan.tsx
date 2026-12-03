import { useState } from 'react';
import { useEngine, useResource } from '../../engine/context';
import type { PlanSuggestionView } from '../../engine/types';
import { useT } from '../../text';
import { Button } from '../../parts/Button';
import { Composer } from '../../parts/Composer';
import { goTo } from '../../shell/navigation';
import { Suggestion } from '../onboarding/BusinessPick';
import s from './Chats.module.css';

/** Plan discussion uses the existing suggestion contract: no mutation until Apply, bound to the plan read. */
export function RevisePlan() {
  const t = useT();
  const engine = useEngine();
  const plan = useResource('venture.blueprint.get', {});
  const [messages, setMessages] = useState<string[]>([]);
  const [suggestion, setSuggestion] = useState<PlanSuggestionView | null>(null);
  const [revision, setRevision] = useState(0);
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [lastRequest, setLastRequest] = useState('');

  async function suggest(words?: string) {
    const next = words === undefined ? messages : [...messages, words];
    const prior = suggestion?.changes.map(change => `${change.field}: ${change.after}`).join('\n');
    const text = words === undefined ? lastRequest : `${next.join('\n')}${prior ? `\nPrevious suggestion for discussion:\n${prior}` : ''}`;
    if (text.length < 10 || text.length > 2000) throw new Error(t('chats.revise.length'));
    setBusy(true);
    setProblem(null);
    try {
      const answer = await engine.request('venture.blueprint.suggest', { text });
      setMessages(next);
      setLastRequest(text);
      setSuggestion(answer);
      setRevision(was => was + 1);
    } finally { setBusy(false); }
  }

  return <section className={s.pane} aria-label={t('chats.revise.title')}>
    <header className={s.paneHead}>
      <div className={s.paneText}>
        <h2 className={s.paneTitle}>{t('chats.revise.title')}</h2>
        <p className={s.paneRole}>{t('chats.revise.hint')}</p>
      </div>
      <Button variant="quiet" disabled={busy} onClick={() => goTo('chats')}>{t('chats.revise.back')}</Button>
    </header>
    <div className={s.revisionBody}>
      {messages.map((message, index) => <p key={index} data-content="">{message}</p>)}
      {suggestion && <Suggestion key={revision} suggestion={suggestion} business={plan.data?.blueprint.name.value ?? ''}
        onClose={() => setSuggestion(null)} onAgain={() => { void suggest().catch(error => setProblem(error instanceof Error ? error.message : String(error))); }} />}
      {problem && <p role="alert">{problem}</p>}
    </div>
    <div className={s.compose}><Composer label={t('chats.revise.prompt')} hint={t('chats.revise.followUp')} onSend={words => suggest(words)} /></div>
  </section>;
}
