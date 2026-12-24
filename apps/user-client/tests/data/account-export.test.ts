// @vitest-environment node
// SPDX-License-Identifier: AGPL-3.0-only
import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  _resetClientDataDbForTests,
  getClientDataDb,
  openClientDataDb,
} from '../../src/boot/client-data-db.js';
import { exportAccount, withoutSecrets } from '../../src/data/account-export.js';
import { decryptTransferPack } from '../../src/lib/chatsundere-transfer/encrypted-container.js';
import { readManifestFormat } from '../../src/lib/chatsundere-transfer/import-detect.js';
import type { AccountManifest } from '../../src/lib/chatsundere-transfer/manifest.js';
import { gunzip, untar } from '../../src/lib/chatsune-import/archive-reader.js';

const dec = new TextDecoder();

async function open(blob: Blob) {
  const files = untar(await gunzip(new Uint8Array(await blob.arrayBuffer())));
  const json = <T = Record<string, unknown>[]>(name: string): T => {
    const f = files.find((e) => e.name === `${name}.json`);
    if (!f) throw new Error(`no ${name}.json`);
    return JSON.parse(dec.decode(f.bytes)) as T;
  };
  return { files, json, manifest: json<AccountManifest>('manifest') };
}

const SECRET = 'sk-made-up-secret';
const sealed = { ciphertext: SECRET, nonce: SECRET, version: 1 };

async function seed(): Promise<void> {
  const db = getClientDataDb();
  const put = async (table: string, row: unknown): Promise<void> => {
    await db.table(table).put(row);
  };
  await put('settings', {
    id: 1,
    displayName: 'Robin',
    globalInstructions: 'Be brief.',
    globalAboutMe: 'Likes lighthouses.',
    adultMode: 'sfw',
    ttsOffering: 'xai:grok-tts',
    identityTag: SECRET,
    corsProxy: { url: `https://proxy.example/x?key=${SECRET}`, sharedKey: sealed },
    aFieldOfTomorrow: SECRET,
  });
  await put('providers', {
    id: 'xai',
    templateId: 'xai',
    displayName: 'xAI',
    baseUrl: `https://me:${SECRET}@api.example/v1`,
    apiKey: sealed,
    keySlot: SECRET,
    routing: { kind: 'direct' },
    enabled: true,
  });
  await put('mcpServers', {
    id: 's1',
    name: 'Tides',
    url: `https://mcp.example/s/${SECRET}/sse?token=${SECRET}`,
    prefix: 'tides',
    auth: { scheme: 'header', headerName: 'x-key', key: sealed },
    resolvedEndpoint: SECRET,
    firstUseConsentFor: SECRET,
    tools: [],
    hiddenTools: [],
  });
  await put('mcpOAuthGrants', { id: 's1', clientId: SECRET, tokens: sealed });
  await put('syncState', { id: 'state', epoch: SECRET });
  await put('trash', { id: 't1', collection: 'chats', key: 'gone', row: { title: SECRET } });
  await put('personas', {
    id: 'p1',
    name: 'Mara',
    adultPersona: true,
    providerId: 'xai',
    modelId: 'grok',
    libraryIds: ['l1'],
    mcpOverrides: { s1: 'on' },
  });
  await put('personaAvatars', {
    personaId: 'p1',
    blob: new Blob([new Uint8Array([7, 7])]),
    mime: 'image/webp',
    width: 2,
    height: 3,
    crop: { x: 0, y: 0.1, zoom: 1.5 },
  });
  await put('chats', { id: 'c1', personaId: 'p1', title: 'The harbour', libraryIds: ['l1'] });
  await put('messages', { id: 'm1', chatId: 'c1', role: 'user', contentBlocks: [] });
  await put('pills', {
    id: 'pill',
    messageId: 'm1',
    kind: 'tool-call',
    payload: {
      name: 'sing',
      media: [{ key: 'k', source: { url: SECRET } }],
      result: JSON.stringify({
        full_res_url: `https://cdn.example/a.mp3?Expires=9&Signature=${SECRET}`,
        page: 'https://songs.example/?q=sea',
      }),
    },
  });
  const file = { chatId: 'c1', messageId: 'm1', origin: 'upload', state: 'active' };
  await put('attachments', {
    ...file,
    id: 'a1',
    kind: 'image',
    fileName: 'pier.jpg',
    mime: 'image/jpeg',
    blob: new Blob([new Uint8Array([1, 2, 3])]),
    blobRef: { id: SECRET },
  });
  await put('attachments', {
    ...file,
    id: 'a2',
    kind: 'image',
    fileName: 'lost.jpg',
    mime: 'image/jpeg',
    blobOversized: true,
  });
  await put('attachments', { ...file, id: 'a3', kind: 'text', state: 'deleted', text: SECRET });
  await put('artefacts', {
    id: 'art',
    chatId: 'c1',
    personaId: 'p1',
    kind: 'video',
    title: 'Waves',
    mime: 'video/mp4',
    blob: new Blob([new Uint8Array([5])]),
    thumbBlob: new Blob([new Uint8Array([6])], { type: 'image/jpeg' }),
  });
  await put('memoryBody', { id: 'mb', personaId: 'p1', content: 'Robin has a boat.' });
  await put('memoryJournal', { id: 'mj', personaId: 'p1', content: 'Boat is green.' });
  await put('libraries', { id: 'l1', name: 'Coast', description: '', nsfw: false });
  await put('documents', { id: 'd1', libraryId: 'l1', title: 'Tides', content: '# Tides' });
  await put('projects', { id: 'pr', name: 'Novel' });
  await put('projectFiles', { id: 'f1', projectId: 'pr', path: '/one.md', kind: 'markdown' });
  await put('projectContents', { fileId: 'f1', text: 'Once.' });
}

