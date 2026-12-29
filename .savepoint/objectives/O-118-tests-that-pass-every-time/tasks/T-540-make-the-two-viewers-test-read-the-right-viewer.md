---
id: T-540
objective: O-118
title: Make the two-viewers test read the right viewer
status: done
check_waiver: {task: T-540, reason: 'Owner chose "Close it and push (Recommended)" (2026-12-29), told that this skips the optional extra task check; C-256 Full Objective Check is CLEAR.', actor: {role: owner, session: check-o117-c254-20261229}, recorded_at: '2026-12-29T01:57:32Z'}
depends_on: []
owner_validation: {required: false}
planned_by: {role: planner, session: check-o117-c254-20261229}
---

# Make the two-viewers test read the right viewer

## Outcome

O-118 outcome (I-244).

## User Check

None visual. The next push shows GitHub's checks passing on Node 22 and 24.

## Done When

- O-118 success conditions 1 to 4 met, each with a named result.

## Context Files

`packages/astraeus/tests/slideGestures.test.ts`, `packages/astraeus/tests/twoViewers.test.ts` (the stand-in at its top).

## Design References

None: tests only.

## Guardrails

TEST-01, TEST-02, STYLE-10.

## Implementation Plan

1. The stand-in scene records its controls by element; `controls` reads those of a given host.
2. The two-viewers test lets the first viewer redraw after the second has drawn, then reads each viewer.
3. Reproduce the CI failure in a copy with a busy wait, before and after.
4. Search the other tests that read the latest drawn scene for two live viewers.

## Boundaries

No engine change. No change to what the tests assert.

## Technical Verification

`quality_gates`. No browser step: no source or browser script changes.

## Technical Evidence

Executor session check-o117-c254-20261229, 2026-12-29, branch o118-code-health, on 0681f47e. The executor also planned this Task.

Per O-118 condition:

1. Cause named: the test, not the engine. `controls()` read whichever viewer drew last, and the first viewer redraws on its 100 ms clock.
2. In a scratch copy, 150 runs with a 60 to 120 ms busy wait before the second mount: old test 62 failed with the CI error `[true, true]`, repaired test 150 passed. With the second viewer also given `panning: true`, the repaired test fails. The repaired test itself waits 150 ms, so every run covers a redraw of the first viewer.
3. Searched the tests that read the latest drawn scene and open more than one viewer (18 files). Each other one closes a viewer before opening the next, or never renders the spare root (`addressDom.test.ts`), or does not read controls while two are alive (`lifecycle.test.ts` "the same frozen scene mounts into a second element and both draw"). None changed.
4. `npm run lint`, `typecheck`, `build` pass; `npm test` 418 files, 6521 passed, 2 skipped. GitHub CI waits for the next push.

Files changed: `packages/astraeus/tests/slideGestures.test.ts`. Extra reads: `addressDom.test.ts`, `lifecycle.test.ts`, `domSetup.ts` (condition 3); `App.tsx` clock timer (condition 1).

Limits: run on Node 22.22.2 only; not on Node 24 or on GitHub. No Task Check or waiver recorded.

## Drift Notes

None: no architecture change.
