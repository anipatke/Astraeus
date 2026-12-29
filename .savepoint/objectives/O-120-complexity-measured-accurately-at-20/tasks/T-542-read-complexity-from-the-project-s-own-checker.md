---
id: T-542
objective: O-120
title: Read complexity from the project's own checker
status: done
check_waiver: {task: T-542, reason: 'Owner chose "Close, push, start copy-paste (Recommended)" (2026-12-29), told that closing skips the optional extra task checks; C-260 Full Objective Check is CLEAR.', actor: {role: owner, session: check-o117-c254-20261229}, recorded_at: '2026-12-29T05:58:10Z'}
depends_on: []
owner_validation: {required: false}
planned_by: {role: planner, session: check-o117-c254-20261229}
---

# Read complexity from the project's own checker

## Outcome

O-120 success conditions 1 and 2.

## User Check

After the next official health check, the board's complexity measure reads Good with 20.

## Done When

- O-120 success conditions 1 and 2 met, each with a named result.

## Context Files

`tools/health/complexity-csv.mjs`, `.savepoint/health/config.json`, `eslint.config.js`, `docs/agents/build.md` (Health scanners).

## Design References

`.savepoint/Design.md`, the Code Health paragraph.

## Guardrails

CODE-01, TEST-01, TEST-03, STYLE-05, STYLE-10.

## Implementation Plan

1. Write the converter with the limit at 0 and disable comments ignored; fail on a file it cannot parse.
2. Point the health config at it, named `eslint`, Good and Watch 20.
3. Test it, and that the config limit equals the lint limit.

## Boundaries

As O-120.

## Technical Verification

`quality_gates` and `check:pack`. The browser steps the diff calls for run at the Full Objective Check.

## Technical Evidence

Executor session check-o117-c254-20261229, 2026-12-29, on 6aa6a488. The executor also planned this Task.

1. 20,045 functions, highest 20, in about 8 s. Every file lizard listed is covered except two with no function of their own (a type declaration file and one cast lizard misread); 11 more are covered that it missed. Tests: `complexityCsv.test.ts`, 4 cases.
2. Good and Watch are 20 in the config; a test holds them equal to the lint limit. Owner decision: O-120 plan, "20 now, then trial 10 (Recommended)".

Gates: `npm run lint`, `typecheck`, `build` pass; `npm test` 419 files, 6527 passed, 2 skipped; `check:pack` 1,877,196 raw / 540,023 gzip.

Limits: no official snapshot was taken; the Full Objective Check takes it. Savepoint still stores the provider key `lizard-csv`.

## Drift Notes

Reflected in `.savepoint/Design.md` and `docs/agents/build.md` where the reading changed; otherwise none.
