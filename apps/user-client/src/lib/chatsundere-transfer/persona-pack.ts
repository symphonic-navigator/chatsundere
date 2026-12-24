// SPDX-License-Identifier: AGPL-3.0-only
import type {
  ArtefactRow,
  AttachmentRow,
  ChatRow,
  CompactionCheckpointRow,
  MemoryBodyRow,
  MemoryJournalRow,
  MessageRow,
  PersonaRow,
  PillRow,
} from '../../boot/client-data-db.js';
import { type TarFile, gzip, tar } from '../archive/tar-write.js';
import { gunzip, untar } from '../chatsune-import/archive-reader.js';
import { type PersonaManifest, TRANSFER_VERSION } from './manifest.js';

export type ExportedPersona = Omit<
  PersonaRow,
  'id' | 'providerId' | 'modelId' | 'mcpOverrides' | 'libraryIds' | 'lastInteractionAt'
> & { modelRef: { providerTemplateId: string; modelId: string } | null };

export interface PersonaPackPayload {
  persona: ExportedPersona;
  avatar: { bytes: Uint8Array; mime: string } | null;
  chats: ChatRow[];
  messages: MessageRow[];
  pills: PillRow[];
  attachments: AttachmentRow[];
  artefacts: ArtefactRow[];
  checkpoints: CompactionCheckpointRow[];
  memory: { journal: MemoryJournalRow[]; bodies: MemoryBodyRow[] } | null;
  /** Keyed by row id; a video artefact's poster goes under `<id>.thumb` (see {@link thumbBlobKey}). */
  blobs: Map<string, { bytes: Uint8Array; mime: string }>;
  included: { memory: boolean; artefacts: boolean; images: boolean };
}

/** The `blobs` key of an artefact's `thumbBlob`. Readers that predate it simply
 *  never look it up, so the pack stays at the same transfer version. */
export function thumbBlobKey(artefactId: string): string {
  return `${artefactId}.thumb`;
}

/**
 * The vault bookkeeping of a row: refs into the source account's blob store and
 * its oversize sentinels. None of it may travel, or an imported row would point
 * at blobs the importing account cannot open.
 */
const VAULT_FIELDS = ['blobRef', 'thumbBlobRef', 'blobOversized', 'thumbBlobOversized'] as const;

/** A copy of `row` without its vault bookkeeping (see {@link VAULT_FIELDS}). */
export function withoutVaultFields<T extends object>(row: T): T {
  const copy = { ...row } as Record<string, unknown>;
  for (const f of VAULT_FIELDS) delete copy[f];
  return copy as T;
}

const enc = new TextEncoder();

function json(value: unknown): Uint8Array {
  return enc.encode(JSON.stringify(value));
}

/** Audio and video travel under their own extension. Some extensions are shared by
 *  two mimes (`.webm`, `.mp4`), so the importer takes a media file's mime from its
 *  artefact row, never from the extension alone. */
const MEDIA_EXT: Readonly<Record<string, string>> = {
  'audio/mpeg': 'mp3',
  'audio/mp4': 'm4a',
  'audio/aac': 'aac',
  'audio/ogg': 'ogg',
  'audio/opus': 'opus',
  'audio/wav': 'wav',
  'audio/x-wav': 'wav',
  'audio/webm': 'weba',
  'audio/flac': 'flac',
  'video/mp4': 'mp4',
  'video/webm': 'webm',
  'video/quicktime': 'mov',
};
const MEDIA_MIME: Readonly<Record<string, string>> = {
  mp3: 'audio/mpeg',
  m4a: 'audio/mp4',
  aac: 'audio/aac',
  ogg: 'audio/ogg',
  opus: 'audio/opus',
  wav: 'audio/wav',
  weba: 'audio/webm',
  flac: 'audio/flac',
  mp4: 'video/mp4',
  webm: 'video/webm',
  mov: 'video/quicktime',
};

/** The extension a blob of this mime travels under. */
export function extFor(mime: string): string {
  const media = MEDIA_EXT[mime];
  if (media) return media;
  if (mime.includes('png')) return 'png';
  if (mime.includes('webp')) return 'webp';
  if (mime.includes('gif')) return 'gif';
  return 'jpg';
}

export interface WritePersonaPackOptions {
  exportedAt?: string;
  appVersion?: string;
}

