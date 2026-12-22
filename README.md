# Chatsundere

> Chat + Tsuntsun towards regulation & censorship, Deredere towards the user.

End-to-end-encrypted, local-first AI companion platform. The backend stores
ciphertext only; it never sees user data, passphrases, or master keys. Users
join via QR-encoded one-time invitations. Anyone can self-host the backend
and build their own client against the same APIs.

**Status:** private development. The first public release is v0.1.0 — see
the ADRs under [`obsidian/decisions/`](obsidian/decisions/) for the trail.

## Quick start

Full instructions: [`obsidian/ONBOARDING.md`](obsidian/ONBOARDING.md).

```bash
git clone <this-repository> chatsundere
cd chatsundere
mise install
pnpm install
./dev.sh          # infra + migrations + all services + client, hot reload
```

### Local development scripts

The dev stack runs the supporting **infrastructure in Docker** (Postgres, Redis,
Garage, Prometheus, Grafana) and the **backend services on the host** via
`bun --watch` for fast iteration. Three repo-root scripts drive it:

| Script | What it does |
|---|---|
| `./dev.sh` | Everything: brings up infra, ensures the databases, runs migrations, then starts `auth` (:3100), `sync` (:3200), `proxy` (:8080) and the user-client (:3000) with hot reload. Ctrl-C stops the services. |
| `./dev-infra.sh` | Infra + databases + migrations only — use it when you run the services yourself (e.g. from Rider). `start-infra.sh` is a backwards-compatible alias. |
| `./dev-down.sh` | Stops the infra containers (data preserved). `./dev-down.sh --wipe` also deletes every volume for a clean slate. |

Development secrets are **deliberately committed** in `apps/*/.env.dev` — they are
throwaway values loaded only against the loopback-bound dev compose and are never
used in any deployment (production secrets are generated per-deployment by
[`deploy/generate.sh`](deploy/README.md) into a git-ignored `deploy/out/`). The dev
scripts load them explicitly with `bun --env-file=.env.dev`, so no
`scripts/setup-dev.sh` step is needed for the local stack. In the client's
server-linking flow, point at the auth-service at `http://localhost:3100`; it
advertises the local proxy and sync URLs via `GET /api/v1/config`.

## Layout

| Directory | Contents |
|---|---|
| `apps/user-client` | PWA, mobile-first (port 3000) |
| `apps/admin-client` | Admin UI (port 5174, served under `/admin/`) |
| `apps/auth-service` | OPAQUE + Passkey + JWT (port 3100) |
| `apps/sync-service` | Encrypted vault (Phase 1, port 3200) |
| `apps/proxy-service` | Authenticated LLM proxy (Phase 2, port 3300) |
| `packages/crypto` | Client-side crypto primitives |
| `packages/shared-types` | Wire-format TypeScript types |
| `packages/llm-unified` | Provider adapters (Phase 2+) |
| `infra/` | Docker Compose, Prometheus, Grafana provisioning |
| `docs/` | Public teaser site for chatsune.me (HTML, no Markdown rendering) |
| `obsidian/` | Vault — briefs, ADRs, insights, architecture and onboarding docs |
| `scripts/` | Bootstrap and helper scripts |
| `superpowers/` | Specs and implementation plans |

## Environment variables

Every service has its own `.env.example`. After `scripts/setup-dev.sh` runs, you have working `.env` files for development.

### `apps/auth-service`

All secret keys (`AUTH_JWT_PRIVATE_KEY`, `*_HMAC_KEY*`) ship empty in
`.env.example` and are filled with generated dev values by
`scripts/setup-dev.sh`. Each is a 32-byte base64url string; the validator
rejects anything shorter than 40 characters.

| Variable | Purpose | Example |
|---|---|---|
| `NODE_ENV` | `development` / `production` / `test` | `development` |
| `PORT` | HTTP listening port | `3100` |
| `LOG_LEVEL` | pino level | `debug` |
| `API_BASE_URL` | Public URL of this auth-service (JWT audience + OPAQUE server identity) | `http://localhost:3100/auth` |
| `DATABASE_URL` | Postgres connection string for `auth_db` | `postgres://chatsundere:dev@localhost:5432/auth_db` |
| `TEST_DATABASE_URL` | Separate Postgres DB for integration tests (truncated each run) | `postgres://chatsundere:dev@localhost:5432/auth_db_test` |
| `REDIS_URL` | Redis connection (DB 0) | `redis://localhost:6379/0` |
| `AUTH_JWT_PRIVATE_KEY` | Ed25519 signing seed, base64url (generated) | _(generated)_ |
| `INVITATION_HMAC_KEY` | Keyed hashing of invitation tokens (generated) | _(generated)_ |
| `REFRESH_TOKEN_HMAC_KEY` | Keyed hashing of refresh tokens (generated) | _(generated)_ |
| `HMAC_KEY_PENDING_CODES` | Keyed hashing of invitation/pairing codes (generated) | _(generated)_ |
| `DECOY_WRAP_KEY` | Derives decoy OPAQUE wraps for unknown/suspended login/start (generated) | _(generated)_ |
| `CORS_ALLOWED_ORIGINS` | Comma-separated allowed origins | `http://localhost:3000,http://localhost:5174` |

### `apps/sync-service`

