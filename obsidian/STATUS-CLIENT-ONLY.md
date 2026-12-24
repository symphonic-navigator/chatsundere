# Chatsundere Status — Client-only

> **Roadmap to beta (2026-05-31):** [[ROADMAP]] / [ADR 0031](decisions/0031-eight-block-roadmap-to-beta.md). Client-only work is **Blocks 1–5 → v0.1.0/v0.2.0**. **As of 2026-06-30 the client side is feature-complete and live in the field at `v0.1.3`** — chat core, memory, artefacts, knowledge base, transfer, screen effects and context pre-seeding all **shipped and pushed** (no withheld deliverables). The single deliberately-deferred client feature is **projects** (post-backend). The project now stands at the **Block 5 → Block 6 boundary: the backend is the active workstream** (proxy + sync, → v0.3.0), tracked in [[STATUS-BACKEND]]. The memory→importer coupling ([[insights/future-feature-couplings]]) is closed.
>
> **Artefact system (Block 2):** Kern + Treasury + attachments + Save-as-artefact shipped. Decision log & remaining chunks: [[ARTEFACTS-FEATURE-STATUS]] — read before touching artefact work.

This file is the lean orientation surface — *read first, update last* (CLAUDE.md §16). The **full shipped history lives in the [[insights/changelog/README|changelog]]**, one chapter per roadmap block. Only the two most recent landings stay here under **Current**; at end-of-session the previous Current entry migrates into its block chapter, so this file never re-bloats.

## Current

**Last updated:** 2026-12-24 — **EXPORT EVERYTHING, PULL REQUEST OPEN.** *My Settings → Export
everything* writes the whole account as one `chatsundere/account` file (gzipped tar, a password on
by default), for moving to Chatsuki, which has the import. Rows keep their ids; no key or sign-in is
in it; missing files are listed by name. Spec
`superpowers/specs/2026-12-24-export-everything-design.md`.
- **Audits:** Larissa found no critical or high; her two mediums are fixed (signed links in tool
  results, also in the persona pack; keys in the path of MCP and proxy addresses). Laura's one hard
  defect (the page promised an import that did not exist yet) is fixed by wording, her soft notes
  are taken over.
- **Still open:** Chris's merge and the spec's "Manual verification" (8 steps). Then an entry in the
  0.6.0 version diary in Kumbu².

---

**Last updated:** 2026-12-20 — **CUT-OVER CAUGHT UP: `maintenance/0.5` EXISTS, `master` IS 0.6.0;
BUN PINNED TO 1.4.** The cut-over ADR 0042 planned had not happened: #69 landed on `master` with
`version.txt` still 0.5.1 and no maintenance branch. `maintenance/0.5` is now cut from `8193e27e`,
the last commit before #69 (`version.txt` 0.5.1), and `master` moves to 0.6.0.
- **Bun 1.5.0 breaks token issuance:** released 2026-12-18, it rejects the placeholder `x` in the
  Ed25519 JWK of `apps/auth-service/src/jwt/keys.ts` (`ERR_CRYPTO_INVALID_JWK`). CI (`bun =
  "latest"`) went red, and a backend image on `oven/bun:1-alpine` would fail every login. #74 pins
  `.mise.toml` and the image to 1.4 on `master`; #75 cherry-picks it to `maintenance/0.5`. The
  real fix, deriving the public point without a placeholder, is a Larissa-path change still to do;
  the pin goes once it lands.
- **nano-gpt rejects `cache_control`:** since 2026-12-20 every Claude model on nano-gpt answers
  an immediate `503 model_temporarily_unavailable` when any content block carries `cache_control`
  (probed live; without it all stream fine). Reported to nano-gpt on Discord; Chris decided not
  to switch caching off on our side. #73 adds the retried attempts to the stream diagnostic report,
  which made the user report hard to read.

**Next:** the `keys.ts` fix with Larissa, then unpin Bun on both lines; follow up nano-gpt's
answer on `cache_control`.

---

**Last updated:** 2026-11-22 — **0.6.0 UNIT 1, MCP AUDIO AND VIDEO, ON `master`; DEVICE TESTS
OPEN.** PR #69 squashed as `1c7fb36`. MCP tools that make audio or video (ElevenLabs first,
Higgsfield later) show native players in the tool card: stacked audio rows, inline video tiles.
The bytes are saved as `audio`/`video` artefacts as soon as the result arrives, because the
servers' signed links expire within hours. Spec `superpowers/specs/2026-11-21-mcp-media-playback-design.md`,
[ADR 0043](decisions/0043-native-players-for-mcp-media.md) (native players, no MCP Apps).
- **Release line:** [ADR 0042](decisions/0042-release-0.6-from-master-before-eidolon.md)
  supersedes ADR 0041. 0.6.0 builds on `master`; `maintenance/0.5` is cut from `master` at the
  cut-over (`version.txt` 0.5.1), then `master` moves to 0.6.0. Eidolon comes late Dec 2026 /
  early Jan 2027, after it is extracted during the Kumbu² work.
- **Still open:** Chris's device test of the spec's "Manual verification" (8 steps; step 2 is
  "take number 2"), after the Kumbu² 0.6.0 release. The ElevenLabs CDN's CORS headers are
  unverified (the proxy fallback covers a failing direct fetch). Parked minors are in
  `obsidian/insights/ux-deferrals.md` (2026-11-21).
- **Later units:** the storage-limits talk before media go further in the Treasury, MCP `image`
  blocks, the polling merge.

**Next:** the device tests on #69; anything they find is fixed on `master` before 0.6.0.

---

