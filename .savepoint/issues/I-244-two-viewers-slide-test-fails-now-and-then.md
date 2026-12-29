---
id: I-244
title: "The two-viewers sliding test fails now and then on GitHub"
type: verification
status: resolved
source:
  kind: report
  actor: {role: planner, session: check-o117-c254-20261229}
  at: '2026-12-29T00:41:07Z'
tasks: [T-540]
checks: [C-256]
severity: medium
resolution:
  disposition: verified
  check: C-256
  actor: {role: checker, session: check-o118-c256-20261229}
  at: '2026-12-29T01:54:11Z'
  reason: 'C-256 reproduced the CI failure (18/150 failed with [true,true] on 0681f47e) and verified the per-viewer WeakMap repair passes 150/150 under a 60-120 ms busy wait while failing under three shared-option fault mutations.'
history:
  - at: '2026-12-29T00:41:07Z'
    actor: {role: planner, session: check-o117-c254-20261229}
    kind: observed
    note: 'Failed on main in CI runs 52204299247 and 52415697741; the same commits passed on their tag runs.'
  - at: '2026-12-29T01:54:11Z'
    actor: {role: checker, session: check-o118-c256-20261229}
    kind: rechecked
    check: C-256
    note: 'Verified on 2d12814d: old test failed 18/150 with [true,true] under 60-120 ms busy wait; repaired test passed 150/150, confirmed both viewers redraw during its 150 ms wait, and failed under test-level and engine-level shared-panning mutations. All quality_gates pass and Code Health tests reads Good; GitHub CI confirmation on Node 22 and 24 is owed at the next push.'
---

# I-244: The two-viewers sliding test fails now and then on GitHub

## Summary

`packages/astraeus/tests/slideGestures.test.ts` "two viewers on a page keep their own" sometimes fails on the GitHub runner with `[true, true]` instead of `[true, false]`. It also runs before publishing, so it can stop a release.

## Evidence

The two CI runs named in the history. Cause, reproduced in the plan review: `controls()` returns whichever viewer drew last, and the first viewer redraws on its 100 ms clock timer after the second has drawn. The engine does not share the option.

## Proof Needed

The test reads each viewer's own controls, passes 150 of 150 with a 60 to 120 ms busy wait around the second mount, and still fails when two viewers really share the option.
