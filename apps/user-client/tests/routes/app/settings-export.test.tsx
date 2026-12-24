// SPDX-License-Identifier: AGPL-3.0-only
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const exportAccount = vi.hoisted(() => vi.fn());
const triggerDownload = vi.hoisted(() => vi.fn());
vi.mock('../../../src/data/account-export.js', () => ({ exportAccount }));
vi.mock('../../../src/lib/download.js', () => ({ triggerDownload }));

import { SettingsExportPage } from '../../../src/routes/app/settings/export.js';

const start = (): HTMLButtonElement => screen.getByRole('button', { name: 'Export everything' });
const type = (label: string, value: string): void => {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
};

describe('SettingsExportPage', () => {
  beforeEach(() => {
    exportAccount.mockReset();
    triggerDownload.mockReset();
    render(
      <MemoryRouter>
        <SettingsExportPage />
      </MemoryRouter>,
    );
  });

  it('asks for a password by default, and exports with it', async () => {
    exportAccount.mockResolvedValue({
      blob: new Blob(),
      counts: { personas: 1, chats: 2, messages: 1200, documents: 0 },
      missing: [{ kind: 'attachment', name: 'lost.jpg', owner: 'Mara', chat: 'The harbour' }],
    });
    expect(start().disabled).toBe(true);
    type('Password', 'made up');
    type('Confirm password', 'made up');
    expect(screen.getByText('Use at least 8 characters.')).toBeTruthy();
    type('Password', 'made up word');
    type('Confirm password', 'made up word');
    fireEvent.click(start());
    await screen.findByText(/1 persona, 2 chats, 1,200 messages and 0 documents/);
    expect(exportAccount.mock.calls[0]?.slice(0, 2)).toEqual([{ media: true }, 'made up word']);
    expect(triggerDownload.mock.calls[0]?.[1]).toMatch(
      /^chatsundere-everything-.*-encrypted\.tar\.gz$/,
    );
    expect(screen.getByText('lost.jpg (Mara · The harbour)')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Save again' }));
    expect(triggerDownload).toHaveBeenCalledTimes(2);
    expect(exportAccount).toHaveBeenCalledTimes(1);
    // Another choice, and the result no longer stands for it.
    fireEvent.click(screen.getByLabelText('Images, audio & video'));
    expect(screen.queryByText(/Your file is ready/)).toBeNull();
  });

  it('says when it failed, and saves nothing', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    exportAccount.mockRejectedValue(new Error('out of memory'));
    fireEvent.click(screen.getByLabelText('Encrypt with a password'));
    fireEvent.click(start());
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(triggerDownload).not.toHaveBeenCalled();
  });
});
