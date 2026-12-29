---
id: T-549
objective: O-123
title: Explain how close together a path's samples must be
status: done
check_waiver: {task: T-549, reason: 'Owner said "if it''s clear, close it and prepare 0.15.5" (2026-12-29); C-264 Full Objective Check is CLEAR and the optional task check is skipped.', actor: {role: owner, session: check-o117-c254-20261229}, recorded_at: '2026-12-29T08:53:51Z'}
depends_on: []
owner_validation: {required: false}
planned_by: {role: planner, session: check-o117-c254-20261229}
---

# Explain how close together a path's samples must be

## Outcome

O-123 success condition 3 (I-101).

## User Check

Read "How close together samples must be" in `packages/astraeus/README.md`.

## Done When

- O-123 success condition 3 met, with the figures held by a test.

## Context Files

`packages/astraeus/README.md` (Bodies and paths), `packages/astraeus/src/core/sampledTrajectory.ts`, `packages/astraeus/tests/samplesBetween.test.ts`.

## Design References

None: no architecture change.

## Guardrails

ARCH-03, TEST-01, STYLE-08.

## Implementation Plan

1. Read the rule from the code: curve or straight line for the object, straight line for what is drawn.
2. Measure it on made-up flybys; write a spacing rule with its error.
3. Hold the figures with a test that also reads the README.

## Boundaries

No warning in the viewer; no change to how a path is drawn.

## Technical Verification

`quality_gates`.

## Technical Evidence

Executor session check-o117-c254-20261229, 2026-12-29, branch `o123-small-fixes`, on 4ae0dd4e. The executor also planned this Task.

- `samplesBetween.test.ts`: 7 cases through `Scene.stateOf`, four flybys from eccentricity 1.01 to 10, three sample phases each, against the exact two-body motion. The README's four figures are upper bounds of what they give.
- The Voyager 1 figure was worked out outside the repository, on a two-body flyby (348,890 km, 10.8 km/s at infinity): daily samples with velocities give 181,000 km at the worst phase, against the 180,300 km reported in I-101. The README rounds both.
- The public reference page stays as it was apart from one clause in `TimeInput`: a longer note on samples put it over its size limit, so the README alone carries the guide.

Gates as T-548.

Limits: one flyby shape (two-body, one planet); a path near several bodies at once was not measured.

## Drift Notes

None.
