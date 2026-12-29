---
id: I-244
title: "The two-viewers sliding test fails now and then on GitHub"
type: verification
status: open
source:
  kind: report
  actor: {role: planner, session: check-o117-c254-20261229}
  at: '2026-12-29T00:41:07Z'
severity: medium
history:
  - at: '2026-12-29T00:41:07Z'
    actor: {role: planner, session: check-o117-c254-20261229}
    kind: observed
    note: 'Failed on main in CI runs 52204299247 and 52415697741; the same commits passed on their tag runs.'
---

# I-244: The two-viewers sliding test fails now and then on GitHub

## Summary

`packages/astraeus/tests/slideGestures.test.ts` "two viewers on a page keep their own" sometimes fails on the GitHub runner with `[true, true]` instead of `[true, false]`. It also runs before publishing, so it can stop a release.

## Evidence

The two CI runs named in the history. Cause, reproduced in the plan review: `controls()` returns whichever viewer drew last, and the first viewer redraws on its 100 ms clock timer after the second has drawn. The engine does not share the option.

## Proof Needed

The test reads each viewer's own controls, passes 150 of 150 with a 60 to 120 ms busy wait around the second mount, and still fails when two viewers really share the option.
