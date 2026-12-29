---
id: T-548
objective: O-123
title: Refuse a date that does not exist
status: done
check_waiver: {task: T-548, reason: 'Owner said "if it''s clear, close it and prepare 0.15.5" (2026-12-29); C-264 Full Objective Check is CLEAR and the optional task check is skipped.', actor: {role: owner, session: check-o117-c254-20261229}, recorded_at: '2026-12-29T08:53:51Z'}
depends_on: []
owner_validation: {required: false}
planned_by: {role: planner, session: check-o117-c254-20261229}
---

# Refuse a date that does not exist

## Outcome

O-123 success conditions 1 and 2 (I-226).

## User Check

None visual. An app that passes "2026-02-30" gets an error that names it.

## Done When

- O-123 success conditions 1 and 2 met, each with a named test.

## Context Files

`packages/astraeus/src/core/timeInput.ts`, `packages/astraeus/src/api/time.ts`, `packages/astraeus/tests/timeInputDays.test.ts`.

## Design References

None: no architecture change.

## Guardrails

API-05, TEST-01, TEST-02, STYLE-07.

## Implementation Plan

1. Table tests over impossible and edge days, red first.
2. One rule in `timeInputMs`: the text's day must survive a round trip through the calendar.

## Boundaries

No other time form changes.

## Technical Verification

`quality_gates`, `check:pack`. Browser steps as the policy asks, at the Full Objective Check.

## Technical Evidence

Executor session check-o117-c254-20261229, 2026-12-29, branch `o123-small-fixes`, on 4ae0dd4e. The executor also planned this Task.

`timeInputDays.test.ts`: 29 cases, 17 red before the fix, all green after: 13 impossible forms (4 of them, with month 00 or 13 or day 00 or 32, were refused already), 8 edge days read to the same instant, every day of 1900 to 2299, and seven calls (`setTime`, `stateOf`, `setTimeline`, `addEvents`, `addTrajectory`, `addBodyFromElements`, `setMoonPanel`), each with its own code and the text named. Not in that list but through the same function: story panels, `shownDuring`, activities, groups and the page address.

`npm run lint`, `typecheck`, `build` pass; `npm test` 423 files, 6576 passed, 2 skipped; `check:pack` 1,874,289 raw / 540,041 gzip.

Limits: no browser step run.

## Drift Notes

None.
