# Decisions — Architecture Decision Records

Each file here records a single decision at the time it was made. Format follows a lightweight Michael Nygard ADR style.

## Format

```markdown
# ADR NNNN: Title

**Date:** YYYY-MM-DD
**Status:** Proposed | Accepted | Superseded by ADR NNNN | Deprecated

## Context
The forces at play, the problem, the constraints.

## Decision
What we chose, in one or two sentences. Imperative voice.

## Consequences
- Positive consequences
- Negative or neutral consequences
- Trade-offs accepted

## References
- Briefs, memories, prior discussions.
```

## Numbering

Sequential, global, four-digit zero-padded: `0001-…`, `0002-…`, etc. No topic prefixes. The number is permanent; if a decision is reversed, supersede via the `Status` field, do not renumber.

## When to write one

When the decision is:

- Architectural (touches more than one component, or hard to reverse).
- Non-obvious (the reasoning would be forgotten in three weeks).
- Politically loaded (licence, privacy posture, security trade-offs).

For small, contained decisions (a variable name, a layout choice), a code comment or an entry in `obsidian/insights/` is enough.

## Index

- [0001](0001-postgres-over-mongodb.md) — PostgreSQL over MongoDB
- [0002](0002-agplv3-for-apps.md) — AGPLv3 for apps, LGPLv3 for libraries, MIT for shared types
- [0003](0003-squash-per-feature.md) — One squashed commit per feature unit
- [0004](0004-bootstrap-cli-not-env.md) — Bootstrap primary admin via CLI, not env-triggered auto-create
- [0005](0005-require-prf-for-passkey-mk-wrapping.md) — Require WebAuthn PRF for passkey-based MK wrapping
- [0006](0006-exactly-one-primary-admin.md) — Exactly one primary admin per system
- [0007](0007-recovery-key-required-at-registration.md) — Recovery key generated and shown once at registration
- [0021](0021-phase0-opaque-first-linking.md) — Backend linking requires OPAQUE first in Phase 0
- [0022](0022-uv-policy-for-webauthn-passkeys.md) — UV-policy for WebAuthn passkeys is `preferred`, not `required`
- [0023](0023-server-at-root-https-api-prefix.md) — Servers hosted at domain root, over HTTPS, with `/api/` prefix
- [0024](0024-single-server-per-account.md) — A `local_account` is linked to at most one server at a time
- [0025](0025-uuidv7-across-the-data-model.md) — UUIDv7 is the universal identifier across the data model
- [0026](0026-pre-disconnect-sync-pull-failure-modes.md) — Pre-disconnect-sync-pull failure modes and recovery flows
- [0027](0027-step-up-authentication-policy.md) — Step-up authentication policy: tiers, mechanisms, and grace windows
- [0038](0038-oauth-for-mcp-connectors.md) — OAuth for MCP connectors is client-side, and tokens sync as ciphertext
- [0039](0039-maintenance-branches-and-version-diary.md) — Maintenance branches, forward-ported models and a version diary
- [0040](0040-filter-juvenile-voices.md) — Juvenile voices are filtered out, openly
- [0041](0041-no-maintenance-branch-for-0.5.md) — No maintenance branch for 0.5; Eidolon builds on its own branch (superseded by 0042)
- [0042](0042-release-0.6-from-master-before-eidolon.md) — 0.6.0 is released from `master` before Eidolon; `maintenance/0.5` after all
- [0043](0043-native-players-for-mcp-media.md) — Native players for MCP media, not MCP Apps
- [0044](0044-reject-cartesia.md) — Cartesia is not integrated: US-only terms and rubber clauses on content
- [0045](0045-dual-license-crypto.md) — `packages/crypto` is dual-licensed, LGPL-3.0-or-later or Apache-2.0
