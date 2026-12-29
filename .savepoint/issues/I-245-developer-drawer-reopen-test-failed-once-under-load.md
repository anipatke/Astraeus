---
id: I-245
title: "The Developer drawer reopen test failed once under load"
type: defect
status: resolved
source:
  kind: report
  actor: {role: executor, session: check-o117-c254-20261229}
  at: '2026-12-29T02:03:25Z'
severity: low
checks: [C-258, C-259, C-260]
resolution:
  disposition: verified
  check: C-260
  actor: {role: checker, session: check-o120-c260-20261229}
  at: '2026-12-29T05:41:00Z'
  reason: 'C-260 is CLEAR: the cause is reproduced on main, the repair holds on the branch, and the tests pass repeatedly under load.'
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
  - at: '2026-12-29T03:51:06Z'
    actor: {role: checker, session: check-o120-c258-20261229}
    kind: rechecked
    check: C-258
    note: 'C-258 independent audit at 583c9770: Proof Needed met. Reproduced stale-close self-shutting bug on main (wide & phone, ChildDrawer unmounts twice) and verified repair on HEAD (stays open, no spurious callback); verified phone rule closes developerMode for all 5 detail sheets (card, about, moons, tile, shelf:*) both initially and after surviving a close-reopen cycle; verified host-driven developerMode scenarios (initial true, rapid multi-toggle, StrictMode, wide-to-phone resize, card-developer-card, simultaneous updates); verified 6/6 parallel runs of developerDrawerFolds.test.ts + panelPlacementDom.test.ts under 8-worker CPU load plus sequential npm test (32/32, 12/12) and synthetic-journey browser step. Unverified: real phone, Firefox, Safari. Stays open only because C-258 is NEEDS WORK on the environment-blocked browser smoke step (Google Fonts TLS proxy error on 3 unmodified static pages); the next CLEAR Check closes I-245 as verified unless its files change.'
  - at: '2026-12-29T04:07:00Z'
    actor: {role: checker, session: check-o120-c259-20261229}
    kind: rechecked
    check: C-259
    note: 'C-259 independent re-check at 8acdf276 (superseding C-258): packages/astraeus/src/shell/panels/usePanels.ts, developerDrawerFolds.test.ts, and panelPlacementDom.test.ts are unchanged since 583c9770; fresh npm test (developerDrawerFolds.test.ts 32/32, panelPlacementDom.test.ts 12/12) and check:engine-alone (330/330) pass. Technical Proof Needed remains met. Stays open solely because C-259 remains NEEDS WORK on O-120-SC6 (browser smoke step has not passed in an independent Check session outside the sandbox TLS proxy); per issue-capture.md, disposition verified requires a CLEAR Check.'
  - at: '2026-12-29T05:41:00Z'
    actor: {role: checker, session: check-o120-c260-20261229}
    kind: rechecked
    check: C-260
    note: 'C-260 (CLEAR) at e02b62cd: usePanels.ts and both test files unchanged since 583c9770. Re-ran the forced close-and-reopen reproduction (5 of 5: the drawer shuts on main, stays open on the branch, wide and phone; phone rule and host-driven mode hold), npm test (developerDrawerFolds 32 of 32, panelPlacementDom 12 of 12), six runs of both files under 8 busy loops (44 of 44 each), and the synthetic-journey browser step (exit 0). Resolved as verified. Unverified: a real phone, Firefox, Safari.'
---

# I-245: The Developer drawer reopen test failed once under load

## Summary

`packages/astraeus/tests/developerDrawerFolds.test.ts:373` "stops collecting frame timing when the drawer closes, and starts again when it reopens" (via mount) found `frameStats` still null after the drawer was reopened.

## Evidence

One failure in the first O-119 gate run. The change under test was the semver lockfile update, which this test does not use. Cause, found by a forced reproduction: a defect in the viewer, not the test. `useMirroredPanels` (`packages/astraeus/src/shell/panels/usePanels.ts`) copies the developer mode into the panel rule after each draw, and switches the mode off when the rule closes the panel. A mode switched on again before the rule had heard of the close was taken for a close by the rule, so the drawer shut itself. The one failure under load fits this; its own timing was not recorded.

## Proof Needed

The cause is reproduced and named, the test or the engine is repaired to match, and it passes repeatedly under the condition that failed. Raising the timeout without a reproduction is not proof.
