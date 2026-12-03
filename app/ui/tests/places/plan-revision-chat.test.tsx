import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { App } from '../../src/shell/App';
import { FakeEngine, createFakeClient } from '../../src/engine/fake';

it('refines a plan in chat and writes only when the owner applies the reviewed suggestion', async () => {
  const engine = new FakeEngine();
  const client = createFakeClient(engine);
  const before = await client.request('venture.blueprint.get', {});
  const original = client.request.bind(client);
  const request = vi.spyOn(client, 'request').mockImplementation(((method: string, params: unknown) => {
    if (method === 'venture.blueprint.suggest') return Promise.resolve({
      basedOn: { blueprintId: before!.blueprint.id, digest: before!.blueprint.digest },
      patch: { customer: 'My audience and brand partners.' },
      changes: [{ field: 'customer', offerId: null, before: before!.blueprint.customer.value, after: 'My audience and brand partners.', line: 'Who it is for changes.', estimate: false }],
      line: 'Review these changes.', left: 'Prices stay the same.', callId: null,
    });
    return original(method as never, params as never);
  }) as typeof client.request);
  window.location.hash = '#/chats?revise=plan';
  render(<App client={client} language="en" />);
  const box = await screen.findByRole('textbox', { name: 'What would you change about your plan?' });
  const say = async (text: string) => {
    fireEvent.change(box, { target: { value: text } });
    await act(async () => { fireEvent.submit(box.closest('form')!); });
  };
  await say('I am the influencer. Manage my own creator business.');
  await screen.findByText('Review these changes.');
  await say('Focus on my content calendar and brand partnerships.');
  await waitFor(() => expect(request).toHaveBeenCalledWith('venture.blueprint.suggest', { text: 'I am the influencer. Manage my own creator business.\nFocus on my content calendar and brand partnerships.\nPrevious suggestion for discussion:\ncustomer: My audience and brand partners.' }));
  expect(request.mock.calls.some(([method]) => method === 'venture.blueprint.update')).toBe(false);
  await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Apply to my plan' })); });
  await waitFor(() => expect(request).toHaveBeenCalledWith('venture.blueprint.update', { patch: { customer: 'My audience and brand partners.' }, basedOn: { blueprintId: before!.blueprint.id, digest: before!.blueprint.digest } }));
});
