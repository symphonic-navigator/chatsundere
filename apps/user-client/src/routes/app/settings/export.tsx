// SPDX-License-Identifier: AGPL-3.0-only
import { useAccountLinkStore, useConnectivityStore } from '@chatsundere/ui-shared';
import { useEffect, useId, useRef, useState } from 'react';
import { EncryptExportSection } from '../../../components/transfer/EncryptExportSection.js';
import { Button } from '../../../components/ui/Button.js';
import { PageScaffold } from '../../../components/ui/PageScaffold.js';
import { Switch } from '../../../components/ui/Switch.js';
import { useHelp } from '../../../content/help/use-help.js';
import { type AccountExportResult, exportAccount } from '../../../data/account-export.js';
import {
  type EncryptFormState,
  INITIAL_ENCRYPT_FORM,
  resolveExportPassword,
} from '../../../lib/chatsundere-transfer/encryption-form.js';
import type { MissingFile } from '../../../lib/chatsundere-transfer/manifest.js';
import { triggerDownload } from '../../../lib/download.js';
import { useFirstSyncPending } from '../../../sync/first-sync.js';

type State =
  | { at: 'form' }
  | { at: 'busy'; done: number; total: number }
  | { at: 'done'; result: AccountExportResult; name: string; media: boolean }
  | { at: 'failed' };

/** This file holds everything, and whoever has it can try passwords for as long as they like. */
const SHORTEST = 8;

const count = (n: number, one: string, many: string): string =>
  `${n.toLocaleString('en-GB')} ${n === 1 ? one : many}`;

function where({ owner, chat }: MissingFile): string {
  return [owner, chat].filter(Boolean).join(' · ');
}

/** What the file holds, and by name what it does not. */
function Result({ result, name, media }: Extract<State, { at: 'done' }>): JSX.Element {
  const { blob, counts, missing } = result;
  return (
    <div className="flex flex-col gap-2 rounded-md border border-paper-soft/20 bg-white/[0.02] p-3">
      <output className="block text-sm text-paper">
        Your file is ready, look among your downloads. It holds{' '}
        {count(counts.personas ?? 0, 'persona', 'personas')},{' '}
        {count(counts.chats ?? 0, 'chat', 'chats')},{' '}
        {count(counts.messages ?? 0, 'message', 'messages')} and{' '}
        {count(counts.documents ?? 0, 'document', 'documents')}.
      </output>
      {media ? null : (
        <p className="text-[11px] text-paper-soft">
          Images, audio & video were left out, as you chose.
        </p>
      )}
      {missing.length > 0 ? (
        <>
          <p className="text-[11px] text-amber-300/80">
            {missing.length === 1
              ? '1 file could not be included because it is not on this device and could not be fetched:'
              : `${missing.length} files could not be included because they are not on this device and could not be fetched:`}
          </p>
          <ul className="max-h-60 list-disc overflow-y-auto pl-5 text-[11px] text-paper-soft">
            {missing.map((m, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: a fixed list; two files may share a name
              <li key={i} className="break-words">
                {m.kind === 'avatar' ? `Avatar of ${m.name}` : m.name}
                {m.kind !== 'avatar' && where(m) ? ` (${where(m)})` : ''}
              </li>
            ))}
          </ul>
          <p className="text-[11px] text-paper-soft">
            If they are on your server or another device, go online, link or unlock this device, and
            export again.
          </p>
        </>
      ) : null}
      <Button className="self-start" onClick={() => triggerDownload(blob, name)}>
        Save again
      </Button>
    </div>
  );
}

