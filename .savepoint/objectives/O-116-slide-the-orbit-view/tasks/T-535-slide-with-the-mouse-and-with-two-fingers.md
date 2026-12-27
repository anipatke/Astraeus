---
id: T-535
title: Slide with the mouse and with two fingers
objective: O-116
status: done
check_waiver: {task: T-535, reason: 'Owner said "Done, commit, start task 4 (Recommended)" (2026-12-28), told that no separate review is run and the Full Objective Check still covers this work.', actor: {role: owner, session: plan-g039-20261228}, recorded_at: '2026-12-27T21:18:48Z'}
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

Executor session plan-g039-20261228, 2026-12-28, branch o116-slide-the-view, uncommitted on 6162c407.

Per criterion (`packages/astraeus/tests/slideGestures.test.ts`, 24 tests, with made-up pointer events on a pretend canvas):

- Option off: "off: every button turns the view alike, two fingers only pinch, and the browser keeps its menu"; the 0.15.2 gesture tests (`cameraAndNamesDom`, `pointerAndFeatureLayerDom`) pass unedited.
- Pointer tracking: "a slide, small" and "a slide, thousands of light-years", middle and right button, canvases 600 and 250 px high, under 0.05 px; other distances and heights in `cameraSlide.test.ts`.
- Two fingers: "two fingers moving together slide", "two fingers slide and pinch in one gesture, and lifting one causes no jump".
- Clicks: "a middle or right click and a still two-finger touch select nothing; a tap does, where the slid object now is".
- Browser menu, scrolling and paste: "keeps the browser's menu and middle-button habits off the scene, and nowhere else".
- Tap on the object in view eases back; both paths; two viewers: "the option, on both embedding paths".
- Look-out unchanged: "does not slide while looking out".

Broken on purpose, each red, then restored: middle button (3 failed), two fingers (3), window height for the scene's (9), menu blocked with the option off (1), tap not easing back (2), React path ignoring the option (1).

Commands: `npm run lint`, `npm run typecheck`, `npm run build`: exit 0. `npm test -- --reporter=default --reporter=junit --outputFile.junit=junit.xml`: 417 files, 6486 passed, 2 skipped. Earlier runs failed on the API page's size limits (raw by 90 bytes, then gzip by 66 and 4) and a missing changelog line; the doc comments were shortened (limits unchanged) and the line added.

Changed: `src/app/CameraController.tsx`, `scenePointer.ts`, `sceneContentsHooks.ts`, `AstraeusScene.tsx`, `App.tsx`, `src/shell/AstraeusShell.tsx`, `src/api/mount.ts`, `src/api/AstraeusScene.tsx`, `src/api/viewerLink.ts` (doc comment), README, CHANGELOG, `api-surface.lock.json`; new `tests/slideGestures.test.ts`.

Extra reads: `src/app/sceneContentsHooks.ts` (where the pointer code attaches), `tests/selectionOwner.test.ts` (test pattern), `packages/astraeus-site/tests/releaseBreaks.test.ts`, `apiReference.test.ts` and `load-budget.mjs` (the failed rules).

Limits: no real browser, mouse or phone. Whether each browser honours the stopped menu, scrolling and paste, and that shown names line up on screen after a slide, is for T-536. A pinch zooms about the view's centre, as before, so a point under two fingers that also pinch does not stay exactly under them. The API page is within a few bytes of its gzip limit (50,500).

## Drift Notes

For T-536 to reconcile: `panning` option to `SceneControls.panning` (live); `SlideGestures` read at event time; browser defaults stopped in `scenePointer.ts`; `cameraSlid` beside `cameraTarget` in the shell.
