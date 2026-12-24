# Export everything: design

2026-12-24. Asked for by Chris: the full export Chatsuki's import needs. Built with this spec.

## 1. What it is for

Chatsuki replaces Chatsundere. People move with their personas, chats, memories and knowledge, and
until now they could only take one persona or one library at a time, without global settings,
projects, templates or the links between things. *My Settings → Export everything* writes the
whole account as one file, on the device, without a server.

**Not a goal:** reading the file back into Chatsundere, a scheduled or partial backup, moving keys.

## 2. The file

`chatsundere/account`, version 1: a gzipped tar like the two older packs, optionally inside the
existing `chatsundere/encrypted` container (Argon2id, AES-256-GCM; unchanged, only the list of
enclosed formats grew by one name).

| Entry | Holds |
|---|---|
| `manifest.json` | format, version, `exportedAt`, `appVersion`, `included.media`, `counts` (rows per file), `missing` (files that could not be had: kind, name, owner, chat) |
| `settings.json` | the fields named in `SETTINGS_FIELDS`, and the proxy's address |
| `providers.json`, `mcp-servers.json` | what is needed to set them up again, `hadKey` in place of the key |
| `personas.json`, `avatars.json` | personas with their ids; avatar sizes and crops |
| `chats.json`, `messages.json`, `pills.json`, `attachments.json`, `artefacts.json`, `compactions.json` | chats, whole |
| `memory-journal.json`, `memory-bodies.json` | memory, every version |
| `libraries.json`, `documents.json`, `seed-templates.json`, `mindspaces.json` | knowledge, templates, own mindspaces |
| `projects.json`, `project-files.json` | projects with their files' text |
| `blobs/<id>.<ext>` | avatars (under the persona's id), pictures, audio, video; posters as `<id>.thumb.<ext>` |

**Rows keep their ids.** That is what lets an importer take a second, newer file and add only what
is new, and what keeps the links (persona to library, chat to persona) without a table of names.
The persona pack drops ids because it makes copies; this file moves an account.

**`counts` and `missing`** let the importer compare what it restored with what was there, and let
both apps say by name which pictures did not make it.

## 3. What stays behind, and why

- **Credentials:** provider keys, MCP keys and OAuth grants, the proxy's shared key, identity
  material. A file that is copied around must not open paid accounts. Of a tool server's and the
  proxy's address only the origin travels, because some have the key in the path; a provider's
  loses user name, password, query and fragment.
- **Settings go by an allow-list,** so a field added later stays behind until somebody decides.
- **Signed links in tool results** lose their query, here and in the persona pack: until they
  expire they open the file for whoever holds them. What people or models wrote into a message is
  content and stays, a key typed into a chat too; the page says so.
- **Sync state, vault blob references:** meaningless elsewhere.
- **Recently deleted:** what somebody deleted does not come back in another app.
- **Embeddings:** Chatsuki's engine works in 8 bit, not 4, so these vectors do not fit it, and a
  device can make them again. This departs from §11 of the Chatsuki storage design.
- **Spoken audio** of messages: a cache.

## 4. The page

One switch (images, audio and video; on), the password section the other exports already use (on by
default, because the file holds everything; at least 8 characters here, as whoever has the file can
try for as long as they like), one button. Until a linked device has finished its first sync the
button waits and says why; offline, the page says that other devices' newer changes will be missing. While it runs the page counts the files it
collects. Afterwards it says what the file holds and lists missing files by name. A failure says
what to try.

Adult content is included while SFW mode hides it, and the page says so: a silent gap would be
found out after Chatsundere is gone.

Leaving the page drops the export: a file with everything must not appear after somebody has signed
out or handed the device on.

## 5. Memory

The tar is made of Blobs that stay where the browser keeps them and is streamed through
`CompressionStream`. Encryption needs the whole pack in memory (the container is one AES-GCM
message), so a very large account on a phone may fail with a password; the failure text says to
leave the media out or use a computer.

## 6. Tests

`tests/data/account-export.test.ts` seeds one row of everything with a marker in every field that
must not travel and searches the finished archive for it; it also checks counts, references,
files, missing files and the password. `tests/routes/app/settings-export.test.tsx` walks the page.

## Manual verification

1. *My Settings → Export everything* on the phone: the tile, the page, nothing cut off at 380 px.
2. Export with a password. The file lands where downloads go; its name ends in `-encrypted.tar.gz`.
3. Export without a password, unpack it on the computer: `providers.json` and `mcp-servers.json`
   hold no key. Search the unpacked folder for the beginning of one of your keys: nothing.
4. The numbers on the page match what you expect.
5. On a linked device that never loaded some older pictures: they are fetched, or listed by name.
6. Offline on such a device: the missing pictures are listed, the export still works.
7. In Chatsuki, *Settings → Import*: the file and its password are taken, the numbers match.
8. The largest account you have, on the phone, with a password: it works, or the failure text shows
   and the export works without media.
