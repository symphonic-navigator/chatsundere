// SPDX-License-Identifier: AGPL-3.0-only

import type {
  AttachmentRow,
  ChatRow,
  McpServerRow,
  ProviderRow,
  SettingsRow,
} from '../boot/client-data-db.js';
import { getClientDataDb } from '../boot/client-data-db.js';
import { tarGzBlob } from '../lib/archive/tar-write.js';
import {
  type AccountManifest,
  type MissingFile,
  TRANSFER_VERSION,
} from '../lib/chatsundere-transfer/manifest.js';
import {
  extFor,
  thumbBlobKey,
  withoutVaultFields,
} from '../lib/chatsundere-transfer/persona-pack.js';
import { APP_VERSION } from '../lib/version.js';
import { withoutMediaSources } from '../mcp/media-items.js';
import { localOrFetched, maybeEncrypt } from './chatsundere-export.js';

/** The settings that travel. An allow-list: a new field stays behind until it is named here. */
const SETTINGS_FIELDS = [
  'displayName',
  'globalInstructions',
  'globalAboutMe',
  'defaultMindspaceId',
  'userTexture',
  'animationsEnabled',
  'adultMode',
  'webInterfacing',
  'expertWeb',
  'substituteVisionModel',
  'expertModel',
  'artefactExpertModel',
  'chatFontScale',
  'imageGeneration',
  'voiceMode',
  'dictationSensitivity',
  'dictationRedemptionMs',
  'dictationAutoSend',
  'ttsOffering',
  'sttOffering',
  'autoReadAloud',
  'spectrumEnabled',
  'screenEffectsEnabled',
  'spectrumStyle',
  'spectrumOpacity',
  'spectrumBarCount',
  'ttsHighpass',
] as const satisfies readonly (keyof SettingsRow)[];

/** An address without what people put a key into: name and password, query and fragment. */
export function withoutSecrets(address: string): string {
  try {
    const url = new URL(address);
    url.username = '';
    url.password = '';
    url.search = '';
    url.hash = '';
    return url.toString();
  } catch {
    // Empty (a template's own address) or unfinished; anything else could hold anything.
    return '';
  }
}

/**
 * Only where the server is. Some hosted MCP servers and proxies put the whole key into the
 * path (`/s/<key>/mcp`), and no rule tells such a segment from an ordinary one.
 */
function originOf(address: string): string {
  const bare = withoutSecrets(address);
  return bare === '' ? '' : new URL(bare).origin;
}

function exportedSettings(row: SettingsRow | undefined): Record<string, unknown> {
  if (!row) return {};
  const kept = Object.fromEntries(SETTINGS_FIELDS.map((f) => [f, row[f]]));
  return { ...kept, corsProxy: row.corsProxy ? { url: originOf(row.corsProxy.url) } : null };
}

const exportedProvider = (p: ProviderRow) => ({
  id: p.id,
  templateId: p.templateId,
  displayName: p.displayName,
  baseUrl: withoutSecrets(p.baseUrl),
  routing: p.routing,
  enabled: p.enabled,
  hadKey: p.apiKey !== null,
  createdAt: p.createdAt,
  updatedAt: p.updatedAt,
});

const exportedMcpServer = (s: McpServerRow) => ({
  id: s.id,
  name: s.name,
  url: originOf(s.url),
  prefix: s.prefix,
  auth:
    s.auth === null
      ? null
      : s.auth.scheme === 'header'
        ? { scheme: s.auth.scheme, headerName: s.auth.headerName }
        : { scheme: s.auth.scheme },
  onByDefault: s.onByDefault,
  autoRun: s.autoRun,
  enabled: s.enabled,
  allowDirect: s.allowDirect,
  hiddenTools: s.hiddenTools,
  createdAt: s.createdAt,
  updatedAt: s.updatedAt,
});

export interface AccountExportOptions {
  /** Include pictures, audio and video. Avatars always travel. */
  media: boolean;
}

export interface AccountExportResult {
  blob: Blob;
  counts: Record<string, number>;
  /** Files that should have travelled but could not be had on this device. */
  missing: MissingFile[];
}

/**
 * Everything the account holds as one file (`chatsundere/account`), for moving to
 * Chatsuki. Rows keep their ids, so that importing the same file twice makes
 * nothing twice. Never in it: provider keys, MCP credentials and sign-ins, the
 * proxy's shared key, sync state, Recently deleted, and what a device can make
 * again (embeddings, spoken audio).
 */
