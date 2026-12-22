# ADR 0045: `packages/crypto` is dual-licensed, LGPL-3.0-or-later or Apache-2.0

## Status

Accepted (2026-12-22), decided by Chris. Amends [ADR 0002](0002-agplv3-for-apps.md) for `packages/crypto` only.

## Context

ADR 0002 put `packages/crypto` under LGPLv3, so that other projects can reuse it while improvements come back. The files said `LGPL-3.0-only`. On 2026-11-17 Chris decided that Chatsundere's LGPL libraries move to `LGPL-3.0-or-later`.

The LGPL still asks something of everyone who reuses the package: modifications to it stay under the LGPL, and a combined work must let its users replace the library. Apache-2.0 asks for neither, and it includes an express patent grant.

## Decision

1. **`packages/crypto` is licensed `LGPL-3.0-or-later OR Apache-2.0`.** Whoever uses it chooses either licence.
2. **Every source file carries that SPDX expression**, and so does `package.json`. The package holds `LICENSE-LGPL` and `LICENSE-APACHE`.
3. **No other package changes here.** Apps stay under the AGPL, `packages/shared-types` stays MIT, and the other LGPL libraries keep their current licence until their move to "or later" is made separately.

## Consequences

- **The package can be reused more widely**, including in projects that cannot accept the LGPL's terms.
- **Improvements no longer have to come back.** Anyone who chooses Apache-2.0 may keep modifications closed. This gives up ADR 0002's reason for the LGPL, for this package.
- **The apps are unaffected.** Both licences are compatible with AGPLv3, and the apps' network clause still binds operators.
- **Contributions to this package must be offered under both licences**, or the choice is lost for the files they touch.
- **It cannot be taken back for released code.** A later version may change the licence; copies already received under Apache-2.0 keep it.
- **Before a publication on npm**, `LICENSE-LGPL` needs the full LGPLv3 and GPLv3 texts. Today it points to the repository root, which is not part of the published package.