describe('exportAccount', () => {
  beforeEach(async () => {
    await _resetClientDataDbForTests();
    await openClientDataDb();
    await seed();
  });
  afterEach(async () => {
    await _resetClientDataDbForTests();
  });

  it('writes every table with its ids and references, and counts them', async () => {
    const { blob, counts } = await exportAccount({ media: true });
    expect(await readManifestFormat(blob)).toBe('chatsundere/account');
    const { json, manifest } = await open(blob);
    expect(manifest.counts).toEqual(counts);
    expect(counts).toMatchObject({ personas: 1, chats: 1, messages: 1, documents: 1, projects: 1 });
    for (const [name, n] of Object.entries(counts)) expect(json(name), name).toHaveLength(n);
    expect(json('personas')[0]).toMatchObject({ id: 'p1', libraryIds: ['l1'], modelId: 'grok' });
    expect(json('settings')).toMatchObject({ displayName: 'Robin', ttsOffering: 'xai:grok-tts' });
    expect(json('project-files')[0]).toMatchObject({ path: '/one.md', text: 'Once.' });
    expect(json('avatars')[0]).toMatchObject({ personaId: 'p1', crop: { zoom: 1.5 } });
  });

  it('carries no credential, no sign-in, no sync state and nothing deleted', async () => {
    const { files } = await open((await exportAccount({ media: true })).blob);
    for (const f of files) expect(dec.decode(f.bytes), f.name).not.toContain(SECRET);
    const { json } = await open((await exportAccount({ media: true })).blob);
    expect(json('mcp-servers')[0]).toMatchObject({
      url: 'https://mcp.example',
      auth: { scheme: 'header', headerName: 'x-key' },
    });
    expect(JSON.parse((json('pills')[0]?.payload as { result: string }).result)).toEqual({
      full_res_url: 'https://cdn.example/a.mp3',
      page: 'https://songs.example/?q=sea',
    });
    expect(json('providers')[0]).toMatchObject({ baseUrl: 'https://api.example/v1', hadKey: true });
  });

  it('includes the files and names the ones it cannot get', async () => {
    const progress = vi.fn();
    const { blob, missing } = await exportAccount({ media: true }, undefined, progress);
    const { files, manifest } = await open(blob);
    const names = files.map((f) => f.name).filter((n) => n.startsWith('blobs/'));
    expect(names.sort()).toEqual([
      'blobs/a1.jpg',
      'blobs/art.mp4',
      'blobs/art.thumb.jpg',
      'blobs/p1.webp',
    ]);
    expect(files.find((f) => f.name === 'blobs/a1.jpg')?.bytes).toEqual(new Uint8Array([1, 2, 3]));
    expect(missing).toEqual([
      { kind: 'attachment', name: 'lost.jpg', owner: 'Mara', chat: 'The harbour' },
    ]);
    expect(manifest.missing).toEqual(missing);
    expect(progress).toHaveBeenLastCalledWith(4, 4);
  });

  it('leaves media out when asked, but never an avatar, and says so', async () => {
    const { blob, missing } = await exportAccount({ media: false });
    const { files, json, manifest } = await open(blob);
    expect(files.filter((f) => f.name.startsWith('blobs/')).map((f) => f.name)).toEqual([
      'blobs/p1.webp',
    ]);
    expect(manifest.included).toEqual({ media: false });
    expect(missing).toEqual([]);
    expect(json('attachments')).toHaveLength(2);
  });

  it('opens again with its password only', async () => {
    const { blob } = await exportAccount({ media: true }, 'a made-up password');
    expect(await readManifestFormat(blob)).toBe('chatsundere/encrypted');
    await expect(decryptTransferPack(blob, 'another')).rejects.toMatchObject({
      code: 'wrong_password',
    });
    const inner = await decryptTransferPack(blob, 'a made-up password');
    expect((await open(inner)).manifest.format).toBe('chatsundere/account');
  });
});

describe('withoutSecrets', () => {
  it('keeps the address and drops what may be a key', () => {
    expect(withoutSecrets('https://a:b@h.example/p/?k=1#t')).toBe('https://h.example/p/');
    expect(withoutSecrets('')).toBe('');
    expect(withoutSecrets('key=abc')).toBe('');
  });
});
