---
id: T-477
objective: O-104
title: Share the engine's repeated input checks
status: done
check_waiver: {task: T-477, reason: 'Owner said "orchestrate 104" (G-029, 2026-12-05): standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: orchestrate-o104-20261205}, recorded_at: '2026-12-04T20:55:09Z'}
depends_on: []
owner_validation: {required: false}
planned_by: {role: planner, session: plan-o104-20261205}
---

# Share the engine's repeated input checks

## Outcome

The small input helpers repeated across `packages/astraeus/src/api/`, such as `isText` (copied in about 10 modules) and its kin, have one shared home. So do the card-field checks used by `addBody`, `addBodySet` and `addFixedPoints`. Every public call keeps the same errors, codes and messages, and the engine's first download is smaller.

## User Check

None. This is internal and behaviour-preserving.

## Done When

- A grep shows each helper defined once and imported where it was copied. Each moved helper has a focused test, or an existing named test that covers it.
- Every `src/api` throw stays a `SceneError` with the same code (API-05). The README error table, the API lock and the reachable-type checks are unchanged.
- `npm run measure:example` reports the before and after first-download size, raw and gzip, in Technical Evidence.
- No public surface change.

## Context Files

`packages/astraeus/src/api/fixedPoints.ts`, `packages/astraeus/src/api/bodySetInput.ts`, `packages/astraeus/src/api/scene.ts` (`addBody`), `packages/astraeus/src/api/errors.ts`; the results of `grep -rn "function isText" packages/astraeus/src/api`.

## Design References

`.savepoint/Design.md` under `Errors and labels that tell the truth (O-083)`, `Size budgets are split`.

## Guardrails

API-04, API-05, STYLE-07, STYLE-10, TEST-01..03.

## Implementation Plan

1. Inventory the duplicates and their exact behaviours. Where two copies differ, keep each caller's behaviour.
2. Move the helpers to one module and update the imports.
3. Run the api tests and measure the size.

## Boundaries

No behaviour or message change. No public API change.

## Technical Verification

Focused tests while iterating. The coordinator runs the full gate per wave.

## Technical Evidence

New `packages/astraeus/src/api/inputChecks.ts` holds `isText`, `isTexts`, `isNumber`, `isPositive`, `isObject`, `isFacts`. Imported in aboutInput, activity, bodySetChecks, fixedPoints, planBodies, planLabels, planMoonPanel, planPicker, planPlaces, planSkyFigures (their local copies removed; planBodies' inline facts/sources/limits/labelPriority checks now call the helpers). Same predicates, so the same SceneError codes and messages; no throw site was edited. planLabels' limits check (also requires length > 0) and `isPlainObject`/`isLap` were left as they differ. activity's `isText` was a plain boolean, now a type guard (runtime identical).

| Done When | Evidence |
|---|---|
| Each helper defined once, imported; focused test | `grep -rn "function isText\|const isText" packages/astraeus/src` finds only inputChecks.ts; new `packages/astraeus/tests/inputChecks.test.ts` (5 tests); behaviour covered by existing publicApi*/publicErrorContract tests |
| Same SceneError codes; README table, API lock, reachable types unchanged | no README/lock edits; 124 test files (3028 tests) pass incl. publicErrorContract, apiImports, packageBoundaries, lifecycle/disposal (api-lock/reachable greps) |
| measure:example before/after | first-open total before 1854551 raw / 531744 gzip; after 1853685 raw / 531624 gzip (-866 raw / -120 gzip) |
| No public surface change | inputChecks not exported from index.ts; apiImports + packageBoundaries pass |

Commands: `npm run typecheck` clean; eslint (TS6 shim) on changed files clean; prettier --check clean; `npx vitest run` on 132 listed paths (124 files, 3028 tests pass): files from `grep -rl <each changed module> packages/*/tests`, tests using addFixedPoints/addBodySet/addLabel/addPlaces/addPicker/addMoonPanel/addSkyFigure/addActivity/setAbout/addBody(, apiImports, packageBoundaries, publicErrorContract, api-lock/reachable greps, inputChecks.test.ts.
Limitations: saving is small (~0.12 KB gzip); size-limit not run (T-481).

## Drift Notes

None (new internal module `src/api/inputChecks.ts` could be named in the Design.md api map if it lists modules).

Coordinator wave gate (orchestrate-o104-20261205, 2026-12-04T21:00Z): `npm run typecheck && npm run lint && npm test` exit 0; 376 files, 5946 passed, 2 skipped. Marked done by the coordinator under the owner's "orchestrate 104" (standing rule: the coordinator marks steps done once their gates pass).
