---
id: I-245
title: "The Developer drawer reopen test failed once under load"
type: verification
status: open
source:
  kind: report
  actor: {role: executor, session: check-o117-c254-20261229}
  at: '2026-12-29T02:03:25Z'
severity: low
history:
  - at: '2026-12-29T02:03:25Z'
    actor: {role: executor, session: check-o117-c254-20261229}
    kind: observed
    note: 'Failed once in a full npm test run beside lint and typecheck during O-119 (load average about 12). Passed in the next full run, in 3 runs of its file, and in 120 repeats with 14 busy loops on 16 cores. Not reproduced.'
  - at: '2026-12-29T02:22:38Z'
    actor: {role: executor, session: check-o117-c254-20261229}
    kind: observed
    note: 'C-257 judged this unrelated to the semver update and noted that the wait is 10 seconds, not the 1 second first written here. Evidence section corrected.'
---

# I-245: The Developer drawer reopen test failed once under load

## Summary

`packages/astraeus/tests/developerDrawerFolds.test.ts:373` "stops collecting frame timing when the drawer closes, and starts again when it reopens" (via mount) found `frameStats` still null after the drawer was reopened.

## Evidence

One failure in the first O-119 gate run. The change under test was the semver lockfile update, which this test does not use. Cause not known. `vi.waitFor` waits 10 seconds here (`packages/astraeus/vitest.waits.setup.ts`), so a merely slow drawer is unlikely; a click that did not reopen the drawer is the first thing to look at, in the test and in the viewer.

## Proof Needed

The cause is reproduced and named, the test or the engine is repaired to match, and it passes repeatedly under the condition that failed. Raising the timeout without a reproduction is not proof.
