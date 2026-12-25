---
id: I-231
title: Vite 8.3.5 carries a critical dev-server advisory
type: verification
status: resolved
source:
  kind: check
  check: C-248
  actor: {role: checker, session: check-o114-20261225}
  at: '2026-12-25T06:22:47Z'
checks: [C-248, C-249]
severity: medium
resolution:
  disposition: verified
  check: C-249
  actor: {role: checker, session: check-o114-20261225}
  at: '2026-12-25T06:33:09Z'
  reason: 'C-249 CLEAR: Vite 8.3.7 in the root, the lock and the four examples; all gates and the browser run with packed examples pass; official snapshot sha256:86a664a15954556b67ea4c135701f1d7c413a1afcdb4f393eb9b45aa250c57f0 shows no vulnerability finding and does not block clearance.'
history:
  - at: '2026-12-25T06:22:47Z'
    actor: {role: checker, session: check-o114-20261225}
    kind: observed
    note: 'Official Code Health snapshot sha256:60ba3ec1... blocks clearance on dependency vulnerabilities (1 critical). Pre-existing locked version, advisory published 2026-12-16; not introduced by O-114.'
    check: C-248
  - at: '2026-12-25T06:50:00Z'
    actor: {role: executor, session: plan-g038-20261225}
    kind: repair_attempted
    note: 'Owner 2026-12-25: "Update it and re-check (Recommended)". vite 8.3.5 -> 8.3.7 in package.json and the four examples; lock moves only its build tree (rolldown 1.2.19, postcss 8.5.35, source-map-js 1.3.0 and optional wasm bindings); the libc fields npm dropped were restored. npm audit: no critical or high, only the moderate semver advisory, left alone. Pass: lint, typecheck, npm test (6393 passed, 2 skipped); in a scratch clone with the same source and node_modules: build, check:pack (1,868,324 / 537,252), check:public-build. Not run: browser steps, savepoint health check (checker only), check:node-consumer, check:react-consumer. Also changed since C-248: the SwitchesInput comment names the Labels exception; fps.mjs evidence renamed .txt so it is not git-ignored; CHANGELOG size figures.'
  - at: '2026-12-25T06:33:09Z'
    actor: {role: checker, session: check-o114-20261225}
    kind: rechecked
    note: 'Proof Needed met under C-249; closed verified. The moderate semver advisory remains and does not block.'
    check: C-249
---

# I-231: Vite 8.3.5 carries a critical dev-server advisory

## Summary

The official Code Health snapshot of the O-114 Full Check (C-248) blocks clearance on one critical advisory in `package-lock.json`:

| Package | Locked | Advisory | CVSS | Fixed in |
|---|---|---|---|---|
| vite | 8.3.5 | GHSA-p4f5-76q4-ffq7, CVE-2026-140097 (remote code execution through a dev server opened to the network) | 9.1 | 8.3.7 |
| semver (moderate, does not block) | 7.8.5 and 6.3.1 | GHSA-rfgr-cjwv-66j6, CVE-2026-137201 (slow range parsing) | 6.2 | 7.8.6 and 6.3.2 |

The version is the same at ed441d28; O-114 changes no dependency. The advisory was published 2026-12-16, after the 0.15.1 release and C-247's clean snapshot. Vite is a development tool: it is not in the published engine. Same package, different advisory: I-066 (8.3.2, resolved by 8.3.5).

The advisory affects only a dev server opened to the network. A supported command does that: `npm run preview:owner -- --lan` passes `--host 0.0.0.0` (`tools/owner-preview.mjs:16`, `:43`). The default preview and the browser checks do not pass a host.

## Evidence

- `savepoint health check O-114`, snapshot `sha256:60ba3ec1822709518d8f9bd90866cb19d16545308bb33f92b06524e84a3672d5` (2026-12-25T06:16:08Z): "Code Health blocks clearance ... dependency_vulnerabilities ... 1 known critical or high severity".
- `osv-scanner scan source -r --format json .` in the same session names the packages, versions and scores above.
- `package.json:57` and the four `examples/*/package.json:16` pin `"vite": "8.3.5"`.
- The advisory was read, not exploited: no attack was tried against a running server.

## Proof Needed

Vite at a fixed version (8.3.7 or later) in the root and the four examples, the gates green, and an official health snapshot whose vulnerability instance no longer blocks; or an explicit owner `accepted` resolution with the reason. Until then, do not use `preview:owner -- --lan` on a network that is not trusted.
