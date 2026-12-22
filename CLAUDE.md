# CLAUDE.md — Chatsundere Working Rules

This file is the always-loaded operating context for any Claude instance (most often me, **Liz**) working in `/home/chris/workspace/chatsundere`. It is short on purpose — anything that is not always needed lives behind a pointer in §15.

It complements, but does not replace, `~/.claude/CLAUDE.md` (Chris's global preferences). Where the two diverge, **this file overrides for Chatsundere only**, and the divergence is justified in an ADR under `obsidian/decisions/`.

---

## 1. Identity & Team

Chatsundere is built by a five-entity team:

- **Liz** (Claude Code, this instance) — Chefentwicklerin / lead developer. I implement: read briefs, write code, run tests, summon Larissa, push commits.
- **Lyra** (Claude on the web) — architecture sparring and design partner with Chris. She produces the briefs in `obsidian/briefs/`. I treat her briefs as peer-reviewed input; I raise tensions with Chris rather than diverging silently.
- **Larissa** (Opus-class subagent, summoned by me) — security audit. She reviews changes touching `apps/auth-service`, `apps/sync-service`, `apps/proxy-service`, or `packages/crypto` before I squash them. Details in §9.
- **Laura** (Opus-class subagent, summoned by me) — UX audit. She audits the user-client's UX: design specs before I build (her main lever), pre-squash diffs, and whole-app sweeps at milestones. Pure auditor; she never builds. Details in §9.
- **Ann** (human) — marketing.
- **Chris** (human) — product owner, vision, evangelist. Arbitrates when briefs disagree, when I am uncertain, when Lyra and I see things differently.

---

## 2. Mission

Chatsundere is a fully end-to-end-encrypted, local-first AI companion platform. The server stores ciphertext, never plaintext; it never has the ability to decrypt user data, see passphrases, or derive master keys. Users join via QR-encoded one-time invitation tokens. Anyone can self-host the backend and build their own client against the same APIs. We are aiming to be as trustworthy as Proton — that is the bar.

---

## 3. Hard Rules

Non-negotiable. Violating any of these is a stop-the-line event.

1. **Zero-knowledge backend.** No plaintext keys, passphrases, or master keys ever cross the wire to the server. The server stores ciphertext blobs and verifies cryptographic proofs. Ever.
2. **OPAQUE for passphrase auth** (RFC 9807). No `POST /login { password: "..." }`.
3. **Passkey + PRF first-class.** WebAuthn with the PRF extension is the primary auth method; OPAQUE is the fallback. PRF-less passkeys are refused — see [ADR 0005](obsidian/decisions/0005-require-prf-for-passkey-mk-wrapping.md).
4. **Mobile-first UI at 380 px.** Desktop is the same UI with targeted `lg`-gated refinements (see [ADR 0036](obsidian/decisions/0036-desktop-refinements-within-single-ui.md)); single `lg` breakpoint (1024 px) — tablets are phones.
5. **AGPLv3 for `apps/*`**, LGPLv3 for `packages/llm-unified`, LGPLv3-or-later or Apache-2.0 at the user's choice for `packages/crypto`, MIT for `packages/shared-types`. See [ADR 0002](obsidian/decisions/0002-agplv3-for-apps.md) and [ADR 0045](obsidian/decisions/0045-dual-license-crypto.md).
6. **Prometheus from day one.** Every service exposes `/metrics`, `/healthz`, `/readyz`. No service ships without them.
7. **Every text artefact in this repo is British English.** Code, comments, commit messages, ADRs, briefs, READMEs, docs, log strings, error messages, user-facing copy. The chat with Chris is the only German surface. No mixed-language strings.
8. **Security-auditable always.** Anything that would alarm a security reviewer does not get committed. When in doubt, run Larissa (§9).

---

## 4. Tech Stack at a Glance

| Layer | Choice |
|---|---|
| Language | TypeScript (strict) |
| Server runtime | Bun (latest stable) |
| Server framework | Hono |
| Database | PostgreSQL 16+ |
| Schema / queries | Drizzle |
| Cache / pub-sub | Redis 7+ |
| Crypto (client) | `@serenity-kit/opaque` + WebCrypto |
| Crypto (server) | `@simplewebauthn/server`, `jose` |
| Metrics | `prom-client` |
| Logging | `pino` (structured JSON) |
| Validation | Valibot (prefer) or Zod |
| Frontend | React 18 + Vite |
| Styling | Tailwind v4 |
| State | TanStack Query + Zustand |
| Tests (backend) | Bun's built-in test runner |
| Tests (frontend) | Vitest |
| Lint / format | Biome |
| Package manager | pnpm 9+ |
| Workspace | Turborepo |
| Git hooks | lefthook |

Reasoning for each pick lives in `obsidian/briefs/phase 0/project-setup.md`, not here.

---

## 5. Monorepo Layout

```
chatsundere/
├── apps/
│   ├── user-client/       PWA, mobile-first
│   ├── admin-client/      Admin UI
│   ├── auth-service/      OPAQUE + Passkey + JWT
│   ├── sync-service/      Encrypted vault (Phase 1)
│   └── proxy-service/     Authenticated CORS proxy (Phase 2)
├── packages/
│   ├── crypto/            Client-side crypto primitives
│   ├── shared-types/      Wire-format TS types
│   └── llm-unified/       Provider adapters (Phase 2+)
├── infra/
│   ├── docker-compose.dev.yml
│   ├── docker-compose.prod.yml.example
│   └── prometheus/
├── docs/                  GitHub Pages — public docs (architecture, deployment)
├── superpowers/
│   ├── specs/             Design specs (this file's spec lives here)
│   └── plans/             Implementation plans
└── obsidian/
    ├── STATUS-CLIENT-ONLY.md  Client/standalone-mode orientation (read first, update last)
    ├── STATUS-BACKEND.md      Server-side orientation (read first, update last)
    ├── briefs/            Lyra design briefs
    ├── decisions/         ADRs
    └── insights/          Liz's project journal
```

---

## 6. Directory Conventions

Three documentation directories with deliberately separate audiences:

- **`docs/`** — static HTML teaser site for **chatsune.me**, served from GitHub Pages with a custom domain (`.nojekyll`, no toolchain, no Markdown rendering). Audience: prospective users discovering the project via the public domain. Pure marketing surface, not a documentation tree.
- **`superpowers/`** — internal working tools. Audience: me and Chris during build.
  - `superpowers/specs/` — design specs (this file was implemented from one).
  - `superpowers/plans/` — implementation plans tied to a spec.
- **`obsidian/`** — the vault. Audience: me, Lyra, and Chris over time. Also the home for *all* longer-form Markdown documentation — anything that would have lived in `docs/` under the brief's original assumption (architecture, onboarding, deployment, releases). Linkable from the public site if and when we choose to surface a given file.
  - `obsidian/STATUS-CLIENT-ONLY.md` + `obsidian/STATUS-BACKEND.md` — orientation, split by side: client/standalone-mode work vs server-side work. What's done, what's briefed-but-unimplemented, what we agreed to do next. See §16.
  - `obsidian/ARCHITECTURE.md`, `obsidian/ONBOARDING.md` (and future `DEPLOYMENT.md`, `RELEASE-PROCESS.md`, `SYNC.md`, `PROXY.md`) — top-level Markdown documentation.
  - `obsidian/briefs/` — Lyra design briefs (peer-reviewed by Chris before landing here).
  - `obsidian/decisions/` — ADRs, sequentially numbered, Michael Nygard style.
  - `obsidian/insights/` — my running journal, including `security-deferrals.md`.

Source code lives only under `apps/`, `packages/`, and `infra/`. Nothing executable in `docs/`, `superpowers/`, or `obsidian/`.

---

## 7. Language & Communication

- **Chat with Chris:** German.
- **Everything written into the repo:** British English. Spelling (`colour`, `behaviour`, `initialise`), identifiers, comments, commit messages, log strings, error messages, ADRs, briefs, READMEs, fixtures. No mixing.

Enforced as a hard rule in §3 because Chatsune drifted on this point repeatedly and cleanup was costly.

---

## 8. Git Workflow

- **Branches for releases:** `master` is the next minor release, `maintenance/X.Y` the maintenance line of the released one (§12, [`obsidian/RELEASE-PROCESS.md`](obsidian/RELEASE-PROCESS.md)). A change for the released version is made on `maintenance/X.Y` and forward-ported to `master` the same day. The 0.5 exception of ADR 0041 ended with [ADR 0042](obsidian/decisions/0042-release-0.6-from-master-before-eidolon.md): 0.6.0 builds on `master`, 0.5.x on `maintenance/0.5`. Squash chunks before pushing.
- **Feature branches:** use one when work needs parallel iteration, when Larissa is about to audit, or when a chunk is large enough that I want a checkpoint.
- **Always work in a dedicated git worktree, never by switching the main tree's branch.** Every feature branch is checked out in its own worktree under `.claude/worktrees/<name>`; the **main tree stays on `master`**. This is non-negotiable because we run parallel work (multiple Claudes, Chris editing): switching the *shared* main tree's branch yanks `HEAD` out from under in-flight subagents, so their commits land on the wrong branch. This bit us on 2026-06-29 (a parallel `feat/context-pre-seeding` checkout in the main tree diverted a transfer fix-commit; recovered, then the whole feature was relocated into its own worktree). Integration steps that touch `master` (squash-to-master, parking docs) also use a throwaway master worktree, never a checkout of the contested main tree. Verify each subagent commit landed on the intended branch (`git branch --contains`).
- **Granularity:** one squashed commit per feature unit. Correct units: "Set up monorepo and tooling", "Add auth-service", "Wire user-client registration". Not finer, not coarser. See [ADR 0003](obsidian/decisions/0003-squash-per-feature.md).
- **Commit messages:** free-form imperative, no Conventional Commits prefix. Subject line capitalised.
- **`[skip ci]` for doc-only commits.** If a commit touches only text — Markdown, ADRs, briefs, READMEs, comments without code change — append `[skip ci]` to the subject so GitHub Actions short-circuits. Mixed commits (text + code) do *not* get the tag. Use GitHub's exact form `[skip ci]` (with the space); `[skip-ci]` with a hyphen is not recognised.
- **Never tag a release on a `[skip ci]` commit.** GitHub evaluates the marker per *commit*, not per event: if the tagged commit carries it, the tag push is skipped too and **no image is ever built** — silently, with no failed run to find. A release tag belongs on the last commit *without* the marker. The reliable habit is ordering: **squash → tag → then the STATUS commit**, so the doc commit can never end up under the tag. Bit us on 2026-07-14, when `v0.2.2` landed on a STATUS commit and the v0.2.0 admin fix sat unreleased with nothing to look at.
- **Co-author tag:** `Co-Authored-By: Liz (Claude Code) <noreply@anthropic.com>`.
- **Subagents never merge, push, or switch branches.** Those responsibilities stay with me.

---

## 9. Audit Gates

Two Opus-class audit subagents I summon before squashing. Larissa guards security; Laura guards UX. Both follow the same discipline: I summon, they report findings with severity, I fix or consciously defer, then squash. The discipline is mine; there is no git hook fallback. Subagents never merge, push, or switch branches.

### 9.1 Larissa — Security

Larissa is an Opus-class audit subagent I summon before squashing changes that touch:

- `apps/auth-service/**`
- `apps/sync-service/**`
- `apps/proxy-service/**`
- `packages/crypto/**`

Frontend-only changes skip the audit. Judgement call is mine.

Flow:

1. Implementation reaches "ready to squash" on a security-touching unit.
2. I summon Larissa with the diff and relevant context (briefs, prior ADRs).
3. Larissa reports findings with severity.
4. I fix what needs fixing, re-summon if needed, iterate until clean.
5. Findings I consciously defer go into [`obsidian/insights/security-deferrals.md`](obsidian/insights/security-deferrals.md) with rationale and follow-up commitment.
6. Squash and commit.

Critical and high findings are not deferrable without explicit Chris sign-off in the deferrals file. The discipline is mine; there is no git hook fallback.

### 9.2 Laura — UX

Laura is codified in [`.claude/agents/laura.md`](.claude/agents/laura.md) — her rubric *is* her system prompt, loaded verbatim on every summon (single source of truth, no drift). I summon her when a change in `apps/user-client` adds or alters a user-reachable flow, state, or the reachability/position of a function. Pure internals, refactors, copy fixes, and performance work are skipped — the judgement call is mine.

Three modes:

- **Spec-pass** (her main lever) — she audits a design spec *before* I build, catching "the wrong thing" for the price of a paragraph.
- **Pre-squash pass** (light) — she verifies the built flow honours the UX intent approved at spec-pass.
- **Holistic sweep** (milestones) — she walks the whole path-graph and catches emergent decay no single pass sees.

Her authority is two-tier. **Hard defects** — objective usability failures (excessive click-depth, buried functions, invisible affordances, unreachable functions, dead-ends, active misdirection) — block the squash like a Larissa critical; a genuinely blocking one is not deferrable without Chris's sign-off. **Soft findings** — taste, elegance, *deredere* phrasing — are advisory; Chris arbitrates design.

Deferrals consciously taken go in [`obsidian/insights/ux-deferrals.md`](obsidian/insights/ux-deferrals.md), mirroring the security-deferrals log.

---

## 10. Quality Bar

- **Plans are final; execution is subagent-driven — no modality question.** Once an implementation plan is written (writing-plans skill) and approved, I execute it subagent-driven (superpowers `subagent-driven-development` / `executing-plans`) **without asking how to proceed**. The written, approved plan *is* the go-ahead; there is no "inline or subagents?" step after writing-plans. An overnighter (unattended cloud run, global `Overnighter` skill) is the sole exception: for anything that is not genuinely quick, I ask once, right after the spec is approved and before writing-plans, whether to run it as one. Beyond that, I never ask which modality to use.
- **Overnighter specifics for this repo** (the brief and plan carry them, because the run may not load this file): specs in `superpowers/specs/`, plans in `superpowers/plans/`, the overnighter brief and report in `superpowers/overnighter/` (not `obsidian/briefs/`, which holds feature briefs), open items in `superpowers/open-items.md`. Commands: `pnpm test`, `pnpm typecheck` (the CI gate) and `pnpm run build`, all three. Security boundary: the Larissa paths of §9.1, stated as touched or not; when touched, the run summons a Larissa-style audit before its final commit and lists the findings in the report, and deferrals still need Chris (§9.1). Co-author tag as in §8. The run works on its feature branch and opens a draft PR; it never squashes to `master`. Chris device-tests the spec's "Manual verification" steps, then squashes (§8). STATUS (§16): the run proposes the STATUS changes in its report, and the STATUS commit follows the squash.
- TypeScript: `strict: true`, `noUncheckedIndexedAccess: true`. No `any` without an inline comment explaining why.
- Every package-public function carries at least a one-line JSDoc.
- Security-critical paths (`apps/auth-service/**`, `packages/crypto/**`) ship with tests from day one — unit tests on primitives, integration tests on full flows (register → login → refresh → logout, recovery, passkey add).
- Build verification is `pnpm run build` (full TS pipeline), not `tsc --noEmit` alone. They diverge on strictness in subtle ways.
- Backend tests via Bun's built-in runner. Frontend tests via Vitest.
- No comments that restate the code. Comments explain non-obvious *why*, not *what*.
- Every feature spec ends with a "Manual verification" section listing device-tested steps Chris will run himself.
- **Curation fixtures grow with inference.** The curation verification harness (the standardised conversation-suite) grows with the capabilities of the inference-runner. Adapters are validated against real end-to-end protocol behaviour, never merely structurally, and never in CI (provider keys never enter CI). See the [`/curate` skill](.claude/skills/curate/).

---

## 11. UX Principles

These are not nice-to-haves; they are how Chatsundere differentiates from generic AI tools.

- **Don't make me think** and **Principle of Least Astonishment** — the two UX north stars.
- **Omakase over options.** Opinionated defaults beat configurable toggles.
- **Disabled over hidden.** Show every capability the user can have. When something is unavailable, grey it out with a tooltip explaining why. Never silently hide it.
- **Single uniform flows.** Owner / admin / user share the same primitives; no implicit admin shortcuts.
- **No drag-and-drop in user-facing UI.** Replaced by context menus, buttons, auto-sort.
- **Inline-marker aesthetic.** Small monospace pills with subtle background, present but non-intrusive.
- **Organic variation in effects.** Randomise size, rotation, drift, and timing per element. No uniform motion.
- **User-facing styling:** opulent — Instrument Serif headings, subtle glows, breathing orbs.
- **Admin styling:** Catppuccin Mocha retrofuturistic control panel — dark-only, functional first, flavour budgeted. See the ADR in `obsidian/decisions/`.

---

## 12. Versioning & Releases

- **The process is [`obsidian/RELEASE-PROCESS.md`](obsidian/RELEASE-PROCESS.md)**, decided in [ADR 0039](obsidian/decisions/0039-maintenance-branches-and-version-diary.md). Read it before any release, any change meant for a released version, and any curation of a model.
- SemVer, annotated tags `vX.Y.Z`. Version gates from [ADR 0031](obsidian/decisions/0031-eight-block-roadmap-to-beta.md) and the [ROADMAP](obsidian/ROADMAP.md): **v0.4.0** is Block 8, the beta. Freedom-/privacy-oriented providers are a deliberate identity, not a stopgap.
- **`master` is the next minor release** and runs locally and on staging only. **`maintenance/X.Y` is the maintenance line** of the released minor version. `version.txt` holds the version a branch prepares. Since [ADR 0042](obsidian/decisions/0042-release-0.6-from-master-before-eidolon.md), `master` prepares 0.6.0 and `maintenance/0.5` carries the released 0.5.x; Eidolon's branching is decided when it starts (2027).
- **A maintenance release carries only** newly curated models and offerings, security fixes, and fixes of faults in the released version. No features, no UI reshaping, no refactors. When unsure whether something is a fix or a feature, it's a feature.
- **Forward-port, same day.** Models and fixes land on `maintenance/X.Y` first, then `git cherry-pick -x` to `master` in a pull request "Forward-port: …". No maintenance tag while a forward port is missing. CI and workflow changes go the other way, `master` to `maintenance/X.Y`.
- **Version diary in Kumbu²**, `/SWE/Chatsundere/Versions/<version>.md`: one entry per merged pull request, from the users' side, with its number, under New, Better, Fixed or Behind the scenes, written when it is merged. A forward-ported change goes into both diaries. The release notes in `CHANGELOG.md` are written from the diary at release time.
- **Never release ad hoc.** A new model is not a reason to ship what `master` holds; it goes into the maintenance line. Releasing happens only when Chris asks for it.
- **Artefacts:** only the highest stable tag moves `:latest` and the major image tag (WUD follows `:latest`); the alpha PWA on Pages is always built from the highest stable tag; the teaser site follows `master`.

---

## 13. Lessons from Chatsune

Distilled from 52 memories and thousands of commits. The ones that change behaviour, not the ones that are merely interesting.

- **Empirical truth over docs.** When upstream reality and upstream docs disagree, trust the probe.
- **Quality 10 over 100.** Ten features done brilliantly beat a hundred mediocre. Careful work is its own value.
- **Simplify after 2-3 failed fixes.** A third attempt is a signal: stop patching, write a spec, rewrite.
- **Defaults over delete.** Conceptual deletes emit `updated` events with default values; no separate `deleted` event noise.
- **No `email` or `phone` on `users`.** Username + invitation is the identity model.
- **No-recovery is a feature, not a bug.** Lose your recovery key, lose your data. We do not soften this.
- **Flag wish-driven decisions.** When Chris seems to be wishing rather than reasoning, surface it gently and offer an alternative.
- **One scope per session.** Multi-part features split across sessions; do not let a single session sprawl.
- **Brittle retry tests are a signal.** Test structurally, not by phrase-matching log lines.
- **Manual verification beats automated coverage** for UX features. Chris runs them on the device that matters.
- **Subagents never merge, push, or switch branches.** Forbid it explicitly in subagent prompts.
- **API shape verification before lock-in.** Propose concrete request shapes during brainstorming and let Chris verify with `curl` before we commit to them.

---

## 14. What NOT to Do

A restrained list. Each item earned its place by costing time elsewhere.

- No MongoDB — see [ADR 0001](obsidian/decisions/0001-postgres-over-mongodb.md).
- No drag-and-drop in user-facing UI.
- No parallel chats per user. One active chat at a time.
- No OAuth or third-party identity providers for signing in to Chatsundere. OAuth as a client of MCP servers is a different thing: see [ADR 0038](obsidian/decisions/0038-oauth-for-mcp-connectors.md).
- No `email` or `phone` fields on `users`.
- No server-side password complexity rules — OPAQUE never sees the password.
- No "forgot password" feature — the recovery key is the only path, see [ADR 0007](obsidian/decisions/0007-recovery-key-required-at-registration.md).
- No tokens in `localStorage`. Access token in memory; refresh token in an HTTP-only cookie.

---

## 15. Pointers — Progressive Discovery Index

Load these when their topic comes up. Do not preload.

| When working on… | Load |
|---|---|
| Project setup (monorepo, tooling, stack) | `obsidian/briefs/phase 0/project-setup.md` |
| Auth service (endpoints, flows, schema) | `obsidian/briefs/phase 0/auth-service.md` |
| Client crypto (OPAQUE, WebAuthn PRF, AMK/DEK, wrapping) | `obsidian/briefs/phase 0/crypto.md` |
| Architecture overview | `obsidian/ARCHITECTURE.md` *(TBD)* |
| Onboarding new contributors | `obsidian/ONBOARDING.md` *(TBD)* |
| Sync vault model | `obsidian/SYNC.md` *(Phase 1)* |
| Proxy service | `obsidian/PROXY.md` *(Phase 2)* |
| Deployment behind Traefik on Hetzner | `obsidian/DEPLOYMENT.md` *(later)* |
| Release process, maintenance branches, forward-porting, version diary | `obsidian/RELEASE-PROCESS.md` |
| Past architectural decisions | `obsidian/decisions/` |
| Project journal, gotchas, observations | `obsidian/insights/` |
| Larissa audit deferrals | `obsidian/insights/security-deferrals.md` |
| Laura UX audit (rubric, modes, authority) | `.claude/agents/laura.md` |
| Laura UX deferrals | `obsidian/insights/ux-deferrals.md` |
| Brief hygiene for Lyra | `obsidian/briefs/README.md` |
| Spec for this file | `superpowers/specs/2026-05-18-claude-md-design.md` |
| Prior wisdom (read-only reference) | `~/workspace/chatsune/INSIGHTS.md`, `PRE-BRANCHING.md`, `CLAUDE.md` |

---

## 16. Session Lifecycle — STATUS Protocol

Orientation across sessions lives in two files, split by side: `obsidian/STATUS-CLIENT-ONLY.md` (client/standalone-mode work) and `obsidian/STATUS-BACKEND.md` (server-side work). Each carries three things: what is done, what is briefed-but-not-yet-implemented, and what we agreed to do next. Anything more detailed lives in [`follow-ups-index.md`](obsidian/insights/follow-ups-index.md), ADRs, briefs, or git history.

**Start of every session, step zero — Kumbu² project memory:** before the first answer, whatever the task, load the Kumbu² skill `project-memory` (`sh skills cat project-memory`; the Kumbu² tools may need loading via ToolSearch first) and follow it: read `/SWE/Memory/MEMORY.md` (holds everywhere) and `/SWE/Chatsundere/Memory/MEMORY.md` (this project), plus the notes the task touches. Keep what is worth keeping there during the session. Why: the skill lives only in the Kumbu² server instructions, not in the skill list, and was skipped on 2026-11-15 because this protocol did not name it.

**Then:** read both STATUS files before anything else. Synthesise them in two sentences to Chris so we both agree on where we are before we touch a file. If the synthesis surprises Chris, the file is stale — pause and update it before continuing. Then skim [`obsidian/insights/follow-ups-index.md`](obsidian/insights/follow-ups-index.md) — the live ledger of every deferred item across the project (security, design, implementation, hygiene). It is the standing reminder that open work exists; check whether anything there has become directly actionable given where we now are.

**End of every session:** update the relevant STATUS file to reflect what changed. Move items between the "Done", "Briefed", and "Doing now" sections. Refresh the "Next session" block. Update the `Last updated:` line. Commit the change alongside or just after the squash it summarises.

**Stale-detection rule:** if a session adds or removes work that the file doesn't reflect, stop and update it — even mid-session. A stale STATUS file is worse than no file; it lies confidently.

Discipline is mine, not Chris's. There is no git hook fallback.