/** Serialise a `PersonaPackPayload` to a gzip-compressed ustar tarball `Blob`. */
export async function writePersonaPack(
  payload: PersonaPackPayload,
  opts: WritePersonaPackOptions = {},
): Promise<Blob> {
  const manifest: PersonaManifest = {
    format: 'chatsundere/persona',
    version: TRANSFER_VERSION,
    exportedAt: opts.exportedAt ?? '',
    appVersion: opts.appVersion ?? '',
    included: payload.included,
    source: { personaName: payload.persona.name },
  };

  const files: TarFile[] = [
    { name: 'manifest.json', bytes: json(manifest) },
    { name: 'persona.json', bytes: json(payload.persona) },
    { name: 'chats.json', bytes: json(payload.chats) },
    { name: 'messages.json', bytes: json(payload.messages) },
    { name: 'pills.json', bytes: json(payload.pills) },
    { name: 'attachments.json', bytes: json(payload.attachments) },
    { name: 'artefacts.json', bytes: json(payload.artefacts) },
    { name: 'compactions.json', bytes: json(payload.checkpoints) },
  ];

  if (payload.avatar) {
    files.push({ name: `avatar.${extFor(payload.avatar.mime)}`, bytes: payload.avatar.bytes });
  }
  if (payload.memory) {
    files.push({ name: 'memory.json', bytes: json(payload.memory) });
  }
  for (const [id, blob] of payload.blobs) {
    files.push({ name: `blobs/${id}.${extFor(blob.mime)}`, bytes: blob.bytes });
  }

  const gzRaw = await gzip(tar(files));
  // Copy into a fresh ArrayBuffer so the Uint8Array type is Uint8Array<ArrayBuffer>
  // (not ArrayBufferLike), which is required by the Blob constructor's BlobPart type.
  const gz: Uint8Array<ArrayBuffer> = new Uint8Array(gzRaw);
  return new Blob([gz], { type: 'application/gzip' });
}

// ──────────────────────────────────────────────────────────────────────────────
// Reader
// ──────────────────────────────────────────────────────────────────────────────

const dec = new TextDecoder();

function parseJson<T>(files: Map<string, Uint8Array>, name: string, fallback: T): T {
  const bytes = files.get(name);
  return bytes ? (JSON.parse(dec.decode(bytes)) as T) : fallback;
}

function mimeFromExt(name: string): string {
  const media = MEDIA_MIME[name.slice(name.lastIndexOf('.') + 1)];
  if (media) return media;
  if (name.endsWith('.png')) return 'image/png';
  if (name.endsWith('.webp')) return 'image/webp';
  if (name.endsWith('.gif')) return 'image/gif';
  return 'image/jpeg';
}

export interface ParsedPersonaPack {
  manifest: PersonaManifest;
  payload: PersonaPackPayload;
}

/** Deserialise a Chatsundere persona pack (gzip-compressed ustar tarball) back into a `PersonaPackPayload`. */
export async function readPersonaPack(input: Blob | Uint8Array): Promise<ParsedPersonaPack> {
  const raw = input instanceof Uint8Array ? input : new Uint8Array(await input.arrayBuffer());
  let tarBytes: Uint8Array;
  try {
    tarBytes = await gunzip(raw);
  } catch {
    throw new Error('Could not read this file — is it a Chatsundere export?');
  }
  const files = new Map<string, Uint8Array>();
  for (const e of untar(tarBytes)) files.set(e.name, e.bytes);
  const manifest = parseJson<PersonaManifest | null>(files, 'manifest.json', null);
  if (!manifest || manifest.format !== 'chatsundere/persona') {
    throw new Error('This file is not a Chatsundere persona export.');
  }

  let avatar: PersonaPackPayload['avatar'] = null;
  const blobs = new Map<string, { bytes: Uint8Array; mime: string }>();
  for (const [name, bytes] of files) {
    if (name.startsWith('avatar.')) avatar = { bytes, mime: mimeFromExt(name) };
    else if (name.startsWith('blobs/')) {
      const id = name.slice('blobs/'.length).replace(/\.[^.]+$/, '');
      blobs.set(id, { bytes, mime: mimeFromExt(name) });
    }
  }

  const persona = parseJson<ExportedPersona | null>(files, 'persona.json', null);
  if (!persona) {
    throw new Error('This persona export appears to be corrupt — persona data is missing.');
  }

  const payload: PersonaPackPayload = {
    persona,
    avatar,
    chats: parseJson(files, 'chats.json', []),
    messages: parseJson(files, 'messages.json', []),
    pills: parseJson(files, 'pills.json', []),
    attachments: parseJson(files, 'attachments.json', []),
    artefacts: parseJson(files, 'artefacts.json', []),
    checkpoints: parseJson(files, 'compactions.json', []),
    memory: parseJson(files, 'memory.json', null),
    blobs,
    included: manifest.included,
  };
  return { manifest, payload };
}
