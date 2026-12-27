---
id: T-538
title: Add Back to centre and the arrow keys
objective: O-116
status: done
check_waiver: {task: T-538, reason: 'Owner said "Done, commit, start task 5 (Recommended)" (2026-12-28), told that no separate review is run and the Full Objective Check still covers this work.', actor: {role: owner, session: plan-g039-20261228}, recorded_at: '2026-12-27T21:28:43Z'}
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

Executor session plan-g039-20261228, 2026-12-28, branch o116-slide-the-view, uncommitted on 91d24080.

Per criterion (`packages/astraeus/tests/slideButtonAndKeys.test.ts` unless named):

- Button only with the option on, while slid and orbiting: "Back to centre" on both paths, "never shows with the option off". Keeps angle and zoom: "says slid once, and centred once as soon as the way back starts". From a held view: "returns to the held point and keeps the hold". Placement is a new area, `recentre` (top centre of the row under the bar, under every panel, drawer and pop-up); that it fits and covers nothing is by the grid's rules only, not seen.
- Keys: "%s moves the view a tenth of its height, in a glide", "presses made during the glide add up, stop at the limit, and Home brings the view back", "leaves other keys, modified keys, keys pressed elsewhere, and every key while looking out or switched off".
- Named tab stop: "is a named tab stop, and nothing once detached"; ring in `parts.css`. Focus goes to the scene when the button is pressed: "hands the keyboard to the scene".
- Off: `sceneHooksDom.test.ts` "makes the canvas a tab stop with sliding keys only while panning is on". Reduced motion: "lands at once under reduced motion". Two scenes: "do not hear each other's keys".

Broken on purpose, then restored: button with the option off (2 failed), focus lost (2), no way back (2), told every frame (1), page scrolling too (5), option change not followed (at first no test failed; the test was rewritten to redraw the same component and now fails).

Commands: `npm run lint`, `npm run typecheck`, `npm run build`: exit 0 (lint first failed CODE-01 on `AstraeusShell`, complexity 21; the place moved to `RecentreArea`). `npm test -- --reporter=default --reporter=junit --outputFile.junit=junit.xml`: 418 files, 6503 passed, 2 skipped.

Changed: new `src/app/sceneKeys.ts`, `src/shell/RecentreButton.tsx`, `tests/slideButtonAndKeys.test.ts`; `src/app/cameraSlide.ts` (`nudgeView`), `CameraController.tsx`, `sceneCamera.ts`, `sceneFrame.ts`, `sceneContentsHooks.ts`, `AstraeusScene.tsx`, `App.tsx`, `src/presentation/storyPanels.ts`, `src/shell/AstraeusShell.tsx`, `src/shell/areas/Area.tsx`, `areas.css`, `src/shell/parts/parts.css`, README, CHANGELOG, `tests/sceneHooksDom.test.ts`.

Extra reads: `src/shell/parts/controls.css` (button look), `src/shell/StoryButton.tsx` (part pattern), `src/presentation/storyPanels.ts` (the request type).

Limits: no browser, phone or screen reader. When both side panels are open on a viewer just over 700 px wide the middle column can be narrower than the button, which then runs under a panel's edge.

## Drift Notes

For T-536 to reconcile: the `recentre` area; the `recentre` camera request; `SceneControls.onSlid` (told on change only); `sceneKeys.ts`, the canvas as a tab stop while `panning` is on.
