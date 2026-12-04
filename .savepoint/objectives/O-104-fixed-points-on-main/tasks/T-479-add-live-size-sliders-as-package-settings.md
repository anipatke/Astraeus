---
id: T-479
objective: O-104
title: Add live size sliders as package settings
status: planned
check_waiver: {task: T-479, reason: 'Owner said "orchestrate 104" (G-029, 2026-12-05): standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: orchestrate-o104-20261205}, recorded_at: '2026-12-04T20:55:09Z'}
depends_on: [{task: T-478, requires: clear}]
owner_validation: {required: false}
planned_by: {role: planner, session: plan-o104-20261205}
---

# Add live size sliders as package settings

## Outcome

A host gives each fixed point a generic per-point size weight from 0 to 1, in place of fixed px, or another generic per-point form recorded in Drift Notes with its reason. Two look settings set the px for weight 1 and weight 0: the largest and smallest point sizes. Each has a Developer-drawer slider and a page-address override, and a change applies live without rebuilding the scene. A host can also set them in code through `setLook`. This resolves I-213.

## User Check

None at this step. The owner uses the sliders in the Hyades demo at T-480.

## Done When

- `LookInput` has the two settings, with named units, ranges and defaults (API-04). They are in the one look table (`app/look.ts`) with precedence address > `setLook` > drawer > default, and the API-06 mapping test passes.
- A live change updates the drawn sizes in the next frame with no rebuild. A test proves it through the frame stage. A made-up configuration proves the generic shape (ARCH-03).
- The README look table, lock and CHANGELOG are updated.
- The size cost is measured and recorded.
- I-213 gets a `repair_attempted` history entry.

## Context Files

`packages/astraeus/src/api/look.ts`, `packages/astraeus/src/app/look.ts`, `packages/astraeus/src/api/fixedPoints.ts`, `packages/astraeus/src/app/FixedPointsView.ts`, `.savepoint/issues/I-213-star-size-sliders-as-a-package-setting.md`, `packages/astraeus-demo-hyades/src/starMapping.ts` (the demo's mapping, as the use case only).

## Design References

`.savepoint/Design.md` under `Headless use and looks as settings`.

## Guardrails

API-04, API-06, ARCH-01, ARCH-03, TEST-01..03.

## Implementation Plan

1. Decide the per-point form and the setting names, and record them in Drift Notes.
2. Add the look entries and the shader uniforms.
3. Wire the drawer sliders and the address keys, then add the tests and docs.

## Boundaries

No star words. No demo change (T-480).

## Technical Verification

Focused tests, `measure:example` and `check:pack`.

## Technical Evidence

Pending execution.

## Drift Notes

Pending.
