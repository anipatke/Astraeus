---
id: T-539
objective: O-117
title: Make the mouse wheel zoom glide
status: done
check_waiver: {task: T-539, reason: 'Asked to skip the optional extra task check, mark the task and O-117 as done and commit, the owner said "mark objective as done first, commit with all doco changes" (2026-12-29); C-255 Full Objective re-check is CLEAR.', actor: {role: owner, session: check-o117-c254-20261229}, recorded_at: '2026-12-29T00:07:05Z'}
depends_on: []
owner_validation: {required: true, accepted_check: C-255, accepted_by: {role: owner, session: check-o117-c254-20261229}}
planned_by: {role: planner, session: wheel-zoom-20261229}
---

# Make the mouse wheel zoom glide

## Outcome

O-117 outcome.

## User Check

On `localhost:5490`, turn a real mouse wheel over a scene: one click, several quick clicks, a change of direction, all the way in and out, and once while dragging. The zoom glides without steps and does not feel sluggish. Repeat in a view that looks out at the sky.

## Done When

- O-117 success conditions 1 to 7 met, each with a named test or measurement.
- Owner validation recorded (condition 8, first half).

## Context Files

`packages/astraeus/src/app/zoomGlide.ts`, `packages/astraeus/src/app/CameraController.tsx`, `packages/astraeus/src/app/sceneCamera.ts`, `packages/astraeus/src/app/sceneFrame.ts` (`cameraSettled`), `packages/astraeus/tests/cameraAndNamesDom.test.ts`, `packages/astraeus/tests/sceneCamera.test.ts`, `packages/astraeus/tests/sceneHooksDom.test.ts`, `packages/astraeus/tests/slideGestures.test.ts`, `packages/astraeus-site/tools/validate/driver.mjs` (`wheelUntilSettled`), `packages/astraeus/CHANGELOG.md` (top).

## Design References

`.savepoint/Design.md` under "Sliding the view (O-116)".

## Guardrails

As O-117.

## Implementation Plan

1. Start from the uncommitted prototype on branch `smooth-wheel-zoom`; review it line by line against O-117 rather than assuming it conforms.
2. Fill test gaps: hold, recentre and leaving look-out during a glide; a paused scene through `decideDraw`; a change of scale mid-glide.
3. Measure with `npm run measure:example`. The prototype is 1,877,170 raw / 539,982 gzip, 570 over the raw limit. Look for savings within the touched files. If it still does not fit, stop and ask the owner with the numbers.
4. Reconcile Design with a short "Wheel zoom" note; finish the CHANGELOG entry with the measured size.

## Boundaries

As O-117. No unrelated refactoring to win bytes.

## Technical Verification

Focused tests red on 5e528a32 source and green after; `quality_gates`; `check:pack`; `npm run check:browser -- --tier quick --step look-out --step slide --step meteor-shower --step synthetic-journey --step orbit-lines --skip-examples`. The Full Objective Check runs in a separate session.

## Technical Evidence

Executor session wheel-zoom-20261229, 2026-12-29, branch smooth-wheel-zoom, uncommitted on 5e528a32. The executor also planned this Task and wrote the prototype.

Per O-117 condition:

1. `cameraAndNamesDom.test.ts` "a wheel click glides ...": red on 5e528a32, green now.
2. Same file, "the wheel zooms within the limits ..."; `sceneHooksDom.test.ts` "limits a wheel zoom ..."; `sceneCamera.test.ts` "a new framing ends ..." (limits part).
3. "the glide takes the same path at any frame rate, and lands in one frame under reduced motion"; `sceneCamera.test.ts` "a wheel zoom running through a change of scale ..." (red on base).
4. "turning the view leaves a wheel zoom running, a pinch takes over ..."; `sceneCamera.test.ts` "a new framing ends ...", "a zoom of the look-out field of view ends ..." (all red on base). Sliding during a glide has no test of its own: it goes through the same `cancelCameraTransition` as turning.
5. `sceneFrame.test.ts` "paused, a wheel zoom draws until it lands ...": red on base.
6. `apiSurface.test.ts` green, lock unchanged; CHANGELOG 0.15.4 (unreleased).
7. Measured 1,877,012 raw / 539,968 gzip (prototype 1,877,170 / 539,982). Limit raised by the owner: "Raise to 1,877,500 / 540,500 (Recommended)", 2026-12-29.
8. Owner validation, 2026-12-29: "tried it, zoom feels smooth, commit this". Device and browser not stated. The Full Objective Check is still to run.

Review of the prototype: a wheel turn made before the first frame could shift a saved opening view; `applyStartView` now ends the glide. Wheel and pinch share one `zoomBy`.

Commands: `npm run lint`, `npm run typecheck`, `npm run build` pass; `npm test` 418 files, 6518 passed, 2 skipped, run before the limit numbers and notes changed; site tests after them 501 passed; `npm run check:pack` pass; browser quick tier plus look-out, slide, meteor-shower, synthetic-journey and orbit-lines pass, `docs/evidence/browser-quick-20261228T224411Z` (the limit numbers, CHANGELOG and Design changed while it ran; no viewer source did).

Files changed: the Context Files, plus `packages/astraeus/tests/sceneFrame.test.ts`, `packages/astraeus-site/tools/validate/engine-budget.mjs`, `packages/astraeus-site/tests/publicBuild.test.ts`, `.savepoint/Design.md`. Extra reads: `lookOut.ts`, `cameraSlide.ts`, `scenePointer.ts` (callers of the camera state); `browser-smoke.mjs`, `journey-look-out.mjs`, `journey-slide.mjs` (wheel use).

Limits: headless Chromium with software drawing only. Not run: a real mouse or trackpad, a phone, Firefox, Safari, the full browser tier.

### Repair of I-242 after C-254

Executor session check-o117-c254-20261229 (also the C-254 checker), uncommitted on a193fae0. Condition 1: `cameraAndNamesDom.test.ts` "clicks that take back most of a fast glide ..." (orbit and looking out), red on a193fae0. Condition 2: "a limit that closes in on a fast glide ...". Condition 7: 1,877,112 raw / 540,005 gzip, inside the limit. Gates, browser run `docs/evidence/browser-quick-20261228T234806Z` and limits: I-242 history. Changed: `zoomGlide.ts`, that test file, CHANGELOG, Design "Wheel zoom (O-117)". The owner's earlier acceptance of the feel predates the small ease back. Owner validation of the repaired zoom, 2026-12-29: "tried it, feels smooth, commit this". Device and browser not stated. The Full Objective re-check is still to run, in a fresh session.

## Drift Notes

Reflected in `.savepoint/Design.md` "Wheel zoom (O-117)".