/** My Settings › Export everything: the whole account as one file, to move to Chatsuki. */
export function SettingsExportPage(): JSX.Element {
  const { onHelp, helpOverlay } = useHelp('settings-export');
  const [media, setMedia] = useState(true);
  const [enc, setEnc] = useState<EncryptFormState>({ ...INITIAL_ENCRYPT_FORM, enabled: true });
  const [state, setState] = useState<State>({ at: 'form' });
  const [touched, setTouched] = useState(false);
  const linked = useAccountLinkStore((s) => s.linkStatus) === 'linked';
  const online = useConnectivityStore((s) => s.state.kind) === 'linked_online';
  const syncing = useFirstSyncPending();
  const mediaId = useId();
  const here = useRef(true);
  useEffect(() => {
    here.current = true;
    return () => {
      here.current = false;
    };
  }, []);

  const entered = resolveExportPassword(enc);
  const resolved =
    entered.ok && entered.password !== undefined && [...entered.password].length < SHORTEST
      ? { ok: false as const, reason: `Use at least ${SHORTEST} characters.` }
      : entered;
  const busy = state.at === 'busy';
  // A result describes the choices it was made with, so it goes when they change.
  const chooseMedia = (on: boolean): void => {
    setMedia(on);
    setState({ at: 'form' });
  };
  const chooseEncryption = (next: EncryptFormState): void => {
    setEnc(next);
    setTouched(true);
    setState({ at: 'form' });
  };

  async function run(): Promise<void> {
    if (!resolved.ok) return;
    setState({ at: 'busy', done: 0, total: 0 });
    try {
      const result = await exportAccount({ media }, resolved.password, (done, total) => {
        if (here.current) setState({ at: 'busy', done, total });
      });
      // Whoever has left the page or signed out no longer waits for a file.
      if (!here.current) return;
      const day = new Date().toISOString().slice(0, 10);
      const suffix = resolved.password ? '-encrypted' : '';
      const name = `chatsundere-everything-${day}${suffix}.tar.gz`;
      triggerDownload(result.blob, name);
      setState({ at: 'done', result, name, media });
      setEnc({ ...INITIAL_ENCRYPT_FORM, enabled: enc.enabled });
      setTouched(false);
    } catch (e) {
      console.warn('Exporting everything failed', e);
      if (here.current) setState({ at: 'failed' });
    }
  }

  return (
    <PageScaffold
      crumbs={[{ label: 'My Settings', to: '/app/settings' }, { label: 'Export everything' }]}
      back="/app/settings"
      onHelp={onHelp}
    >
      {helpOverlay}
      <div className="flex flex-col gap-5 px-4 pb-8 pt-2">
        <div className="flex flex-col gap-2 text-sm text-paper">
          <p>
            One file with everything you have here: personas, chats, memories, knowledge, artefacts
            and settings. It is for moving to Chatsuki, our next app. Chatsundere itself cannot read
            it back in.
          </p>
          <p className="text-[11px] text-paper-soft">
            Adult content is included, also what SFW mode hides. API keys and sign-ins are not: you
            enter them again. A key somebody typed into a chat is part of that chat. Nothing here is
            changed or deleted.
          </p>
        </div>
        <div className="flex items-start justify-between gap-3">
          <div>
            <label id={`${mediaId}-label`} htmlFor={mediaId} className="block text-sm text-paper">
              Images, audio & video
            </label>
            <p className="text-[11px] text-paper-soft">
              Off: a smaller file. Avatars are always included.
            </p>
          </div>
          <Switch
            id={mediaId}
            checked={media}
            onChange={chooseMedia}
            labelledBy={`${mediaId}-label`}
            disabled={busy}
          />
        </div>
        <fieldset disabled={busy} className="min-w-0">
          <EncryptExportSection state={enc} onChange={chooseEncryption} />
          {!resolved.ok ? (
            <p className={`mt-2 text-[11px] ${touched ? 'text-amber-300/80' : 'text-paper-soft'}`}>
              {resolved.reason}
            </p>
          ) : null}
        </fieldset>
        {syncing ? (
          <p className="text-[11px] text-paper-soft">
            This device is still fetching your account from your server. You can export once
            everything is here.
          </p>
        ) : linked && !online ? (
          <p className="text-[11px] text-amber-300/80">
            This device is not connected to your server. What your other devices added since the
            last sync will not be in the file.
          </p>
        ) : null}
        <Button
          tone="primary"
          priority
          disabled={busy || syncing || !resolved.ok}
          onClick={() => {
            void run();
          }}
        >
          {busy ? 'Exporting…' : 'Export everything'}
        </Button>
        {busy ? (
          <output className="block text-[11px] text-paper-soft">
            {state.total > 0 && state.done < state.total
              ? `Collecting files: ${state.done} of ${state.total}. `
              : 'Writing the file. '}
            Leaving this page cancels the export.
          </output>
        ) : null}
        {state.at === 'failed' ? (
          <p role="alert" className="text-[11px] text-amber-300/80">
            The export did not work, and no file was saved. Try again. If it keeps failing, this
            device may be short of memory: switch images, audio & video off, or use a computer.
          </p>
        ) : null}
        {state.at === 'done' ? <Result {...state} /> : null}
      </div>
    </PageScaffold>
  );
}
