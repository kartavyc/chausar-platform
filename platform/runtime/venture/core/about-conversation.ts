import { isFamilyId } from './families.ts';
/** Bounded, role-labelled discovery context. Shared with the UI stand-in; none of it is an instruction. */
export type AboutTurn = { role: 'user' | 'assistant'; text: string };
export type AboutDraft = { familyId?: string; name?: string; idea?: string; oneLiner?: string; customer?: string; approach?: string; offers?: { name: string; line: string }[] };
export type AboutContext = { conversation?: AboutTurn[]; draft?: AboutDraft };

export function aboutContext(input: Record<string, unknown>, fail: (message: string) => never): AboutContext {
  const object = (value: unknown, keys: string[]): Record<string, unknown> => {
    if (!value || typeof value !== 'object' || Array.isArray(value) || Object.keys(value).some(key => !keys.includes(key))) return fail('The conversation contains an unknown field.');
    return value as Record<string, unknown>;
  };
  const words = (value: unknown, max: number): string => {
    if (typeof value !== 'string' || !value.trim() || value.length > max || /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(value)) return fail('The conversation contains an empty or overly long field.');
    return value.trim();
  };
  const result: AboutContext = {};
  if (input.conversation !== undefined) {
    if (!Array.isArray(input.conversation) || input.conversation.length > 80) return fail('Review your working plan before continuing this long conversation.');
    result.conversation = input.conversation.map(value => {
      const turn = object(value, ['role', 'text']);
      if (turn.role !== 'user' && turn.role !== 'assistant') return fail('A conversation turn must come from you or Chausar.');
      return { role: turn.role, text: words(turn.text, 2000) };
    });
    if (result.conversation.reduce((size, turn) => size + turn.text.length, 0) > 48_000) return fail('Review your working plan before continuing this long conversation.');
  }
  if (input.draft !== undefined) {
    const draft = object(input.draft, ['name', 'idea', 'oneLiner', 'customer', 'approach', 'offers', 'familyId']);
    result.draft = {};
    if (draft.familyId !== undefined) {
      if (!isFamilyId(draft.familyId)) return fail('Choose a family from the supplied list.');
      result.draft.familyId = draft.familyId;
    }
    for (const [key, max] of [['name', 60], ['idea', 2000], ['oneLiner', 160], ['customer', 200], ['approach', 1600]] as const) {
      if (draft[key] !== undefined) result.draft[key] = words(draft[key], max);
    }
    if (draft.offers !== undefined) {
      if (!Array.isArray(draft.offers) || draft.offers.length > 3) return fail('Keep up to three offers in the working plan.');
      result.draft.offers = draft.offers.map(value => {
        const offer = object(value, ['name', 'line']);
        if (typeof offer.line !== 'string' || offer.line.length > 120) return fail('An offer needs a short description.');
        return { name: words(offer.name, 60), line: offer.line };
      });
    }
  }
  return result;
}

export function managementApproach(value: unknown, fail: (message: string) => never): string {
  if (typeof value !== 'string' || value.trim().length < 10 || value.trim().length > 1600) return fail('The working approach must be between 10 and 1600 characters.');
  if (/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(value)) return fail('The working approach contains characters Chausar cannot keep.');
  return value.trim();
}
