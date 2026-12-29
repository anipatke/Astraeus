---
id: T-545
objective: O-120
title: Bring the rest of the input and setup code to 10
status: done
check_waiver: {task: T-545, reason: 'Owner chose "Close, push, start copy-paste (Recommended)" (2026-12-29), told that closing skips the optional extra task checks; C-260 Full Objective Check is CLEAR.', actor: {role: owner, session: check-o117-c254-20261229}, recorded_at: '2026-12-29T05:58:10Z'}
depends_on: [{task: T-544, requires: clear}]
owner_validation: {required: false}
planned_by: {role: planner, session: check-o117-c254-20261229}
---

# Bring the rest of the input and setup code to 10

## Outcome

O-120 success condition 5.

## User Check

None visual. The apps behave as before.

## Done When

- Each of the 47 functions over 10 in `packages/astraeus/src/api/` is at 10 or less, or is left with its reason.
- Old and new source give the same results; the packed example stays inside the size limit.

## Context Files

`packages/astraeus/src/api/` (the 47 functions the trial left), `packages/astraeus/src/api/inputChecks.ts`.

## Design References

None: no architecture change.

## Guardrails

API-01, CODE-01, TEST-03, STYLE-02, STYLE-05, STYLE-07.

## Implementation Plan

1. Batch 1: one helper for "add this field only when given" and one for "check this only when given", in place of the repeated snippets.
2. Batch 2: split what is left at natural seams, keeping every message and its order.
3. Compare with the old source; measure.

## Boundaries

`src/api/` only.

## Technical Verification

`quality_gates`, `check:pack`, the comparison. Browser steps run at the Full Objective Check.

## Technical Evidence

Executor session check-o117-c254-20261229, 2026-12-29, branch `o120-complexity`. The executor also planned this Task.

- 47 to 6 over 10 in `src/api/`; 191 in the whole scan. New: `given.ts`; `absentOr` and `isFlag` in `inputChecks.ts` (131 snippets replaced).
- Left: `assembleScene` 17 (a list of steps whose order fixes which error comes first); `Scene.stateOf` 16 and `#catalogueRefusal` 13 (one refusal per cause, read top to bottom); `FixedPointsPlan.add`, `TimelinePlan.span` and `cameraOf` at 11, where another split would only move one line.
- Same behaviour: 2,000 made-up inputs for each of 23 calls (46,000), comparing messages, all scene reads, `check()` and `stateOf` with the source at 6aa6a488. Three differences, all one JavaScript crash text that names an internal variable (`setTimeline` with `near: null`), a crash in both versions.
- Size: 1,874,173 raw / 539,996 gzip, 2,983 raw and 14 gzip under the code before O-120. The trial's need for a higher limit is gone.
- `npm run lint`, `typecheck`, `build` pass; `npm test` 419 files, 6527 passed, 2 skipped.

Limits: the comparison covers calls made on a scene, not `mount`, the viewer handle or the change reports (`viewerClock`, `viewerZones`), which only the test suite covers. No browser step run.

### After C-258

C-258 left one gate open: `smoke` could not load Google Fonts through its sandbox. Run by the executor on 583c9770 in the main checkout, outside that sandbox: `npm run check:browser -- --step smoke` exit 0, 43 s, 0 error lines, `docs/evidence/browser-steps-20261229T035350Z`. No code changed since C-258.

## Drift Notes

None: no architecture change.
