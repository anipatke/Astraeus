---
id: I-215
title: Dependency advisories in cross-spawn, ws and minimatch
type: verification
status: open
source:
  kind: check
  check: C-228
  actor: {role: checker, session: check-o103-20261204}
  at: '2026-12-04T10:55:00Z'
checks: [C-228]
severity: low
history:
  - at: '2026-12-04T10:55:00Z'
    actor: {role: checker, session: check-o103-20261204}
    kind: observed
    note: 'Official Code Health snapshot sha256:bd5c715b... blocks clearance on dependency vulnerabilities (1 critical, 2 high, 2 medium). Pre-existing locked versions; not introduced by O-103.'
    check: C-228
  - at: '2026-12-04T11:08:00Z'
    actor: {role: executor, session: repair-o103-20261204}
    kind: repair_attempted
    note: 'Repair on branch o103-hyades-renderer-spike by owner decision (2026-12-04, asked by the coordinator: Fix them on this branch now), not verified. ws 8.22.0 -> 8.23.1 by npm update (transitive via happy-dom). cross-spawn and minimatch could not be reached by npm update: cross-spawn stayed at 7.0.6 although eslint 10.12.0 allows ^7.0.6, and minimatch fixes need 11.0.8+ while the pinned eslint 10.12.0, @eslint/config-array 0.23.5 and @typescript-eslint/typescript-estree 8.71.2 ask for ^10; so two root overrides were added (package.json: cross-spawn ^7.1.2, minimatch ^11.0.8), giving cross-spawn 7.1.2 and minimatch 11.0.10 (+ its new dependency @isaacs/nonrecursive-glob-match 1.1.0). No direct dependency changed; lock diff 19+/11- (the libc fields npm 10.9.7 dropped were restored). Evidence: npm audit: found 0 vulnerabilities; npm ls --all exit 0; npm run lint, typecheck, build pass; npm test 375 files, 5941 passed, 2 skipped; check:public-build, check:pack, measure:example, check:node-consumer pass. Not run: savepoint health check (checker only), so the health snapshot verdict is unverified.'
---

# I-215: Dependency advisories in cross-spawn, ws and minimatch

## Summary

The Code Health snapshot taken by the O-103 Full Check (C-228) blocks clearance on dependency vulnerabilities in `package-lock.json`:

| Package | Locked | Advisory | CVSS | Fixed in |
|---|---|---|---|---|
| cross-spawn | 7.0.6 | GHSA-ghv9-86vm-4v8m (command injection on Windows when spawning batch files) | 9.2 | 7.1.0 |
| cross-spawn | 7.0.6 | GHSA-m6qr-m48x-3xhh (argument injection on Windows via backslashes) | 8.3 | 7.1.0 |
| ws | 8.22.0 | GHSA-37g9-w4hg-h9qr (memory exhaustion via automatic pong responses) | 7.5 | see advisory |
| minimatch | 10.2.6 | GHSA-g3hv-75wg-m249 (globparts DoS) | 6.9 | 11.0.1 |
| minimatch | 10.2.6 | GHSA-c859-jr93-m5j4 (`escape()` mismatch) | 5.4 | 11.0.8 |

These versions are the same on main; O-103 changed only the workspace entry in the lock. C-227's snapshot (2026-11-27) did not block, so the advisories are newer. They sit in development tooling, not in the engine's runtime dependencies.

## Evidence

- `savepoint health check O-103`, snapshot `sha256:bd5c715b32b8beab26742fd6d7f3a1b3094b5992bab44c3f10e5a4bcb1cbc4c6` (2026-12-04T10:54Z): "dependency_vulnerabilities … blocks clearance; 3 known critical or high severity".
- `osv-scanner scan source --lockfile package-lock.json` (same session) for the severities above.
- `git diff main...HEAD -- package-lock.json`: only `astraeus-demo-hyades` entries.

## Proof Needed

A dependency update on main (overrides or upgraded parents) that moves `cross-spawn`, `ws` and `minimatch` to fixed versions, the gates green, and a health snapshot whose vulnerability instance no longer blocks; or an explicit owner `accepted` resolution with the reason (dev-only, Windows-only paths).
