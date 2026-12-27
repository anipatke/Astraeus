---
id: T-538
title: Add Back to centre and the arrow keys
objective: O-116
status: planned
depends_on: [{task: T-535, requires: clear}]
owner_validation: {required: false}
planned_by: {role: planner, session: plan-g039-20261228}
---

# Add Back to centre and the arrow keys

## Outcome

A visitor who has slid sees a "Back to centre" button, and a keyboard user can slide and return.

## User Check

With the last Task's demo scene: slide, press Back to centre; then Tab to the scene, use the arrows and press Home. Try it at phone size too.

## Done When

- The button shows only with the option on, while slid and orbiting; it keeps angle and zoom, fits the wide and phone layouts and covers no other control.
- Arrows slide a tenth of the view's height and Home returns, only while the scene has the keyboard; page scrolling and the panels' own keys are untouched.
- The scene has a name for screen readers and a visible focus ring. When the button goes away after a key press, the keyboard stays in the viewer.
- Option off: no tab stop and no button. Reduced motion respected. Two viewers do not hear each other's keys.

## Context Files

`packages/astraeus/src/app/App.tsx`, `packages/astraeus/src/app/AstraeusScene.tsx`, `packages/astraeus/src/shell/AstraeusShell.tsx`, `packages/astraeus/src/shell/viewerKeys.ts`, `packages/astraeus/src/shell/areas/areas.css`, `packages/astraeus/src/shell/parts/phone.css`, `docs/architecture/viewer-interface.md` under "2. Screen areas" and "9. Module structure and contributor guide", `packages/astraeus/tests/domPhone.test.ts`, `packages/astraeus/tests/lookDrift.test.ts`.

## Design References

`.savepoint/objectives/O-116-slide-the-orbit-view/Objective.md` under "Architectural Considerations"; `.savepoint/Design.md` under "Viewer interface".

## Guardrails

ARCH-02, ARCH-03, ARCH-06, API-01..07, TEST-01..04, CODE-02, STYLE-01, STYLE-05, STYLE-07, STYLE-10.

## Implementation Plan

1. Report slid or not from the camera readout to the shell, without a render per frame.
2. Place the button through the screen-area rules.
3. Add the key handler on the canvas, using the same slide and clear functions as the pointer.

## Boundaries

As O-116.

## Technical Verification

Focused tests while iterating; `quality_gates` at hand-off.

## Technical Evidence

Pending execution.

## Drift Notes

None yet. Architecture changes are reconciled in the Objective's last Task.