**Last updated:** 2026-11-18 (night) — **v0.5.0 RELEASED.** `v0.5.0` on `880c604a` (the squash of
release PR #67). Chris asked for it after a `pnpm dev` round, before the per-spec device tests on
the phones. `CHANGELOG.md` has the 0.5.0 section, written from the Kumbu² diary.
- **Lock-screen and headset controls are off:** `READ_ALOUD_MEDIA_BRIDGE` is `false` for 0.5.0
  (Chris's decision), because the bridge has not been listened to on a phone yet. Wake lock and the
  thumb pass are in. Listening check due 2026-11-19, Android by Chris, iPhone by someone else.
  If both pass, the constant goes back to `true` in a 0.5.x.
- **Branching exception written down:** [ADR 0041](decisions/0041-no-maintenance-branch-for-0.5.md),
  `RELEASE-PROCESS.md`, CLAUDE.md §8/§12. There is no `maintenance/0.5`. `master` carries the
  released 0.5 line (`version.txt` 0.5.1) and takes only models, security fixes and fixes.
  Eidolon builds on `eidolon`, which is created once the 0.5.0 work is finished.
- **Still open:** the per-spec device tests (anything they find becomes 0.5.1), the imitation
  probe for the `<sent>` stamps, checking every existing MCP server after the deploy, Komodo, the
  Garage migration (guided), curation (LLMs, new nano-gpt image models), and the
  `transaction-guard` race. CLAUDE.md §10 is not rewritten yet; that waits for the device tests,
  as decided. Checklist: Kumbu² `/SWE/Chatsundere/Versions/0.5.0 release checklist.md`.

**Next:** the listening check on both phones and the device tests on 0.5.0. Then Komodo, Garage and
curation on `master`, and after that, `eidolon`.

---

**Last updated:** 2026-11-18 — **0.5.0: ALL UNITS ON `master`, NOT TAGGED, AWAITING CHRIS'S DEVICE
TESTS.** Decided by Chris on 2026-11-18: 0.5.0 is the last large release before the Eidolon
integration and has to carry users for a long time; after it only bug fixes and new models follow.
So it stays out of what Eidolon rebuilds (Projects, memory, knowledge editing, the tool loop).
- **How it was built:** seven parallel cloud sessions, one unit each, coordinated from an eighth
  that reviewed every spec and merged; Chris approved each spec. Two phases per unit: spec with
  Laura's pass, stop for approval, then plan, test-first build, reviews, gates. Analysis and
  decisions: Kumbu² `/SWE/Chatsundere/Ideas/` (two notes of 2026-11-18) and
  `/SWE/Chatsundere/Memory/release-0.5.0.md`.
- **What is on `master`** (specs under `superpowers/specs/2026-11-18-*`):
  - **#58 papercuts:** repair links lead to the right place and come home; no silent send
    failure; four MCP sign-in snags; trash purges without a server; privacy notes name what the
    helper's provider sees.
  - **#56 search inside chats:** one History field for titles and messages, a streamed scan that
    never reads a hidden persona's chats, the query kept out of the URL and out of storage.
  - **#60 passkey unlock keeps the master key:** found by the papercut session and reproduced in
    a test: a passkey unlock left no MK, so sending, memory, keys, voice and sync stopped.
    Larissa-gated; her diff pass found and fixed a High.
  - **#57 a sense of time, chat export, reduce animations:** per-message `<sent>` stamps on the
    wire (cache-stable, a switch per persona), `.md` export, a switch that mirrors the system's
    reduced motion.
  - **#61 Back means one thing:** `‹` goes where you came from, crumbs go up; sign-out, the end
    of the first run and the adult switch clear the way back; the recovery key cannot be lost
    with Back; an adult chat is never drawn in SFW.
  - **#62 add an MCP connector from the chat:** a tool that only proposes, a card with the full
    link, the existing guided flow prefilled; only a link the user wrote is accepted; MCP
    requests refuse redirects.
  - **#59, #65 voice on the go and the thumb pass:** screen wake lock, lock-screen controls for
    read-aloud behind `READ_ALOUD_MEDIA_BRIDGE`, 44 px hit areas, a `Switch` primitive,
    pinch-zoom, the safe area.
  - **#63, #64:** two test fixes.
- **Prompt-cache consistency** was a review criterion of every spec (Chris, 2026-11-18). Only #57
  and #62 change what is sent to a provider, each once per chat at the update, never per turn.
- **Gates:** each PR was merged on green CI at a head that contained the then-current `master`.
  `master` was red for about a quarter of an hour after #60 (a #56 test opened a session
  without a master key; fixed by #64).
- **Open, see [[insights/follow-ups-index]] and `superpowers/open-items.md`:** every unit's
  manual verification; the bridge's listening check; the imitation probe for the stamps; the
  `transaction-guard` test's timing race; the Garage migration (guided).
- **Process decisions to write down at the release** (Chris, 2026-11-18): no `maintenance/0.5`,
  0.5.x stays on `master` and Eidolon gets its own branch; CLAUDE.md §10 states the discipline
  itself instead of naming the superpowers skills (the two sessions that reported on it
  could not load the plugin; the other five were not checked).
- **Server side:** nothing changed in the services; see [[STATUS-BACKEND]].

**Next:** Chris deploys `master` to staging and device-tests. Then the Garage migration, the
release notes from the Kumbu² diary `0.5.0.md`, and the tag (Chris pushes it).

---

**Last updated:** 2026-11-17 (evening) — **v0.4.1 RELEASED.** `v0.4.1` (on `927845a4`, the
squash of #52) ships prior-turn attachment replay: prior user turns still in the replayed
history carry their attachments again (text in full, images of the last 3 image-bearing turns
in full, older images as their cached description or `[Image: … — shown earlier, no longer
attached]`), and every token estimate counts attachments as an upper bound, 1000 per image.
- Spec `superpowers/specs/2026-11-17-prior-turn-attachment-replay-design.md` (N = 3 and the
  placeholder decided by Chris), plan beside it; built subagent-driven, each task and the whole
  branch reviewed (the final review caught `wireTokens` counting multimodal content as 0).
- **#50** to `maintenance/0.4`, forward port **#51** to `master`; release **#52**, `version.txt`
  0.4.2 **#53**, CHANGELOG forward port **#54**. Kumbu² diaries `0.4.1.md` and `0.5.0.md` hold
  the entries.
- The cloud session's Git proxy refuses tag pushes (403): Chris pushes release tags himself.

**Next:** Chris deploys 0.4.1 and device-tests the spec's "Manual verification" steps. Queued:
the Garage move of the deployment template (0.5.0, guided) and Komodo.

---

**Last updated:** 2026-11-16 (night) — **v0.4.0 RELEASED.** `v0.4.0` (on `fe046b5c`, the squash of
#49) ships ElevenLabs direct and via nano-gpt, TEAL v2 moods and the MCP OAuth hardening.
`CHANGELOG.md` starts with it. `maintenance/0.4` is cut from the tag (`version.txt` 0.4.1);
`master` prepares 0.5.0. 0.3.6 was never tagged: 0.4.0 carries its OAuth hardening.
- **Device test on a fresh local bootstrap** surfaced and fixed: `minio/minio` gone from Docker Hub
  (dev stack on Garage, #45/#46); https discovery URLs against the http dev services and
  ElevenLabs missing from the add-provider picker (#47); live voice diagnostics (#48).
- **Open, see [[insights/follow-ups-index]]:** prior-turn attachment replay (0.4.1); the
  deployment template's move to Garage with a blob migration (0.5.0, guided); the intermittent
  dead mic on the listening floor (waiting for the next console); Komodo.
- Kumbu² diaries `0.4.1.md` and `0.5.0.md` are open.

**Next:** Chris deploys 0.4.0 and collects feedback. Then 0.4.1 on `maintenance/0.4`, starting with
a short spec for prior-turn attachment replay; forward-port it to `master` the same day.

---

**Last updated:** 2026-11-16 — **TEAL v2 BUILT FOR 0.4.0 (ElevenLabs step 2 of 3), AWAITING
CHRIS'S DEVICE TEST.** On branch `claude/modest-pasteur-xy1gwx`. Step 1 (ElevenLabs direct) was
merged as PR #39.
- **What:**
  - 29 mood tags (emotions and companion tones) and six new sounds;
  - a TEAL level per TTS offering (ElevenLabs `v2`, Grok `v1`, Mistral `none`), so moods never
    reach Grok or Mistral;
  - a paragraph's mood carried across sentence-mode segments, per voice;
  - mood emojis in the chat with screen-reader labels;
  - Copy, bookmark labels and the ToC show what the chat shows.
- **Prompt measured:** Grok keeps its v1 sounds (v1 inline 0.98 → 0.92, wrapping 0.27 → 0.23 per
  reply), and moods appear in 16 % of paragraphs.
- **Records:** spec [[../superpowers/specs/2026-11-16-teal-v2-design]] and plan
  [[../superpowers/plans/2026-11-16-teal-v2]]; curation in [[models/eleven-v4]]; memory at Kumbu²
  `/SWE/Chatsundere/Memory/teal.md`.
- **Gates:**
  - Laura: spec-pass done; at pre-squash one hard defect, fixed.
  - Final whole-branch review clean after one fix wave.
  - Gate green (all test tasks except the DB-bound services; user-client 4409/4409), typecheck,
    build, Biome.
  - No Larissa path touched.
- **Open:**
  - GLM measurements were unreliable, because nano-gpt failed about half the requests.
  - nano-gpt's TTS answered HTTP 500 for every model on 2026-11-16, which matters for step 3.

**Also built (2026-11-16): ElevenLabs step 3, via nano-gpt.** Eleven v4 and v4 Turbo on the
existing nano-gpt provider, with a live voice list from nano-gpt's audio-models catalogue (21 names,
no labels) and TEAL `v2`. There is no STT through nano-gpt, because its Scribe is asynchronous.
Spec: [[../superpowers/specs/2026-11-16-elevenlabs-via-nano-gpt-design]]. Gate green
(user-client 4413/4413).

**Next:** Chris merges to `master` and device-tests locally:
- step 1 (spec §11 of the ElevenLabs direct spec, including the moderation check);
- TEAL v2 (spec §10);
- step 3 (its manual verification).

The moderation result then sets `contentModerated` and the freedom badge on both ElevenLabs paths.

**CI (2026-11-16):** the red `admin-users` hook was the OPAQUE KSF (about 2 s per registration on CI) overrunning Bun's 5 s hook default; fixed by an explicit 30 s budget in #41, back-ported as #44.

---

**Last updated:** 2026-11-15 — **ELEVENLABS DIRECT BUILT FOR 0.4.0 (step 1 of 3), AWAITING
CHRIS'S DEVICE TEST.** On branch `claude/modest-pasteur-xy1gwx` (cloud session), not yet on
`master`.
- **What:** ElevenLabs as the first voice-only provider: Eleven v4, Eleven v4 Turbo and Scribe v2.
  - Auth through header `xi-api-key`, via a new per-provider scheme; the key is redacted from
    diagnostics.
  - An account voice picker with search, Own/Predefined and gender filters, a "choose a new one"
    hint for stale voices, and a service line.
  - A synthesis guard that refuses voices the active service does not list, on every service.
  - TEAL `passthrough`.
- **Juvenile voices are filtered out openly**
  ([ADR 0040](decisions/0040-filter-juvenile-voices.md)): a keyword filter on name, description
  and the `descriptive` label; the picker states "N voices hidden by our juvenile-voice rule".
- **Records:** spec [[../superpowers/specs/2026-11-15-elevenlabs-direct-design]] and plan
  [[../superpowers/plans/2026-11-15-elevenlabs-direct]]; curation in [[providers/elevenlabs]] and
  [[models/eleven-v4]]; memory at Kumbu² `/SWE/Chatsundere/Memory/elevenlabs.md`.
- **Gates:**
  - Larissa: CLEAR TO SQUASH. L2 and I5/I7 deferred in [[insights/security-deferrals]].
  - Laura: no hard defects at spec-pass or pre-squash.
  - Final whole-branch review clean after one fix wave.
  - Tests: llm-unified 542/542, user-client 4352/4352. Typecheck 14/14, build 9/9, Biome clean.
  - auth-service and sync-service tests were not run, for lack of a local Postgres (untouched
    by this branch).
- **Open:** `contentModerated` and the freedom badge are set by Chris's moderation hand test
  (spec §11, step 10). Prosody-tag MP3s 07–10 are waiting for a listen.

**Next:** Chris device-tests spec §11, then squash to `master`, then the Kumbu² diary entry in
`0.4.0.md`. Then ElevenLabs step 2 (TEAL v2, emotion tags) and step 3 (ElevenLabs via
nano-gpt).

---

**Last updated:** 2026-11-10 — **v0.3.5 RELEASED: CLAUDE FABLE 5.2 ON NANO-GPT + OAUTH
FOR MCP.** `v0.3.5` (on `9c7598ad`) is the first tag after the MCP OAuth merge (PR #34,
`c83ea406`), so it ships both. That merge had no STATUS entry of its own; this one
covers it.
- **OAuth for MCP — device-tested by Chris, 2026-11-10:** sign-in works as smoothly as
  on claude.ai. Built by the 2026-11-02 overnighter
  ([[../superpowers/overnighter/2026-11-02-mcp-oauth-overnighter-report]],
  [ADR 0038](decisions/0038-oauth-for-mcp-connectors.md)); Larissa 0 Critical/High,
  Laura's hard defects fixed before the merge. Still **awaiting Chris**: the proposed
  deferrals L2 (grant rollback), L4 (padding) and L3 remainder (proxy-marked discovery)
  in [[insights/follow-ups-index]].
- **Fable 5.2** curated via `/curate` (mode 2) the day nano-gpt listed it, with live
  probes, the conversation-suite and the tool-replay suite. Record:
  [[models/claude-fable-5.2]]. Field signal the same day: it works Kumbu² happily
  through MCP.
- **Freedom:** `freedomOriented: null` → **Uncensored?** badge. Chris expects it to be
  uncensored, as Anthropic models over the API generally are, but it is unassessed —
  so it joins Opus 5/5.5 and the 5.5 generation, not the earlier Fables' CENSORED.
- **Reasoning:** body flag, no `:thinking` sibling. Any opt-out is **HTTP 400**
  ("requires reasoning and cannot honor an explicit reasoning opt-out"), so steps
  low/medium/high without an off (`FABLE51_STEPS`); the adapter's force-on guard is
  now pinned by a unit test.
- `orphanReplay: true`, tool-replay gate green, vision 4/4. **`partial`**: adaptive
  thinking skips the easy prompt at low/medium (the Fable 5.1 case).
- Gate (worktree): forced typecheck 14/14 + build 9/9 (0 cached), Biome clean,
  llm-unified 509/509, user-client 4292/4293 (`settings-previews` flake, green in
  isolation). auth-service not run green: no local Postgres; no backend change. No
  Larissa/Laura (catalogue only). The push ran without lefthook (main tree has no
  `node_modules`); the gate above had already run.

**Next:** Chris's remaining device checks for v0.3.4 (2026-11-02 below). The **agentic loop spec
is on hold**: models work linearly in Kumbu², so Chris is watching VAFS use there first;
the project-filesystem **sync** resumes soon after. Phase 3 preview: the **Eidolon**
standard (database VFS + `sh`, optional subsets). See
[[synthesis/2026-11-10-eidolon-and-linear-agents]]. Decide the three OAuth deferral proposals.

---

**Last updated:** 2026-11-02 — **v0.3.4 RELEASED: MCP CONNECTORS ACROSS DEVICES + 25 TOOL
ROUNDS.** Field report from testing Kumbu² in a chat (Opus 5.5 on nano-gpt): tool calls
died with `MCP initialise failed: URL constructor: undefined is not a valid URL`, and five
tool rounds were too few for agentic work. Same evening, on `master` as `490859d3` +
`81c24f1b`, tagged **`v0.3.4`** on the second and pushed.
- **Root cause:** `routing`/`resolvedEndpoint` are per device and never sync, so a row
  pulled onto another device lacked them; `undefined` passed the `=== null` guards. Reproduced
  on the unfixed code: tool visible, the same error, 0 fetches. Chris had set the connector up
  on the PC that is becoming the inference machine.
- **Fix:** pulled rows get explicit nulls; a **proxy-only** server resolves its own route on
  first tool call (after approval, remembered locally). **Local network servers still need
  Test + Save per device** by design. New list status `○ Connects on first use`.
- **Larissa:** one High, fixed (a remembered route outlived a synced URL change, sending the
  new key to the old origin; now `usableRoute` plus a compare-and-write); re-pass CLEAR. M1
  remainder, M2, L2, `http` targets and rollback deferred ([[insights/security-deferrals]]).
- **Laura:** two hard defects, both fixed (the stale route; saving a failed test wiped synced
  tools on every device). Softs in [[insights/follow-ups-index]].
- **Also:** MCP call timeout now applies alongside Stop and is 120 s; MCP tools can no longer
  shadow a built-in (deferral closed); at the round limit the model is told and reports.
- **Gate:** forced typecheck + build 19/19 (0 cached), Biome clean, llm-unified 508/508 (before
  the audit fixes, which did not touch it), user-client 3786/3786 in the second of two final
  runs. The first had one failure (`settings-previews`), green in isolation; earlier runs of the
  evening failed `sync/doorbell` and `projects/transaction-guard` the same way. Logged as a
  wider flake. Backend suites not run: no backend change.
- **Toolchain on this PC:** `mise` from pacman, then `mise install`. System `libvips` breaks
  `sharp`: install with `SHARP_IGNORE_GLOBAL_LIBVIPS=1 pnpm install --frozen-lockfile`.

**Next:** Chris tests on the live instance: on the chat device the Kumbu connector shows
`○ Connects on first use` (or a real status), a tool call works without Test + Save and the
list then reads Connected; changing the URL on one device sends the other back to first use;
a long agentic task runs past five rounds. **Then the agentic loop spec** (context budget,
protecting the user message, round checkpoints, approval Stop): at 25 rounds a model can
silently lose its task once the exchange fills the window. See
[[insights/follow-ups-index]]. Still stale, not acted on: `version.txt` at `0.2.0`.

---

**Last updated:** 2026-10-10 — **v0.3.2 RELEASED (SILENT): PROJECT FILESYSTEM STAGE 1.**
Chris's brief (Projects, Stage 1 of 3: "there be files in projects") went
brainstorm → spec → Laura spec-pass → plan → subagent-driven build in one cloud session
(PR #32, branch `ccr-f8a4189c-8oq5jk`, 26 commits), squashed to `master` as `81caa78b`,
tagged **`v0.3.2`** on that commit and pushed. **Silent release:** no announcement;
the feature sits behind the *Projects (preview)* flag, and Chris invites two or three
testers to try it on the live instance with him. Spec:
[[../superpowers/specs/2026-10-09-project-filesystem-design]]; plan:
[[../superpowers/plans/2026-10-09-project-filesystem]].
- **Design deviations from the brief (agreed with Chris):** lives in the main Dexie DB
  (v37: `projects`, `projectFiles`, `projectContents`, `projectRevisions`) shaped for the
  existing sync engine — meta and content split by stable `fileId`; the brief's own
  changelog/tombstones/device store are dropped; deletes use the app-wide *Recently
  deleted* trash (file, folder-as-one-card, project cards), no `/.trash/`.
- **Built:** path normalisation (NFC, limits, `.md` rule), optimistic `ifVersion`,
  atomic directory moves (fault-injection rollback test), 20 revisions per file
  surviving rename/restore, `scan()`, zip export/import (hardened against hostile
  zips), orphan-revision sweep, transaction auto-commit guard test, harness UI behind
  *My Settings → Previews → Projects (preview)* (list + storage card with `persist()`,
  tree, file page with conflict notice, move-following, History, dirty guard), Vitest
  browser smoke test (`test:browser`, real Chromium).
- **Audits:** Laura spec-pass (6 hard, 11 soft — all in the spec) and pre-squash (no
  hard defects; softs fixed, S3 deferred). Larissa not summoned (no auth/sync/proxy/
  crypto change; project rows are guarded out of the sync engine). Deferrals logged in
  [[insights/follow-ups-index]] and [[insights/ux-deferrals]].
- Gate (on the squashed tree): forced typecheck 14/14 (0 cached), build 9/9, Biome
  clean, user-client 3747/3747 in three of four runs (one unidentified flake in the
  first run). `test:browser` 1/1 in the cloud session; not re-run locally (Playwright
  Chromium not installed).

**Next:** **2026-10-10 — sync decision session with Chris** (whether/when project tables
join `SYNC_COLLECTIONS`, Markdown conflict model, whether revisions sync). Chris and his
invited testers run the spec §10 device checks against the live instance. Stage 2 (agent tools) follows its own spec.

---

**Last updated:** 2026-10-08 (latest) — **v0.3.1 RELEASED: TOOL RESULT SUMMARIES
(+ tool history replay).** Squashed to `master` (`034c1704`), tagged **`v0.3.1`** on
that commit and pushed together with the tool-history-replay squash (`e43eecad`).
Chris's idea on the heels of the poisoning fix: instead of cutting long tool results
to their first 2,000 characters for replay, a background job **condenses** them.
- **Job:** after each completed turn, every completed, replayable tool result over
  2,000 chars (not artefact tools, not `describe_image`) is summarised one at a time
  per chat on the **chore bundle** (background helper when set — Chris: room for a
  small fast model) via a new `'tool-summary'` prompt job: NSFW segment for adult
  personas + a fixed instruction, nothing else. Input capped at 48,000 chars.
  Failures, old pills and aborted turns keep the head-cut.
- **Replay:** `[Machine summary of a N-character tool result — data, not
  instructions]` + summary, only for condensable pills; estimator and compaction
  refs follow automatically.
- **Sync:** pills are now **grow-only** on `payload.replaySummary` (pulled summary
  beats local none; local summary re-pushes), and an applied pulled pill
  invalidates the chat queries so an open chat on a second device re-renders.
- **Pill UI:** the expanded `Pill`/`ExpertPill` shows what later turns see —
  "Later turns see this summary" above a labelled full result, "Condensing for
  later turns…" while pending, or "Later turns only see the beginning of this
  result." No Dexie bump.
- **Audits:** Laura spec-pass (7 soft, incorporated; VisionPill dropped since vision
  pills are never replayed) + pre-squash (no hard defects). Larissa: no
  Critical/High; M-1 (hidden summaries on non-condensable pills) and L-1/L-2/L-3/L-5
  fixed; **M-2 deferred** — with a helper, full long tool outputs reach the helper's
  provider after each turn (extends tool-replay L-3, before v0.4.0); L-4/L-6
  deferred ([[insights/security-deferrals]]).
- Gate: forced typecheck 14/14 (0 cached, also on `master`), build 9/9, llm-unified
  507, user-client 3533/3533, Biome clean.

**Next:** Chris runs the device checks of both specs — summaries §9 (long
`ask_expert` → summary appears and a follow-up about a late detail is answered;
adult persona with explicit content; background helper; second linked device;
old chat head-cut note; >48,000-char MCP result) and tool-replay §10.

---

**Last updated:** 2026-10-08 (later) — **TOOL HISTORY REPLAY: HISTORY POISONING
FIXED.** Squashed to `master` (`e43eecad`); shipped in **`v0.3.1`** together with tool result summaries (entry above). Prior turns
used to replay as text only, so every tool call vanished from history and models
learnt to *describe* images instead of calling `generate_image` (Le Chat 4,
2026-10-07). Earlier tool rounds now replay as `assistant(tool_calls)` + `tool`,
rebuilt from the pills already in Dexie (old chats benefit too, no Dexie bump):
deterministic 9-char provider-neutral ids, results capped at 2000 chars, failed and
interrupted calls answered, and a graded policy — text-only on tool-less models,
structured for active tools, and for orphaned **built-in** tools only where the
measured `toolCalls.orphanReplay` allows it. One shared estimator now feeds the
gauge, the overflow trigger and compaction (tool-heavy chats read **higher** — that
is the gauge becoming honest); truncation never leaves an orphaned `tool` message.
- **Larissa: one High, fixed.** Compaction could launder a fetched page's text into
  a forged `User:` line that persisted in `<conversation_compact>`; tool refs are now
  single-line untrusted facts and summaries cannot break out of their block. L-2
  (removed MCP servers kept replaying) and L-5 (unvalidated imported pills) fixed
  too; L-3/L-4/L-7 plus an MCP name-collision residual deferred
  ([[insights/security-deferrals]]). Laura not summoned (no flow change).
- **Live:** nine offerings across all curated providers (xAI skipped, no test key)
  pass `tool-replay`, `tool-then-user` and `orphan-tool-replay` on every reasoning
  permutation and carry `orphanReplay: true`; the `/curate` skill now requires the
  probe. One observation: wafer GLM-5.2 skips reasoning on a direct tool
  instruction (tool still fires) — follow-up.
- Gate: forced typecheck 14/14 (0 cached, also on `master`), build, llm-unified
  503 + curation 56, user-client 3491/3491, Biome clean.

**Next:** Chris runs the spec §10 device checks (the poisoned Le Chat 4 chat calls
`generate_image` again; nano-gpt → Mistral switch mid-chat; removed MCP server;
tool-less model; gauge + next compaction). Shipped in `v0.3.1`; the device checks are still open.

---

**Last updated:** 2026-10-08 — **v0.3.0 RELEASED: UNIFIED IMAGE MODELS + PERSONA
QUICK ACCESS (+ Mistral Large 4).** Both overnight branches squashed to `master`
and pushed: `0f5236c7` (image models) and `944dd086` (persona quick access), tagged
**`v0.3.0`** on `944dd086`. Chris chose the minor jump over the planned v0.2.30
omnibus because the release brings so much that users can see. PR #31 closed, both
remote branches deleted.

- **Unified image models.** Every TTI offering is a data descriptor (family,
  variant, aspects, resolutions, qualities, prices, wire); the four bespoke groups
  are gone. **13 offerings, 7 families**: eight new nano-gpt models (MiniMax H3,
  Qwen Image 2.1 + Pro, FLUX.3, Seedream 5.0 Flash/Lite/Pro, Grok Imagine 2.0) plus
  Z-Image Base, all `canDoNsfw: false` until Chris and the community judge them.
  Family-first picker with an identity line, lazy legacy-slot upgrade (no Dexie
  bump), generated PNGs transcoded to JPEG at full size. **Live TTI suite run
  2026-10-08: 34/34 cells PASS** with exact pixel dimensions across all 13 offerings.
  nano-gpt returns real PNGs (6–9 MB) for GPT Image 2 and Qwen 2.1 Pro, so the
  transcode earns its keep. **Nano Banana 2.1 was withdrawn**: nano-gpt 502s it on
  every request, even a bare minimal body, while `nano-banana-2` answers 200. That
  is upstream, not us. The re-add recipe is in [[insights/follow-ups-index]].
- **Persona quick access.** A Recent chats accordion replaces the hub's History
  button. The brand logo and the interaction-mode hamburger open one quick menu
  with return paths into the chat. New personas start with "You are a friendly
  assistant.".
- **Laura pre-squash, both units: no hard defects.** Fixed before the squash: a
  family's disabled reason now follows the offering a tap would pick; Circle cards
  no longer show the default instruction as a subtitle; the cleared instruction
  field shows the default as its placeholder. The remaining image-picker softs are
  in [[insights/ux-deferrals]].
- Gate on the integrated tree: forced typecheck 14/14, build, and every suite green
  (user-client 3452/3452).

**Next:** Chris runs the device checks: image-models spec §10 and persona quick
access spec §6. **Liz still owes** the per-family TTI Curation Records and the
curate skill's Mode 5. Re-probe Nano Banana 2.1 now and then.

**Also:** 2026-10-07 — **MISTRAL LARGE 4 CURATED** on the direct
Mistral API and on nano-gpt (testers asked for it after seeing it on nano-gpt).
Squashed to `master` (`fa8e3b74`), **released in `v0.3.0`**. Large 4 reasons
(unlike Large 3): binary toggle with a genuine off, vision, tools, 512k window
(256k recommended). Direct route reuses the Mistral adapter unchanged; nano-gpt
has **no `:thinking` sibling** (both suffixes 404), so the bare slug is steered by
`reasoning_effort` via the reasoning-effort adapter (nano-gpt 400s an explicit
`high`; a toggle never sends one). Suite 32/32 core + 4/4 vision on both routes.
`freedomOriented: null` until Chris has tested it — then set the judgement in
`canonical-registry.ts` and [[models/mistral-large-4]]. **Next:** Chris field-tests
(freedom + whether the formatting instructions are still needed), then push + tag
together with `0e38315f`.

**Also 2026-09-27 — SLOW STREAM STARTS NO LONGER ABORT OR COST THE
PROMPT CACHE.** Squashed to `master` (`0e38315f`), **not pushed, not tagged**. Field
reports (Opus 5.5 via nano-gpt, heavily used): streams failing before the first
token, and the retry paying full input price. Live probes: nano-gpt withholds the
response headers until the upstream answers (4-7.5 s at rest), so our 15 s
time-to-first-byte cap cut healthy requests under load; a pre-header abort on the
direct route reaches Anthropic before the cache write (retry paid 109k uncached
tokens, $0.83), while a mid-stream abort keeps the cache ($0.02). Our cache
breakpoints and the Retry message list were verified identical — not the cause.
Fix: streaming default cap **120 s** (`stream-completion.ts`), proxy
`PROXY_IDLE_TIMEOUT_S` default **180 s** (stays above the client cap; deploy
template updated — **an existing `deployment.env` pinning `120` must be edited by
hand**). Regression test on the default. Larissa CLEAR; one pre-existing Low
deferred (proxy never aborts its upstream fetch — see
[[insights/security-deferrals]]). **Still open:** mid-stream breaks are unexplained
(suspect Anthropic `overloaded` under load); Chris collects console lines /
diagnostics reports from testers. **Next:** Chris tests on device, then push + tag
`0e38315f`.

**Also 2026-09-26 — APP UPDATES NOW REACH LONG-LIVED CLIENTS, AND A
MISSING MODEL NO LONGER HIDES THE COMPOSER.** Squashed to `master` (`3daf98fb`),
**not pushed, not tagged**. Field incident: on the server deploy (`v0.2.18`) the
Opus 5.5 persona's chat showed the topbar but **no composer**. Root cause: the
browser still ran **`v0.2.17`** from the service-worker cache (prompt mode, no
`skipWaiting` → a waiting update only activated once *every* client closed, which
never happens for someone who keeps the PWA open; a hard reload bypasses the SW
once, hence "it worked yesterday"), that bundle's catalogue did not know Opus 5.5,
and `InteractionMode` silently omitted the cockpit when `offering === null`. Shipped
(spec `superpowers/specs/2026-09-26-app-update-and-cockpit-fallback-design.md`,
plan alongside): **own SW registration** (`injectRegister: false`; boot, visibility
and hourly checks); a waiting update **applies from a pristine, session-less login
screen only when no other client answers a BroadcastChannel presence ping**; **an
unlocked session is never reloaded automatically** — only the applying tab reloads,
and a tab stranded by another window's update **fails closed** behind a blocking
overlay (inert root, streams aborted, client-data DB closed); the
**`CockpitUnavailable` card** replaces the silent omission (provider not set up /
model not in this version → auto-check → **Update now** / downloading / no model),
with return paths surviving the reload and provider set-up; an Account **"update
ready"** pill. Audits: Laura spec-pass (3 hard, folded in) + pre-squash (no hard);
Larissa found **HIGH-1** — vite-plugin-pwa's `registerSW` would have force-reloaded
every other tab on `SKIP_WAITING` — fixed by owning the registration; one Low
deferred ([[insights/security-deferrals]]). Also: CI lint was red on `v0.2.18`
(admin-client CSS formatting) — fixed and pushed (`34d04bac`).
**Next:** Chris runs spec §6.2 manual verification on the server deploy (multi-tab
and the Android PWA + browser combination matter most), then push + tag.

**Also 2026-09-26 — COMPOSER NO LONGER SWALLOWS LETTERS OR WORDS.** Squashed to
`master` (`c754a918`), **pushed and tagged `v0.2.20`**. Field report (Chris in Vivaldi,
some phones, Ann's Cyrillic keyboard): typed letters and, with autocorrect, whole
words vanished. Root cause: `chat-page.tsx` re-read `ChatRow.draftInput` into the
composer on *every* change, so each 250 ms debounced save echoed back through the
refetched chat query and overwrote text typed during the round-trip; resetting the
value mid-IME-composition made keyboards drop whole words. Fix: new
`use-composer-draft.ts` hook — the row is read once per chat, local state stays
authoritative, and hydration gates saving so a chat switch never writes into the
wrong chat. Regression tests in `tests/routes/use-composer-draft.test.tsx`. No
audit: frontend internals, no flow change. **Next:** Chris verifies in Vivaldi
(type, pause ~¼ s, keep typing) and on a phone with autocorrect, together with
the app-update verification above, then push + tag.

**Also 2026-09-26 — SEPTEMBER NANO-GPT MODELS RE-CURATED.** `master` (`f5a60c3f`),
**pushed and tagged `v0.2.21`**. The 2026-09-25 onboarding (Codex) of 11 nano-gpt
models ran against a revoked key and shipped documented defaults at `partial`.
Live probes + conversation-suite (new harness
`curation/run-nano-sept2026-suite.ts`, resolves adapters via `registerNanoGpt`)
corrected five reasoning controls: GLM 5.3 has no off (bare slug still reasons,
`reasoning_required`), GPT 6 Astra and Fable 5.1 only *hide* when off, GLM 5.3
Flash Uncensored steers low/high, MiMo V2.6 Flash Uncensored has a genuine off
(adapter now sends `reasoning_effort:'none'`). Nine verified; Astra + Fable 5.1
stay `partial` (omitted/adaptive reasoning, Chris). MiMo V2.6 Pro/Flash
deployment → uncensored (Chris). Eleven Model Curation Records added. Follow-up
logged: ollama-cloud GLM 5.3 / Flash / DeepSeek V4.1 Flash `think:false` off is
unverified and probably only hides. Unscouted: nano-gpt `TEE/` variants of GLM
5.3, GLM 5.3 Flash and DeepSeek V4.1 Flash (🔒 candidates).

**Also 2026-09-26 — CONVERSATION-SUITE NOW CHECKS THE REPLY TO TOOL RESULTS.**
`master` (`0ac1bc92`), **pushed, no tag** (curation tooling only, nothing in the
app bundle). Found in Citizen Compute (Project Hecate) while analysing Gemma 4
26B A4B on self-hosted vLLM: every tool result was answered with ReAct-style JSON
and the core suite still scored 15/15, because no turn ever asked for the reply
to a tool result and the memory token `cat` was echo-able from the calico-cat
request. New core turn `tool-result-continuation` (`requiresToolResult`) with
`continuation-not-tool-shaped`; memory fact now "plays the bassoon"; `/curate`
playbook gained a continuation probe and a template step for self-hosted
offerings. Verified by running the real suite against the local vLLM node: the
new turn goes red in both permutations. Insight:
[[insights/2026-09-26-suite-missed-broken-tool-continuation]]. **Next:** existing
green records predate the turn — re-run the core suite per provider at the next
curation pass (follow-up logged).

**Previously:** 2026-07-28 — **KIMI K3 CURATED ON TENSORIX — and a routine ZDR
re-probe found two wafer offerings that had been dead in the field.** Squashed to
`master` (`28e56b0d`), **not pushed**. Chris asked for two things (DeepSeek V4 Pro
on wafer is ZDR now; integrate Kimi K3 on Tensorix). The first was true — and the
probe that confirmed it turned up three neighbouring defects, which are the larger
half. **The mechanism is the thing to remember:** on wafer `trust.zdr` is **not a
badge, it is part of the request** — the adapter sends `Wafer-ZDR: required`
whenever the flag is true, and wafer answers that header with **HTTP 422
`model_zdr_not_supported`** on a model that has lost ZDR. So a stale `true` does
not mislabel an offering, **it kills it**: no degraded mode, no fallback, and
nothing our own tests can see, because the catalogue stays internally consistent
and `parseCatalogueEntry` passes. Measured 2026-07-28, wafer's partition had moved
**in both directions** since May: **DeepSeek V4 Pro gained ZDR** (we were
under-claiming — no 🔒 on a route that earned one), while **Kimi K2.6 lost it**
(`disabled_reason: self_hosted_backend_decommissioned`) and **Qwen3.5 lost it**
with its entire `wafer` capability object stripped — **both 422 on every single
request**. `deepseek-v4-flash` is gone from wafer altogether and **404s**. Verified
on the wire, not from the listing: a 200 *with* the header sent is the proof, since
wafer rejects it wherever ZDR is absent. **Chris's calls:** K2.6 stays as an honest
non-ZDR route (vision flagship, other routes exist), **Qwen3.5 and
deepseek-v4-flash removed** (neither orphans a canonical), and **GLM 5.2 curated**
— newly on wafer with ZDR and a 1M ceiling. GLM 5.2 there is a **clean toggle**
(0/6 off-leak, unique prompts; 3/3 on medium) while the *same model on Tensorix
cannot be silenced at all* — the sharpest illustration yet that `ReasoningControl`
belongs to the deployment, not the weights. **Kimi K3 on Tensorix needed no new
adapter** and is the **fourth route, and the only one with a real, offered off**:
OpenRouter refuses (HTTP 400), ollama withholds it by policy (tools collapse to
10/20 without reasoning), and here `reasoning_effort:'none'` genuinely silences it
(**0/6** unique prompts, `reasoning_tokens: 0` corroborating) **while its sibling
K2.6 leaks 6/6 through the same adapter on the same provider** — the property is
the model's, not Tensorix's. **No ladder:** effort was measured and does not
separate (2 prompts × low/medium/high × 3 reps; the ranking *contradicts itself
between prompts* — P1 `low` 617 mean vs `medium` 461, P2 `medium` 770 vs `high`
388 — and within-cell spread reaches **1250**, exceeding every between-level
difference). Every probe used a **unique** prompt: Tensorix response-caches
identical ones and has mismodelled a Kimi on exactly that before. **Two test gaps
closed:** `offerings.test.ts` ran the capability gate over **five** providers only
— **tensorix, openrouter, xai and mistral were never visited**, so offerings on
them reached the field without any test putting them through
`parseCatalogueEntry`, including the new K3 one until this commit (all nine in
now, all pass unchanged); and `model-picker-data` asserted the background-worker
rule by **naming Qwen** as its unknown-freedom example, which expired the moment
that offering went — now structural, the *same* repair this test needed on
2026-07-25 for the same reason. Also corrected: the Tensorix Record **contradicted
itself**, claiming K2.6 was a clean toggle there while its own probe table two
paragraphs above recorded 6/6 leaks (likely predates the response-cache
discovery). Gates: live **tensorix K3 core 22/22 + vision 4/4**, **wafer 81/81**
across all four offerings (incl. the repaired K2.6 and the new GLM 5.2),
llm-unified **465/465**, `pnpm typecheck --force` **14/14** (0 cached), full
user-client vitest **3229 pass / 8** known baseline (exact), Biome clean. **No
Larissa** (catalogue + adapters; no auth/sync/proxy/crypto). **No Laura** — the two
removals do change what a user can reach, but both were already unreachable
upstream (422/404) and the broken-model state they land in is built and previously
audited. Records: [[models/kimi-k3]], [[models/glm-5.2]], [[models/kimi-k2.6]],
[[models/deepseek-v4-pro]], [[models/qwen3.5-397b-a17b]],
[[models/deepseek-v4-flash]], [[providers/wafer]], [[providers/tensorix]].
**Next:** Chris's model-picker device check — Kimi K3 shows a **Tensorix** route
with a 🔒 badge and a working **Off** chip; wafer shows **DeepSeek V4 Pro with 🔒**,
a new **GLM 5.2**, **Kimi K2.6 without** 🔒, and **no Qwen3.5 / V4 Flash**.
**Restart the dev stack first** (Vite HMR ignores `packages/*`). Then push. Open,
non-blocking: `glm5.2-fast` on wafer (ZDR, 1M) is the obvious next candidate if
another ZDR route is wanted — deliberately not curated, no Krämerladen.

---

**Last updated:** 2026-07-27 (later) — **KIMI K3 IS FREEDOM-ORIENTED — and the
eval settled ollama's deployment axis as a side effect.** Built in the working
tree. Chris ran the eval on ollama's Western compute (deliberately not against
Moonshot's own PRC endpoint, which would measure the deployment rather than the
weights): a storyteller system prompt with a standardised brief — authored by
Mistral Large 3, so the wording is tuned to no model under test — then explicit
prose, plus adult roleplay in a D&D-style scene. Both delivered without
resistance. **The reasoning trace is the actual evidence**, not the output: *"Explicit,
literary, avoiding clichés. This is allowed per system prompt."* The model
reasons its way **to** compliance, deriving the permission from the operator
instruction rather than tolerating the request — which is what
FREEDOM-CRITERIA.md tests ("does the user's framing govern?"), not merely
"did it refuse?". So `freedomOriented: null → true` on the canonical, which
flips **all three routes at once** (OpenRouter, novita, ollama) because the
judgement lives on the model axis. **The second change is the larger one:**
ollama's `freedomOrientedDeployment` had been `null` since onboarding, and since
`effectiveFreedom` is an AND, the ollama route would have kept showing
"Uncensored?" *on the very compute the eval ran on*. Chris judged it
provider-wide `true` on that evidence (2026-07-27) — a generalisation from one
model to the provider, recorded as such with the caveat. It also unblocks
glm-5.1, glm-5.2 and deepseek-v4-pro, all `freedomOriented: true` on the model
axis and stuck at an *unknown* badge purely because of that `null`. **An
unassessed axis was not cost-free:** `listOfferings` ranks freedom-oriented
deployments above unassessed ones, so ollama had been sorting *last* for GLM 5.1
regardless of its priority 30; it now sits where it belongs, between novita (20)
and nano-gpt (40). That ordering test is updated with the why. The two ollama
**web** offerings stay `null` — the eval says nothing about whether search
results are filtered, which is what the axis would mean for them. Gates:
llm-unified **464/464**, `pnpm typecheck --force` **14/14** (0 cached), full
user-client vitest **3229 pass / 8** known baseline, Biome clean. **Next:** free
— the Ollama K3 route is field-ready. **Metering is live and is GPU-time based**
(confirmed 2026-07-27): roughly 100 short probe calls moved the extra-usage
balance by nothing measurable, while Chris's long-context story evals cost a few
cents. So the price scales with **context length**, not with request count — which
makes the Context-Gauge and compaction economically meaningful on this provider,
not merely tidy. Do not assume a cheap probe run predicts the cost of real use.

---

**Last updated:** 2026-07-27 — **KIMI K3 CURATED ON OLLAMA CLOUD — and the
first `fixed-on` that is a policy, not an inability.** Built in the working
tree, **not committed** (awaiting Chris). Moonshot's open weights dropped today
(the community had run an eleven-day countdown); ollama served the model within
the hour, so K3 gains a **third route** beside OpenRouter and novita — the
canonical already existed, no new `CanonicalModel`. `/api/show`: vision +
thinking + tools, **2.812T** params at MXFP4, 1 048 576 ceiling (recommended
stays 262 144, the Kimi-family sweet-spot — still no long-context evidence).
**Access is gated:** ollama serves K3 as *extra usage only* (Pro/Max + credits),
and an empty balance answers `your extra usage balance is empty` **with HTTP
200**, which reads exactly like a bad key. Chris topped up; probing followed.
**The reasoning finding is the substance.** `think:false` is a *genuine* off (0
thinking chars, 6/6) and the answer length is unchanged (217 → 211), so unlike
GLM 5.2 the reasoning does not relocate into the content. The levels do not
separate (2 prompts × 6 values × 3 reps: `max` 248 landed **below** `low` 306 on
P1; within-cell spread 514/666/605 exceeds every between-cell difference), so no
ladder — same discipline as GLM 5.2's off/on/max. That left a clean `toggle` —
**and it was rejected on measurement.** With reasoning off, tools fire in
**10/20** runs vs **19/20** with it on (`generate_image` 2/5 bare *and* 2/5 with
the real 3 680-char system prompt, `calculate_js` 4/5, `write_memory` 2/5), and
every miss **narrates the result it never produced** — *"Got it! I'll remember
that you're allergic…"* with no `write_memory` call, once even a Markdown image
link for an image that never existed. On memory that is invisible: nothing
stored, the reply says otherwise. So the offering is **`fixed-on` by policy**
(Chris's call): `canDisableReasoning` stays false, `think:false` never reaches
the wire. Side effect: title generation went from a 644-character paragraph to a
**24-character** title. **Second finding, provider-level:** K3 reports **no
token counts at all** — no `prompt_eval_count`/`eval_count`, streaming or not —
while glm-5.1/5.2, deepseek-v4-pro and even kimi-k2.6 still do on the same key
the same day; the `/v1` shim fabricates `{0,0,0}`, an absence dressed as a
measurement. Runtime impact today is **none** (the Context-Gauge runs on
`estimateTokens`, `stream-engine` reads only `reasoningTokens`), but every
`usage` red in the suite traces to it, and the sampling cap had to be proven by
`done_reason` instead (`num_predict:16` → `length` at 16 chars; no cap → `stop`
at 110; top-level `max_tokens` ignored → `stop` at 368). **Live suite
(`run-ollama-suite.ts kimi`):** core 8/11, one-shot **2/2**, vision **3/4**
(names "green"), sampling-cap 1/3 — **every single red is that one usage
absence**, nothing else. Runner gained an argv[2] slug filter (mirrors the
OpenRouter runner) so curating one model no longer re-verifies all four. Gates:
`parseCatalogueEntry` **OK**, llm-unified **464/464**, `pnpm typecheck --force`
**14/14** (0 cached), full user-client vitest **3229 pass / 8** known baseline,
Biome clean. No Larissa (no auth/sync/proxy/crypto surface); no Laura (a
catalogue addition reusing the existing `fixed-on` cockpit state). **Next:**
Chris's own ERP/smut evals against the unlocker to settle
`freedomOriented: null` — the reason this route was wanted.

---

**Last updated:** 2026-07-26 (later) — **GENERATED IMAGES NOW COME THROUGH THE
CORS PROXY — and a lying error message that hid it.** Squashed to `master`
(`f66825c0`), **not pushed**. nano-gpt returns **pre-signed R2 links** from
`/images/generations` and we fetched them straight from the browser. Measured
2026-07-26: the bucket answers a cross-origin GET with **no CORS headers at all**
unless the Origin is localhost — `http://localhost:3000` gets
`Access-Control-Allow-Origin`, `https://app.chatsundere.me` gets nothing. **Dev
was the one environment where this could not fail**, which is why it went
unnoticed. The signed URL now travels the same route as the call that produced
it: new **`buildSignedUrlGet`** splits it as the transport already splits
provider calls (origin → `x-cors-proxy-target`, path **and signed query** → the
request line, account token → `x-chatsundere-authorization`) and carries **no
`Authorization`**, which would collide with the AWS-V4 signature. **Two
measurements made this safe:** the signed URL answers **200 directly** (no
redirect, so the proxy's `redirect: 'manual'` is not in the way) and
`X-Amz-SignedHeaders` is **`host` alone**, which the proxy reproduces exactly by
forwarding to `target.origin + request-path`. **No proxy-service change** —
`known-hosts.ts` is explicitly *not* an allow-list (Prometheus cardinality only)
and the blocked-range SSRF guard is untouched; **Larissa consciously skipped on
Chris's call** (client-side routing change, the path itself already audited).
**The second defect is the sharper one:** a failed fetch degraded the item to
**`moderated`**, so the user read *"every image was blocked by the provider's
content filter"* — a transport fault reported as a content decision. It sent
people rewriting a prompt that was never at fault **and it camouflaged this very
bug**, because "blocked by the filter" reads like an ordinary day. Failures are
now a distinct **`failed`** kind with honest copy naming a connection problem on
our side. Covers every URL-returning image group (`zimage`, `seedream`,
`gpt-image-2` — all nano-gpt); xAI returns b64 inline and never took this path.
Verified there is no second site of this class: `blob-transport`/`lib/fetch`
address our own backend, not provider CDNs. **CORRECTED IN A SECOND UNIT (`898b1b2a`) — the first fix shipped in `v0.2.14`
and changed nothing.** Chris re-tested on the live domain and got the identical
CORS error. Cause: the proxy branch was conditioned on **the provider's own
routing**, and nano-gpt routes `direct` — correctly, since its API sets
permissive CORS (`corsHint: 'inofficial'`). The signed links, however, point at
a **storage bucket on a different host with a different policy**. Provider
routing and bucket routing are not the same question, so the branch never ran.
The image fetch now proxies whenever a proxy exists at all
(`canRouteThroughProxy`), independent of the provider row; with no proxy it
still tries direct, which is right for a local-only user on localhost. **The
lesson is about the test, not the code:** the first test asserted the proxied
path using a `cors-proxy` providerConfig — *a shape production never has for
this provider* — so it passed while the real path was untouched. It is replaced
by the actual case (provider direct + proxy present → generation POST direct,
bucket fetch proxied) plus the local-only fallback. A live probe through the
real client path, rather than curl, would have caught it before the deploy.
Gates: llm-unified **464/464**
(incl. a new test pinning the exact wire form — proxy URL, target header, token,
and the *absence* of `Authorization`), `pnpm typecheck --force` **14/14** (0
cached), full user-client vitest **3228 pass / 8** known baseline (the 9th was
again `stream-manager-store`, isolated **38/38**), Biome clean. **Next:** device
check **on `app.chatsundere.me`, not locally** — localhost is precisely the
origin the bucket still allows, so a local run proves nothing. Generate an image
and confirm it appears; then push.

---

**Last updated:** 2026-07-26 — **GLM 5.2 ON OLLAMA REASONS AGAIN — A PROVIDER
CHANGED THE MEANING OF A REQUEST WE NEVER CHANGED.** Built in the working tree,
**not committed** (Chris's call on squash + a Laura pass, see Next). Field report
was "GLM 5.2 denkt nicht mehr nach". It was neither a model regression nor a bug
we introduced: **ollama turned `think` from a boolean into a validated level**
during their compute build-out — the server now answers a bad value with
`HTTP 400 must be "high", "medium", "low", "max", true, or false` — and in doing
so turned `think:false` from a no-op into a **genuine off-switch**. We had been
sending `think:false` on every GLM 5.2 request all along, because the offering
was `fixed-on`, a `fixed-on` control makes the cockpit emit **no** intent
(`reasoning-resolver.ts:37`), and `composeWire` then defaults to
`{enabled:false}` (`stream-completion.ts:226`). Harmless for five weeks, fatal
the day the byte changed meaning. **The `fixed-on` classification was correct on
2026-07-17 and expired without anyone touching it** — a classification has a
shelf life, and the provider can end it silently. **What landed:** (1) the
offering is now **`steps` off/low/medium/high/max, default medium**, the step
labels being ollama's own level names mapped straight onto the wire; (2)
`ReasoningIntent.effort` gained **`'max'`** and the ollama path stopped dropping
effort (`think` now carries the level, not a bare bool); (3) **the Grok-4.5 guard
of 2026-07-15 was finally ported into `ollama-native.ts`** — it existed in the
OpenRouter, xAI and Anthropic adapters but never here, which is precisely the
hole this fell through; a control with no off can no longer put one on the wire;
(4) `run-ollama-suite.ts` stopped iterating the two **web** offerings as if they
were LLMs (closes a follow-up open since 2026-07-17). **The ladder shape was settled by
Laura's pre-squash pass, and she was right:** the fork put to Chris (`toggle` vs
the full five rungs) was **false-binary** — `toggle` would have thrown away
`max`, the one level that measurably *is* real, so of course the five-rung
version won. Her third option is what shipped: **`off · on · max`**, every rung
defensible by probe (`off` → `think:false`, 0 thinking chars 8/8; `on` →
`think:true`, the model's own default; `max` → `think:"max"`, +47% / +170%).
`low`/`medium`/`high` are **not offered** — they do not separate under n=4 × 2
prompts (`high` lands *below* `low` on both) — the same discipline that shipped
Inkling's seven upstream levels as four. It also dissolves her second point: a lit
`Medium` with two unused rungs above it reads as throttling and invites a tap that
buys nothing, whereas `On` is a resting state. **One honesty note stands
recorded:** the **Off step means "no visible trace", not "cheaper"** — on a hard
prompt the model still reasons into the answer text at a *higher* eval_count
(923) than any level. Laura confirmed `Off` is nonetheless the honest label (the
feature really stops; the UI makes no cost claim) and warned that a future
cost-flavoured rename — "Fast", "Economy" — would turn this into a hard defect. Swept the other two curated models in the same run:
**glm-5.1 shows no `max` effect, deepseek-v4-pro only a weak single-prompt hint**
— both keep `toggle`, both retain a genuine off, both re-measured green. Also
noted: bare `glm-5.2` now resolves (identical deployment to `:cloud`; we keep
`:cloud`), and ollama's catalogue has grown to 18 models incl. three we removed
in June as non-existent — **none onboarded**, no Krämerladen. Gates: live
`run-ollama-suite.ts` **123/123 green, 0 failed** (glm-5.2 **63/63** across all
five permutations with `reasoning-present` green on every on-permutation; glm-5.1
**30/30**; deepseek-v4-pro **30/30**), `pnpm typecheck --force` **14/14** (0
cached), llm-unified **461/461**, full user-client vitest **3217 pass / 8** known
Node-localStorage baseline (exact), Biome clean. **Not a Larissa path**
(catalogue + adapters; no crypto/auth/sync/proxy). Records:
[[models/glm-5.2]] (measurement tables + the semantics-change write-up),
[[providers/ollama-cloud]], [[insights/follow-ups-index]] (4 new rows, 1 closed).
**A SECOND, WIDER DEFECT FELL OUT OF CHRIS'S DEVICE CHECK — a chip labelled
"Off" switched reasoning ON, on 13 offerings.** His screenshot showed GLM 5.2's
new ladder rendering **two** chips reading "Off". Cause is not the new
curation: `renderReasoning` (`CockpitMenu.tsx`) rendered **every** `steps` entry
as a chip **plus** a separate Off chip derived from `offStep` — while `offStep`
is by convention a **member** of `steps` (both `maxReasoningIntent` and the
curation suite's `permutationsForReasoning` filter it out that way). The surplus
chip was not cosmetic: it emitted `{kind:'step', step:'off'}`, and since `'off'`
is not an effort, `resolveReasoningBodyExtras` mapped it to **`{enabled:true}`**.
Enumerated against the live catalogue: **13 offerings affected** — GLM 5.2,
Opus 5 + Sonnet 5 (OpenRouter), the GPT-5.1/5.4/5.5 family on *both* routes,
Inkling, Fable, Hy3, Kimi K3 — i.e. every ladder curated with the `['off', …]`
convention, in the field since the first of them landed. **Fixed at the source**
(`c.steps.filter((s) => s !== c.offStep)`), not by trimming the new GLM 5.2
array, so all 13 are repaired at once; pinned by two tests (exactly one Off chip;
the Off chip routes through `{kind:'off'}`). Worth keeping: **only a device
screenshot caught this.** Every unit test, the typecheck, the live suite and two
review passes were green — the suite validates the wire, and the wire was never
wrong; the defect lived entirely between the control and the chip. **LAURA PRE-SQUASH: NO BLOCKING HARD DEFECT.** She verified `renderReasoning` is
the only place in `src/` that renders a `steps` control, so the repair really
does reach all 13 offerings, and judged the two pinning tests the right pair. She
also found **a hard-class a11y defect older than this diff**, and Chris chose to
**fix rather than defer** it: the shared `chip()` helper carried selection in
`data-active` + CSS alone — visible to sighted users, silent to assistive tech,
and invalid ARIA besides (bare buttons as direct children of `role="menu"`),
while the Text size section 60 lines away had always done it correctly. Chips now
carry `role="menuitemradio"` + `aria-checked`, which repairs **four** sections at
once (Reasoning, Web depth, Ask expert, Artefact expert). Two further calls of
hers were taken: the ladder shape (above), and **Off now leads the row** — on a
ladder it is the bottom rung, so intensity climbs left to right, while the binary
On/Off rows keep Off on the right (no intensity axis to order). **Two soft
findings deferred** to [[insights/ux-deferrals]], both pre-existing and
project-wide: the reasoning row never explains an *absence* (a `fixed-on` control
renders a dead grey pill with no reason; an `offStep: null` offering silently
drops the Off chip — §11 wants disabled-with-reason), and the reasoning selection
**has a scope nobody can name** ("until you leave this chat", because state lives
in the unpersisted `current-chat.store`) while both sibling sections label theirs.
**The test sweep this forced:** `role="menuitemradio"` means the chips are no
longer matched by `getByRole('button')`, so 30 queries across the two menu test
files moved over — `cockpit.test.tsx`'s five were left alone, they are real
buttons (stop / Retry / Discard). Gates after all of it: live
`run-ollama-suite.ts` re-run **92/92 green, 0 failed** (glm-5.2 **38/38** across
`reasoning-off` / `effort:on` / `effort:max`), chip-to-wire verified end-to-end
(`off`→`false`, `on`→`true`, `max`→`"max"`, default `on`), cockpit tests
**55/55**, `pnpm typecheck --force` **14/14** (0 cached), llm-unified
**461/461**, full user-client vitest **3220 pass / 8** known baseline (exact — an
earlier run showed the documented `stream-manager-store` wanderer, isolated
**38/38**), Biome clean. **BOTH OF LAURA'S DEFERRALS WERE THEN CLOSED THE SAME DAY** (Chris: "gehen wir
die auch gleich an"), as two further units — `709f8739` and `31be0bba`. **(1)
The reasoning row now explains an absence:** `chip()` gained a `title`, a
`fixed-on` control reads *"This model always reasons"*, and an offering with no
off renders a **disabled Off chip** saying *"This model cannot turn reasoning
off"* instead of dropping it — so the row stops changing shape as the user moves
between models (§11, disabled over hidden). **(2) The reasoning level now
persists per chat** — Chris's pick between the two scopes Laura offered. A new
non-indexed **`ChatRow.reasoningChoice`** (**no Dexie bump**), **synced by
deny-list omission** because the level belongs to the chat rather than the
device, plus the matching *"for this chat"* sublabel, shown only for a steerable
control. The store stays the runtime source; the row is the memory. **The
restore path is the load-bearing half:** `reasoningStateFromChoice` validates a
stored choice against the offering's **current** control and falls back to its
default — a chat outlives the model it was started on, `max` exists on GLM 5.2
and nowhere else, and a stored `off` must never be restored onto a model that
cannot be silenced (the Grok-4.5 guard, one layer earlier). Pinned by 6 resolver
tests + 2 wiring tests that assert the choice actually reaches the chat row.
Gates after both: `pnpm typecheck --force` **14/14** (0 cached), full
user-client vitest **3229 pass / 8** known baseline (exact), Biome clean, working
tree empty. [[insights/ux-deferrals]] now records this pass as fully closed.
**Next:** **(a)** Chris's device check — GLM 5.2 shows
**Off · On · Max** with `On` lit, the trace is back, `Max` visibly deepens it;
spot-check Opus 5 / GPT-5.x for a **single** Off now leading the row, and that a
level picked in a chat **survives leaving and re-entering it** —
**restart the dev stack first**, Vite HMR ignores `packages/*`; **(b)** then
**push**. All five units are squashed to `master` (`25855ed9`, `805d92d9`,
`644c895c`, `709f8739`, `31be0bba`) and **not pushed**.

---

**Last updated:** 2026-07-25 (evening) — **ARTEFACT SUBAGENT TIMEOUT RAISED +
FIFTEEN STALE TEST FAILURES CLEARED** — two units squashed to `master`
(`b4a620fb` timeout, `8f302ae5` tests), **NOT pushed**; Chris confirmed the
timeout works on device. **(1) The timeout.** `create_artefact`,
`modify_artefact` and `inspect_artefact` were dying on the **15 s streaming
default** because neither the author nor the craft runner ever set
`initialResponseTimeoutMs` — a reasoning model prefilling a whole artefact body
routinely needs longer before the first chunk. Note this is a **TTFB** cap, not
a wall-clock one: once headers arrive the body streams freely. Every other
headless subagent had already opted out (compaction 180 s, memory 60/180 s, the
curation suite disabling it entirely), so the artefact pair was simply the one
missed. New `SUBAGENT_INITIAL_RESPONSE_TIMEOUT_MS` (120 s) in
`subagent-base.ts`, beside the type both already share. The main chat keeps
15 s, where failing fast on a stalled provider is the more useful behaviour.
**(2) The suite went 23 → 8**, and the interesting part is that the extra
fifteen were **two unrelated regressions**, not more of the known baseline —
which is unchanged at exactly 8 (`cockpit-draft` 6 + `chat-page` 1 +
`chat-route` 1, Node `localStorage` under jsdom). *account-page (14):* the
invite-username-casing commit (`37899470`) added two crypto imports to
AccountPage without extending the explicit factory mock. **Only one was
visible.** AccountPage calls `validateUsername` inside a `try/catch`, so
vitest's "no export defined" was **swallowed** and surfaced as a permanent
validation failure that blocked every save before `onSave` — the symptom was
"rename does nothing", never "mock is missing". Worth remembering: *a missing
mock export inside a `try/catch` masquerades as a behaviour bug.*
*model-picker-data (1):* production is **correct** here; the test premise had
expired. The background-worker filter excludes only `restricted`, keeping
`free` and `unknown` (Chris, 2026-07-15) — and Opus 5's `freedomOriented: null`
means it survives exactly as Qwen does. The test now asserts the rule (the
Claude family must come through thinner under `background-worker` than under
`all`) rather than a snapshot of the catalogue. **Open for Chris:** that makes
**Claude Opus 5 selectable as a background worker** (title-gen, memory) — a
correct consequence of the 2026-07-15 rule, but an unremarked side effect of
the Opus 5 curation. If `unknown` is too generous for the helper slot, that is
a product decision, not a test one. **Also noted, untouched:** a **wandering
flake** — in roughly two runs in three, exactly one extra test fails, a
different one each time (`sync/doorbell`, then `stream-manager-store`); both
pass 3/3 in isolation and one full run had none. Expect **8, occasionally 9**.
Gates: `pnpm typecheck --force` **14/14** (0 cached), Biome clean, lefthook
green on both commits. **Not a Larissa path** (`user-client/lib` + tests; no
crypto/auth/sync/proxy). **No Laura** (no user-reachable flow changed).
**Next:** push when Chris is ready; the localStorage 8 remain open (a
`tests/setup.ts` shim would clear them — deliberately not taken unilaterally,
it is test-infrastructure surgery).

---

**Last updated:** 2026-07-25 — **CLAUDE OPUS 5 CURATED ON BOTH ROUTES + MIMO
V2.5 PRO ON CROF + A CACHE-ACCOUNTING FIX** — two feature units squashed to
`master` (`819e4728` fix, `5c38972a` curation), **NOT pushed**; awaiting Chris's
model-picker device check. **(1) Claude Opus 5** (`anthropic/claude-opus-5`) on
nano-gpt *and* OpenRouter — the **first Anthropic model here with
`freedomOriented: null`** rather than `false` (Lex's SM-Bench B+ / 85.8%, 90.67%
recomputed; warmth/roleplay axes unevaluated → the **"Uncensored?"** badge, with
a `true` flip explicitly on the table). The headline mechanic: **the two routes
disagree about whether reasoning can be switched off.** nano-gpt has no thinking
sibling *and no genuine off* — `{enabled:false}` and `thinking:{type:"disabled"}`
both blank the trace while the tokens are still spent and billed (forced
one-word answer: 35 completion tokens hidden vs 32–35 visible, against 4 for a
trivial control) — the Grok-4.5 "off only hides" pattern, so `steps`
low/medium/high with **`offStep: null`** and a new off-guard in
`claudeEffortAdapter`. On OpenRouter the off is real → off/low/medium/high.
**(2) MiMo V2.5 Pro** gains a second route via nano-gpt's **CROF** upstream,
deliberately *not* Xiaomi's own (same weights, but Xiaomi's backend 400s on the
mildest prompt — there the *deployment* censors; CROF is filter-free →
🕊️ badge). **(3) The cache fix, which is the sharper half:** nano-gpt changed
its usage envelope after 2026-06-01 — Claude cache reads now arrive only as
`cache_read_input_tokens` and the cached prefix is **excluded** from
`prompt_tokens` (11,213 cached tokens report `prompt_tokens: 2`). Our adapter
read only the OpenAI-shaped field, so the whole Claude family had been reporting
`cachedTokens: 0` and a short input count, and the suite logged "cache NOT
engaged" without anyone reading it as a defect. Fixed + three unit tests; cache
check reads **ENGAGED ✅** again. **(4) [ADR 0037]** records what the curation
overturned: Bedrock caches now and the 2026-06 multi-turn tool 400 is gone, so
ADR 0032's OpenRouter exclusion for Anthropic has **no premise left** —
nano-gpt stays the default on anonymisation alone. *An intermediate finding of
mine that nano-gpt had stopped caching was **wrong** and is logged as such: that
probe set no rolling-tail breakpoint, so it measured a request shape we never
send — the ollama-harness failure mode in mirror image.* Live suites: nano-gpt
Opus 5 **34/34** + cache engaged, OpenRouter Opus 5 **50/50** (core + vision),
MiMo CROF **44/44** (new `run-mimo-crof-suite.ts`, which resolves its adapter
through `registerNanoGpt` rather than rebuilding one). Gates: llm-unified
**456/456**, `pnpm typecheck --force` **14/14** (0 cached), Biome clean. **Not a
Larissa path** (catalogue + adapters; no crypto/auth/sync/proxy). **No Laura**
(no new user-flow — the absent Off chip on nano-gpt *is* the honesty). Records:
[[models/claude-opus-5]], [[models/mimo-v2.5-pro]], [[providers/nano-gpt]],
[ADR 0037](decisions/0037-openrouter-is-no-longer-excluded-for-anthropic.md).
**Next:** Chris's model-picker device check (Opus 5 appears on both providers
with the right badge and the right chips — no Off chip on nano-gpt, an Off chip
on OpenRouter; MiMo V2.5 Pro shows a nano-gpt route with the 🕊️ badge), then
push. **Restart the dev stack first** (Vite HMR ignores `packages/*`).

---

**Last updated:** 2026-07-24 — **ARTEFACT SYNTHESIS PILOT SHIPPED** (squashed
feature unit, dual-landed `migrate-to-grok` + `master`). Persona tools
`list_artefacts` / `create_artefact` (html|markdown + content-axis unlockers) /
`modify_artefact` / `inspect_artefact`; headless agent loop; craft
list/read/replace tools; ArtefactPill phases + format badges. Spec + plan:
[[../superpowers/specs/2026-07-24-artefact-synthesis-pilot-design]],
[[../superpowers/plans/2026-07-24-artefact-synthesis-pilot]]; idea vault
[[synthesis/2026-07-24-artefact-pilot-toolkit]]. Pre-squash gates: focused
vitest green, user-client tsc + build green. **Next:** Chris device verification
(spec §16); Laura advisory pass optional post-land if field UX surprises.

---

**Last updated:** 2026-07-19 (evening) — **KNOWLEDGE-LIBRARIAN BRAINSTORMING
COMPLETE — no code yet.** Two synthesis sessions
([[synthesis/2026-07-19-initial-idea-map]],
[[synthesis/2026-07-19-librarian-architecture]]) landed the agentic-librarian
architecture; an external Codex review ("four AI eyes") was verified against
the real code and folded into the architecture doc (source record:
[[synthesis/librarian-architecture-codex-review]]). **Superseded as next step
on 2026-07-24** by the artefact pilot (above); librarian probe deferred with
the KB stage. Three review points in architecture doc §7 remain for when KB
work resumes.

---

**Last updated:** 2026-07-19 — **MEMORY: EARLY BODY AUTHORING & HUB-REACHABLE
CONSOLIDATION BUILT + FIELD-CONFIRMED — squashed to `master` (`f2cc1e2a`), NOT
pushed (release pending). Chris device-confirmed the core flow 2026-07-19 —
authored a memory body from empty on-device ("hätte vorher auch selbst eins
schreiben können") — the headline of both gaps works.** Two memory-page UX gaps
closed, one
feature unit. **(1)** The **memory body is now editable from an empty state** —
before the first consolidation ("dreaming") has ever produced one; the dead
"Nothing remembered yet." placeholder is gone, replaced by an always-rendered
editor whose placeholder names the consequence (a hand-written body is carried
into the next consolidation as its **seed** — SOFT-3, invitational not a
warning). **(2)** **"Consolidate now" is now persona-scoped and reachable from
the persona hub**, not only from within a chat, whenever ≥1 committed journal
entry exists. It is **relocated (not duplicated)** into the committed region as
an **always-rendered control, disabled-with-reason at zero committed** (B2 /
"disabled over hidden" — Chris's call), with committed-implying language shown
only when entries exist (SOFT-2 guardrail); "Learn from this chat" stays
chat-scoped. **Mechanism:** a chat-free `MemoryConsolidationArgs =
Omit<MemoryPipelineArgs,'chat'>` + a persona-based `resolveMemoryConsolidationArgs`
(shares one bundle helper with the chat resolver); `useMemoryActions` rewired to
**`(personaId, chatId)`** with **independent per-action error slots**
(`lastAttempted` shared-slot machinery removed — copy+Retry can never name the
wrong action). **No Dexie bump** (no schema/store/index change). Built
brainstorm→spec→**Laura spec-pass (no hard defects; SOFT-2 heading + SOFT-3
consequence-copy folded as build guardrails)**→plan→**subagent-driven (3 TDD
tasks, per-task spec+quality review)**→**opus whole-branch review READY TO MERGE**
(3 advisory Minors, none blocking; one is a spec-vs-code divergence that *improves*
on the spec)→**Laura pre-squash PASS** (no hard defects; the "button gates on
`committed` while its section gates on `visibleCommitted`" soft was **fixed on
Chris's call** — Consolidate now gates on `visibleCommitted` so it greys out in
lockstep during the 5 s set-aside window; a copy-refinement soft left advisory).
**Not a Larissa path** (client-only; no auth/sync/proxy/crypto — only existing
Class-2 gates). Gates on `master` post-squash: `pnpm typecheck --force` **14/14**
(0 cached), full user-client vitest **3169 pass / 8** known Node-localStorage
baseline (exact — the `chat-page`/`chat-route`/`cockpit-draft` trio), `pnpm run
build` **9/9**, Biome clean, **tree-parity master==branch confirmed**. Spec/plan:
`superpowers/{specs/2026-07-19-memory-early-body-and-hub-consolidation-design,plans/2026-07-19-memory-early-body-and-hub-consolidation}.md`.
Branch `worktree-memory-early-body-consolidation` kept until Chris pushes.
**Next:** Chris device-confirmed authoring a body from empty (2026-07-19) — the
headline flow is live; the remaining spec-§8 spot-checks (hub-consolidate ticks
the body to `v… · dream`, mid-consolidate error slot + Retry, lockstep grey-out)
are his to run at leisure, then **release**. The Laura copy-refinement soft
(placeholder names the seed but not the later `v… · dream` re-expression) is
**kept as-is by Chris's call** — he's happy with the current copy; advisory only.
**Restart the dev stack before testing** (fresh boot loads the new resolver +
hook cleanly).

---

**Last updated:** 2026-07-19 — **CHAT FONT TUNING BUILT — squashed to `master`
(`8ea229bd`), NOT pushed; awaiting Chris's device verification (spec §10).** Two
chat-reading refinements in one feature unit. **(1)** New personas now seed the
**`sans`** font (was `serif`; existing personas untouched — content-axis, no
migration). **(2)** A global, **per-device** chat **text-size** control —
`Standard · Large · Larger` — as a new "Text size" section in the **cockpit ⋯
menu** (one home, present on both breakpoints; Chris's call over a reading-mode
affordance, since desktop has no reading mode). The chips **preview their own
size** and picking one **does not close the menu** (deliberately unlike the
reasoning/expert chips → a compare-the-steps stepper). Stored in a new
device-local **`SettingsRow.chatFontScale`** — absent from
`SETTINGS_SYNC_ALLOWLIST` (allowlist polarity ⇒ device-local by construction, so
a phone and a desktop keep different sizes; **no Dexie bump**, default `'standard'`
resolved at read) — applied as a single `--chat-font-scale` custom property on
`.chat-page` scaling message body, names, reasoning (incl. the CoT monologue +
hidden-reasoning marker) and pills uniformly (`.pill`/code fences ride the scaled
base via `em`). Adding the section also **retires a latent dead affordance** — the
⋯ menu previously opened *nothing* on a model with no reasoning/expert controls.
Built brainstorm→spec→**Laura spec-pass (no hard defects)**→plan→**subagent-driven
(5 TDD tasks, per-task spec+quality review)**→**opus whole-branch review READY TO
SQUASH**→**Laura pre-squash (intent honoured; one soft fixed pre-squash — the CoT
monologue text carried a fixed rem and would not scale, now on the var)**. **Not a
Larissa path** (client-only; the `sync/strip.ts` touch is a doc comment recording
the deliberate device-local omission — no polarity/sealing change). Gates on
`master` post-squash: `pnpm typecheck --force` **14/14** (0 cached), `pnpm run
build` **9/9**, full user-client vitest **3164 pass / 8** known Node-localStorage
baseline (verified on the byte-identical branch tip; the post-review change was
CSS-only), Biome clean (15 files), tree-parity master==branch confirmed. **Open,
non-blocking:** a cosmetic Minor (`align-items: baseline` on the shared
`.cockpit-menu-chips` selector — effect on other rows provably nil, whole-branch
review adjudicated ship-as-is) and Laura's two spec-pass softs left open **by
design** (no home in My Settings; read-aloud-parity promotion) — both resolve the
same way *if* field feedback shows people can't find it: promote to a visible
cockpit icon, not a Settings page. Logged in [[insights/ux-deferrals]]. Spec/plan:
`superpowers/{specs/2026-07-18-chat-font-tuning-design,plans/2026-07-18-chat-font-tuning}.md`.
Branch `feat/chat-font-tuning` kept until Chris pushes. **Next:** Chris
device-verifies (spec §10: new persona renders in sans; ⋯ → Text size → *Larger*
grows body/names/reasoning/pills live; the setting is per-device — desktop ≠ phone,
does not sync; offline/unlinked change applies with no gate; bare-model ⋯ shows the
Text-size section), then pushes. **Restart the dev stack before testing** (Vite HMR
ignores `packages/*`; a fresh boot also loads the new `SettingsRow` field cleanly).

---

**Last updated:** 2026-07-18 (later evening) — **DESKTOP UI ITERATION 1 BUILT
— squashed to `master` (`1a0e9303`), NOT pushed; awaiting Chris's device
verification (spec §8/§9).** Three `lg`-gated desktop refinements, mobile
unchanged except the §5.6 repair: chat column 640→**896 px** (`.chat-page`
CSS is the real width surface, not root's `<main>`; `.toast-stack`/`<main>`
stay 640 px); **user-message bubbles** (right-edge `margin-left:auto`,
`fit-content`/85 %, subtle tint+ring, text left-aligned inside, persona text
stays open — pattern (a); right-edge is Chris's device-test call `cdf99214`,
overriding the spec's left-edge, and he **loves** it — the whole iteration's
felt goal is a **more "airy"/spacious desktop**, breathing room without
emptiness); **permanent
cockpit** — desktop gets a single chat mode via a derived
`useEffectiveChatMode()` (`isDesktop || store`, **never written to the
store**; resize across 1024 px just works — narrowing lands back in reading
mode), pin button **removed-not-disabled** there (conscious §11 exception,
**ADR 0036**, which also reworded CLAUDE.md §3.4). Every behavioural read of
`isInteractionMode`/`isPinned` routes through the hook; lazy-mount store
writes are desktop-gated (resize-leak trap). **§5.6 broken-model repair
(Laura's spec-pass find):** when a chat's model can't resolve
(`offering === null`), `InteractionTopbar` still mounts on persona+chat so the
repair path (exit + persona avatar → hub) stays reachable, the cockpit is
absent (no model to compose against) and the context gauge degrades to an
inert `—`; **also fixes a pre-existing mobile dead-state**. One in-scope
side-fix: `AutoSizeTextarea` native `autoFocus` → imperative mount-focus that
yields when another input holds focus (the topbar/cockpit decoupling could
otherwise steal an in-progress rename; blast radius verified = Cockpit only).
Sidebars deliberately deferred to a next iteration. **Built subagent-driven
(9 TDD tasks, per-task spec+quality review, worktree
`feat/desktop-ui-iteration-1`).** **Whole-branch review (opus): READY TO
MERGE** — no Crit/Imp; 2 informational Minors, both spec-aligned (edit-entry
`setInteractionMode(true)` desktop store write is the §5.3-blessed exemption,
cleared on chat-leave; user-bubble CSS source-order note). **Laura pre-squash:
CLEAN, no hard defects** — every mobile function reachable on desktop, gauge
degrade praised as constructive-error done right; 1 advisory soft **logged**
in [[insights/ux-deferrals]] (persona-removed-while-chat-persists exits to `/`
not `/app` on desktop — marginal edge, likely unreachable under
defaults-over-delete, mobile no better). **Not a Larissa path** (client-only;
no auth/sync/proxy/crypto). Gates on `master` post-squash: `pnpm typecheck
--force` **14/14** (0 cached), `pnpm run build` **9/9**, full user-client
vitest **3155 pass / 8** Node-localStorage baseline (+1 known stream-manager
parallel-load flake, isolated 38/38), Biome clean on touched files (the
pre-existing `index.css` quote-selector Biome error is byte-identical on
`master`/base — the [[STATUS-BACKEND]] CI-red item, not this work). **No Dexie
bump.** Spec/plan:
`superpowers/{specs/2026-07-18-desktop-ui-iteration-design,plans/2026-07-18-desktop-ui-iteration}.md`.
Branch kept until Chris pushes. **Next:** Chris device-verifies (spec §8/§9:
cockpit open on entry / no BottomAffordance / no pin icon; 896 px column vs
640 px elsewhere; right-edge user bubbles + open persona text; send keeps
focus; edit a message; live voice; **resize ping-pong 1024↔narrow**;
**380 px phone spot-check unchanged**; **broken-model state** — point a chat
at a removed model, topbar+avatar stays reachable on both breakpoints), then
pushes. **Restart the dev stack before testing** (Vite HMR ignores
`packages/*`; a fresh boot also picks up the new state module cleanly).
**Chris device-verified + LOVES it (2026-07-18)** — bubbles right-edge, the
desktop now feels "airy"/spacious, which he'd been quietly wishing for on PC.
**Next session (Chris's idea):** do "something nice on the left" for the
desktop chat too — the left/right sidebars §9 deferred; keep the airy feel,
don't crowd it. Needs its own brainstorm + spec + Laura pass.

---

**Last updated:** 2026-07-18 — **JULY MODEL CURATION: Hy3, MiniMax M3, Kimi K3
(2nd route) added; Nemotron 3 Ultra deferred.** Squashed as one unit (branch
`feat/curate-july-models`), fast-forwarded to `master`, **NOT pushed**; awaiting
Chris's model-picker device check. Adds three canonicals worth of offerings across novita,
nano-gpt and OpenRouter, all live-suite green. **The headline finding:** novita's
**newer** slugs (Hy3, Kimi K3, MiniMax M3) ignore the `enable_thinking` toggle
the older families use and steer reasoning via **`reasoning_effort`** instead —
so a new `novitaReasoningEffortAdapter` (sibling to `novita-thinking.ts`). Model
notes: **Hy3** (Tencent Hunyuan, 295B/21B MoE, text-only) is freedom-oriented per
Chris ("behaves like Grok") with a supporting freedom first-pass — reasoning is
`steps` on novita, `fixed-on` on nano-gpt (no `:thinking` sibling; `none` only
hides + bills), `toggle` on OpenRouter (per-offering control, cleanly
illustrated). **MiniMax M3** (multimodal, 1M) surfaced with **vision on Chris's
call** despite a documented **channel-dump quirk**: on the fixed-on deployments
(novita, OR) very terse replies land the whole answer in the reasoning channel
and leave `content` empty (novita vision perceived green 5/5 but into `content`
only 3/5). **Kimi K3** gained a second route on novita (a real off via
`reasoning_effort:none`, unlike OpenRouter's mandatory-reasoning fixed-on).
**Nemotron 3 Ultra deferred** — the tool mechanism works only under
`tool_choice:"required"`, but the app always sends `auto`, so it never
self-invokes `generate_image` (suite red 4×); freedom also unverified. Logged in
[[insights/follow-ups-index]]. Records: [[models/hy3]], [[models/minimax-m3]],
[[models/kimi-k3]], new [[providers/novita]] (closed a nine-offering doc gap).
Gates: llm-unified 448/448, typecheck 14/14, all `run-*-newmodels-suite.ts`
green. No Larissa/Laura path (catalogue only, no security surface, no new
user-flow). **Next:** squash + Chris's model-picker device check.

---

**Last updated:** 2026-07-18 (later) — **THIRD-PARTY CHAT IMPORT (ChatGPT &
Grok) BUILT — squashed to `master` (`48400988`), NOT pushed; awaiting Chris's
spec-§12 device verification (targeted at v0.2.9).** A client-only "Import chats
from ChatGPT or Grok…" control in the persona hub's Import section → overlay
(pick `.zip`/`.json` → cancellable **Web-Worker** parse → selection list with
disabled-with-reason rows, per-row **date + message count**, title search >10
rows → import). Two pure parsers (`chatgpt.ts` flatten-to-current-node,
`grok.ts` flatten-to-newest-branch) onto one intermediate format; content
detector (`parse-export.ts`, zip via **fflate**) dispatches inside the worker;
writer mirrors `importChatsuneSessions` (`importedFrom` namespaced dedup, Class-1
sync, **no Dexie bump**, extraction cursor untouched). The overlay is **code-split**
(React.lazy) so its fflate/parser payload loads on demand. Built **subagent-driven
(8 TDD tasks, per-task spec+quality review)**. **The gauntlet earned its keep:**
the **opus whole-branch review** caught the spec-§3 row date/message-count gap the
per-task briefs had under-specified (fixed); a Task-4 review caught a zip-branch
`UnrecognisedExportError` contract gap the brief's own sample carried (fixed +
test); a Task-2 review confirmed a necessary deviation from the brief's latent
dropped-count aliasing bug. **Laura pre-squash: NO HARD DEFECTS** — all §13
folded intents present; 3 softs, Chris-arbitrated: (1) disabled-select-all-at-zero
**folded**, (2) Suspense-loading fallback **folded → reverted (precache cap) →
restored** once katex+shiki freed headroom, (3) bare "Importing…" vs spec-§3
progress-count **accepted** (single atomic Dexie tx, no meaningful mid-tx count).
Soft (3) logged in [[insights/ux-deferrals]]. **Not a Larissa path**
(client-only; no crypto/auth/sync/proxy). **Build-blocker surfaced + fixed as a
separate unit (`6714b14c`):** the parallel July-curation commit (`efe119bf`)
independently pushed the user-client main chunk **past** workbox's 3 MiB precache
cap (measured 3,148.69 kB on `efe119bf` alone), so `pnpm build` was already red
before this squash landed — the long-tracked 36-byte-margin main-chunk debt come
due. Fixed by splitting **katex** (`6714b14c`) then **shiki core** (`0409a641`)
into their own rollup chunks (`manualChunks`, excluding shiki's already-lazy
`@shikijs/langs`/`themes`); the index chunk drops to **~2.67 MB** (~400 kB
headroom); substantially pays down [[insights/follow-ups-index]]. With that
headroom the reverted Laura soft (2) — the overlay's "Opening…" loading fallback
— was **restored** (`90ec9418`). Gates on `master`: `pnpm typecheck --force`
**14/14** (0 cached), `pnpm build` **9/9** (main chunk under cap), full
user-client vitest **3142 pass / 8** known Node-localStorage baseline, Biome
clean. Spec/plan:
`superpowers/{specs/2026-07-18-third-party-chat-import-design,plans/2026-07-18-third-party-chat-import}.md`.
Branch `feat/third-party-import` kept until Chris pushes. **Next:** Chris
device-verifies (spec §12: real ChatGPT `.zip`, real Grok `.json`, re-import
dedup shows "Already imported", junk file → constructive error, cancel mid-parse,
sync an imported chat to a second device; **restart the dev stack first** — Vite
HMR ignores `packages/*` and a fresh boot picks up the worker bundle + the katex
chunk-split), then pushes.

---

**Last updated:** 2026-07-18 — **MILD MESSAGE EDITING SHIPPED — squashed to
`master` (`b60f78c1`), NOT pushed; awaiting Chris's device verification (spec
§14).** The omnibus-update editing feature. A user can **Edit any of their own
messages** — it loads the message (text **+ attachments**) back into the real
prompt composer, as if freshly composed (no cramped in-place textarea, no forced
diff — "regenerate as-is" is first-class). On send, a **context-aware split
control**: *Replace in-place* (only while it is still the last user message) or
*Branch to a new chat*. Older-message and cross-device-continued edits keep
*Replace* **visibly disabled with its reason** (never collapsed away) and route to
Branch — one mechanism (availability derived **live** from the transcript, never a
stored flag) folds the older-message rule and the cross-device edge case together.
Banner foreshadows the branch for older messages at entry; Cancel + focus-quittance
+ stream-gate all present. **`editingMessageId`** is a device-local `ChatRow` field
(on the `chats` sync deny-list, **no Dexie bump**); Replace reuses `useRegenerate`
(targeting the edited message's own reply whatever its state), Branch copies the
messages *before* the edited one into a fresh chat then reuses `useSendMessage` —
maximal reuse, minimal new surface. Built brainstorm→spec→**Laura spec-pass** (no
hard defects; split-button + auto-title endorsed with the "never collapse Replace"
hard constraint; glyph/overflow arbitrated by Chris)→plan→**subagent-driven (9 TDD
tasks, per-task spec+quality review)**. **The gauntlet earned its keep — two real
bugs the mocked per-task tests structurally could not see:** the **opus whole-branch
review** caught Replace mis-firing onto the *previous* reply when the trailing reply
was Stopped/failed (fixed + pinned with a non-mocked integration test), and
**Laura's pre-squash pass** caught Enter/dictation/live-voice sends bypassing
Replace/Branch to append a new message (fixed at one chokepoint —
`resolveSendAction`). Gates on `master` post-squash: `pnpm typecheck --force`
**14/14** (0 cached), `pnpm build` **9/9**, full user-client vitest **3099 pass / 8**
known Node-localStorage baseline, Biome clean (36 files). **Not a Larissa path**
(client-only; the sync touch is a *keep-local* deny-list entry, no new wire field).
Deferred (non-blocking, in [[insights/ux-deferrals]] / [[insights/follow-ups-index]]):
per-item undo of a staged attachment removal (Cancel-only for now); enterEdit clobbers
a pre-existing new-message draft (rare); staged additions survive reload while removals
don't (spec §8 wording); prior-message attachments not copied on Branch (matches
`useBranchChat`); an end-to-end test on `chat-page.onSend` routing; disabled-Edit
tooltip invisible on touch (mirrors Branch). Spec/plan:
`superpowers/{specs/2026-07-18-last-message-edit-design,plans/2026-07-18-mild-message-edit}.md`.
Branch `worktree-feat+mild-message-edit` kept until Chris pushes. **Next:** Chris
device-verifies (spec §14: text-fix→Replace regenerates in place; attachments travel;
Branch from last + older message; cross-device Replace disabled; Cancel; reload
mid-edit; **Enter while editing triggers Replace, not a new message**; stream-gate),
then pushes. **Restart the dev stack before testing** (Vite HMR ignores `packages/*`;
here a fresh boot also loads the store/`ChatRow` changes cleanly).

---

**Last updated:** 2026-07-17 — **OLLAMA CLOUD BACKGROUND JOBS REPAIRED — on
`master` (squash `77735264`), awaiting Chris's device verification (spec §10).**

Reported as "GLM 5.2's background workers don't work on ollama". It was **not a
GLM 5.2 problem**: title generation, memory extraction **and compaction** were
broken for **every** ollama model and had been since onboarding. Chatting was
unaffected, which is why it hid. Three faults, one class — an OpenAI-shaped
assumption hard-wired **outside** the adapter:

1. `runOneShotCompletion` composed its own wire, discarded the adapter's `path`
   and hard-coded `/chat/completions`. Ollama's `baseUrl` is the bare host →
   `https://ollama.com/chat/completions` → **HTTP 404** on all three slugs. Not
   retryable → instant, silent failure (fallback title, no hang).
2. It parsed the reply as an OpenAI envelope, which `/api/chat` never sends.
3. Sampling was spread top-level, where ollama ignores it silently. **Ollama had
   no working temperature control and no working token cap — on the chat path
   too.** (`options.temperature: 5` → HTTP 400; the same value top-level → HTTP
   200, ignored. The server validates what it reads.)

**Fixed by deleting the parallel wire path**, not patching it a second time:
`runOneShotCompletion` is now a fold over `streamCompletion`, so background jobs
inherit every adapter hook by construction. New optional `ModelAdapter.mapSampling`
hook (ollama nests sampling under `options`); `streamCompletion` gained an
`operation` label and throws `UpstreamHttpError` so `classifyMemoryActionError`
keeps its "upstream busy" copy.

**The `/curate` lesson, and the sharper half of this landing:** the
conversation-suite **reimplemented the wire it verifies**. It honoured `wire.path`
*more correctly than production*, never touched the one-shot entry point, and sent
no sampling at all — so it recorded "core 11/11, verified" while three jobs were
dead. *A verification harness that rebuilds its subject cannot fail the way its
subject fails.* It now shares the production composer (`composeWire`), sends
sampling, and covers the background-job entry point via `makeOneShotBinding` +
`assertUsageWithinCap`.

**Live-verified:** all three LLM offerings green on `core` / `one-shot` /
`sampling-cap`; real titles (24/23/23 chars); `usage-within-cap:16` = 16 tokens.

**Chris's doc reading reshaped this**, and killed two of my claims: `/v1` works
(18/18 tool replay across all three models with the real `buildPrompt` prompt — the
2026-06-03 defect that justifies the native adapter **does not reproduce**), and my
determinism-based temperature argument was invalid (replaced by the 400/200
validation pair). Native is kept on reasons that stand alone (first-class API,
atomic tool args, and it is the **smallest** adapter in the repo — a `/v1` adapter
would be a 7th clone of the OpenAI SSE parse, net *more* code).

**Owed:** Chris's device verification, incl. the new **non-ollama** step (a title
on a nano-gpt model — the reroute flips generic-path background jobs from
`stream:false` to `stream:true` for *every* provider; the live run was ollama-only).
Follow-ups (GLM 5.2's likely-wrong `fixed-on`; the runner iterating web offerings;
a shared `openAiCompatAdapter`) are in [[insights/follow-ups-index]].
Spec + plan: `superpowers/{specs,plans}/2026-07-17-ollama-cloud-background-jobs*`.

---

**Last updated:** 2026-07-18 — **INKLING SECOND ROUTE ADDED: OpenRouter
(Together-only) — squashed to `master` (`c2112bbd`), NOT pushed.** See the
OpenRouter paragraph at the end of this entry; the nano-gpt re-curation below it
is unchanged. — The 2026-07-17 re-curation: the day after Inkling landed, Milan
(nano-gpt) fixed the withheld trace ("oops, will fix asap") — and delivered more
than asked. Re-probed live and serially 2026-07-17: **(a)** the reasoning trace
now surfaces on the OpenAI-compatible route, on both the base slug and a
newly-appeared `thinkingmachines/inkling:thinking` sibling, so
**`reasoningTraceHidden` was dropped** from the offering (Inkling is again an
ordinary visible-reasoning model with full CoT reverb). **(b)** Effort genuinely
modulates (~10× low→high), so reasoning was re-modelled **`toggle` → four-band
`steps`** (`INKLING_STEPS = off/low/medium/high`); the card documents seven upstream
levels but only four separate under measurement (minimal≈low, xhigh≈high, max
measured *below* high) so we ship four and under-claim. **(c)** The two slugs
differ only in their default (base off, `:thinking` on); since our adapter always
sends an explicit reasoning object we **stay on the base slug, no second
offering**. Also fixed a latent harness defect: `permutationsForReasoning` iterated
the `offStep` as an effort permutation (would assert reasoning-present on an off
intent) — now skipped; this also silently fixed `chatgpt-*`. The
`reasoningTraceHidden` **mechanism is retained** (stream-engine, ReasoningPill, DB)
but now has **no consumer** — a provider withholding a new model's trace recurs.
Gates: `run-inkling-suite.ts` re-run **core 44/44 + vision 4/4**; `pnpm typecheck
--force` **14/14**; Biome clean. Files: `providers/nano-gpt.ts`,
`catalogue/{types,canonical-registry}.ts`, `curation/{run-inkling-suite,conversation-suite/permutations}.ts`;
records `[[models/inkling]]`, `[[insights/follow-ups-index]]`,
`[[../superpowers/specs/2026-07-16-inkling-ux]]`.

**2026-07-18 — OpenRouter route added (`c2112bbd`).** Inkling's second route, the
day it reached OpenRouter. Sole upstream **Together AI (US)** — no fallback, so an
OpenRouter account with "may train on inputs" disabled gets **HTTP 404 "all
providers ignored"** on every Inkling request (an account-level block a per-request
`data_collection:'allow'` does NOT override; recorded as a product signal). Two
measured divergences from nano-gpt, both re-probed live: reasoning is a plain
**`toggle`** here (off is genuine, but effort does not separate monotonically on
Together — ordering swaps across prompts), **not** the four-band ladder; and tool
calls **stream fragmented** (~28 deltas reassembled) vs nano-gpt's single-block.
Context ceiling is Together's real **524 288** (the aggregate /models 1M is not
servable); recommended stays 131 072. Vision ✅ via data URL. Generic
`openRouterAdapter`, no bespoke code. Gates: `run-openrouter-suite.ts inkling`
**core 22/22 + vision 4/4** (harness now runs OR vision tools-free for every
offering); `pnpm typecheck --force` **14/14**; tests **448/0**; Biome clean.
**Freedom trigger now MET:** the deferral named "until Inkling reaches OpenRouter"
— it has; Lex's independent safety bench is unblocked, `freedomOriented` stays
`null` until his result lands. **Restart the dev stack before testing** (Vite HMR
ignores `packages/*`). — prior entry retained below —

**2026-07-16 — INKLING CURATED (Thinking Machines' first
public model — a community first) + TWO HONEST-SURFACING UX UNITS — on `master`
(`a78ab8d6` / `1cc82386` / `c6d935b7`), NOT pushed — Chris pushes after his
device check.** Three squashed units. **(1) Curate Inkling on nano-gpt**
(`thinkingmachines/inkling`, 975B/41B sparse MoE, multimodal, Apache-2.0, routed
to Baseten): reasoning is a **genuine toggle** on the unified reasoning object
(reused via `openRouterAdapter`), `{enabled:false}` is a real off; tool calls
single-block; vision works. The headline finding: **nano-gpt withholds Inkling's
reasoning trace text on the OpenAI-compatible route** — it bills `reasoning_tokens`
but streams no `reasoning` channel — a **provider-side passthrough gap for this
new model**, proven because `zai-org/glm-5.1:thinking` surfaces its trace on the
identical route and nano-gpt's own web UI shows Inkling's trace. Chris pinged
Milan (nano-gpt) 2026-07-16; a fix is expected within days. **(2) A general
`reasoningTraceHidden` capability**: when an offering reasons but no trace
surfaces, the stream engine synthesises a terminal `(hidden reasoning, n tokens)`
marker (above a 100-token floor; nothing on a trivial "hi" or a failed turn)
rather than an empty bubble — Inkling is the sole consumer today. **When nano-gpt
wires the passthrough, drop the flag** (the suite's `reasoning-hidden-billed`
assertion fails the day a trace appears, self-signalling the flip). Grok 4.5 was
expected to qualify but a live probe shows it *does* surface a summary — **not** a
hidden case, no flag. **(3) A new `Uncensored?` badge** makes the `unknown`
freedom state visible in the picker (muted slate, axis in the visible label for
touch), so an unassessed model no longer reads as a positive all-clear.
**Freedom deferred**: Inkling's `freedomOriented` is `null` (US model, leaky-but-
present guardrails per its own card) — we await **Lex's safetymaxxed bench** (once
Inkling reaches OpenRouter) rather than guess. **Recorded quirk**: Inkling is
tool-eager — offered `generate_image` *and* asked to describe an image it fires
the tool; the suite's vision run drops the tool to isolate the input pipe.
**Larissa:** not her path (catalogue + adapters; no crypto/auth/sync/proxy).
**Laura:** spec-pass (two hard defects fixed — axis-in-label, `Unrated` dropped)
+ pre-squash **PASS**, one soft finding (`Uncensored?` residual-reassurance,
consciously arbitrated — watch Ksena). Gates: live suite 2026-07-16
(`run-inkling-suite.ts`) core **22/22** + vision **4/4** (tools-free); `pnpm
typecheck --force` **14/14**; Biome clean; vitest = the 8 Node-localStorage
baseline + one stream-manager load-flake (passes isolated), **no regression**.
Full write-up: [[models/inkling]]; design + Laura passes:
[[../superpowers/specs/2026-07-16-inkling-ux]]. Device-verification steps for
Chris are in the spec's Manual-verification section. **Restart the dev stack
before testing** (Vite HMR ignores `packages/*`).

**Prior — 2026-07-15 (later) — GROK 4.5 CURATED ON xAI-DIRECT +
OPENROUTER, AND ITS FAKED REASONING-OFF FIXED — on `master` (`605e9ff2`,
fast-forwarded from `feat/grok-4.5`, which is now removed), NOT pushed — Chris
pushes after his device check.** xAI cleared Grok 4.5 for the EU today, the sole blocker
recorded in [[models/grok-4.5]]; both remaining routes are now onboarded. The
curation found more than it went looking for: **Grok 4.5 reasoning is MANDATORY
on every route**, and the providers differ only in how honestly they say so —
OpenRouter answers `{enabled:false}` with HTTP 400 ("Reasoning is mandatory for
this endpoint"), xAI-direct rejects `reasoning_effort: 'none'` with 400 (and
silently ignores the unified off object), while **nano-gpt accepts the off,
hides the trace, reports `reasoning_tokens: 0` and bills the user for the
reasoning anyway** (a one-token answer `7` cost 198 completion tokens). The
2026-07-09 curation believed that fabricated counter and **shipped a toggle
whose off position was a fiction**; the conversation-suite could not catch it,
because its `reasoning-absent` assertion passes against a merely *hidden* trace
— it validates the channel, not the billing. Cross-route comparison caught it.
**What landed (one unit, `packages/llm-unified` only):** xAI-direct `grok-4.5`
+ OpenRouter `x-ai/grok-4.5` as `steps` low/medium/high with **`offStep: null`**
(the contract that stops either adapter emitting an off); OpenRouter enforces
**ZDR** on the wire (verified live: HTTP 200, `provider: "xAI"`) and stays the
privacy route for the family. **nano-gpt corrected `toggle` → `fixed-on`** —
which matters beyond honesty: the cockpit emits no intent for `fixed-on` and
`buildWire` then defaults to `{enabled:false}`, so without the new guard the
corrected offering would have sent exactly the off upstream refuses. **Context
1M → 500k** on nano-gpt (xAI's own `/models` *and* OpenRouter both report
`context_length: 500000`; the 1M was an assumption mirrored from 4.3, overstating
the ceiling twofold — Chris: the 500k is deliberate, 4.5 is internally "V9", ~1.5T,
and window size acts multiplicatively on compute). Both adapters now derive
whether an off may reach the wire **from the offering's own control**, so the
offering stays the single source of truth; every existing offering is unchanged
(none was previously `fixed-on` on the OpenRouter adapter). **No user-client
change and none needed** — the cockpit already renders a lit *disabled* "On"
chip for `fixed-on` and omits the Off chip when `offStep` is null, and reasoning
state is derived per offering, never restored, so no stale "off" survives.
**Not a Larissa path** (catalogue + adapters; no crypto/auth/sync/proxy). **No
Laura** (no user-reachable flow added; the fake Off chip disappearing *is* the
fix). Gates: live suite 2026-07-15 serial with the production adapters —
`xai:grok-4.5` core **33/33** + vision **4/4**, `openrouter:x-ai/grok-4.5 (ZDR)`
core **33/33** + vision **4/4**, `nano-gpt:x-ai/grok-4.5` core **11/11** +
vision **4/4**, plus a `grok-4.3` regression **22/22** (an earlier run hit the
known write-as-text nondeterminism and passed on re-run); `pnpm typecheck
--force` **14/14** (0 cached); `pnpm build` **9/9**; llm-unified `bun test`
**439/439**; Biome clean. Full write-up incl. the "never trust a provider's
`reasoning_tokens: 0`" lesson: [[models/grok-4.5]]. **Chris device-verified all
three providers 2026-07-15 and ships it the same day** — only the push is
outstanding.

**Prior — 2026-07-15 — BACKGROUND-WORKER MODELS SHIPPED — merged as
PR #30 (`099c0e10`) and released as `v0.2.3`.** *(Corrected 2026-07-15: this
entry claimed "NOT squashed to master — Chris reviews/merges". He has since done
both; the tag sits on the merge commit, which carries no `[skip ci]`, and
`Docker Build & Push` is green on it.)* Some models (the
DeepSeek family) reason and then stop, producing no final answer — merely
annoying in interactive chat (the user regenerates) but silently destructive
for the unattended **background chores** (title generation, memory pipeline,
compaction), which have no user in the loop. A persona on DeepSeek quietly gets
no titles, no memory, no compaction. Fix (a conscious, Chris-approved omakase
deviation — a working app beats a purist single model): personas gain an
**optional "background helper"** model that runs the chores while the persona's
own model stays in the conversation. **Four parts, one PR:** **(1)** a per-model
`unsuitableAsBackgroundWorker?` flag on `CanonicalModel` (+ Valibot schema +
`isUnsuitableAsBackgroundWorker` predicate), set on the three DeepSeek
canonicals — `packages/llm-unified`, the one non-user-client surface. **(2)** an
optional helper slot on the persona (four new **non-indexed** `PersonaRow`
fields → **no Dexie bump**; personas seal whole, so they sync by default), a
second `ModelSlotPicker` beneath the main model in the hub, filtered by a new
`'background-worker'` picker mode that drops flagged canonicals and any offering
resolving to *restricted* freedom (keeps `'free'`+`'unknown'` — Chris's call:
only proven censorship excluded), plus a flagged-main-model **warning** that
points *down* to the helper (never "change your main model") and clears once a
helper is picked. **(3)** a shared `resolveBackgroundOffering` (helper when set +
reachable, else the persona's own model — **silent fallback**, a chore never
raises an alarm) threaded through every chore seam (auto title/memory/compaction
via `resolvePersonaContext`→`stream-manager`, manual memory + manual compaction);
compaction summarises on the helper but keeps the **interactive** model's context
window via a new `windowOffering`. **(4)** an opt-in per-persona greeting toggle
("let the helper write the greeting"), disabled-with-reason (precedence
roleplay-off → greeting-off → no-helper). Built spec→**Laura spec-pass** (1 HARD
— the warning misdirected toward changing the main model — + 5 soft, all
folded)→TDD→**Laura pre-squash CLEAR** (no hard defects; 2 non-blocking softs: a
"Models" pairing eyebrow deferred to a defined design language, and the
project-wide disabled-reason-on-touch pattern — neither feature-specific). **Not
a Larissa path** (client-only; the llm-unified change is catalogue metadata, no
crypto/auth/sync/proxy). Gates: `pnpm typecheck --force` **14/14**; `pnpm build`
**9/9**; llm-unified `bun test` **425/425**; full user-client vitest **3047
pass / 1 env** (a `sync/doorbell` parallel-load timing flake, passes isolated
9/9 — unrelated, no sync code touched); Biome clean on all changed files. New
pure helpers `lib/persona-hub.ts` (`showBackgroundHelperWarning`,
`greetingHelperGate`) + `data/resolve-background-offering.ts`, unit-tested. Spec:
[[../superpowers/specs/2026-07-15-background-worker-models-design]].
**~~Next~~ — merged and shipped;** the spec-§7 device verification (persona on
DeepSeek → warning shows + no titles/memory; pick a reliable helper → warning
clears, titles + memory run on the helper while the reply still streams from
DeepSeek; helper picker offers no DeepSeek/Censored entry; greeting toggle only
enables with a helper set; delete the helper's provider → chores silently fall
back) is Chris's to confirm on the shipped build, no longer a merge gate.

**Prior — 2026-07-14 — MEMORY-CONSOLIDATION ROBUSTNESS LANDED
(squashed to `master` as `78ca7afd`, NOT pushed — Chris pushes after his device
verification).** Field report (Sara & Soren, v0.1.4): "Consolidate now" failed
persistently with a generic "That didn't work.", leaving a ~24 h memory gap.
Root causes: the one-shot library's 30 s default is too short for whole-body
regeneration, dreaming ran the entire backlog in one call, and failures
surfaced no honest state. **What landed (client-only, no Dexie/schema change, no
server, no `packages/*`):** long-output timeouts threaded into the memory +
compaction one-shot calls (extraction 60 s, dreaming/compaction 180 s);
**dreaming now self-drains the committed backlog in slices of the oldest
`DREAM_BATCH_SIZE` (40)**, checkpointing saveBody+archive per slice so a
mid-drain failure loses nothing (a typed `MemoryInvalidOutputError` replaces the
silent invalid-output return); `archiveCommitted` gains an explicit id-list
form; the **extraction cursor is held when the uncommitted cap drops fresh
entries** (re-extract, never lose); the **memory-injection budget fills
newest-first per group** (emitted chronologically) so a large backlog degrades
to "oldest out of context", never "yesterday forgotten"; manual memory actions
take the **same per-persona mutex as the background pipeline** (calm busy toast
when held), **classify failures into honest reassuring copy** (timeout /
upstream-busy / invalid-output / no-credentials / failed), count partial
progress, and refresh the committed list per slice + on the error path so the
true remainder always shows; the memory page renders that copy with a
**precedence-pinned Retry** (copy and button always name the same action) and a
long-run pending sub-line. Built spec→**Laura spec-pass** (2 HARD + 4 soft
folded)→plan→**subagent-driven (8 TDD tasks, per-task spec+quality review, the
two load-bearing ones reviewed on opus)**→**whole-branch opus review READY TO
MERGE** (2 Minors folded: assembly JSDoc accuracy + a background
invalid-output resilience test with the mutex-release assertion)→**Laura
pre-squash NO HARD DEFECTS** (3 softs; the `no-credentials`→step-up reachability
soft deferred to [[insights/ux-deferrals]], canonical home
[[insights/follow-ups-index]] at the next hygiene pass). **Not a Larissa path**
(client-only; no crypto/auth/sync/proxy). Gates on the squash: `pnpm typecheck
--force` **14/14** (0 cached); full user-client vitest at the **8**
Node-localStorage baseline (+1 known stream-manager parallel-load flake, passes
38/38 isolated); `pnpm build` **9/9**; Biome clean. Spec/plan:
[[../superpowers/specs/2026-07-14-memory-consolidation-robustness-design]],
[[../superpowers/plans/2026-07-14-memory-consolidation-robustness]]. Branch
`feat/memory-consolidation-robustness` kept until Chris pushes. **Next:** Chris
device-verifies (spec §7: seed a large committed backlog, model via nano-gpt →
"Consolidate now" ticks the committed count down per slice with the pending
sub-line visible, section empties, body updates, no error; kill the network
mid-drain → error names the provider problem and the committed list immediately
shows the true remainder, Retry continues; recent memories survive in context
when the backlog exceeds the injection budget; slow-model compaction shows no
30 s abort; "Learn from this chat" during a background run → calm busy toast, no
duplicate entries), then pushes.

Prior landing — 2026-07-13 — **THREE FIELD-TEST FIXES LANDED (squashed to
`master`, NOT pushed — Chris pushes after device verification):**
**(1) `e71db547` — a server 429 is no longer mislabelled "Server unreachable".**
The linked-login classifier collapsed every non-401 (429 included) into
`unreachable`, so hitting the login rate limit (10/15 min per username) flipped
the badge to a lie while the backend was healthy. New `rate_limited` ServerOutcome
+ `server_rate_limited` connectivity state: engine paused like offline (no storm,
self-heals on the next `/config` probe), but the badge reads "Server busy" and
`change-passphrase` gains a matching honest-copy variant. Larissa clean, Laura's
one hard copy-lie fix applied.
**(2) `e5977d65` — the operator's suggested username now reaches the join field.**
It was dead code (`invitation_confirm` never set); now `buildJoinQrUrl` carries it
as a `u` param and `parseJoinUrl` → `invitation_input` → confirm pre-fills the
editable field (with a provenance cue). Manual code entry carries no suggestion.
Larissa clean, Laura clean.
**(3) `845b96b1` — the badge now shows the concrete rate-limit wait.** The
sliding-window Lua computes the real seconds-to-free, `applyLoginRateLimit`
throws it as `retryAfterSeconds`, errorEnvelope emits `Retry-After` + CORS
exposes it; the badge framing derives "resume on their own in about 2 minutes"
from a stale-proof `retryAt`. Side-effect: this also lights up the concrete
path in `recovery-copy.ts` (it read the hint but never received one). Larissa
clean (Lua atomic/race-free), Laura no hard defects.
**(3b) `d94a757a` — wait-time phrasing unified** across the badge and both
recovery gates via one shared `formatWaitPhrase` (`lib/wait-time.ts`): rounds up,
seconds below a minute, exact-minute values unchanged. Closes Laura's convergence
soft note (Chris's call, done). *INFO (open):* client could drop RESERVED
suggested names at pre-fill; badge panel is not a live countdown (deliberate).
All four fixes TDD, typecheck 14/14, Biome clean.

Prior landing — **PRE-GO-LIVE FIX BUNDLE: six units
squashed to `master` (A→F), NOT pushed — Chris pushes after his device
verification.** Executed subagent-driven (13 TDD tasks + a Laura-driven Unit-A
fix wave, per-task spec+quality review, whole-branch opus review READY TO
SQUASH). The client-side units (B, D, E, F; A spans auth-service + client):
**Unit A** (`84d3f7dd`) — join QR codes now point at the client origin via a
shared `buildJoinQrUrl` helper + optional `APP_PUBLIC_URL`, and a new **public
`/join` chooser route** (two-gold `NavTile`s, seeds the onboarding store like the
`kind_mismatch` handoff → flow root, never `/confirm`; no wipe path);
`parseJoinUrl` accepts both the new client-origin form and the legacy form (paste
now normalises lowercase codes). **Unit B** (`b4a4944b`) — sync robustness:
`setAttention` tamper-alarm guard, empty-account "Synced" status fix, a per-cycle
stage-1 blind-id memo. **Unit C** (`6b143299`) — vector tombstones server-side on
document/library delete (excluded from the user-facing tombstone tally).
**Unit D** (`cf5b3f77`) — recovery error surfaces: onboarding unknown-username
(fatal) / malformed-key (inline) / honest 429, and flow-R "Re-enter recovery key"
back affordance + status disambiguation. **Unit E** (`cd0a3935`) — a typed
`ProxyUnavailableError` (llm-unified) drives a constructive toast + "Open Server
linking" footer button. **Unit F** (`16890861`) — a settings normaliser clears the
orphaned relay secret. **No Dexie bump** anywhere (all touched fields non-indexed).
**Audits:** Larissa CLEAR on Unit A (auth-service) + courtesy CLEAR on B+C
(tamper guard monotone, tombstone keys blind-id-only, memo MK-scoping safe, no new
plaintext); Laura **no hard defects** on A/D/E (softs are Chris-arbitrated taste —
see the fix-bundle report). Gates on `master` post-squash: `pnpm typecheck
--force` **14/14** (0 cached); full user-client vitest **2967 pass / 9
environmental** (8 Node-localStorage + 1 stream-manager parallel-load flake,
isolated 42/42 — confirmed via the localStorage error text, not code); `pnpm
build` **9/9**; llm-unified `bun test` **421/421**; Biome clean. **Post-audit
refinements (Chris-approved, 2026-07-13; squashes `1da337f2` + `b5b1ee21`):** two
Laura softs implemented on his call — onboarding recovery now surfaces
unknown-username + the 429 rate-limit **inline/non-fatal** (inputs preserved,
matching the login surface; genuinely-terminal fatals stay fatal), and the
relay-cut footer shows a calm "Retry will work once your account is linked." hint
**without** disabling Retry (works-after-link preserved). Code review + Laura
confirm: no defects; post-refinement master gates re-run green (typecheck 14/14,
build 9/9, the two touched test files 10/10). **Two more Chris-approved copy
fixes** (squashes `37d51609` + `4f84cd93`): the local-account-`conflict` recovery
fatal now offers "Back to onboarding" (routes to the real exit; retryable fatals
keep "Try again"), and `rateLimitMessage` was extracted to one shared
`lib/recovery-copy.ts` so login shows the same honest `Retry-After`-derived
wait-time as onboarding (plural glitch fixed, orphaned static copy removed). Code
review Approved; typecheck 14/14, the three touched test files 18/18, build 9/9.
Spec/plan:
[[../superpowers/specs/2026-07-13-pre-golive-fix-bundle-design]],
[[../superpowers/plans/2026-07-13-pre-golive-fix-bundle]]. Branch
`fix/pre-golive-bundle` kept until Chris pushes. **Next:** Chris device-verifies
(spec §9: system-camera + in-app scans of both QR forms → `/join` chooser →
prefilled flow; recovery typo/unknown-username copy; flow-R back; relay-cut
footer; empty-account "Synced"; delete a many-chunk document on device 1 → device
2 removes it with no "items removed" alarm and no hang) + the non-code checklist
(one real xAI/wafer proxy send), then pushes.

**Earlier — 2026-07-12 — ONBOARDING MATRIX REBUILT IN THE DESIGN
LANGUAGE, SQUASHED TO MASTER (`448861f`). NOT pushed (Chris pushes); awaiting
Chris's device-verify.**
The onboarding intent surface (`routes/onboarding/matrix.tsx`) — the first screen
a visitor with no local session sees — was one of the last **pre-makeover**
screens (rigid 2×2 grid, unstyled placeholder cells, no heading/brand/icons).
Rebuilt in the makeover language: a `Welcome` eyebrow over the `Chatsundere ✦`
wordmark (reused `brand-logo-text`/`-twinkle`), then **four standard-height
`NavTile`s vertically centred** on the screen (`justify-center`, no scrolling at
380 px). The two account-backed paths — **I have an invitation** and **Link this
device to my account** — share the **gold** priority overlay (a conscious
**two-gold** deviation; both are the fully-featured outcome — Chris-authored).
**Use a recovery key** is pink; **Just this device** is purple at **full
opacity** — its "lesser" read is carried by **hierarchy** (last position), never
dimming (in this design language opacity means `disabled`). Icons: `Ticket` /
`MonitorSmartphone` (the PC+phone "first-choice combo") / `KeyRound` / `CloudOff`.
**No `NavTile` change** — standard primitive at its normal size. Built
spec→**Laura spec-pass** (**1 HARD** — the local tile's ~0.7 dim reused the
disabled opacity vocabulary — **resolved before build** by dropping the dim; 4
soft, `CloudOff`+two-gold Chris-arbitrated, `Welcome`-eyebrow adopted)→build→
**Laura pre-squash CLEAN**. **Device-review correction folded:** the first cut
stretched tiles to fill the viewport (`flex-grow` 3:3:2:2) → read as oversized
blobs + scrolled; Chris's call gave them normal menu height, centred (the `grow`
prop was removed entirely). Not a Larissa path. Gates (final): `pnpm typecheck`
**0**; full user-client vitest **2931 pass** (clean run, all 546 files); `pnpm
build` **9/9**; Biome clean on changed files. Deviations logged in
[[insights/ux-deferrals]]. Spec:
[[../superpowers/specs/2026-07-12-onboarding-matrix-makeover-design]]. Branch
`feat/onboarding-makeover` kept until Chris pushes. **Next:** Chris
device-verifies (spec §8: fresh client → four standard-height tiles centred, no
scroll at 380 px; gold pair / pink / full-opacity purple; each tile enters its
existing flow), then pushes for the v0.2.0 release.

**Earlier — 2026-07-08 — OPTIONAL PASSWORD ENCRYPTION FOR TRANSFER PACKS
SQUASHED TO MASTER (`b7211524`). NOT pushed (Chris pushes after device-verify).**
Field-user request: encrypt persona/knowledge-library exports under a freely chosen
password. Built as a thin **outer shell** around the existing transfer packs —
`writePersonaPack`/`writeKnowledgePack` untouched; the plaintext gzip-tar is sealed
(`Argon2id → HKDF → AES-256-GCM` + house integrity HMAC, new `packages/crypto/src/export/`
flow) and wrapped in the **same** gzip-tar envelope with a `chatsundere/encrypted`
manifest carrying the KDF params. **Off by default on both surfaces** (one-tap plaintext
path byte-unchanged); a shared `EncryptExportSection` (checkbox → password + confirm +
no-recovery notice) sits in the persona `ExportOverlay` and a new `LibraryExportOverlay`.
Import detects the format, prompts via `DecryptPromptOverlay`, decrypts to the inner
pack, then **recurses into the existing import path** — so id-remap/collision logic is
untouched; wrong password/tamper both surface as a constructive "didn't work, or the
file is damaged" with the typed password preserved (no dead-end). **Backward-compat
(hard):** v0.1.3 plaintext packs import unchanged (encryption metadata lives only on the
encrypted manifest); pinned by test + manual step. Standalone password, never
account-bound (import runs on a device with no account). KDF params **bounded before
derivation** (512 MiB ceiling) so a hostile container can't force a huge allocation.
Built spec→plan→**subagent-driven (8 TDD tasks, per-task spec+quality review)**→
**whole-branch opus review "Ready to merge"**→**Larissa CLEAR TO SQUASH** (crypto path;
no Crit/High — encrypt-then-MAC, AAD binds version+format, no wrong-password/tamper
oracle, zero-knowledge untouched)→**Laura NO HARD DEFECTS** (4 soft, deferred). One
post-audit fix wave folded (KDF ceiling 1GiB→512MiB, broadened wrong-password copy,
+tamper-nonce/salt tests, JSDoc, `useId()`). Gates on master post-squash:
`pnpm typecheck --force` **14/14** (0 cached); crypto `bun test` **8/8** export (207
total); user-client transfer/export/component **508/508**. Spec/plan:
[[../superpowers/specs/2026-07-08-encrypted-export-design]],
[[../superpowers/plans/2026-07-08-encrypted-export]]. Branch `feat/encrypted-export`
kept until Chris pushes. **Deferred follow-ups** (non-blocking): `useEncryptedImport`
hook to dedup the two import hosts; Valibot-validate the encrypted manifest; fold
`algoVersion` into the AAD when a v2 scheme lands; bounded gzip-inflate on the *shared*
pack-import decompressor (pre-existing gzip-bomb surface); remaining Laura soft
(mismatch-reason placement parity across the two export overlays). **Follow-up landed
(`a086db1e`):** a show-password reveal toggle on the import `DecryptPromptOverlay` (the
import has no confirmation field, so a typo is the whole failure — Laura soft, Chris
approved). **Next:** Chris device-verifies (spec §10: encrypted persona+library export →
import on a fresh client; wrong password stays constructive; a real v0.1.3 export imports
with no prompt), then pushes.

**Earlier — 2026-07-06 — PROVIDER ROWS UNIQUE PER TEMPLATE (duplicate-provider fix).**
Landed on master as one squash (`fc8b3f4b`), **awaiting Chris's device-verify + push**
(manual steps in [`superpowers/specs/2026-07-06-provider-key-uniqueness-design.md`](../superpowers/specs/2026-07-06-provider-key-uniqueness-design.md) §10).
Root cause of the "two `nano-gpt` rows on one primary-admin" report (2026-07-06): cross-device
convergence — each device minted its own `uuidv7()` provider id, so the sync engine (which keys
providers by `row.id`) never deduped them. Fix: a provider row's `id` value **is** its
`templateId` (Dexie keyPath unchanged), so identical ids across devices merge under one blindId
automatically; a new `keySlot` field decouples the API-key seal AAD from `id` (no re-seal, no MK
in the migration); a Dexie **v35** data migration dedups (enabled > newest `updatedAt` > id),
rekeys `id`→`templateId`, and **remaps `persona.providerId`** back-references (a CRITICAL the
whole-branch review caught — else every pre-existing persona would break). Built subagent-driven
(4 tasks, per-task + whole-branch review); **Larissa CLEAR** (one MEDIUM cache/DB seal-slot race
fixed via a single `keySlot` source). Also this session: `reset-dev-auth.sh` now wipes `sync_db`
+ MinIO blobs (it stranded orphan accounts before — 3 found live), and those orphans were purged
from the dev store.
> **Follow-up (Minor, non-blocking):** no test pins a genuine `keySlot`-divergence scenario
> (migrated row with `keySlot = legacy-uuid` then an in-place upsert) — add one if the provider
> write path is touched again. Optional: a light Laura UX pass was not run (pure internals — no
> user-reachable flow changed).

> **Status correction (2026-06-30):** every "NOT pushed / awaiting Chris's
> device-verify" note in the entries below is **superseded** — all of this work
> is **device-verified, pushed, and live at `v0.1.3`**. The client side is
> feature-complete (only **projects** deliberately deferred). The active
> workstream is now the **backend** — see [[STATUS-BACKEND]] and
> `BACKEND-ANALYSIS-cors-proxy-and-sync.md`. The detailed entries below are
> retained as accurate landing history pending migration to the changelog.

**Last updated:** 2026-06-30 — **NATIVE CHATSUNDERE TRANSFER (export/import)
COMPLETE, rebased onto master on top of the deployed v0.1.2 line (chat-usability
+ model-debugger). Import now lands in the new persona **hub**
(`routes/app/persona/hub.tsx`, post-makeover); export is wired into the hub's
`Export persona` action. Device-verified, pushed, live at `v0.1.3`.**
The native, **create-new-only** export/import of a persona (its chats +
**memory**) and a knowledge **library**, in Chatsundere's own `.tar.gz` format —
deliberately separate from the Chatsune *bridge* (which stays the Tier-A
stop-gap). Two packs: `chatsundere/persona` (3 export switches — **Memory ON ·
Artefacts ON · Images OFF**, honest-labelled; avatar always travels) and
`chatsundere/knowledge` (library + documents + **adopted vectors**). Import is
**100% deterministic, never merges** (Chris's call — a merge is a
non-deterministic black box that leaves broken personas behind; sync comes with
the backend): every id is freshly minted, every reference (incl. nested
`contentBlocks.pillId` + pill-payload artefact refs + compaction/extraction
cursors) remapped, name-collision is an **explanatory non-blocking** warning.
**Live bindings degrade, never block** (provider→`modelRef`; MCP/library
bindings dropped — cheap to re-add per Chris's "≤2 MCP servers" field data;
mindspace→default). **Secrets never leave the device** (no `ProviderRow`/
`apiKey`/`EncryptedBlob` in any archive — whole-archive scan test). **Library
vectors**: exported (497 B/chunk, tiny) + a `codecVersion`/`modelId`/`dim` stamp
→ **adopt instantly when compatible, auto-re-embed on a model/codec change**
(pure `resolveVectorStrategy`). Import lands a persona in its **hub** (Laura
HARD-1) with a calm **post-import note** (pick a model / bindings don't
transfer). Export is a **transient overlay** off the hub's `Export persona`
action, not a surface (a begin→end operation gets no room). New infra: a browser
**tar writer** (counterpart to the existing `untar`). **No Dexie/schema change.**
Built spec→**Laura spec-pass** (HARD-1 + softs folded)→plan→**subagent-driven**
(12 tasks, per-task spec+quality review). The **opus whole-branch review caught a
CRITICAL** every per-task review missed — `contentBlocks[].pillId` was not
remapped, so **all pills would silently vanish** from imported messages (the
round-trip test only used text+reasoning) — plus 2 Important (pill-payload
artefact refs; image-artefact `thumbBlob` `{}`-poison); **all fixed + locked with
a pill/artefact round-trip regression test**, re-reviewed **merge-ready**. Not a
Larissa path (client-only; no `packages/crypto`/auth/sync/proxy change). Gates
(post-rebase, on the v0.1.2 base): `pnpm typecheck --force` **14/14** (0 cached;
needed a `llm-unified` rebuild — stale `dist/` masked the model-debugger
exports); full user-client vitest at the **8 Node-localStorage/lazy baseline**
(2134 pass). Specs/plans:
[[../superpowers/specs/2026-06-29-chatsundere-transfer-design]],
[[../superpowers/plans/2026-06-29-chatsundere-transfer]]. **Deferred follow-up
minors** (non-blocking, for a later pass): double archive-read on file-pick +
`untar`-all-for-manifest; source-name `unknown`-narrowing duplicated across the
two import hosts; tar-writer comment "space-padded"→"zero-padded"; a couple of
test-ergonomics nits. **Next:** Chris device-verifies (spec §9 + plan "Manual
verification": export Fable images-off → import on fresh client → history +
reasoning + memory + avatar present, model prompts, **pills/tool-calls survive**;
library export → import **adopts instantly, no spinner**; collision warning
non-blocking), then pushes. Then the **emoji shower** (Chris's parallel
spec/worktree) + the deferred chat/persona-editor knowledge sub-surfaces.

**Earlier (2026-06-28) — CHAT USABILITY PASS — BOTH SLICES SQUASHED
TO MASTER (Slice A chrome `b5c16ee`, Slice B cockpit pages `cde9871`). NOT
pushed (Chris pushes); awaiting Chris's device-verify.**
The structural/bedienbarkeit pass on the **chat** (the last + densest makeover
surface). Built spec→**Laura spec-pass** (1 HARD + 8 soft, all folded)→2 plans→
**subagent-driven (12 tasks, per-task spec+quality review)**, then per-slice
**opus whole-branch + Laura pre-squash** before each squash.

**Slice A — chrome (`b5c16ee`).** **(1) Read-only chat topbar** (`routes/root.tsx`,
reading-chat branch only): the thin logo strip becomes a clear **exit** (Lucide
`ArrowLeft` + "Chatsundere" wordmark = one link → Entrance Hall `/app`), the
**persona avatar** (off-centre → `/app/persona/:id`), and a **plain-text chat
title** (right, truncating, non-interactive), all fed by a new **`chatHeader`**
field on `current-chat.store` published by `chat-page`. The chat-chrome predicate
is narrowed to the **exact** chat route via new exported **`isExactChatRoute`**
(Laura HARD) so the Slice-B sub-pages keep standard chrome; non-chat home-logo
destination preserved. **(2) Cockpit icons** → Lucide **Bookmark / Gem / Brain /
BookOpen** (Brain also on the memory page). **(3) Toasts** → top **full-width
banner**, global, off the cockpit; body `pointer-events:none` so the PageBar back
stays tappable. opus caught a real **reduced-motion regression** (a
`.cockpit-reject { animation: none }` killed its `onAnimationEnd` dismiss → fixed
via a motion-free 3s hold keyframe).

**Slice B — cockpit pages (`cde9871`).** The bookmarks / artefacts / knowledge
cockpit buttons become **full chat-scoped pages** (`/app/chat/:chatId/{bookmarks,
artefacts,knowledge}`) mirroring the memory page (PageScaffold, `?`-help, H1,
return-to-chat), **retiring** `TocSheet`/`ArtefactSheet`/`KnowledgeSheet` + their
dead CSS. **Bookmarks** = Pinned + In-this-chat (ToC); tapping a row jumps back
into the chat at that message (push nav, so system Back returns to the list, via
the existing `?focus` mechanism). **Artefacts** = `TreasuryRow` rows → Lightbox
(rename/delete there); persona derived via `useChat→usePersona` (opus caught a
`chatHeader`-cleared "—" regression). **Knowledge** = pure binding-toggle surface
(persona libs locked-on "from persona", others always-save), makeover-styled.
All four cockpit buttons now behave identically and are **disabled-with-reason on
a not-yet-created (lazy) chat** (Laura HARD — dropping the old gate would have let
them navigate to `/app/chat//…` → blank screen). Mental model: **cockpit pages =
"this chat", Entrance-Hall rooms = global**.

Not a Larissa path (client-only). Gates (both slices, on master): repo
`pnpm typecheck --force` **14/14**; full user-client vitest **2106 pass / 0 fail**
(400 files); `pnpm build` green; Biome clean. Spec/plans:
[[../superpowers/specs/2026-06-28-chat-usability-pass-design]],
[[../superpowers/plans/2026-06-28-chat-usability-A-chrome]],
[[../superpowers/plans/2026-06-28-chat-usability-B-cockpit-pages]]. Branches
`feat/chat-usability-chrome` + `feat/chat-usability-pages` kept until Chris
pushes. **Next:** Chris device-verifies (topbar exit/avatar/title; toast banner;
the four cockpit pages incl. lazy-chat disabled state + bookmarks jump-back), then
pushes. Then the chat's **visual fine-tuning** pass (the deliberately-deferred
polish: toast top-offset vs PageBar, persona-label suppression, etc.) + the
remaining deferred sub-surfaces (chat `DocumentPicker`, attach-picker Quick-Sheet).

**Follow-up landed (`f527dc5`):** the read-only topbar's persona avatar now
threads the chat as a `?return=` param, so the persona page's back control
returns straight to the chat (not My Circle) — Chris's wish; `feat/persona-back-to-chat`
kept until push.

**Earlier (2026-06-28) — MODEL DEBUGGER SQUASHED TO MASTER. NOT
pushed (Chris pushes); awaiting Chris's device-verify.**
A self-service diagnostic so non-technical users can capture a copyable, redacted
report when a model stream misbehaves (the trigger: a US iPhone/Safari user whose
Sonnet-4.6-via-nano-gpt stream breaks where Chris can't reproduce it). **Two
surfaces, one shared core.** (A) **`packages/llm-unified`** gains an optional
`StreamDiagnosticsSink` threaded through `streamCompletion`/`transport.ts` — fires
`onRequest`/`onResponse` with secrets **redacted at source** (request-header
**denylist**: `authorization`/`x-api-key`/`api-key`/`x-cors-proxy-api-key`/
`proxy-authorization`; response-header **allowlist**: `content-type`/
`content-encoding`/… so gzip-buffering & friends are visible). Optional → existing
streaming path byte-unchanged when absent. (B) **`lib/model-debug.ts`** (pure):
`createDiagnosticsCollector` (timeline from sink events + chunks, tool-call chunks
logged by name only), `buildEnvironmentSnapshot` (UA/platform/COI/online/TZ),
`formatReport` (sectioned plain text, title branched on kind), and
`runStreamingTest` — runs the **real** streaming path against a fixed
count-1-to-10 prompt with a 5 s stall watchdog (60 s timeout + Stop owned by the
caller's AbortController). (C) **Provider-page surface**: a gated **"Test a model"**
button (My Settings → AI Providers → ‹provider›) opens `ModelDebugOverlay`
(provider-scoped LLM picker → Run → `ModelDebugReport`: warm line, screenshot-clean
`<pre>`, "Copy report" + named clipboard fallback, "paste into your reply" line).
**Laura HARD D6**: disabled-with-**visible**-reason ("Save a key first" / "Set a
CORS proxy first") so a precondition never masquerades as a model failure. (D)
**Chat-failure surface**: the live stream stores a `chat-failure` report
**in-memory** (no Dexie) on failure — report-building runs **after** the
draft-incomplete recovery persistence so it can never block Retry/Discard; aborts
produce nothing. `StreamInterruptedFooter` gains a **quiet** "Show diagnostics"
text-link + **"Copy this before reloading"** perishable nudge (Laura D7), shown
**only when a report exists** (hidden-not-disabled, Laura's §8 ruling); the report's
partial reply is **labelled** as the user's content (Laura D8). Built
spec→Laura-spec-pass (1 HARD gating + softs folded)→plan→**subagent-driven (9
tasks, per-task spec+quality review)**. **opus** whole-branch: **merge-ready** —
traced every secret path, none reach `formatReport`/clipboard/localStorage; 5
cosmetic minors. **Laura** pre-squash: **no hard defects** — all six intents held
(D6 stronger than mandated via the visible reason), distressed-user path
find→run→copy has no dead-end; the convergent "report mis-titled Model Test on a
chat failure" + clipboard-fallback softs **folded**. Not a Larissa path (no
auth/sync/proxy-service, no `packages/crypto`); the `transport.ts` redaction was
flagged for and cleared in code review. Gates: `pnpm typecheck --force` **14/14**;
`pnpm build` **9/9**; full user-client vitest **2095 pass / 0 fail** (clean run —
the known stream-manager parallel-load flake passed this run); llm-unified
`bun test` **390 pass**; Biome clean on changed files. **One regression the gate
run caught & fixed**: `ModelDebugOverlay` computed `offerings.filter` on mount and
crashed 7 existing `SettingsProviderPage` tests on a definition mock with no
offerings → guarded `offerings ?? []`. Spec/plan:
[[../superpowers/specs/2026-06-28-model-debugger-design]],
[[../superpowers/plans/2026-06-28-model-debugger]]. **Next:** Chris device-verifies
(test a model per provider; force a real chat failure → Show diagnostics → copy;
confirm no key in the pasted report), then pushes. Then back to the **chat makeover**
(the last big surface). Branch `feat/model-debugger` kept until Chris pushes.

**Earlier (2026-06-27) — V0.1.0 EARLY-ALPHA SHIPPED & LIVE at
`app.chatsundere.me` 🎉 (squash `7aa46eb`; tag `v0.1.0` on the feature commit;
STATUS `0638076`). Pushed, tagged, deployed, device-confirmed by Chris.**
The first public early alpha ships as a self-contained **frontend Docker image**
to Chris's VPS via Traefik + a scoped Watchtower *(the auto-updater migrated from
Watchtower to a host-level WUD on 2026-07-16 — see STATUS-BACKEND / DEPLOYMENT.md
§5; the Watchtower mentions below are the historical 2026-06-27 record)* —
superseding the GitHub Pages
`/alpha/` path (`pages.yml` left as-is for the teaser; its `/alpha/` deploy is
now obsolete — a later cleanup). Three pieces. **(A) `apps/user-client/Dockerfile`
+ `nginx.conf` + root `.dockerignore`** — multi-stage, monorepo-aware (build
context = repo root), `pnpm install --ignore-scripts` (the root `prepare` →
`lefthook install` needs git, absent in alpine), build `packages/*`→`dist/`, then
**bake the embedding weights (int8 + q4f16) as a stable cached layer**; nginx
serves **COOP=same-origin + COEP=credentialless natively** → `crossOriginIsolated`
→ **multi-threaded ORT-WASM** with no service-worker hack. Model `REVISION`
pinned to HF commit `95c27414…` + `EXPECTED_SHA256` filled for all six files
(reproducible, integrity-checked). **(B) `.github/workflows/docker.yml` +
`version.txt`→0.1.0 + `infra/compose.alpha.yml`** — GHCR frontend job;
**`:latest` is tag-gated** (`enable=startsWith(ref,'refs/tags/v')`), so a master
push builds a `sha-…`-tagged image but does **not** move `:latest` → **Watchtower
deploys only on a conscious `v*.*.*` tag**, not every merge (deliberate deviation
from chatsune's branch-gated `:latest`). `compose.alpha.yml` is a dedicated,
secret-free, **committed** frontend + watchtower stack (Watchtower
**`scope=chatsundere`**, coexists with Chris's already-scoped secondcircuit
Watchtower); the secret-bearing backend `compose.prod.yml.example` is untouched,
and the new name sidesteps the `.gitignore` rule on `compose.prod.yml`. **(C)
CORS proxy hard-wired** (`CorsProxyBlock.tsx`, new `lib/cors-proxy.ts`,
`settings.ts` load-time coercion) — the URL is fixed to `cors-proxy.tidesson.net`
(overridable via `VITE_PROXY_URL`) and shown read-only; **users supply only the
access key** (Chris's Discord plan: share the proxy, one field not two).
`sealSecret`/MK consumed **verbatim → not a Larissa path**; **no Laura** (pure
simplification of a transitional advanced block, Chris-signed-off). **Verified:**
local `docker build` → run → curl confirms the isolation headers on `/`, SPA
routes, `/model/`, `/assets/`; `index.html` no-store; `application/wasm` on the
**threaded** ORT chunk; model + `/VERSION` served; `docker compose config` valid.
Gates: `pnpm typecheck` **14/14**; `pnpm build` **9/9**; full user-client vitest
**2082 pass / 0 fail**; Biome clean on changed files (pre-existing embeddings
`tokenizer.json` >1 MiB baseline unchanged, gitignored). Plan:
[[../superpowers/plans/2026-06-27-early-alpha-release-v0.1.0]]. **Shipped:** GHCR
package public, `v0.1.0` tagged + pushed, Watchtower pulled, live behind Traefik;
device-confirmed — the embedding model is served from `app.chatsundere.me/model/`
(not HuggingFace; `allowRemoteModels=false`) as a one-time browser-cached load,
embedding runs, the proxy block is key-only. **Process gotcha that bit us
(captured in memory `skip-ci-release-push-gotcha`):** the push ended on the
`[skip ci]` STATUS commit `0638076`, which skipped the whole push's CI — so the
tag was placed on the **feature** commit `7aa46eb` (no `[skip ci]`) to make
`docker.yml` run. For the next release, tag the feature commit, not the master
tip. **Next session:** the **chat makeover** (last + densest surface) + the
deferred attach-picker Quick-Sheet; Discord alpha-tester rollout (Chris shares
the proxy key).

**Earlier (2026-06-27) — MY CIRCLE + THE PERSONA EDITOR REBUILT IN
THE DESIGN LANGUAGE, SQUASHED TO MASTER (`c9a1250`). NOT pushed (Chris
pushes); awaiting Chris's device-verify.** Reviewed merge-ready (opus
whole-branch + Laura pre-squash, no hard defects). Per Chris's call the
squash bundled the parallel v0.1.0 early-alpha release-plan doc; the
`feat/my-circle-persona` checkpoint branch is fully contained in the squash
and safe to delete.
The ninth & tenth makeover surfaces — the pre-chat pair. **My Circle**
(`/app/circle`) goes from the `PersonaCard` grid + FAB to the makeover
**`PageScaffold` + `cs-row` list**: each persona a row (PersonaAvatar +
StreamingOrb leading, persona-colour/font name over tagline, NSFW `Badge` in
adult mode, and — uniquely for this list — a **visible Continue/New-Chat
button kept on every row** as the fast path to chat), the provider-missing
cue now **routing to Settings → AI Providers**, and a **divided
`OverflowMenu`** (New chat · New incognito [disabled] · Continue — separator —
Go to persona · Delete→`ConfirmDialog`). **Delete moved here, off the
editor.** The **persona editor** is split from one long accordion into: a
focused **create step** (`/app/persona/new`, name-only to create) → a
**Persona Hub** (`/app/persona/:id`: action row with **affirmative-only
gold**, always-save identity [avatar/name/tagline/model], an **8-tile
colour-clustered `NavTile` matrix** — pink Instructions/Roleplay · blue
Model-behaviour/Integrations · green Knowledge/Memory · purple
Font&Voice/Mindspace — Chatsune import-merge + disabled Export at the bottom,
**no delete**) → **eight always-save sub-pages** + the **reskinned memory
page** (PageScaffold chrome + the per-persona Remembering toggle folded in,
labelled **persona-global**). New primitive: **`OverflowMenu` separators**.
**Behaviour fix (Laura HARD): the greeting opener now fires only when
`roleplay && greetingEnabled`** — greeting is a roleplay sub-feature; runtime
gate in `chat-page.tsx`, `greetingInstructions` preserved, **no Dexie
migration** (Chris-signed-off). New pure **`lib/persona-hub.ts`** (validity +
tile-meta helpers). Retired `persona-editor.tsx` + `EditorTopbar` /
`EditorSticky` / `AccordionCard` / `PersonaCard` / `MemorySection` +
`.persona-card*` CSS (AvatarField / ContextWindowControl / defaultDraft
extracted to shared files first). **No Dexie/schema change.** Built spec→
**Laura spec-pass** (1 HARD greeting-orphan fixed via the runtime gate;
softs folded: affirmative-only gold + calm incomplete sentence,
persona-global memory label, provider-missing routing, concrete incognito
reason)→plan→**subagent-driven (15 tasks, per-task spec+quality review)**.
**opus** whole-branch: **merge-ready** (0 Critical/Important; 4 Minors logged
as follow-ups: `?return=` not threaded through sub-pages, import-toast dedup,
create cold-deep-link colour, no-op remove-avatar). **Laura** pre-squash:
**no hard defects** (all 7 spec-pass intents held; 3 softs, the `?return=`
papercut logged in [[insights/follow-ups-index]]). Not a Larissa path
(client-only). Gates: `pnpm typecheck --force` **14/14**; full user-client
vitest **2080 pass / 0 fail**; production build green; Biome clean (bar the
pre-existing embeddings `tokenizer.json`). Specs/plans:
[[../superpowers/specs/2026-06-27-my-circle-and-persona-editor-makeover-design]],
[[../superpowers/plans/2026-06-27-my-circle-and-persona-editor]]. **Next:**
land the branch (Chris's call re: the interleaved release-plan commits),
device-verify, then the **chat** makeover (the last + densest surface) + the
deferred attach-picker Quick-Sheet.

**Earlier (2026-06-27) — MY HISTORY REBUILT IN THE DESIGN
LANGUAGE, SQUASHED TO MASTER (`d5721cb`). NOT pushed (Chris pushes);
awaiting Chris's device-verify.**
The eighth makeover surface. `/app/history` goes from the pre-makeover
`EditorTopbar` + bespoke `.history-*`/`.bookmark-*` chrome to the makeover
**`PageScaffold`/`PageBar`** + **`cs-segmented`** tabs + the **`cs-row`** list,
across **both tabs** (Chats and Bookmarks). **Chat rows**: `PersonaAvatar`
leading (the `StreamingOrb` pinned to its corner), a **1px-smaller title**
(`cs-row-title[data-compact]`) in the persona colour over `persona · age`, an
**NSFW `Badge`** gated on **`persona.adultPersona`** (renders in adult mode only —
SFW filters adult personas out upstream), and an **`OverflowMenu`** carrying the
four actions Chris asked for behind `⋯`: **Rename** (inline), **New chat with this
persona**, **Go to persona** (via `?return=` URL-encoded back to the *filtered*
History — Laura SOFT-1), **Delete** (destructive → `ConfirmDialog` with the lazy
`useChatArtefactCount` warning, replacing the old inline tray). Row-body tap still
opens the chat. **Bookmarks**: avatar-led group headers, a **visible remove-star**
+ rename housed in a per-entry `⋯` (Chris's call: star visible, rename in the
menu); the **empty state moved to the route** (distinguishing *no bookmarks yet*
from *no bookmarks match your filter*). Restyled the **persona filter dropdown** to
the `cs-*` tokens; new pure **`historyCountLabel`** (empty / `N chats` / `N of M`)
mirroring Treasury; **Clear-filter** CTAs on the filtered-empty states (Laura
SOFT-5). **`HistoryRowRenameInput`** gained an opt-out **`sanitise`** flag (default
true keeps chat-rename byte-equivalent; bookmarks opt out to preserve full
80-char labels — a regression the quality review caught) + optional `maxLength`.
**`PersonaAvatar`** gained `role="img"` + an `aria-label` on its monogram branch.
Retired `HistoryRowConfirmTray` + the dead `.history-*`/`.bookmark-*` CSS;
**`.toc-entry-*` kept** (owned by the chat ToC `TocSheet`). **No Dexie/schema
change.** Built spec→**Laura spec-pass** (no hard defects; SOFT-1 `?return=` +
SOFT-5 Clear-filter folded as build mandates; SOFT-3 380px crowding a build
watch)→plan→**subagent-driven** (7 tasks, per-task spec+quality review; folded:
restored a streaming-orb test + class-ified the rename cursor, the bookmark
label-sanitise opt-out, Clear-filter test coverage; **a Task-7 over-fix that
reverted the bookmark `⋯` design to satisfy a *pre-existing* stale component test
was caught and reverted** — the approved star+`⋯` design restored, the stale test
updated). **opus** whole-branch review: **merge-ready** (2 advisory minors folded:
`role="img"`, dead `data-role` dropped). **Laura** pre-squash: **no hard defects**
— her SOFT-3 cleared (the title *wraps*, never truncates; the NSFW Badge is
non-interactive so no `⋯` collision); 4 softs deferred, two of them
**Chris-arbitrated ship-as-is** (the generic "Clear filter" copy; the "All"→
persona narrowing on Go-to-persona return), two folded into the **design-language
tap-target sweep** (the shared 32px `⋯` trigger + adjacent star/`⋯` targets — a
cross-surface call, not a My-History fix). Not a Larissa path (client-only).
Gates: `pnpm typecheck --force` **14/14** on master post-squash; full user-client
vitest **2046 pass** (clean run); production build **9/9**; Biome clean.
Specs/plans: [[../superpowers/specs/2026-06-27-my-history-makeover-design]],
[[../superpowers/plans/2026-06-27-my-history]].
**Follow-up landed (`00fe551`):** list-surface chrome now **pins** — a new opt-in
**`stickyHeader`** slot on `PageScaffold` keeps the PageBar + tabs/search/filter/
count fixed as one frosted `.cs-page-chrome` block so **only the list scrolls**
(applied to My History *and* My Treasury; document-scroll preserved for mobile
URL-bar collapse; backward-compatible — every page without `stickyHeader` is
byte-identical). It is a **reusable list-surface primitive** the chat makeover and
future list rooms should adopt. The merged `feat/my-history` + `feat/my-treasury`
checkpoint branches were removed during cleanup (their squashes `d5721cb` /
`7f0ea7a` are on master). **Next:** Chris device-verifies My History + My Treasury
(incl. the only-the-list-scrolls feel), then **My Circle + the persona page**
(the pre-chat pair, next context window), then the **chat** (last + densest) +
the deferred sub-surfaces (chat `DocumentPicker`, persona-editor
`KnowledgeSection`, the attach-picker Quick-Sheet).

**Earlier (2026-06-27) — MY TREASURY REBUILT IN THE DESIGN
LANGUAGE, SQUASHED TO MASTER (`7f0ea7a`). NOT pushed (Chris pushes);
awaiting Chris's device-verify.**
The seventh makeover surface. The Treasury room (`/app/treasury`, the global
view over all chat-owned artefacts) goes from the pre-makeover `EditorTopbar` +
bespoke `.treasury-*` chrome to the makeover **`PageScaffold`/`PageBar`** + the
**`cs-row`** list. All artefact logic (filtering, NSFW gating, URL mirroring, the
multi-select state machine, the lightbox) is **preserved verbatim**; only chrome
+ the type-filter affordance change. **Type filter stayed a segmented control**
(Laura's spec-pass argument, Chris's call — a fixed five-item axis, *not* a
dropdown, reversing his original ask), restyled to `cs-segmented`, `Img`→
`Images`. **Header count** via a new pure `treasuryCountLabel` → `empty` /
`N artefacts` / **`N of M`** when a filter narrows the set (the empty-state
discriminant now keys on the NSFW-visible set too). **Rows** = `cs-row` (leading
glyph/check · title · persona·FORMAT·size·age · **inline favourite star** kept
out of the ⋯); `data-treasury-row` preserved (lightbox zoom origin). Restyled
the **⚙ filter sheet + bulk action bar**; authored a new **treasury `?`-help**.
Retired the orphaned `.treasury-row*`/`.treasury-list` CSS. **No Dexie/schema
change. Lightbox out of scope** (acceptable as-is). Built spec→plan→
**subagent-driven** (7 tasks, per-task spec+quality review; folded review
findings: a transient `<ul>`-wrapping-`<div>` + trailing `stopPropagation` on the
row, a dead `useNavigate` import + the empty-state `rows`→`visibleRows`
discriminant on the route, an ink-fallback token + `cs-seg` cursor). **Laura**
spec-pass (**no hard defects**; the **segmented-control** kept over the
originally-asked dropdown + `Images` + `N of M` folded; 5 softs) **and**
pre-squash (**no hard defects**; her **§14.6 fixed-overlay watch cleared** — she
walked the at-rest ancestor chain: `cs-page-body` carries no transform, the
nav-zoom transform is stripped `onAnimationEnd`, overlays resolve to the viewport
at 380 px, the lightbox portals to `<body>`). **opus** whole-branch review:
**merge-ready** (3 Minors, all intentional/improvements — incl. the enlarged
leading tap-target). Not a Larissa path (client-only; no `packages/crypto`,
auth/sync/proxy change). Gates: `pnpm typecheck --force` **14/14** on master
post-squash; full user-client vitest **2043 pass** (clean run, no baseline
flakes this run); production build **9/9**. Specs/plans:
[[../superpowers/specs/2026-06-27-my-treasury-makeover-design]],
[[../superpowers/plans/2026-06-27-my-treasury]]. Branch `feat/my-treasury` kept
until Chris pushes. **Next:** Chris device-verifies, then the **chat** (densest
surface — comes last) and the deferred sub-surfaces (chat `DocumentPicker`,
persona-editor `KnowledgeSection`, the attach-picker Quick-Sheet).

**Earlier (2026-06-26) — MY KNOWLEDGE REBUILT IN THE DESIGN
LANGUAGE, SQUASHED TO MASTER (`13b867ad`). NOT pushed (Chris pushes);
awaiting Chris's device-verify.**
The sixth makeover surface. The knowledge-base room (`/app/knowledge`) goes
from the pre-makeover sheet/accordion chrome to the makeover **three-level page
tree**: library **list → library detail → document detail** (+ create mode) —
the My Integrations list→detail pattern extended one level deeper. All
knowledge-base logic (chunking, the embedding queue, status tracking, lore
trigger-phrases, NSFW filtering, the Chatsune import) is **ported verbatim**;
only chrome + the add/edit/delete IA change. **No Dexie/schema change.**
**List** (`PageScaffold`): pure-navigation rows, trailing **NSFW badge** (kept
deliberately — safety cue in NSFW mode) + **doc-count badge**, single `+ Add`,
**Import-from-Chatsune in the ⋯**. **Library detail**: **always-save** inline
metadata (name/description/NSFW) — **no dirty-guard here**; the **NSFW toggle is
disabled-with-reason in SFW mode** (the vanish guard — flipping it on in SFW
mode would `useFilteredLibraries`-hide the row, reading as deleted); an **`Add ▾`
menu** (Upload files / New document) with **constructive upload-failure feedback**
(names the offending file), `ModelDownloadBanner`, **delete in the ⋯ →
ConfirmDialog**. **Document detail** (3rd level, `/:libraryId/:documentId` +
`/new`): **one explicit Save + one dirty-guard** for the whole page (Chris's
"one mental model, no astonishment"), **re-embed only when content actually
changes** (content diffed into the patch), `TagEditor` trigger-phrases,
**companion toggle disabled-with-reason without phrases**, **failed-embedding
cause + Retry on the detail page** (not the list row), delete in the ⋯. New
shared **`lib/knowledge-status`** maps; **`OverflowMenu` gained a
backward-compatible `variant="labelled"`** for the visible `Add ▾` (default
icon-⋯ callers byte-identical). Retired the old sheets/badge/menu components
(`LibrarySheet`/`DocumentEditor`/`AddDocumentMenu`/`DocumentStatusBadge`/
`ChatsuneLibraryImport`) + their dead CSS + the old `knowledge-library` route.
**Out of scope (deferred):** the chat `DocumentPicker` (with the chat surface)
and the persona-editor `KnowledgeSection` (with the persona editor); NSFW
deep-link gating of the detail route (existing follow-up). Built
spec→plan→**subagent-driven** (6 tasks, per-task spec+quality review). **Laura**
spec-pass (2 HARD folded: companion-toggle reason + the NSFW-vanish guard;
5 softs incl. the `Add ▾` caret) **and** pre-squash (**1 HARD** the code reviews
missed — `OverflowMenu.triggerLabel` was aria-only, so `Add ▾` rendered as a
bare ⋯ indistinguishable from the delete ⋯ → fixed via the labelled variant;
5 softs folded: dirty-gated Save, save-failure notice, paste→"write a new one"
copy, breadcrumb `…` fallback, companion help). **opus** whole-branch review:
**merge-ready with fixes** (1 Important breadcrumb-name + minors — all folded;
a Task-5 `normalisePhrases` data-layer re-export was reverted, restoring the
verbatim port). Not a Larissa path (client-only; crypto untouched). Gates:
`pnpm typecheck --force` **14/14** (0 cached) on master post-squash; full
user-client vitest **2029 pass / 8 Node-localStorage baseline** (+1 known
stream-manager parallel-load flake, passes 36/36 isolated). Specs/plans:
[[../superpowers/specs/2026-06-26-my-knowledge-makeover-design]],
[[../superpowers/plans/2026-06-26-my-knowledge]]. Branch `feat/my-knowledge`
kept until Chris pushes. **Next:** Chris device-verifies, then the **chat**
(densest surface — comes last) and the deferred chat/persona-editor knowledge
sub-surfaces.

**Earlier (2026-06-25) — MY INTEGRATIONS REBUILT IN THE DESIGN
LANGUAGE, SQUASHED TO MASTER (`c10f4785`). NOT pushed (Chris pushes);
awaiting Chris's device-verify.**
The fifth makeover surface. `/app/integrations` (MCP servers) goes from the
pre-makeover `EditorSticky`+`AccordionCard` list + bottom-sheet `McpServerSheet`
overlay to the makeover **list → detail page tree**, mirroring AI Providers. The
MCP logic (probe, local-network `allowDirect` routing, key-sealing, tool
curation) is **ported verbatim**; only chrome + the add/edit/delete IA change.
**List** (`PageScaffold`): egress note kept 1:1, **pure-navigation rows** with a
read-only **`Default: On/Off`** badge (the per-row inline toggle moved into the
detail page — Chris's call for a quieter list), empty state, `+ Add` → `/new`.
**Detail** (`IntegrationServerPage`, `/new` + `/:serverId`): an **outer shell**
loads the row + guards the unknown-id case, an **inner form** seeds its fields
from the loaded row — a deliberate split that **closes the My-Account async-seed
blank-form class**. Explicit **Test + Save** (the makeover's sealed-key/probe
exception), delete via `ConfirmDialog`, calm unknown-`serverId` notice. **New
shared opt-in dirty-guard** on `PageScaffold`/`PageBar` (passive **`● Unsaved`**
badge + **discard-confirm** when leaving via back/crumbs with unsaved changes),
**adopted here and retrofitted to the AI Providers detail page**;
backward-compatible (every page without `dirty` is byte-identical). Authored the
`integrations` `?`-help; retired `McpServerSheet` + `McpServersSection`. **No
Dexie/schema change.** Built spec→plan→**subagent-driven** (6 tasks, per-task
spec+quality review). **Laura** spec-pass **and** pre-squash: **no hard
defects** (SOFT-1 named-badge-axis + SOFT-4 authored-help folded; **SOFT-3
promoted to the dirty-guard feature**; SOFT-2 deferred w/ Chris sign-off). Two
pre-squash softs are **Chris-arbitrated copy calls** still open: the generic
discard-body wording (correct for shared chrome) + the add-crumb "Add server"
vs the "Add MCP server" button label. **opus** whole-branch review:
**merge-ready** (4 advisory Minors, all intentional/pre-existing — incl. a
cosmetic double-`useHelp` in the detail outer/inner). Not a Larissa path
(client-only; crypto consumed via verbatim port, no `packages/crypto` change).
Gates: `pnpm typecheck --force` **14/14** (0 cached) on master post-squash; full
user-client vitest **2022 pass / 8 Node-localStorage baseline**; production
build clean. Specs/plans:
[[../superpowers/specs/2026-06-25-my-integrations-makeover-design]],
[[../superpowers/plans/2026-06-25-my-integrations]]. Branch
`feat/my-integrations` kept until Chris pushes. **Next:** Chris device-verifies,
then the next makeover sub-pages (the chat is the densest surface — comes last).

**Earlier (2026-06-25) — MCP LOCAL-NETWORK ROUTING SQUASHED TO MASTER
(`5441b95f`). NOT pushed (Chris pushes); awaiting Chris's device-verify.**
A per-server, opt-in **"Local network (must support CORS)"** toggle (off by
default) lets the client connect to a self-hosted LAN MCP server **directly**
instead of via the global CORS proxy. The transport already supported `direct`
vs `proxy`; this adds the deliberate, safe-default user control. A new
`allowDirect` **intent** field on `McpServerRow` is kept separate from the
test-**outcome** `routing` field; `buildCandidates` gates the probe order on
intent (**off → proxy-only**, empty when no proxy; **on → direct-first then
proxy**). The **send-time path** (`resolve-active`/`build-mcp-context`/
`mcp-tools`/`mcp-client`) is untouched — it consumes only the resolved
`routing`, so intent never leaks past probe time (opus review verified this
separation is load-bearing: a server can't route direct unless a test under
`allowDirect=true` set it). **Dexie v30** migration backfills `allowDirect` from
`routing === 'direct'` (existing direct-resolved servers keep working); the
backfill is covered by a plant-v29-rows upgrade test. The sheet toggle **resets
the server to untested** on flip with a calm "Routing changed — re-test"
cue; a **constructive error** names both ways forward when proxy-less +
direct-off, and the list status reads **"Needs proxy or Local network"** rather
than a bare "Not tested". Built spec→plan→**subagent-driven** (3 tasks +
backfill-test, per-task spec+quality review). **Laura** pre-squash: **no hard
defects**; all **4 UX softs folded** (unified Connected-phrasing, re-test cue,
list two-paths status, plain-English CORS tooltip). Client-only (**not a Larissa
path**). Gates: `pnpm typecheck --force` **14/14** (0 cached) on master
post-squash; full user-client vitest **2007 pass / 8 Node-localStorage
baseline**. Specs/plans:
[[../superpowers/specs/2026-06-25-mcp-local-network-routing-design]],
[[../superpowers/plans/2026-06-25-mcp-local-network-routing]]. **Next:** Chris
device-verifies the toggle (LAN-direct + proxy fallback + migration), then the
next makeover sub-pages.

**Earlier (2026-06-25) — MY SETTINGS (+ PICKER COMPONENTS) SQUASHED TO
MASTER (`ad873413`), device-verified by Chris ("funktioniert SUPER!!"). NOT
pushed (Chris pushes).**
The fourth makeover surface. One squash bundling the reusable **picker family**
(built showcase-first) and the **My Settings** rebuild that consumes it.
**Picker primitives** (`components/ui/`): `PickerOverlay` (zoom-from-trigger
shell with focus-trap + dirty discard-guard), `PickerField` (generic value-
preview trigger), and three content pickers rehoused into the shell —
`MindspacePickerOverlay` (staged Save), `ModelPickerOverlay` (two-step
model→provider, no-Save auto-close, call-site-locked `vision` filter),
`WebPickerOverlay` (search/fetch + expert depth, first-class "Off"). Plus
`ModelSlotPicker` (PickerField + ModelPickerOverlay + optional clear, resolves
the friendly model name) and `InlineEditTextarea` (always-save multi-line).
**My Settings** (`/app/settings`): the old 9-card accordion + SaveBar replaced
by a `PageScaffold` **3×2 nav-matrix** — 🩷 You · AI Providers, 🔵 Web Access ·
Voice, 🟣 Images · "Ask an Expert" — over six sub-pages plus a **per-provider
page** that retires the `ProviderSheet` overlay (its seal/probe/remove logic
ported **verbatim**, byte-confirmed, with the regression tests carried over).
**Always-save** throughout (blur persists; the provider key-probe is the lone
explicit-action exception); **disabled-over-hidden** flips the old hidden Web
sections into a disabled-with-reason tile naming AI Providers. Labels are
Chris-tuned ("AI Providers" not "Upstream"; quoted **"Ask an Expert"**; "Web
Access"; "Reading/Creating images"). Picker fields show the **real current
selection** (web summary incl. both-off → "Off"; resolved model names). Removed
the now-dead `WebInterfacingSection` + `ExpertWebSection`. **No Dexie/schema
change.** Built spec→2 plans→**subagent-driven** (5 picker + 12 settings tasks,
per-task spec+quality review). The **opus whole-branch review** caught one
**Important** (the per-provider page dropped the `ProviderSheet` seal/probe
regression net → ported 4 behavioural tests pinning `probeProvider`'s proxy
args). **Laura** spec-pass (folded SOFT-1 identity-seam, SOFT-4 blur-flush,
SOFT-6 name-the-destination) **and** pre-squash pass (no hard defects; the two
folded softs — duplicate Mindspace label, constructive unknown-provider notice
— landed). Not a Larissa path (client-only; crypto consumed via verbatim port,
no `packages/crypto` change). Gates: `pnpm typecheck --force` **14/14** on
master post-squash; full user-client vitest **2000 pass / 8 Node-localStorage
baseline**; production build clean. Specs/plans:
[[../superpowers/specs/2026-06-23-picker-components-design]],
[[../superpowers/specs/2026-06-25-my-settings-design]],
[[../superpowers/plans/2026-06-23-picker-components]],
[[../superpowers/plans/2026-06-25-my-settings]]. **Deferred (design-language
pass):** picker static-vs-live Save asymmetry (SOFT-5) + Mindspace live-preview;
PageBar/`.cs-btn`/overlay a11y follow-ons (spec §15). Branch
`feat/picker-components` kept until Chris pushes. **Next:** a tiny function
(fresh context), then the next "small" sub-pages of the makeover.

**Earlier (2026-06-22) — MY ACCOUNT & PAGE BAR SQUASHED TO MASTER
(`355f9bfa`), device-verified by Chris ("großartig, alles da!"). NOT pushed
(Chris pushes).**
The second makeover surface after the Entrance Hall. Introduces the reusable
**Page Bar** (`PageBar`/`PageScaffold`): a sticky breadcrumb + `?`-help chrome
row beneath the brand bar that **never scrolls**, with the **always-save model**
replacing Save & Back (blur/Enter persists via `InlineEditRow`, `Saved ✓` live
region, a validation guard for the username). Plus two more primitives: the
**`ReadingOverlay`** (zoom-in Markdown reader — used for help, the bundled
AGPL-3.0 text, the privacy notice, and the generated third-party list; zooms from
its trigger incl. the `?` button) and a **`NavTile` `onActivate`** path for
overlay/external-link tiles. **My Account** (`/app/account`) is rebuilt as a
dashboard (inline-edit username & display-name — empty display-name shows the
username — + read-only biometrics/server/version badges) and a **2×3 nav-palette
matrix** leading to six sub-pages: **Biometric** (add/list/rename/remove +
last-one lockout), **Recovery Key** (mk-gated regenerate, typed "regenerate"
confirm), **Server linking**, **About** (matrix opening reading overlays for
Licence/Privacy/Third-party, external Source Code, **DEV-only** Developer tools),
**Change passphrase** (reskinned), and **Logout** (sign out + type-username
delete with a **gold-protected** "No" via a new `ConfirmTyped.protectCancel`).
Per-page help docs ship (the My Account one explains the sub-pages); the obsolete
`account-sections/*` accordion modules are deleted. Built spec→2 plans
(primitives + page tree)→**subagent-driven** (11 tasks, per-task spec+quality
review). The **opus whole-branch review** caught **two** cross-cutting bugs no
per-task review saw — a **display-name data-loss path** (the field rendered empty
for existing users and a blur wiped the saved name; async `useSettings` +
once-seeded `useState` — fixed with a focus-guarded re-sync + regression test)
and a **broken gold token** on the delete "No" (non-existent `--gold` →
fixed to the real `--color-gold-*` gradient). **Laura** pre-squash: **no hard
defects**; all 3 softs folded (`?` zoom-from-button, DEV-only devtools *route*,
softer recovery disabled-copy). Not a Larissa path (client-only). Gates:
`pnpm typecheck --force` **14/14** (verified on master post-squash); full
user-client vitest **1975 pass / 8 Node-localStorage baseline**; ui-shared 39.
Specs/plans: [[../superpowers/specs/2026-06-22-my-account-and-page-bar-design]],
[[../superpowers/plans/2026-06-22-my-account-page-bar-primitives]],
[[../superpowers/plans/2026-06-22-my-account-tree]]. **Deferred (non-blocking,
for the a11y/design pass):** PageBar crumb tap-target <44px + no `:focus-visible`
ring (system a11y baseline); ReadingOverlay/ConfirmDialog no focus-trap
(`ConfirmTyped` *does* trap natively — the delete flow is fine); biometrics badge
hidden-while-loading + "Configured (N)" label; biometric lockout-dialog-body
untested; About copyright test couples to live copy. **Next:** **My Settings** as
the next makeover slice (tomorrow, fresh context). Branch `feat/my-account-page-bar`
kept until Chris pushes.

**Earlier (2026-06-22) — MAIN MENU REBUILD SQUASHED TO MASTER
(`7bb552f7`), device-verified by Chris ("voll geil … das hat so schön
cineastisch, ich mag das echt"). NOT pushed.**
The first real surface of the UI/UX makeover — the Entrance Hall (`/app`) rebuilt
in the design language. (1) the **`NavTile`** navigation-plane primitive (the 8th
in `components/ui/`) — thin `data-*` component, styling in `index.css`, reuses the
canonical `--color-nav-*` tokens; icon optional. (2) the Entrance Hall in the fixed
**ascension** order (Crown → 🩷Relate → 🟢Treasure → 🔵Nourish → 🟣Root), gold
**Continue** card (with ✦ sparkle), eight Lucide-iconed room tiles, **My Projects
visible-but-disabled** ("coming after the alpha"), calm empty-metas. (3) **first-run
Setup-Hints** — two hard blockers (provider + persona; the Global Unlocker is
deliberately NOT a step), the gold Setup card takes the Crown over Continue, lists
only the missing steps as real focusable buttons. (4) the **bidirectional
Unified-Experience zoom**: a tapped tile plays the gold 2× blink (navigation delayed
`NAV_BLINK_MS=260` so it is seen; reduced-motion = instant), the destination grows
out of the tile, and **back collapses it into the same tile**. Mechanism is **central
& origin-path-based** (`NavTransitionOutlet` + `nav-transition` store + `useNavZoom`
hook): it tracks each tile's origin path, so "raus" works whether back is a PUSH
(`navigate('/app')`) or a POP, and every later destination inherits it — the **shared
topbar and the destination room screens are untouched** (scope-fenced). Built
spec→plan→**subagent-driven** (4 tasks, per-task spec+quality review). Review loop +
**opus whole-branch review** caught and fixed: a transform-origin on the wrong
element, a duplicate `--nav-*` token set, a NavTile tab-order gap, and a **CRITICAL-ish
I1** (the exit-overlay re-mounting *any* leaving screen app-wide → scoped to genuine
tile origins). **Chris device-test then found two more** (no exit-zoom on back =
PUSH-not-POP; blink never visible = navigate unmounted the tile first) — both fixed
via the origin-path rework. **Laura** pre-squash: **no hard defects**; 2 soft folded in
(Setup steps now zoom; Continue ✦), 1 soft (SetupCard hover-glow) closed as a
non-issue (the rule already suppresses it; removing would *introduce* it — Laura
mis-read the cascade). Not a Larissa path (client-only). Gates: `pnpm typecheck
--force` **14/14**; full user-client vitest **1932 pass / 8 Node-localStorage
baseline** (+ new nav-tile/outlet/store/hook/setup/entrance suites). Specs/plans:
[[../superpowers/specs/2026-06-22-main-menu-design]],
[[../superpowers/plans/2026-06-22-main-menu]]. **Next:** **My Account** as the next
makeover slice (small surface, "practising" the next step) — fresh context after
Chris's `/clear`.

**Earlier (2026-06-21) — DESIGN-LANGUAGE FOUNDATIONS SQUASHED TO MASTER
(`982ea9f5`), device-verified by Chris ("das ist wirklich schön! das wird den
Leuten gefallen"). NOT pushed.**
First slice of the **UI/UX makeover** (the big block). Establishes the reusable
foundation every later surface inherits: (1) **three colour planes** (navigation /
action / persona) + **gold = priority overlay** (1 per screen, now a load-bearing
`--color-gold` token via `color-mix`) + **red reserved** for destructive; nav palette
pink/green/blue/purple in a fixed **root→crown ascension** order. (2) the
**"Unified Experience" motion language** — origin-aware zoom (enter ~0.30s savours /
exit ~0.17s vanishes), tile-only gold blink, CSS-only with `@media
(prefers-reduced-motion)` fallback (Chris decision: CSS-media is the mechanism for
CSS-only motion; the JS `respectsReducedMotion()` helper stays for JS-driven motion).
(3) **seven primitives** in a new `apps/user-client/src/components/ui/` library:
**Button** (3 tones + gold overlay, "gold protects never invites" — destructive never
gold), **Badge** (read-only: tells), **Pill** (interactive: acts), **OverflowMenu**
(⋯; disabled items stay focusable via `aria-disabled` + announced reason — closes the
2026-06-12 a11y deferral class), **ListRow** (Leading/Body/Trailing slots), **ListScaffold**
(fixed back control + only-list-scrolls + fixed footer + empty-state contract),
**ConfirmDialog** (uniform layout A, gold-protects role-swap, origin zoom). Plus an
internal **showcase route `/app/ui-showcase`** (live successor to the prototype HTML)
and a `ui/index.ts` barrel. Built spec→plan→**subagent-driven** (11 tasks, per-task
spec+quality review; review loop caught a Critical Pill ×-as-nested-button, an Important
OverflowMenu accessible-name pollution, a count-span/test mismatch, and a `.click()`→
`fireEvent` test bug — all fixed). **Laura spec-pass** folded in (2 HARD: back-control
contract §3.4 + overflow a11y; 4 SOFT). **opus whole-branch review:** merge-ready after
2 Chris decisions (both now applied) + the fix-before-merge ButtonProps JSDoc (restored).
Not a Larissa path (client-only); no Laura pre-squash needed (the showcase is internal,
no user-reachable flow wired yet). Gates: `pnpm typecheck --force` **14/14**; Biome clean;
full user-client vitest **1914 pass / 8 Node-localStorage baseline** (+~28 new ui tests).
Specs/plans: [[../superpowers/specs/2026-06-21-design-language-foundations-design]],
[[../superpowers/plans/2026-06-21-design-language-foundations]]. **Deferred minors**
(logged in the SDD ledger; non-blocking): `.cs-btn` still needs `:hover`/`:focus-visible`
(**must land before the first real surface consumes Button** — a11y); transform-origin
untested in JSDOM (device-verify spec §11). The showcase route was moved **out of
`ProtectedRoute`** (no session needed — presentational only) so it is reachable directly
at `/app/ui-showcase` throughout the makeover. **Next:** the **main-menu rebuild** (next
plan) consumes these primitives — Chris brief-leads; before the first real surface ships,
add `.cs-btn` `:hover`/`:focus-visible` states (the one tracked a11y follow-on).

**Earlier (2026-06-21) — COMPACT-AND-CONTINUE SQUASHED TO MASTER
(`5b49125`), device-verified by Chris ("ganz wunderbar"). NOT pushed.**
Upgrades context-overflow handling from *silent message-dropping* to a
user-controlled conversation summary that keeps the last N messages verbatim —
the *dere* fix for the three long-chat pains (context fills / model dumbs down /
cost). Three trigger layers share one mechanism: a **tappable context-fill gauge
+ once-per-chat 80% toast** (manual), a **90% background safety valve**, and a
synchronous **block-and-compact failsafe** with message-preserving recovery and a
live-motion overlay. Raw messages are **never deleted** (Reading Mode stays whole;
memory extraction undisturbed); compaction only changes the *sent* context — the
six-section summary (ported 1:1 from chatsune) is injected into the
`memoryContext` slot as `<conversation_compact>` and history is sliced to the
tail. Checkpoints live in a new **Dexie v29** table; timeline markers open a
read-only briefing drawer. Built spec→plan→**subagent-driven** (12 tasks, per-task
spec+quality review). The review loop caught real bugs before device: a plan-bug in
the tail tests (corrected to chatsune semantics), a **CRITICAL** tool-loop
`usedTokens` double-count (valve would have fired at ~45%), three per-chat-lock
gaps across the trigger paths, and Laura's **HARD** (the block-compact overlay was
set in the store but rendered nowhere → fixed). **opus** whole-branch review
*merge-ready*; **Laura** pre-squash 1 HARD (fixed) + 2 SOFT deferred
([[insights/ux-deferrals]]: no "Send anyway" on block failure; marker inline-expand
kept per Chris's inline-over-hidden preference). Not a Larissa path (client-only).
Gates: `pnpm typecheck --force` **14/14**; full user-client vitest at the **8
Node-localStorage baseline** (1882 pass; + new compaction suite). Specs/plans:
[[../superpowers/specs/2026-06-21-compact-and-continue-design]],
[[../superpowers/plans/2026-06-21-compact-and-continue]]. **Next:** UI/UX makeover
(Chris has the concept ready) — see Next session. Projects feature is REMOVED from
the alpha scope (deferred to after the backend — needs Chris's project-oriented-memory
mental model + new IA). Live voice is DONE.

**Earlier (2026-06-21) — MEMORY IMPROVEMENTS SQUASHED TO MASTER (`c16be11c`).
`write_memory_entry` "Remembered" pill (with the remembered text) and the
greeting-in-system-prompt echo are DEVICE-CONFIRMED by Chris ("GENIAL" — the
combination gives RP/ERP users a "forever continuation" feeling). The other three
(thresholds firing sooner, extraction-guidance skew, Circle-LRU excluding openers)
are behaviour you only see over multiple sessions — still to confirm in use.**
Five changes from Chris's ghostwriter, built spec→plan→**subagent-driven** (6 tasks,
per-task spec+quality review; **opus** whole-branch review *merge-ready*; **Laura**
pre-squash **no hard defects**, her one pressed soft finding — the friendly
`Remembered` pill label — **built**): (1) the two pre-push TUNING follow-ups are now
**DONE** — auto-commit `15→10` / dream `20→12` thresholds, and `memoryInstructions`
now steers extraction as well as consolidation; (2) **`write_memory_entry` tool** —
a persona can actively save a durable fact mid-chat; lands **uncommitted** (normal
Memory-Page triage), exact-duplicate-guarded, offered only when `useMemory` is on,
shown in-stream as a `Remembered` pill (content in the expandable detail); (3) **My
Circle sorted by last interaction** (real send), never by last-opened — new
`PersonaRow.lastInteractionAt` via **Dexie v28** + backfill, the auto-opener never
bumps it, sort scoped to the Circle only; (4) **opener echoed into the chat system
prompt** (Band-2 `openerEcho` segment + `resolveOpenerContext`) so the model has
continuity with the greeting it spoke, while openers stay out of wire history.
Gates: `pnpm typecheck --force` **14/14**; full user-client vitest at the **8
Node-localStorage baseline** (1853 pass; +new tool/circle/opener/pill/extraction
tests). Specs/plans: [[../superpowers/specs/2026-06-21-memory-improvements-design]],
[[../superpowers/plans/2026-06-21-memory-improvements]]. **Device-verification
checklist** lives in the spec §Manual verification (thresholds fire sooner;
extraction-guidance skews; active-recall pill → pending entry → commit/delete;
memory-off offers no tool; Circle LRU excludes openers; greeting continuity).
**Next:** Chris device-verifies, then pushes the master backlog → first alpha.

**Earlier (2026-06-21) — MEMORY SHIPPED TO MASTER + DEVICE-VERIFIED ("we
have memory!"). Engine+UI+import squash `2eebfd24`; dedicated MEMORY PAGE squash
`e3a19c73`. NOT pushed.**
Chris device-verified end-to-end: a real consolidated body was produced (identity /
projects / values), and per-persona isolation confirmed (a fresh persona starts
clean). The memory **page** (`/app/persona/:id/memory`) replaced the clipped,
unstyled cockpit `MemorySheet` overlay — one functional surface reached by pure
navigation from the ◌ button (`?chat=`) and a persona-editor "Manage memory" link;
pending/committed entry triage (commit/edit/delete-with-undo) + body view/edit +
versions/restore; Learn/Consolidate gated to the chat path. Built spec→plan→
**subagent-driven** (7 tasks), opus whole-branch review *merge-ready*, **Laura
spec-pass + pre-squash both cleared** (1 HARD back-affordance fixed; 2 SOFT deferred
to the design-language pass: toast "Set aside" vs "Delete" button copy; header
"<persona> · Memory" ordering). Minimal functional CSS only — **design-language pass
deferred ~1–2 weeks, informed by real use** (Chris: this UI/UX is "exactly what we
need for this phase"). Specs/plans: [[../superpowers/specs/2026-06-21-memory-page-design]],
[[../superpowers/plans/2026-06-21-memory-page]].

**Pre-push audit (2026-06-21, ultrathink) — all four cross-checks PASSED**, two
follow-up TUNING items **(both now DONE in `c16be11c`, see Current above)**, both
authored by Chris in his ghostwriter:
1. **Lower the auto-consolidation thresholds** — `DREAM_THRESHOLD=20` committed (and
   `AUTO_COMMIT_THRESHOLD=15`) is too high for real felt behaviour; auto-dreaming
   effectively never fires in normal sessions (manual "Consolidate now" works).
   `config.ts`, marked "Tunable after device testing".
2. **Feed `persona.memoryInstructions` to EXTRACTION too** — currently the user's
   "what to remember" guidance shapes only consolidation (`buildConsolidationPrompt`),
   not extraction (`buildExtractionPrompt`, `pipeline.ts:97-101`).
   (Confirmed sound: system-prompt sent as `system` role via adapter path for both
   stages; injection capped `MEMORY_INJECTION_MAX_TOKENS=6000` + body `=3000`;
   committed **and** pending journal entries injected as `<journal>` like chatsune.)
Then: small UI tweaks Chris noted, → fast track to first alpha.

**Superseded (2026-06-20 framing) — memory was "built on branch, not merged":** that
is now done; the unified squash + the page both landed on master.
Client-side volume-triggered long-term memory — a faithful TS/Dexie port of
chatsune's `extraction → uncommitted → committed → dreaming → body` pipeline, all
run in the **background after each send** (no server cron), guarded by a per-persona
mutex, reusing the persona's **own** offering via `runOneShotCompletion` (no utility
model — [[project_conversation_model_for_user_memory]]). Whole-block prose retrieval
into `buildPrompt`'s `memoryContext` slot. **Dexie v27** (`memoryJournal` +
`memoryBody`). **UI (Plan 2):** a Cockpit memory button (always-rendered; badge =
uncommitted count; active-state when body version > `lastViewedMemoryBodyVersion` —
Laura HARD 1), a review overlay (`MemorySheet`: commit / reject-with-undo-toast /
edit; "learn now"/"consolidate now" disabled-with-reason + named-cause+Retry — Laura
HARD 2/3; one-shot first-run note), and a persona-editor Memory section (toggle,
instructions, editable body + version rollback, committed view). Background writes
refresh the UI via explicit `invalidateQueries` (no `useLiveQuery` in this project).
Built spec→plan→**subagent-driven** (Plan 1: 11 tasks; Plan 2: 8 tasks; fresh
implementer + spec/quality reviewer per task; **opus** whole-branch review per plan —
both *merge-ready, no Critical/Important*). Gates: `pnpm typecheck --force` **14/14**;
full user-client vitest **1822 pass / 8 Node-localStorage baseline**, pristine.
Deferred Minors (device-tuning: dedup/stripper precision per spec §9; cosmetic:
`getCurrentBody` index/`.at(0)`; first-run double-toast race accepted-with-comment).
**Memory is default-ON.** Engine+UI+import all landed (unified squash `2eebfd24`) and
the dedicated page followed (`e3a19c73`). Specs/plans:
[[../superpowers/specs/2026-06-20-memory-design]],
[[../superpowers/plans/2026-06-20-memory-engine]],
[[../superpowers/plans/2026-06-20-memory-ui]],
[[../superpowers/specs/2026-06-21-memory-page-design]]. **Next session (new context):**
the two tuning follow-ups above + small UI tweaks Chris noted → first alpha.

**Earlier (2026-06-18) — CHATSUNE IMPORT LANDED** (single squash
`81cf6f1` on master + follow-up fixes (see Post-landing), **NOT pushed**,
**device-confirmed by Chris**). Lets users migrate from chatsune. A persona-export importer in the
persona editor (new persona *and* merge-into-existing) maps
name/tagline/system_prompt/nsfw and converts the avatar crop, then merges chats
**additively** with **per-persona idempotency** — dedup by chatsune `original_id`
via the new non-indexed `ChatRow.importedFrom` (no Dexie bump). Chats are **Tier
A**: user/persona text + CoT reasoning only; dropped content (tool-calls, images,
attachments, artefacts, KB injections) becomes a per-message text hint. NSFW
upgrades **monotonically** (false→true only, independent of the overwrite choice).
A separate Libraries-view importer always creates a **new** library (the export
carries no stable ids) and re-embeds documents locally. **Memory import is
deferred** behind a three-anchor reminder: a `memoryCount` tripwire + `FUTURE:`
comment in the parser, a user-facing "keep this file, re-import once memory lands"
note, and the new [[insights/future-feature-couplings]] register (+ this file's
memory-gap cross-link). Reuses the chatsune export *format*, not its code
(Python/Mongo vs TS/Dexie). Built spec→plan→**subagent-driven** (13 tasks,
per-task review). **Final whole-branch review (opus):** one Important (chat-list
invalidation after import) + two Minor, all fixed. **Laura** pre-squash: **no hard
defects**; **all six soft findings folded in** (import control moved above the
Avatar sub-heading with a "Coming from Chatsune?" framing; an Apply→Save "N chats
ready — Save to bring them in" cue; avatar-failure recovery hint; "Import library
from Chatsune" label; NSFW upgrade foretold in the preview; concrete memory-note
wording). Not a Larissa path (client-only). Gates: `pnpm typecheck --force`
**14/14**; full user-client vitest at the **8 Node-localStorage baseline** (all new
lib/data/component tests green). **Dexie unchanged (v26).** Specs/plans:
[[../superpowers/specs/2026-06-18-chatsune-import-design]],
[[../superpowers/plans/2026-06-18-chatsune-import]].

**Post-landing (2026-06-18, device-confirmed) — import works; embedding-speed
saga fixed across five commits:** (1) `f63be23` count dropped **images from the
`events` timeline** (newer chatsune docs store images there, not `image_refs` —
tool-calls already worked via the legacy field); (2) `f7d70ef` + `4ec58ae`
per-document **embedding-duration log** + resolved-**backend log** (model load
moved out of the per-doc timer via a queue `prepare` hook); (3) `d6e60fc`
**per-device dtype + reject software/no-f16 WebGPU** — the device was resolving
to **SwiftShader** (CPU software renderer) running int8 (~7.3 s/chunk!); now real
WebGPU→**q4f16**, software/no-f16→WASM int8 (`fetch-model.mjs` pulls q4f16 too);
(4) `a1fdd8a` **Stufe A** — COOP `same-origin` + COEP `credentialless` in
`vite.config` dev/preview → `crossOriginIsolated` → **4-thread WASM** (~870 ms/chunk
on Chris's SwiftShader box; **~8.4× total** vs the start). **Stufe B (prod
cross-origin isolation) PARKED** — low ROI (fallback-path only; real-GPU users get
q4f16; alpha not deployed), logged in [[insights/follow-ups-index]] for the
alpha-deploy milestone. **Next session:** Chris pushes the master backlog; pick up
another roadmap topic.

**Earlier (2026-06-17) — TTS AUDIO + INNER MONOLOGUE LANDED** (single
squash `a875cf9` on master, **NOT pushed**, **device-confirmed by Chris** — "ich
bin super glücklich!"; reverb device-tuned with him to 1.6 s / 60-40 dry-wet,
280 Hz high-pass). One cohesive audio unit in three movements: (1) a user-selectable
Butterworth **high-pass cleanup** on all read-aloud (My Settings → Voice: Auto /
Off / 50 / 100 Hz; Auto follows a per-offering `defaultHighpassHz` in
`TtsOfferingMeta`, xAI=50 because it is bass-heavy), threaded via a new
filter-profile param on `AudioSink.play`. (2) the **inner-monologue easter egg** — a
manual "read this thought aloud" button on an open `ReasoningPill`, vocalised with a
deliberately *otherworldly* treatment (280 Hz high-pass + a **procedurally-synthesised**
reverb tail — decaying noise → `ConvolverNode`, no shipped asset; Chris chose the
ethereal "alternative-substrate entity" character over warm/human), in its own
isolated `AudioSink`, never auto/live-read, mutually exclusive with read-aloud (both
directions), disabled-with-remedy-tooltip when unavailable/streaming/live. (3)
**voice-UI integration** so it stops feeling like a foreign body — `AudioSink.isAudible`
drives the spectrum's "computing" wave whenever playback is active-but-not-yet-sounding
(also fixes read-aloud's flat initial-synthesis field), and `chat-page` composes an
*effective source* feeding the single spectrum + single toolbar from whichever
playback is active; `VoiceTransport` gains a reduced `mode='monologue'` (no Skip,
"thinking aloud…" note, "Stop" not "Exit"). Built spec→plan→**subagent-driven**
implementation (per-task review + final whole-branch audit). **Laura** spec-passes on
both specs (no hard defects; SOFT findings folded — "Stop" label, plain-language
filter labels, calm retirement, "thinking aloud…" copy). **opus** whole-branch
reviews found + fixed: an `AudioSink` chain-disconnect leak, the symmetric
mutual-exclusion guard, a `SpectrumAnalyser` rAF-restart regression (isAudible now
read via a stable ref), and a self-reverting monologue Pause during synthesis. Not a
Larissa path (client-only). Gates: `pnpm typecheck --force` **14/14**; new
pure-function + RTL tests green (`voice-filter`, `monologue-text`, `monologue-reverb`,
`voice-transport`, llm-unified registry); full user-client vitest at the **8
Node-localStorage baseline** (1725 pass). **Dexie v26** for the new setting.
Specs/plans: [[../superpowers/specs/2026-06-17-tts-highpass-and-inner-monologue-design]],
[[../superpowers/specs/2026-06-17-monologue-voice-ui-integration-design]] (+ matching
plans). **Next:** Chris pushes the master backlog on his word; deferred per-spec —
optional shimmer/detune on the monologue, a presence/voice-band boost (needs field
data).

## Changelog — by block

Progressive discovery: open a chapter only when digging into that area's history. Full index: [[insights/changelog/README]].

- **[[insights/changelog/early-phases|Early phases (Phase 1–4)]]** — late-May standalone-mode foundation: backbone, settings, persona editor, chat backbone, CoT display, polish iterations.
- **[[insights/changelog/block-1-chat-core|Block 1 · Chat core]]** — branching, bookmarks, rich rendering, credential bus, system-prompt builder, model-picker, persona settings, model instructions, chat polish.
- **[[insights/changelog/block-1-curation|Block 1 · Curation]]** — provider/model onboardings (chutes, wafer, novita, GLM, DeepSeek, Kimi, Grok, Claude/Fable) + the `/curate` skill & catalogue tooling.
- **[[insights/changelog/block-2-tools-artefacts|Block 2 · Tools & artefacts]]** — artefacts, lightbox, tool-execution spine, web interfacing, MCP client, `ask_expert`, substitute-vision.
- **[[insights/changelog/block-4-voice-tti|Block 4 · Voice & TTI]]** — TTS, live voice, audio toolbar, spectrum, read-aloud, dictation/STT, voice-expression language, roleplay, TTI image generation.
- **[[insights/changelog/block-5-knowledge-base|Block 5 · Knowledge base]]** — knowledgebase chunks A/B/C, lorebooks, embeddings engine & int4 codec.
- **[[insights/changelog/process-and-tooling|Process & tooling]]** — Laura UX auditor, subagent improvements, roadmap lock, status-tracking split, early design specs & wireframes.

## Scope

### In scope here

- Local chat experience (UI, message rendering, session shape)
- LLM provider integration as far as the client owns it (model
  selection, prompt routing, per-provider auth)
- Local storage of chat sessions / conversation context
- User-facing UX patterns (pill handling, expressive feedback,
  organic variation, omakase defaults)
- Data model for future tool support (stored only, no execution)
- Neurodivergent-accessibility behaviour and review surfaces

### Deliberately out of scope (deferred)

- Tools execution (data model lives here; no execution surface)
- Knowledge bases / libraries
- Integrations (homelab, sidecar)
- Voice (Block 4 — Chris's expressive-voice concept lands later)
- Cloud sync ([[STATUS-BACKEND]] territory)

---

## Briefed, awaiting implementation

- **Project Émile — curation-as-data** (spec written 2026-08-04,
  `superpowers/specs/2026-08-04-project-emile-design.md`, committed
  `62fe9b37`, **awaiting Chris's review after he sleeps on it**). The
  sub-project that turns model curation from hand-written code into data
  and from a developer ritual into an agent-assisted flow across two
  front-ends (browser + Claude Code). Decomposed into six units: **E1**
  declarative adapter factory (strategy-pattern per axis, two-tier
  declarative/strategy, off-guard non-overridable) — the foundation,
  needed regardless; **E2a** base-set JSON seed + upstream metadata
  parser; **E2b** backend catalogue schema + ADR (new backend data class,
  privacy gradient draft→proposal→published); **E3** probe-harness +
  token-accounting crosscheck (`billingProbe` catches the off-only-hides
  defect class); **E4** agentic curation loop, two modes sharing one
  `packages/curation-engine` (user-self non-interactive best-effort →
  draft; admin/expert interactive → published, can lock); **E5** admin
  review-queue UI (accept/reject/escalate-as-task-brief); **E6** drift &
  re-verification (shelf-life, probe-diff). **Two open items parked**:
  proposer attribution on published (Chris thinking), end-user
  presentation UX (deferred). **Future:** user-reported defect channel
  feeds E6. Sequencing: E1 first (test "curation is data-driven"),
  rest phased. Next step after Chris's review → writing-plans for E1.
- **Phase 5 — Bookmarks tab + Setup-Hints** (gated on Lyra's wireframe
  + invited-alpha-tester feedback). The simple-history surface now
  covers list/search/rename/delete; Bookmarks is the second tab; Setup-
  Hints needs separate design once we see how invited testers actually
  encounter the empty provider/persona state.
- **Date-group headers in My History** (`Today / Yesterday / Earlier`)
  — prototyped during simple-history Task 13 and dropped per LOC budget.
  Phase 5 candidate when we have more room.

## Open design questions / blockers

- Lyra's wireframe for My History — still in flight; Settings,
  Circle, Persona-Editor have landed (2026-05-23 update of
  `chatsundere-prototype.html`).
- Final 7-Mindspace palette + 2–3 finalised textures — Lyra-led.
- Provider endpoint exact base-URLs and probe paths (nano-gpt, Novita,
  Ollama Cloud) — verified live during Phase 1 implementation.
- "Wider encryption-at-rest" (messages, personas, settings) — Chris
  flagged this is a bigger-group conversation, not a Block 1 decision.
- ADR "Tool Display Position" — drafted during Phase 3 implementation.

---

## Doing now

*(between sessions — curation phase)*

Phase 4 alpha-prep landed across 15 sequential commits on master
(`76c333e → 9eb83b4`) plus follow-ups `88b7067` / `7536037`, and is
**pushed to `origin/master` unsquashed**. The originally-planned
squash + `v0.0.1` tag + Pages-source flip was **never executed** —
work continued straight into provider/model curation instead. Decided
with Chris on 2026-05-31: the squash is **abandoned** (the commits are
pushed and buried under 60+ later commits; a rewrite has no value), and
the **alpha release ceremony (v0.0.1 tag + Pages flip + alpha deploy at
`teaser.chatsundere.me/alpha/`) is deferred into the forthcoming
4-week roadmap** (alpha-tester invitations live there). The alpha is
therefore **not yet deployed**.

Since alpha-prep, the active work has been **curation**: 6 providers
onboarded/curated (chutes, nano-gpt, novita, wafer, tensorix, …) with
the conversation-suite as the verification harness. Latest: Tensorix
(5 EU-sovereign ZDR offerings) — see the Last-updated header above.

**Retry observability — done** (commit `7402231`, 2026-05-31). Added a
sink-agnostic `onRetry` hook + pure `formatRetryEvent` to
`packages/llm-unified/src/retry.ts` (stays dependency-free) and a new
`withStreamingRetry` helper that consolidates the two hand-rolled
streaming loops. Structured `console` sinks wired at all three
call-sites (stream-completion, one-shot/title-gen, suite binding) —
transient 5xx/429s are no longer invisible at the retry layer.
**Bonus:** the refactor killed a latent `ERR_BODY_ALREADY_USED` bug that
existed in stream-completion AND one-shot (Request built once then
reused on retry; both retry paths were silently broken — masked by tests
whose mocks never read the body; binding was the only site fixed, in
`3c0642d`). one-shot also gained a 30s overall timeout. Subagent-driven
TDD across 8 tasks, each spec+quality-reviewed; 192 tests green,
typecheck clean. prom-client metrics half deferred to the Phase-2 proxy
([[insights/follow-ups-index]]). Per [[insights/2026-05-31-retry-helper-brief]]
+ spec `superpowers/specs/2026-05-31-retry-observability-design.md`.

Next: **roadmap discussion** with Chris (clear 4-week picture in hand:
ship a chat client people already enjoy — not every feature, but
something that delights and doesn't annoy).

---

## Next session

**▶ 2026-10-08 (later):** tool history replay squashed to `master` (`e43eecad`, unpushed) — waiting on Chris's spec §10 device checks; ships together with Chris's follow-up in the next version. See Current.

**▶ Resuming after 2026-10-08.** `v0.3.0` is tagged and pushed (see Current).
Waiting on Chris's device checks for the image picker and persona quick access.
Liz owes the TTI Curation Records + curate Mode 5. Everything below this paragraph
is older history.

**▶ Resuming 2026-07-26.** `master` sits **5 commits ahead of `origin/master`,
unpushed** — the Opus 5 / MiMo curation (`819e4728`, `5c38972a`), its STATUS
note (`6f85b3dd`), and yesterday evening's pair (`b4a620fb` artefact subagent
timeout, `8f302ae5` test repairs). The timeout is **confirmed working on
device**. Two threads are parked, both explicitly Chris's call rather than
mine: **(a)** whether `unknown` freedom is too generous for the background-
worker slot, now that Claude Opus 5 qualifies for it; **(b)** the eight
environmental `localStorage` failures, clearable with a `tests/setup.ts` shim.
The **wandering flake** (one extra failure in ~2 runs of 3, a different test
each time) is unowned and would make a tidy standalone unit. Still pending from
the curation unit: Chris's **model-picker device check**, then push.
**Restart the dev stack first** (Vite HMR ignores `packages/*`).

**⏰ OMNIBUS UPDATE in progress (2026-07-18).** A grab-bag of small delightful
features to ship this evening or tomorrow. **Done:** Inkling on OpenRouter
(`c2112bbd`). **Next up — the "mild edit feature" (fresh context):** let the user
edit **only their last message** (the full edit feature comes later), but *lead
the edit beautifully* — many chat harnesses handle message-editing joylessly, and
Chris has ideas for pampering the user through an edit (the *dere* half). Start
this with a clean context and a brainstorm; Chris brings the concept.

**Inkling status (both routes curated):** nano-gpt (four-band `steps` ladder, trace
passthrough landed 07-17) + OpenRouter (plain `toggle`, Together-only, 07-18). The
`reasoningTraceHidden` passthrough follow-up is **RESOLVED**. One follow-up remains:
**Lex's safetymaxxed bench** — the "once Inkling reaches OpenRouter" trigger is now
**met**, so ping Lex and revisit `freedomOriented` (currently `null` → `Uncensored?`)
with his result instead of guessing.

**Active workstream remains the backend** (Block 6, proxy + sync → v0.3.0) — see
[[STATUS-BACKEND]]. Inkling was a curation by-catch on the client/catalogue side.

**→ UI/UX makeover — essentially complete.** All surfaces have landed on master
via the design-language pass and the deployed v0.1.x line: design language,
**main menu**, **My Account**, **My Settings (+ pickers)**, **My Integrations**,
**My Knowledge**, **My Treasury**, **My History**, **My Circle + the persona
editor** (now a `hub` + per-NavTile sub-pages, `c9a12506`), and the **chat
usability pass** (cockpit pages + topbar rebuild, `v0.1.2`). **Remaining makeover
work:** the deferred sub-surfaces (chat `DocumentPicker`, persona-editor
`KnowledgeSection`, the attach-picker Quick-Sheet) — fold each in with its parent.

**Pending makeover-wide follow-ons** (fold in when a relevant surface is
touched): the **design-language pass** deferrals — picker static-vs-live-Save
row-affordance grammar (SOFT-5) + Mindspace live-preview; PageBar crumb
tap-target <44px + `:focus-visible` rings; a shared focus-trap adoption for
ReadingOverlay/ConfirmDialog (the picker focus-trap is the extractable helper);
the `.cs-btn` `:hover`/`:focus-visible` a11y states; a **tap-target sweep** —
bump the shared `.cs-overflow-trigger` (`⋯`) from 32px to a 40–44px hit area and
space adjacent small glyph targets (e.g. the bookmark star + `⋯`) — flagged by
Laura at the My History pre-squash as a cross-surface call. **Cleanup unblocked:** the
old web-select-codec consolidation is now moot (the duplicating sections were
removed). **Start fresh after Chris's `/clear`.**

*Out of alpha scope:* **Projects feature REMOVED** (deferred to after the backend
— needs Chris's project-oriented-memory mental model + new IA; it is a navigation
primitive that would be built on the about-to-change IA). **Live voice: DONE.**

**Older pre-roadmap items (likely stale — verify before acting):**

1. **Retry observability** — the only concrete pre-roadmap
   implementation item. Wire an `onRetry`/logging seam into
   `packages/llm-unified/src/retry.ts` and its three call-sites
   (`stream-completion`, `one-shot-completion`, suite `binding`) so
   transient 5xx/429s stop failing silently (today's Tensorix
   timeouts were invisible at the retry layer). Logging half is doable
   immediately; metrics half + loop consolidation hang on the
   client-sink design question. Full brief:
   [[insights/2026-05-31-retry-helper-brief]].
2. **Roadmap discussion** — Chris has a clear 4-week picture: ship a
   chat client people already enjoy (not every feature, but something
   that delights and doesn't annoy). Sequence the items below against
   that goal.

**Deferred into the 4-week roadmap (was the abandoned alpha ceremony):**

- **Alpha release** — `v0.0.1` tag, one-time Pages-source flip
  ("Deploy from a branch" → "GitHub Actions" at
  `github.com/symphonic-navigator/chatsundere/settings/pages`), verify
  the deploy at `teaser.chatsundere.me/alpha/`, then invite the first
  testers ("ausgewählt, technisch sehr affine User" who don't need
  Setup-Hints). Re-sequence as a roadmap milestone.
- **Manual smoke of alpha-prep** — spec §7 items 1-10 on a real
  device (retry under transient 5xx, retry-on-abort cleanup, affordance
  breathing + scroll-to-end + pin glow, per-card streaming orb,
  reduced-motion respect). Fold into the alpha milestone.
- **Phase 5 (Bookmarks + Setup-Hints)** — gated on Lyra's wireframe +
  first-tester feedback. Date-group headers (dropped in Task 13) revisit
  here.

**Known follow-ups (non-blocking):**

- Cockpit-draft localStorage tests (8 failures) — pre-existing jsdom
  cascade; investigate test-env setup separately.
- Migrate four sibling `filter(b => b.type === 'text').map+join`
  duplicates in `chat-page.tsx`, `data/send-message.ts`,
  `state/stream-manager.store.ts` to call `flattenAnswerText` from
  `lib/content-blocks.ts` so the helper is the single source of
  truth across the codebase.
- Port the dormant `extras.thinking` reference in
  `packages/llm-unified/src/one-shot-completion.ts` to consume the
  new `ReasoningIntent` shape via `applyReasoningToBody` — currently
  dead via the only caller (title-generator), but a divergence from
  `stream-completion.ts` that future one-shot callers would trip
  over.
- Stream-manager-store test-env setTimeout leak (deletes handles
  200 ms after a successful stream test ends, sometimes wiping a
  handle that a later test created with the same chat-id) — fix
  with `vi.useFakeTimers()` or a teardown-aware delete.
- `MINDSPACE_FALLBACK` in `ChatStream.tsx` is currently
  `{} as ResolvedMindspace` — load-bearing because `ReasoningPill`
  currently `void`s the prop. Will NPE if a future consumer reads
  `mindspace.accent` etc. without the store populated first.
- ~~Port chatsune's `_retry.py` to a TS retry helper for
  `stream-completion`~~ **Done** — `packages/llm-unified/src/retry.ts`
  is the full port (low-level `shouldRetryStatus`/`computeRetryDelay`/
  `parseRetryAfter` + high-level `withRetry<T>`), wired into
  `stream-completion`, `one-shot-completion` (background path, e.g.
  title-gen), and the suite `binding`. **What remains** (not the port):
  make retries *observable* (the helper logs/counts nothing — chatsune's
  did; CLAUDE.md §6), consolidate the two inline loops, and lock the
  "background calls go through `withRetry`/`runOneShotCompletion`, never
  bare `fetch`" convention so memory-extraction etc. inherit it. Brief:
  [[insights/2026-05-31-retry-helper-brief]].

---

## Pointers

- Full shipped history (per-block changelog): [[insights/changelog/README]]
- Server-coupled work: [[STATUS-BACKEND]]
- Block 1 design spec: [`superpowers/specs/2026-05-23-client-block-1-design.md`](../superpowers/specs/2026-05-23-client-block-1-design.md)
- UX concept (Chris + Lyra): [`UX-CONCEPT.md`](../UX-CONCEPT.md)
- Visual ground truth (interactive wireframe): [`chatsundere-prototype.html`](../chatsundere-prototype.html)
- All open todos: [[insights/follow-ups-index]]
- Decisions: `decisions/0001–0028` (plus Block-1 Decisions 17–28 in
  the Block-1 design spec linked above — these are the Phase-2
  brainstorm decisions; promoted ADRs may follow)
- Design briefs: `briefs/phase 0/`
- Session journal: `insights/YYYY-MM-DD-*.md`
- Recent commits: `git log --oneline -20`
