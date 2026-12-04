---
id: T-469
objective: O-103
title: Check stars hold up 150 light-years out
status: planned
check_waiver: {task: T-469, reason: 'Owner said "orchestrate O103" (G-029, 2026-12-04): standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: orchestrate-o103-20261204}, recorded_at: '2026-12-04T07:20:29Z'}
depends_on: []
owner_validation: {required: false}
planned_by: {role: planner, session: plan-g029-20261204}
---

# Check stars hold up 150 light-years out

## Outcome

A recorded decision on whether a scene can draw fixed points at 27–112 pc and how, measured on a throwaway made-up scene with no Hyades data. The decision covers: the camera standing at Earth looking at the points; orbiting through their core; depth order and float32 jitter; the camera reach and far plane; and the scale policy. It also records the experimental layer's exact shape: the scene method name and input (positions in km in EQJ about the scene centre, colour and size per point, an optional sprite picture and blending, a selectable subset with cards) and how picking and labels attach.

## User Check

None. This is an internal technical decision; the owner sees its result in the plan's later steps.

## Done When

- A spike (a test or a scratch scene, not shipped) places points around 1.45e15 km from Earth and reports screen positions stable to under 0.5 px across frames in the Earth view and on an orbit through the core, with correct depth order between near and far members.
- Any limit found (reach, far plane, scale policy, precision) is named with its numbers, and the fix fits inside the generic layer without touching the existing paths. If it doesn't, return REPLAN REQUIRED.
- Drift Notes hold the layer decision: the method signature, `@experimental` marking, the files it will add, and the named existing tests that must stay unchanged (the groups, body-set, sky and `PointsView` suites).

## Context Files

`packages/astraeus/src/app/PointsView.ts` (class header and constructor), `packages/astraeus/src/app/dotMaterial.ts`, `packages/astraeus/src/app/floatingOrigin.ts`, `packages/astraeus/src/app/sceneFraming.ts`, `packages/astraeus/src/app/SkyView.ts` (star shaders only), `packages/astraeus/src/api/scene.ts` (`addGroup`, `setTimeline`), `packages/astraeus/src/api/look.ts` (`sky`).

## Design References

`.savepoint/Design.md` under `Core layers and demos`, `The sky view`, `Units, constants and layers (O-093)`; `docs/architecture/groups-and-time.md` under `Groups and the points layer (O-009)`.

## Guardrails

ARCH-01, ARCH-02, ARCH-04, API-01, CODE-02, STYLE-05.

## Implementation Plan

1. Build the smallest made-up scene with points at stellar distance and the camera at Earth.
2. Measure jitter and depth on the Earth view and the orbit, and find each limit.
3. Write the layer decision in Drift Notes; keep or delete the scratch code.

## Boundaries

No layer implementation, no Hyades data, no change to existing drawing paths.

## Technical Verification

Focused vitest for any measurement test; no browser run (software rendering is fine for geometry, not timing).

## Technical Evidence

Pending execution.

## Drift Notes

Pending: layer decision for T-470 (the next Task).
