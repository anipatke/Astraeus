---
id: T-482
title: Tidy the point size settings
objective: O-105
status: done
check_waiver: {task: T-482, reason: 'Owner said "ok continue" to running O-105 the same way as O-104 (orchestrate, 2026-12-05): standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: orchestrate-o105-20261205}, recorded_at: '2026-12-05T01:51:37Z'}
depends_on: []
owner_validation: {required: false}
planned_by: {role: planner, session: plan-o105-20261205}
---

# Tidy the point size settings

## Outcome

The three non-blocking C-230 observations are fixed. `sizeScale` refuses a non-finite number. A `pointMinPx` above `pointMaxPx` never flips the sizes, because the smaller value always draws weight 0. The Hyades demo reads the engine's default point sizes instead of repeating 6 / 1 px.

## User Check

None.

## Done When

- `sizeScale: Infinity`, `NaN`, 0 and text each throw `bad-fixed-points`. One table test covers them, and the check uses the shared `isPositive` from `api/inputChecks.ts`.
- With `pointMinPx` 10 and `pointMaxPx` 2, weight 0 draws 2 px and weight 1 draws 10 px. A test goes through the frame stage, and the README look row states the rule.
- The demo has no literal 6 or 1 px default; it takes them from the engine (for example `handle.look`, or an exported default). A grep shows it, and the demo tests stay green.
- No public type change. The API lock is unchanged, or changed only by a doc line.

## Context Files

`packages/astraeus/src/api/fixedPoints.ts`, `packages/astraeus/src/api/inputChecks.ts`, `packages/astraeus/src/app/FixedPointsView.ts`, `packages/astraeus/src/app/look.ts`, `packages/astraeus/tests/fixedPointsSizes.test.ts`, `packages/astraeus-demo-hyades/src/starMapping.ts`, `packages/astraeus-demo-hyades/src/experiences/hyades/sizeControls.ts`; `.savepoint/checks/C-230-o-104-full-objective-check.md` (Observations).

## Design References

`.savepoint/Design.md` under `Core layers and demos`, `Headless use and looks as settings`.

## Guardrails

API-04, API-05, ARCH-03, STYLE-07, TEST-01..03.

## Implementation Plan

1. Route the `sizeScale` check through `isPositive`.
2. Order the two size looks where they are used.
3. Point the demo at the engine defaults.

## Boundaries

No new settings or error codes. No change to how size looks are set.

## Technical Verification

Focused tests; the coordinator runs the full gate. `measure:example` records the size change; the engine cap is 1,855,000 / 532,100, and a red goes to the owner.

## Technical Evidence

| Done When | Evidence |
|---|---|
| sizeScale Infinity/NaN/0/text throw `bad-fixed-points` via `isPositive` | `api/fixedPoints.ts` now `input.sizeScale !== undefined && !isPositive(input.sizeScale)`; the existing `it.each` table in `fixedPointsSizes.test.ts` gained rows for Infinity, NaN and -1 (0 and text were there) |
| min 10 / max 2: weight 0 draws 2 px, weight 1 draws 10 px, through the frame stage; README row states it | New test "a pointMinPx above pointMaxPx never flips the sizes" (uSize `[2, 8]`); `FixedPointsView.place` uses min/abs of the two; README `pointmax`/`pointmin` row: "the smaller draws weight 0" |
| Demo has no literal 6/1 default | `DEFAULT_POINT_SIZES` in `sizeControls.ts` read from `new Scene().look`; grep for `6`/`1` px defaults in demo src finds none; `hyadesSizesAndEarth.test.ts` (asserts 6/1) green |
| No public type change | No `.d.ts`/type edits; `apiSurface`, `apiReference`, `releaseBreaks`, `apiRules`, `packageBoundaries` green |

Commands: `npm run typecheck` clean; eslint (TS6 shim) on the 4 changed source/test files clean; prettier clean (after one write on sizeControls.ts). `npx vitest run` over `tests/fixedPoints*.test.ts`, `look.test.ts`, `sceneFrame.test.ts`, `viewDisposal.test.ts`, `apiImports.test.ts`, `publicApi.test.ts` (astraeus), astraeus-site `apiRules|apiSurface|releaseBreaks|apiReference|packageBoundaries`, and all astraeus-demo-hyades tests: 22 files, 319 tests passed (before the prettier rewrite; the sizes test file rerun green after). `npm run measure:example`: engine 1,854,692 raw (cap 1,855,000) / 531,993 gzip (cap 532,100). `npm run check:pack` pass.

Files changed: `packages/astraeus/src/api/fixedPoints.ts`, `packages/astraeus/src/app/FixedPointsView.ts`, `packages/astraeus/README.md`, `packages/astraeus/tests/fixedPointsSizes.test.ts`, `packages/astraeus-demo-hyades/src/experiences/hyades/sizeControls.ts`. No extra reads.

Limitations: `new Scene().look` runs once at module load of sizeControls.

## Drift Notes

None.

Coordinator wave gate (orchestrate-o105-20261205): `npm run typecheck && npm run lint && npm test` exit 0; 377 files, 5936 passed, 2 skipped. Marked done by the coordinator under the owner's "ok continue" (O-105 run like O-104).
