---
id: I-245
title: "The Developer drawer reopen test failed once under load"
type: defect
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
  - at: '2026-12-29T02:29:28Z'
    actor: {role: executor, session: check-o117-c254-20261229}
    kind: repair_attempted
    note: 'Branch i245-drawer-reopen, on e47914f4. The follow now ignores a close that the mode itself caused. New test developerDrawerFolds.test.ts "stays open when it is reopened in the instant it is still closing" presses the cog as the drawer lets go of the frame counter: fails on both embedding paths before the repair, passes after. The phone rule still closes the mode (panelPlacementDom.test.ts "phone, change 11", which fails when the follow is removed). lint, typecheck, build, npm test 6523 passed 2 skipped, check:pack 1,877,156 raw / 540,010 gzip. Unverified: repeated runs under load, any browser step, a real phone.'
---

# I-245: The Developer drawer reopen test failed once under load

## Summary

`packages/astraeus/tests/developerDrawerFolds.test.ts:373` "stops collecting frame timing when the drawer closes, and starts again when it reopens" (via mount) found `frameStats` still null after the drawer was reopened.

## Evidence

One failure in the first O-119 gate run. The change under test was the semver lockfile update, which this test does not use. Cause, found by a forced reproduction: a defect in the viewer, not the test. `useMirroredPanels` (`packages/astraeus/src/shell/panels/usePanels.ts`) copies the developer mode into the panel rule after each draw, and switches the mode off when the rule closes the panel. A mode switched on again before the rule had heard of the close was taken for a close by the rule, so the drawer shut itself. The one failure under load fits this; its own timing was not recorded.

## Proof Needed

The cause is reproduced and named, the test or the engine is repaired to match, and it passes repeatedly under the condition that failed. Raising the timeout without a reproduction is not proof.
