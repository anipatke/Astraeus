---
id: I-220
title: The engine limit pin in publicBuild.test.ts was not moved with the cap raise
type: defect
status: resolved
source:
  kind: check
  check: C-233
  actor: {role: checker, session: check-o106-20261205}
  at: '2026-12-05T09:51:41Z'
tasks: [T-492]
checks: [C-233, C-234]
guardrail_ids: [TEST-01]
severity: high
resolution:
  disposition: verified
  check: C-234
  actor: {role: checker, session: recheck-o106-20261205}
  at: '2026-12-05T10:05:30Z'
  reason: 'C-234 CLEAR on b29570dc: publicBuild.test.ts pins { rawLimit: 1_859_500, gzipLimit: 533_800 } with the owner quote, equal to ENGINE_LIMIT (independent node probe: one pin, values match; no stale copy of the old values); npm test 6,016 passed, 0 failed, 2 skipped; health snapshot sha256:f44c6ec4... does not block clearance (tests: no finding).'
history:
  - at: '2026-12-05T09:51:41Z'
    actor: {role: checker, session: check-o106-20261205}
    kind: observed
    note: 'C-233 full gate (`npm run test:full`, 2026-12-05T09:47:48Z..09:48:53Z, HEAD 5653a585): 1 failed / 6,015 passed / 2 skipped (387 files). The failing case is the one that pins the engine cap; the health snapshot sha256:938098de... reports "tests: 1 failing" and blocks clearance.'
    check: C-233
  - at: '2026-12-05T10:01:18Z'
    actor: {role: executor, session: orchestrate-o106-20261205}
    kind: repair_attempted
    note: 'Coordinator moved the pin in packages/astraeus-site/tests/publicBuild.test.ts:175 to { rawLimit: 1_859_500, gzipLimit: 533_800 } with the owner quote "Raise to 1,859,500 / 533,800 (Recommended)". publicBuild.test.ts 22/22 pass; full gate and health check to be rerun by the recheck.'
  - at: '2026-12-05T10:05:30Z'
    actor: {role: checker, session: recheck-o106-20261205}
    kind: rechecked
    note: 'C-234: Proof Needed met; closed as verified. Pin equals ENGINE_LIMIT and quotes "Raise to 1,859,500 / 533,800 (Recommended)"; npm test (quality gate) 387 files, 6,016 passed, 0 failed; test:full same; check:pack 1,859,037 / 533,441 within 1,859,500 / 533,800; savepoint health check O-106 snapshot sha256:f44c6ec446a98d0e8c7e139becc2c667a5fbb68124f908b2271eae90048f447b does not block clearance.'
    check: C-234
---

# I-220: The engine limit pin in publicBuild.test.ts was not moved with the cap raise

## Summary

Commit 5653a585 (O-106 T-492) raised `ENGINE_LIMIT` in `packages/astraeus-site/tools/validate/engine-budget.mjs:29` to `{ rawLimit: 1_859_500, gzipLimit: 533_800 }` on the owner's approval ("Raise to 1,859,500 / 533,800 (Recommended)"). The fast suite pins that limit in `packages/astraeus-site/tests/publicBuild.test.ts:175`, which still expects `{ rawLimit: 1_855_000, gzipLimit: 532_500 }`. The pin is there on purpose, so that a raise must change a test as well. The raise is approved. Only the pin, with the owner's quote, was not updated. The coordinator's last full-gate run (after T-490) came before this commit, so the gate was not rerun after the raise.

## Evidence

- `npx vitest run packages/astraeus-site/tests/publicBuild.test.ts` fails with: `first-load size budget (T-070) > holds the engine and each demo to separate limits ... (O-051 T-221)`, `AssertionError: expected { Object (rawLimit, gzipLimit) } to deeply equal { Object (rawLimit, gzipLimit) }` at line 175.
- Expected: the quality gate `npm test` (and `test:full`) passes after an owner-approved cap raise. Actual: it fails 1 of 6,018.
- Measured size is within the new cap (`npm run check:pack`: "engine budget: 1859037 B raw (limit 1859500), 533441 B gzip (limit 533800)"), so this is about the pinned number only, not the size.

## Proof Needed

- `publicBuild.test.ts` pins `{ rawLimit: 1_859_500, gzipLimit: 533_800 }` and quotes the owner's approval, in the same style as the earlier pins.
- `npm test` (the `quality_gates.test` command) passes with 0 failed. A fresh `savepoint health check O-106 .` no longer reports a failing test.
