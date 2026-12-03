import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { App } from '../../src/shell/App';
import { createFakeClient, FakeEngine } from '../../src/engine/fake';

it('opens the editor directly and saves offer wording as a new draft bound to the version read', async () => {
  const engine = new FakeEngine();
  const client = createFakeClient(engine);
  const before = await client.request('venture.blueprint.get', {});
  const request = vi.spyOn(client, 'request');
  window.location.hash = '#/business/plan?edit=1';
  render(<App client={client} language="en" />);
  const name = await screen.findByLabelText('Offer name 1');
  fireEvent.change(name, { target: { value: 'Creator partnerships' } });
  fireEvent.change(screen.getByLabelText('Offer description 1'), { target: { value: 'Manage brand briefs and sponsorship deliverables.' } });
  await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Save changes' })); });
  await waitFor(() => expect(request).toHaveBeenCalledWith('venture.blueprint.update', {
    patch: { offers: [{ id: before!.blueprint.offers[0]!.id, name: 'Creator partnerships', description: 'Manage brand briefs and sponsorship deliverables.' }] },
    basedOn: { blueprintId: before!.blueprint.id, digest: before!.blueprint.digest },
  }));
  const saved = await client.request('venture.blueprint.get', {});
  expect(saved!.blueprint.status).toBe('draft');
  expect(saved!.blueprint.offers[0]!.name.value).toBe('Creator partnerships');
  expect(saved!.blueprint.offers[0]!.pricing).toEqual(before!.blueprint.offers[0]!.pricing);
});

it('offers Edit plan from the Today review panel', async () => {
  const engine = new FakeEngine();
  await engine.request('workspace.open', { folder: 'ledgerline' });
  window.location.hash = '#/today';
  render(<App client={createFakeClient(engine)} language="en" />);
  const title = await screen.findAllByText('Your plan is ready. Read it.');
  await act(async () => { fireEvent.click(title.find(node => node.tagName === 'BUTTON') ?? title[0]!); });
  const edit = await screen.findByRole('button', { name: 'Edit plan' });
  await act(async () => { fireEvent.click(edit); });
  expect(await screen.findByLabelText('Offer name 1')).toBeTruthy();
});
