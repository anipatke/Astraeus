---
id: T-534
title: Let the camera hold a slide
objective: O-116
status: done
check_waiver: {task: T-534, reason: 'Owner said "Mark done, start task 2 (Recommended)" (2026-12-28), told that no separate review is run and the Full Objective Check still covers this work.', actor: {role: owner, session: plan-g039-20261228}, recorded_at: '2026-12-27T20:51:49Z'}
depends_on: []
owner_validation: {required: false}
planned_by: {role: planner, session: plan-g039-20261228}
---

# Let the camera hold a slide

## Outcome

The orbit camera can hold a lasting offset from its object and draws correctly with one. Nothing sets it from the page yet.

## User Check

Nothing visible changes yet.

## Done When

- State, target sum, limit, scale change, hold, easing back (same focus included) and look-out entry follow the Objective, each with a named test.
- With no pan, the camera's position, near and far planes equal 0.15.2's in tests.
- Near a body, inside a body's radius, far from everything and across a floating-origin rebase: no clipping, no jitter, at a small scale and at thousands of light-years.
- A moving focus keeps the offset; reduced motion lands in one frame.

## Context Files

`packages/astraeus/src/app/CameraController.tsx`, `packages/astraeus/src/app/sceneCamera.ts`, `packages/astraeus/src/app/sceneFrame.ts` (`stepAndPoseCamera`, `cameraSettled`), `packages/astraeus/src/app/sceneFraming.ts` (`focusLimits`, `focusRadius`), `packages/astraeus/src/app/floatingOrigin.ts`, `packages/astraeus/tests/sceneCamera.test.ts`, `packages/astraeus/tests/sceneFrame.test.ts`.

## Design References

`.savepoint/objectives/O-116-slide-the-orbit-view/Objective.md` under "Architectural Considerations"; `.savepoint/Design.md` under "Viewer interface".

## Guardrails

ARCH-02, ARCH-03, ARCH-06, API-01..07, TEST-01..04, CODE-02, STYLE-01, STYLE-05, STYLE-07, STYLE-10.

## Implementation Plan

1. Add the pan to the camera state and the target sum; add one pure slide function (pixels, canvas height, field of view, angles, up).
2. Route focus, follow, overview, pose, hold and look-out through one set-or-clear rule that feeds `transition`.
3. Clamp the pan in `stepCameraTarget`; rescale it with the distance.
4. Add the slid near, far and keep-outside-bodies rule as a named, tested function.

## Boundaries

As O-116.

## Technical Verification

Focused tests while iterating; `quality_gates` at hand-off.

## Technical Evidence

Executor session plan-g039-20261228, 2026-12-28, main checkout, uncommitted on c3b84e8d; moved to branch o116-slide-the-view afterwards (owner: "move all this work into a branch btw").

Per criterion (cases in `packages/astraeus/tests/cameraSlide.test.ts`, 36 tests, unless named):

- State, target sum, limit, scale change, hold, easing back, look-out: "a slide" (3 scales), "the slide's limit and glides", "a slid camera and requests" (same object by focus and follow, another object, overview, pose without a slide, hold, look-out, a limit that shrinks, scale change).
- No pan equals 0.15.2: "with no slide the planes and position are the centred camera's own"; every existing camera test passes unedited.
- Clearance: "clearance of a slid camera", with a whole-frame sweep of 3 slides by 32 angles on made-up Earth and Moon (camera outside both, near plane short of both surfaces). Jitter: "does not jitter as the floating origin moves with it", under 0.1 px over 200 one-pixel slides at 12 units, at 1 light-year seen 5,000 light-years from the centre, and at 4,000 light-years.
- Moving focus: "follows a moving focus at the same offset". Reduced motion: "eases away without a jump, and in one frame under reduced motion".

Broken on purpose, each red, then restored byte for byte: no keep-out (1 failed), near plane ignoring bodies (1), same object not easing back (3), limit not applied when it shrinks (1).

Commands: `npm run lint`, `npm run typecheck`, `npm run build`: exit 0. `npm test -- --reporter=default --reporter=junit --outputFile.junit=junit.xml`: 415 files, 6,431 passed, 2 skipped, 41 s.

Changed: `src/app/CameraController.tsx`, `sceneCamera.ts`, `sceneFrame.ts`; new `src/app/cameraSlide.ts`, `src/app/slideClearance.ts`, `tests/cameraSlide.test.ts`.

Extra reads: `src/app/lookOut.ts`, `viewUp.ts` (camera axes); `src/app/bodyDraw.ts` (drawn against mean radius); `src/app/scenePicking.ts`, `src/api/*` camera files, `src/shell/AstraeusShell.tsx` (read while planning); `tests/helpers/frameContext.ts`, `tests/logDepth.test.ts` (test fixtures).

Limits: no browser run and nothing seen on screen (no input reaches the slide yet). Clearance covers the scene's spheres and the focused body-set member, not the other members of a body set. Zooming a slid camera in through a body passes to its near side in one step. Clearance does not change the stored distance, so a pose reads the distance the visitor chose.

## Drift Notes

For T-536 to reconcile: `OrbitCameraState` gains `pan`, `offCentre` and `shownDistance`; `cameraSlide.ts` owns the slide and `slideClearance.ts` the clearance; `resolveCamera` and `poseCamera` take the scene's solid balls, built only while the camera is off its focus.
