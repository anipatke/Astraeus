---
id: T-541
objective: O-119
title: Update the library that has a security warning
status: done
check_waiver: {task: T-541, reason: 'Owner chose "Close, push, then investigate (Recommended)" (2026-12-29), told that this skips the optional extra task check; C-257 Full Objective Check is CLEAR.', actor: {role: owner, session: check-o117-c254-20261229}, recorded_at: '2026-12-29T02:24:00Z'}
depends_on: []
owner_validation: {required: false}
planned_by: {role: planner, session: check-o117-c254-20261229}
---

# Update the library that has a security warning

## Outcome

O-119 outcome.

## User Check

None visual. The board's library measure reads Good after the next health check.

## Done When

- O-119 success conditions 1 to 3 met, each with a named result.

## Context Files

`package-lock.json` (the three `semver` entries), `package.json` (`devDependencies`).

## Design References

None: development tooling only.

## Guardrails

TEST-01, STYLE-10.

## Implementation Plan

1. Move the two 6.3.1 entries to 6.3.2 and the 7.8.5 entry to 7.8.6, with the registry's integrity values.
2. Prove a clean `npm ci` in a copy, `npm audit` and osv-scanner.
3. Run the gates, and `check:engine-alone`, whose script imports semver.

## Boundaries

As O-119.

## Technical Verification

`quality_gates`, `check:engine-alone`. No browser step: no source, site or browser script changes.

## Technical Evidence

Executor session check-o117-c254-20261229, 2026-12-29, branch o119-library-warning, on 2935acaf. The executor also planned this Task.

Per O-119 condition:

1. In a copy after a clean `npm ci`: `npm audit` 0 vulnerabilities, osv-scanner "No issues found", registry signatures verified for 216 packages. The official health snapshot is still to run, at the Full Objective Check.
2. `package-lock.json` only, 9 lines: `semver` 6.3.1 to 6.3.2 twice, 7.8.5 to 7.8.6 once, all marked development only. Edited by hand with the registry's integrity values, because `npm update semver` missed 7.8.5 and dropped six unrelated `libc` fields. `npm ci` left the file unchanged. No published package names semver.
3. `npm run lint`, `typecheck`, `build`, `check:engine-alone` pass. `npm test`: the first run, beside lint and typecheck, had 1 failure (`developerDrawerFolds.test.ts:373`, logged as I-245); the second, run alone, 418 files, 6521 passed, 2 skipped.

The three installed copies in the main checkout were replaced from that clean install, not by `npm ci`, to leave the owner's running preview alone.

Files changed: `package-lock.json`. Extra reads: `tools/check-engine-alone.mjs` (it imports semver), `developerDrawerFolds.test.ts` (the failure).

Limits: Node 22.22.2 only. No Task Check or waiver recorded.

## Drift Notes

None: no architecture change.
