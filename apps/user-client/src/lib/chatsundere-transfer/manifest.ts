// SPDX-License-Identifier: AGPL-3.0-only

export const TRANSFER_VERSION = 1;

export type TransferFormat =
  | 'chatsundere/persona'
  | 'chatsundere/knowledge'
  | 'chatsundere/account';

export interface PersonaManifest {
  format: 'chatsundere/persona';
  version: number;
  exportedAt: string;
  appVersion: string;
  included: { memory: boolean; artefacts: boolean; images: boolean };
  source: { personaName: string };
}

export interface KnowledgeManifest {
  format: 'chatsundere/knowledge';
  version: number;
  exportedAt: string;
  appVersion: string;
  embed: { modelId: string; dim: number; codecVersion: number };
  source: { libraryName: string };
}

/** A file "Export everything" could not include, by name and by where it belongs. */
export interface MissingFile {
  kind: 'avatar' | 'attachment' | 'artefact' | 'project-file';
  name: string;
  /** The persona's or the project's name. */
  owner: string;
  /** The chat's title, where there is one. */
  chat: string | null;
}

export interface AccountManifest {
  format: 'chatsundere/account';
  version: number;
  exportedAt: string;
  appVersion: string;
  /** Whether pictures, audio and video travel. Avatars always do. */
  included: { media: boolean };
  /** Rows per file of the archive, so that an importer can check what it restored. */
  counts: Record<string, number>;
  missing: MissingFile[];
}

export interface EncryptedManifest {
  format: 'chatsundere/encrypted';
  version: number;
  algoVersion: string;
  enclosedFormat: TransferFormat;
  kdf: {
    name: 'argon2id';
    salt: string;
    memorySizeKiB: number;
    iterations: number;
    parallelism: number;
    hashLength: number;
  };
  nonce: string;
  integrityHmac: string;
  exportedAt: string;
  appVersion: string;
}

export type DetectedFormat =
  | 'chatsune/persona'
  | 'chatsune/knowledge'
  | 'chatsundere/persona'
  | 'chatsundere/knowledge'
  | 'chatsundere/account'
  | 'chatsundere/encrypted'
  | 'unknown';

const KNOWN: ReadonlySet<string> = new Set([
  'chatsune/persona',
  'chatsune/knowledge',
  'chatsundere/persona',
  'chatsundere/knowledge',
  'chatsundere/account',
  'chatsundere/encrypted',
]);

/** Branch import on a parsed manifest's `format` field. */
export function detectArchiveFormat(manifestJson: unknown): DetectedFormat {
  const format =
    typeof manifestJson === 'object' && manifestJson !== null
      ? (manifestJson as { format?: unknown }).format
      : undefined;
  return typeof format === 'string' && KNOWN.has(format) ? (format as DetectedFormat) : 'unknown';
}
