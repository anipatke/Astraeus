---
id: T-470
objective: O-103
title: Add a plain points-at-fixed-places layer to the engine
status: planned
check_waiver: {task: T-470, reason: 'Owner said "orchestrate O103" (G-029, 2026-12-04): standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: orchestrate-o103-20261204}, recorded_at: '2026-12-04T07:20:29Z'}
depends_on: [{task: T-469, requires: clear}]
owner_validation: {required: false}
planned_by: {role: planner, session: plan-g029-20261204}
---

# Add a plain points-at-fixed-places layer to the engine

## Outcome

The experimental scene method decided in the previous Task draws fixed points, each with its own position, colour and size. It reuses `dotMaterial`'s round dot and takes an optional host-supplied sprite picture with additive blending. A host-chosen subset is tappable to the usual info card and label. It holds no star, orbit, meteor or catalogue wording, and existing demos draw exactly as before.

## User Check

None at this step; the owner judges looks after the Hyades variants exist.

## Done When

- The layer's files under `packages/astraeus/src/app/` (and the scene method in `src/api/`) follow the previous Task's Drift Notes. Per-frame work is a named stage in `sceneFrame.ts` with a node test (CODE-02).
- A made-up contract test (ARCH-03) covers: per-point colour and size reach the GPU attributes; a sprite picture replaces the dot; picking returns the tapped point's id; a bad input throws a `SceneError` at the call (API-04, API-05); and two viewers keep separate state (API-03).
- The API-surface lock and CHANGELOG mark the method `@experimental` (branch only); no README section.
- Regression: the named group, body-set, sky and `PointsView` tests are unchanged and green, along with `apiImports.test.ts`, `packageBoundaries.test.ts` and the demo test greps (orchestration lesson O-099). `npm run measure:example` shows the engine first download within its cap; a red result goes to the owner with numbers, never a silent raise.

## Context Files

The previous Task's Drift Notes; `packages/astraeus/src/app/dotMaterial.ts`, `packages/astraeus/src/app/sceneFrame.ts`, `packages/astraeus/tests/sceneFrame.test.ts`, `packages/astraeus/src/api/scene.ts` (`addGroup` and the plan wiring it uses), `packages/astraeus/tests/apiImports.test.ts`, `packages/astraeus-site/tests/packageBoundaries.test.ts`, `packages/astraeus-site/tests/apiSurface.test.ts`.

## Design References

`.savepoint/Design.md` under `Core layers and demos`, `A lighter frame loop (O-087)`, `Size budgets are split`.

## Guardrails

ARCH-01..04, API-01..05, CODE-02, TEST-01..03, STYLE-05, STYLE-10.

## Implementation Plan

1. Confirm the previous Task's decision; return REPLAN REQUIRED if it is missing.
2. Add the layer and its scene method; wire picking and labels through the existing selection path.
3. Add the made-up contract tests; update the lock and CHANGELOG as experimental.
4. Run the regression list and measure the size.

## Boundaries

No change to `PointsView`, `KeplerPoints`, `BodySetView` or `SkyView` behaviour; no star vocabulary; no README.

## Technical Verification

Focused tests while iterating; the configured gates (`quality_gates`) at handoff.

## Technical Evidence

Pending execution.

## Drift Notes

Pending: for Design.md `Core layers and demos`, reconciled before the Full Check.