| Variable | Purpose | Example |
|---|---|---|
| `NODE_ENV`, `PORT`, `LOG_LEVEL` | as above | `3200` |
| `DATABASE_URL` | `sync_db` (created when sync-service ships its schema) | `postgres://chatsundere:dev@localhost:5432/sync_db` |
| `REDIS_URL` | Redis (DB 1) | `redis://localhost:6379/1` |
| `JWT_ISSUER`, `JWT_AUDIENCE` | match auth-service | `chatsundere-auth`, `chatsundere-services` |
| `AUTH_JWKS_URL` | Where to fetch the auth-service public JWKS | `http://localhost:3100/v1/jwks` |
| `S3_*` | Vault blob storage (Phase 1) | _(commented)_ |

### `apps/proxy-service`

| Variable | Purpose | Example |
|---|---|---|
| `NODE_ENV`, `PORT`, `LOG_LEVEL` | as above | `3300` |
| `DATABASE_URL` | `proxy_db` (Phase 2) | `postgres://chatsundere:dev@localhost:5432/proxy_db` |
| `REDIS_URL` | Redis (DB 2) | `redis://localhost:6379/2` |
| `JWT_ISSUER`, `JWT_AUDIENCE` | match auth-service | as above |
| `AUTH_JWKS_URL` | as above | `http://localhost:3100/v1/jwks` |
| `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, … | Upstream LLM provider keys (Phase 2+) | _(commented)_ |

### `apps/user-client` and `apps/admin-client`

| Variable | Purpose | Example |
|---|---|---|
| `VITE_AUTH_URL` | Auth-service base URL | `http://localhost:3100` |
| `VITE_SYNC_URL` | Sync-service base URL; dev server only, overrides discovery | `http://localhost:3200` |
| `VITE_PROXY_URL` | Proxy-service base URL; dev server only, overrides discovery | `http://localhost:8090` |

The local dev values for both overrides are committed in `apps/user-client/.env.development`: discovery advertises https URLs, while the dev services listen on plain http.

## Audio and video from MCP connectors

Since 0.6.0, when an MCP tool returns audio or video (as content blocks, `resource_link`s, or HTTPS links inside its JSON, as ElevenLabs and Higgsfield do), the client saves the file as an artefact right away and shows it as a native player in the chat: play/pause, current and total time, a thumb-sized seek bar, and inline video with a poster. Only one sound plays at a time, read-aloud and live voice included. Saved files appear under **Audio & video** in the Treasury and travel in transfers. Provider HTML views (MCP Apps) are not rendered; see [ADR 0043](obsidian/decisions/0043-native-players-for-mcp-media.md).

## Curating model & provider support

Model and provider support in `packages/llm-unified` is curated by maintainers
with the **`/curate` skill** ([`.claude/skills/curate/`](.claude/skills/curate/)) —
an interactive Claude Code workflow rather than a one-shot CLI. Reach for it to
onboard a provider, integrate a model, or verify and repair a misbehaving
offering (e.g. a tool call failing on a given provider). Adapters are validated
against real end-to-end protocol behaviour via a deterministic conversation-suite,
run locally — never in CI, since provider keys never enter CI. The skill's
`references/` hold the per-mode playbooks; start at
[`SKILL.md`](.claude/skills/curate/SKILL.md).

## Versioning & deployment

SemVer with annotated tags `vX.Y.Z`; the whole process is
[`obsidian/RELEASE-PROCESS.md`](obsidian/RELEASE-PROCESS.md)
([ADR 0039](obsidian/decisions/0039-maintenance-branches-and-version-diary.md)).

- **`master`** is the next minor release. A push builds
  `<version.txt>-pre.<run-number>` images tagged `:master` and runs on
  staging; it never reaches alpha users.
- **`maintenance/X.Y`** is the maintenance line of the released minor version
  (now `maintenance/0.3`): newly curated models, security fixes and bug fixes
  only, forward-ported to `master` the same day.
- **A tag `vX.Y.Z`** builds `X.Y.Z` images. Only the highest stable tag
  moves `:latest`, which deployments follow.
- **GitHub Pages** serves two artefacts: the public teaser site, from
  `master` on every push, and the alpha PWA at
  `https://teaser.chatsundere.me/alpha/`, always built from the highest
  stable tag. There is intentionally no link from the teaser to the alpha;
  access is invite-only by URL.

`version.txt` at the repo root holds the version a branch is preparing.

## Licensing

| Path | Licence | Why |
|---|---|---|
| `apps/*` | AGPL-3.0-only | Server software stays copyleft, including network use |
| `packages/crypto` | LGPL-3.0-or-later OR Apache-2.0 | Reusable in other projects, under either licence |
| `packages/llm-unified` | LGPL-3.0-only | Reusable in other projects, improvements come back |
| `packages/shared-types` | MIT | Pure types, trivially reusable |
| `docs/` | _(see chatsune.me site)_ | Marketing site |

See [ADR 0002](obsidian/decisions/0002-agplv3-for-apps.md) for the AGPL choice and [ADR 0045](obsidian/decisions/0045-dual-license-crypto.md) for the dual licence of `packages/crypto`.

## Further reading

- [Lyra's design briefs](obsidian/briefs/)
- [ADRs](obsidian/decisions/)
- [Project journal](obsidian/insights/)
- [Architecture](obsidian/ARCHITECTURE.md) _(skeleton, filled as services land)_
- [The `/curate` skill](.claude/skills/curate/) — curating model & provider support
