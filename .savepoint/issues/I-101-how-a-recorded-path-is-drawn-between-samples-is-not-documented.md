---
id: I-101
title: 'How a recorded path is drawn between samples is not documented'
type: verification
status: resolved
source:
  kind: report
  actor: {role: owner, session: voyager-feedback-20261030}
  at: '2026-10-30T20:08:15Z'
tasks: [T-549]
severity: medium
checks: [C-264]
resolution:
  disposition: verified
  check: C-264
  actor: {role: checker, session: check-o123-c264-20261229}
  at: '2026-12-29T08:55:00Z'
history:
  - at: '2026-10-30T20:08:15Z'
    actor: {role: planner, session: voyager-feedback-20261030}
    kind: observed
    note: 'Reported from the Voyager downstream app (astraeus@0.3.0 from npm, public API only, JPL Horizons data), pasted by the owner.'
  - at: '2026-12-29T08:36:41Z'
    actor: {role: executor, session: check-o117-c254-20261229}
    kind: repair_attempted
    note: 'README "How close together samples must be", with figures held by samplesBetween.test.ts; evidence in T-549. The optional warning is not added.'
  - at: '2026-12-29T08:55:00Z'
    actor: {role: checker, session: check-o123-c264-20261229}
    kind: rechecked
    note: 'README section checked sentence by sentence against the code and an independent two-body flyby: table figures hold as upper bounds (0.23%, 6.0%, 0.0027%, 0.39%), the Voyager 1 example gives 180,804 km and 3.34 h. No warning was added, so that proof line does not apply.'
    check: C-264
---

# I-101: How a recorded path is drawn between samples is not documented

## Summary

With daily samples through a Jupiter flyby the drawn path put the probe 180,300 km from Jupiter instead of 348,436 km; hourly samples fixed it. Users cannot tell how dense samples must be, or whether velocities are used between samples.

## Evidence

- Reported figures: daily samples gave 180,300 km closest approach, true 348,436 km; hourly samples matched.
- Reporter's fix: document the interpolation and whether velocities are used; optionally warn in the Developer drawer when a path bends sharply between two samples.

## Proof Needed

- The README says how positions between samples are found (method, and whether `velocityKmS` is used) and gives sampling guidance for close flybys.
- If a warning is added: a test path with a sharp bend between two samples triggers it; a smooth one does not.