export async function exportAccount(
  opts: AccountExportOptions,
  password?: string,
  onProgress: (done: number, total: number) => void = () => {},
): Promise<AccountExportResult> {
  const db = getClientDataDb();

  // One read transaction: rows that refer to each other are from the same moment.
  const rows = await db.transaction('r', db.tables, async () => ({
    settings: await db.settings.get(1),
    providers: await db.providers.toArray(),
    mcpServers: await db.mcpServers.toArray(),
    mindspaces: await db.mindspaces.toArray(),
    personas: await db.personas.toArray(),
    avatars: await db.personaAvatars.toArray(),
    chats: await db.chats.toArray(),
    messages: await db.messages.toArray(),
    pills: await db.pills.toArray(),
    attachments: await db.attachments.toArray(),
    artefacts: await db.artefacts.toArray(),
    checkpoints: await db.compactionCheckpoints.toArray(),
    memoryJournal: await db.memoryJournal.toArray(),
    memoryBody: await db.memoryBody.toArray(),
    seedTemplates: await db.seedTemplates.toArray(),
    libraries: await db.libraries.toArray(),
    documents: await db.documents.toArray(),
    projects: await db.projects.toArray(),
    projectFiles: await db.projectFiles.toArray(),
    projectContents: await db.projectContents.toArray(),
  }));

  const chatOf = new Map(rows.chats.map((c) => [c.id, c]));
  const personaName = new Map(rows.personas.map((p) => [p.id, p.name]));
  const projectName = new Map(rows.projects.map((p) => [p.id, p.name]));
  const contentOf = new Map(rows.projectContents.map((c) => [c.fileId, c]));
  const whereIs = (chat: ChatRow | undefined) => ({
    owner: personaName.get(chat?.personaId ?? '') ?? '',
    chat: chat?.title ?? null,
  });

  const files: { name: string; data: Blob }[] = [];
  const missing: MissingFile[] = [];
  const attachments = rows.attachments.filter((a) => a.state !== 'deleted');
  const avatars = rows.avatars.filter((a) => a.blob || a.blobRef);
  const pictures = opts.media ? attachments.filter((a) => a.kind === 'image') : [];
  const media = opts.media ? rows.artefacts.filter((a) => a.kind !== 'text') : [];
  const projectPictures = opts.media ? rows.projectFiles.filter((f) => f.kind === 'image') : [];
  const total = avatars.length + pictures.length + media.length + projectPictures.length;
  let done = 0;

  /** Adds the bytes, or notes that they are missing. */
  const take = (id: string, bytes: Blob | null | undefined, mime: string, what: MissingFile) => {
    if (bytes) files.push({ name: `blobs/${id}.${extFor(mime)}`, data: bytes });
    else missing.push(what);
    onProgress(++done, total);
  };

  for (const a of avatars) {
    const name = personaName.get(a.personaId) ?? '';
    const bytes = a.blob ?? (await localOrFetched('personaAvatars', a.personaId, 'blob'));
    take(a.personaId, bytes, a.mime, { kind: 'avatar', name, owner: name, chat: null });
  }
  for (const a of pictures) {
    take(a.id, await localOrFetched('attachments', a.id, 'blob'), a.mime, {
      kind: 'attachment',
      name: a.fileName,
      ...whereIs(chatOf.get(a.chatId)),
    });
  }
  for (const a of media) {
    const bytes = await localOrFetched('artefacts', a.id, 'blob');
    // Only audio's and video's cannot be made again; without it they still play.
    if (bytes && a.kind !== 'image') {
      const poster = await localOrFetched('artefacts', a.id, 'thumbBlob');
      if (poster)
        files.push({ name: `blobs/${thumbBlobKey(a.id)}.${extFor(poster.type)}`, data: poster });
    }
    take(a.id, bytes, a.mime, {
      kind: 'artefact',
      name: a.title,
      ...whereIs(chatOf.get(a.chatId)),
    });
  }
  for (const f of projectPictures) {
    const bytes = contentOf.get(f.id)?.blob;
    take(f.id, bytes, bytes?.type ?? '', {
      kind: 'project-file',
      name: f.path,
      owner: projectName.get(f.projectId) ?? '',
      chat: null,
    });
  }

  const tables: Record<string, unknown[]> = {
    providers: rows.providers.map(exportedProvider),
    'mcp-servers': rows.mcpServers.map(exportedMcpServer),
    mindspaces: rows.mindspaces.filter((m) => !m.builtIn),
    personas: rows.personas,
    avatars: avatars.map(({ personaId, mime, width, height, crop }) => ({
      personaId,
      mime,
      width,
      height,
      crop,
    })),
    chats: rows.chats,
    messages: rows.messages,
    // Signed links are bearer tokens for whoever holds the file.
    pills: rows.pills.map((p) => ({ ...p, payload: withoutMediaSources(p.payload) })),
    attachments: attachments.map(
      (a): AttachmentRow => withoutVaultFields({ ...a, blob: undefined }),
    ),
    artefacts: rows.artefacts.map((a) =>
      withoutVaultFields({ ...a, blob: undefined, thumbBlob: undefined }),
    ),
    compactions: rows.checkpoints,
    'memory-journal': rows.memoryJournal,
    'memory-bodies': rows.memoryBody,
    'seed-templates': rows.seedTemplates,
    libraries: rows.libraries,
    documents: rows.documents,
    projects: rows.projects,
    'project-files': rows.projectFiles.map((f) => ({ ...f, text: contentOf.get(f.id)?.text })),
  };

  const meta = { exportedAt: new Date(Date.now()).toISOString(), appVersion: APP_VERSION.version };
  const counts = Object.fromEntries(
    Object.entries(tables).map(([name, all]) => [name, all.length]),
  );
  const manifest: AccountManifest = {
    format: 'chatsundere/account',
    version: TRANSFER_VERSION,
    ...meta,
    included: { media: opts.media },
    counts,
    missing,
  };
  const json = (name: string, value: unknown) => ({
    name: `${name}.json`,
    data: new Blob([JSON.stringify(value)]),
  });
  const plain = await tarGzBlob([
    json('manifest', manifest),
    json('settings', exportedSettings(rows.settings)),
    ...Object.entries(tables).map(([name, all]) => json(name, all)),
    ...files,
  ]);
  return {
    blob: await maybeEncrypt(plain, 'chatsundere/account', password, meta),
    counts,
    missing,
  };
}
