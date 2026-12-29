---
id: T-544
objective: O-120
title: Try the stricter limit of 10 on eight input checks
status: in_progress
stage: audit
depends_on: []
owner_validation: {required: true}
planned_by: {role: planner, session: check-o117-c254-20261229}
---

# Try the stricter limit of 10 on eight input checks

## Outcome

O-120 success condition 4: the owner has measured facts to decide on going below 20.

## User Check

Read the results and decide: keep the eight, go further, or drop them.

## Done When

- 5 to 8 functions brought to 10 or less, with functions changed, bytes added, faults found and readability reported.
- The owner's decision is recorded.

## Context Files

`packages/astraeus/src/api/`: `planSkyFigures.ts`, `planLabels.ts`, `planPicker.ts`, `fixedPoints.ts`, `lookInput.ts`, `bodySetChecks.ts`, `planPlaces.ts`.

## Design References

None: no architecture change.

## Guardrails

CODE-01, API-01, TEST-03, STYLE-05.

## Implementation Plan

1. Split eight input checks on a branch of their own, keeping every message and its order.
2. Compare old and new source over made-up good and bad inputs.
3. Measure the packed example.

## Boundaries

Eight functions. Nothing outside `src/api/`.

## Technical Verification

`quality_gates`, `check:pack`, the comparison.

## Technical Evidence

Executor session check-o117-c254-20261229, 2026-12-29, branch `o120-trial-10`, on 4bfaa776. The executor also planned this Task.

- Changed, before to after: `checkShape` (planSkyFigures) 20 to 9, `checkCard` (planLabels) 18 to 9, `checkInput` (planPicker) 18 to 9, `checkSelectable` 17 to 4 and `checkArrays` 16 to 8 (fixedPoints), `valueProblem` (lookInput) 16 to 10, `checkElements` (bodySetChecks) 15 to 7, `checkInput` (planPlaces) 15 to 9. No new function is over 10.
- Size: +148 raw, +118 gzip, giving 1,877,344 / 540,141. With the publish runner's usual +190 raw that is 1,877,534, over the 1,877,500 raw limit, so keeping them needs the owner to raise it. Later overtaken: T-545 made the whole smaller, so no raise is needed.
- Faults: none. 6,000 inputs for each of seven calls gave the same answer and message in old and new source, both accepted and refused inputs in every call. `lint`, `typecheck` pass; `npm test` 419 files, 6527 passed, 2 skipped.
- Readability (the executor's judgement): better in four (`checkShape`, `checkSelectable`, planPicker `checkInput`, `checkCard`); about the same in the other four.
- 47 functions in `src/api/` and 232 in the whole scan are still over 10 with the trial in.

Limits: eight functions of the simplest kind; per-frame and camera code was not tried. No browser step run.

Owner decision, 2026-12-29: "Keep them and go further" (T-545).

## Drift Notes

None.
