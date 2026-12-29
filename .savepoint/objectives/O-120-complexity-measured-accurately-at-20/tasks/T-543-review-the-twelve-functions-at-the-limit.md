---
id: T-543
objective: O-120
title: Review the twelve functions at the limit
status: done
check_waiver: {task: T-543, reason: 'Owner chose "Close, push, start copy-paste (Recommended)" (2026-12-29), told that closing skips the optional extra task checks; C-260 Full Objective Check is CLEAR.', actor: {role: owner, session: check-o117-c254-20261229}, recorded_at: '2026-12-29T05:58:10Z'}
depends_on: []
owner_validation: {required: false}
planned_by: {role: planner, session: check-o117-c254-20261229}
---

# Review the twelve functions at the limit

## Outcome

O-120 success condition 3.

## User Check

None visual. The camera buttons keep their icons and words.

## Done When

- Each of the 12 is simplified or has a recorded reason.

## Context Files

`packages/astraeus/src/api/data.ts`, `packages/astraeus/src/shell/ObjectControls.tsx`, and the other ten functions named in the evidence.

## Design References

`.savepoint/Design.md`, the Code Health paragraph.

## Guardrails

CODE-01, TEST-01, TEST-03, STYLE-05, STYLE-10.

## Implementation Plan

1. Read all 12.
2. Change only what then reads better.
3. Record the reason for each one left.

## Boundaries

As O-120.

## Technical Verification

`quality_gates` and `check:pack`. The browser steps the diff calls for run at the Full Objective Check.

## Technical Evidence

Executor session check-o117-c254-20261229, 2026-12-29, on 6aa6a488. The executor also planned this Task.

Changed: `installData` 20 to 6 (two named steps). `objectControlParts`: two parallel choices of icon and word became one table; it still scores 20, because the measure counts inner functions separately.

Left, with the reason:

- `checkShape` (planSkyFigures): in the trial of 10.
- `OrbitSetView.sync`, `updateOverlays`, the label placing in `SceneLabels`: run every frame; not measured, so not touched.
- `assembleScene`, `buildTracked`: straight lists of steps whose order fixes which error comes first.
- `AstraeusShell`: the score is mostly default and optional values; a split would only pass its many values on.
- `constellations` (data package): one linear pass from names to figures.
- Two in `journey-look-out.mjs`: browser check scripts, read top to bottom.

`npm run lint`, `typecheck`, `build` pass; `npm test` 419 files, 6527 passed, 2 skipped; `check:pack` 1,877,196 raw / 540,023 gzip.

Limits: no browser step run.

## Drift Notes

Reflected in `.savepoint/Design.md` and `docs/agents/build.md` where the reading changed; otherwise none.
