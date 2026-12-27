---
id: T-535
title: Slide with the mouse and with two fingers
objective: O-116
status: planned
depends_on: [{task: T-537, requires: clear}]
owner_validation: {required: false}
planned_by: {role: planner, session: plan-g039-20261228}
---

# Slide with the mouse and with two fingers

## Outcome

`panning: true` lets a visitor slide by middle drag, right drag or two-finger drag, through both ways of embedding.

## User Check

With the last Task's demo scene: middle and right drag slide, left drag turns, two fingers slide and pinch at once.

## Done When

- Option off or absent: every gesture test of 0.15.2 passes unchanged, middle and right drag still turn, and the browser menu is untouched.
- The point at the view centre's depth stays under the pointer at several distances, window sizes and both scales.
- Two fingers slide and pinch in one gesture; lifting one finger causes no jump.
- Middle click, right click and a still two-finger touch select nothing; no browser menu, auto-scroll or paste over the scene.
- Taps, names and hit areas line up after a slide. Tapping the current object eases back at the same zoom.
- One test suite covers `mount` and `AstraeusScene`; two viewers on a page keep their own option. Look-out gestures unchanged.

## Context Files

`packages/astraeus/src/app/CameraController.tsx` (`attachOrbitGestures`), `packages/astraeus/src/app/scenePointer.ts`, `packages/astraeus/src/app/scenePicking.ts` (`TapTracker`), `packages/astraeus/src/app/AstraeusScene.tsx`, `packages/astraeus/src/app/App.tsx`, `packages/astraeus/src/api/mount.ts`, `packages/astraeus/src/api/AstraeusScene.tsx`, `packages/astraeus/src/shell/AstraeusShell.tsx` (`pickObject`), `packages/astraeus/tests/cameraAndNamesDom.test.ts`, `packages/astraeus/tests/pointerAndFeatureLayerDom.test.ts`, `packages/astraeus/tests/lifecycle.test.ts`.

## Design References

`.savepoint/objectives/O-116-slide-the-orbit-view/Objective.md` under "Architectural Considerations"; `.savepoint/Design.md` under "Viewer interface".

## Guardrails

ARCH-02, ARCH-03, ARCH-06, API-01..07, TEST-01..04, CODE-02, STYLE-01, STYLE-05, STYLE-07, STYLE-10.

## Implementation Plan

1. Pass the option through both embedding paths to the pointer code.
2. Fix the drag's mode at the first press; slide by the midpoint's movement with two pointers, beside the pinch.
3. Suppress the browser defaults, only with the option on.
4. Make a tap on the framed object ease back when slid.

## Boundaries

As O-116.

## Technical Verification

Focused tests while iterating; `quality_gates` at hand-off.

## Technical Evidence

Pending execution.

## Drift Notes

None yet. Architecture changes are reconciled in the Objective's last Task.
