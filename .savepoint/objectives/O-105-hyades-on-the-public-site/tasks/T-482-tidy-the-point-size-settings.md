---
id: T-482
title: Tidy the point size settings
objective: O-105
status: planned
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

Pending execution.

## Drift Notes

Pending.
