import { answerSideWork } from './first-run-steps';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { App } from '../../src/shell/App';
import { FakeEngine, createFakeClient } from '../../src/engine/fake';

it('discusses an evolving plan with full context and requires review before keeping it', async () => {
  const engine = new FakeEngine({ fresh: true });
  const client = createFakeClient(engine);
  const original = client.request.bind(client);
  const prompt = 'I am an influencer. Help manage my own content, audience and brand partnerships.';
  const firstReply = 'I would start with a manageable content calendar. Is editing or deciding what to publish your bigger bottleneck?';
  let turns = 0;
  const request = vi.spyOn(client, 'request').mockImplementation((async (method: string, params: any) => {
    if (method === 'venture.about.read') {
      turns++;
      const read = await original('venture.about.pick', { familyId: 'writing', text: prompt });
      return { ...read, source: 'ai', idea: `${prompt} Focus on editing and a clip handoff.`, oneLiner: 'Manage my creator business.', customer: 'My audience and brand partners.',
        approach: 'Agree a clip handoff before expanding the publishing calendar.',
        reply: turns === 1 ? firstReply : 'Then let us simplify the clip handoff first. Do you edit alone or work with an editor?' };
    }
    return original(method as never, params as never);
  }) as typeof client.request);
  window.location.hash = '#/today';
  render(<App client={client} language="en" />);
  const press = async (name: string) => { await act(async () => { fireEvent.click(screen.getByRole('button', { name })); }); };
  await screen.findByRole('button', { name: 'Skip for now: use templates' });
  await press('Skip for now: use templates');
  fireEvent.change(await screen.findByRole('textbox', { name: 'Tell Chausar about your work' }), { target: { value: prompt } });
  await press('Send');
  await screen.findByText(firstReply);
  expect(screen.queryByRole('button', { name: 'Keep this plan' })).toBeNull();
  expect(screen.getByText('Agree a clip handoff before expanding the publishing calendar.')).toBeTruthy();
  fireEvent.change(screen.getByRole('textbox', { name: 'Message Chausar' }), { target: { value: 'Editing' } });
  await press('Send');
  await screen.findByText('Then let us simplify the clip handoff first. Do you edit alone or work with an editor?');
  const asks = request.mock.calls.filter(([method]) => method === 'venture.about.read');
  expect(asks[1]?.[1]).toMatchObject({ text: 'Editing', conversation: [{ role: 'user', text: prompt }, { role: 'assistant', text: firstReply }], draft: { oneLiner: 'Manage my creator business.' } });
  expect(request.mock.calls.some(([method]) => method === 'workspace.create')).toBe(false);
  await press('Review this plan');
  expect(screen.getByRole('button', { name: 'Keep this plan' })).toBeTruthy();
  await press('Keep discussing');
  expect(screen.getByText(firstReply)).toBeTruthy();
  expect(screen.getByRole('textbox', { name: 'Message Chausar' })).toBeTruthy();
  expect(request.mock.calls.some(([method]) => method === 'workspace.create')).toBe(false);
  await press('Review this plan');
  await press('Keep this plan');
  await answerSideWork();
  await screen.findByRole('heading', { name: 'Connect what your business needs' });
  const saved = (await original('venture.blueprint.get', {}))!.blueprint;
  expect(saved.approach?.value).toBe('Agree a clip handoff before expanding the publishing calendar.');
  expect(JSON.stringify(await original('venture.queue.view', { kind: 'plan', id: saved.id }))).toContain(saved.approach!.value);
  await press('Go to Today');
  await act(async () => { window.location.hash = '#/business/plan'; });
  await screen.findByRole('heading', { name: 'Your working approach' });
  await press('Change plan');
  fireEvent.change(screen.getByRole('textbox', { name: 'Your working approach' }), { target: { value: 'Protect streaming time and review audience retention before choosing the next experiment.' } });
  await press('Save changes');
  expect((await original('venture.blueprint.get', {}))?.blueprint.approach?.value).toContain('Protect streaming time');
});
