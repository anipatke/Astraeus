---
id: T-537
title: Carry the slide in saved views and links
objective: O-116
status: done
check_waiver: {task: T-537, reason: 'Owner said "Mark done, start task 3 (Recommended)" (2026-12-28), told that no separate review is run and the Full Objective Check still covers this work.', actor: {role: owner, session: plan-g039-20261228}, recorded_at: '2026-12-27T21:00:15Z'}
depends_on: [{task: T-534, requires: clear}]
owner_validation: {required: false}
planned_by: {role: planner, session: plan-g039-20261228}
---

# Carry the slide in saved views and links

## Outcome

A slid view is read, reported, stored, set and linked like any other orbit view.

## User Check

With the last Task's demo scene: slide, copy the link, open it in a new tab; the picture is the same.

## Done When

- `camera`, `onCameraChange`, `setCamera`, `camera.setStartView`, the React `camera` prop and the page address carry `offset`, absent when zero.
- Round trips give the same picture at both scales, including a long slide seen close up, a moving focus and a held view.
- Old poses and 4-part and 5-part links read as before; a 7-part link with a bad number is ignored; malformed offsets throw `bad-camera` naming the field.
- API surface lock and README API tables and address table updated.

## Context Files

`packages/astraeus/src/presentation/startView.ts`, `packages/astraeus/src/app/viewLink.ts`, `packages/astraeus/src/app/sceneFrame.ts` (`viewReadout`), `packages/astraeus/src/app/App.tsx` (`openingCamera`, `readCamera`), `packages/astraeus/src/app/DeveloperSettings.tsx` (the View line), `packages/astraeus/src/api/viewerLink.ts` (`OrbitPose`), `packages/astraeus/src/api/cameraRequest.ts`, `packages/astraeus/src/api/planCamera.ts` (`startViewEntry`), `packages/astraeus/tests/hostCameraDom.test.ts`, `packages/astraeus/tests/startCamera.test.ts`, `packages/astraeus/README.md` under "Page address".

## Design References

`.savepoint/objectives/O-116-slide-the-orbit-view/Objective.md` under "Architectural Considerations"; `.savepoint/Design.md` under "Viewer interface".

## Guardrails

ARCH-02, ARCH-03, ARCH-06, API-01..07, TEST-01..04, CODE-02, STYLE-01, STYLE-05, STYLE-07, STYLE-10.

## Implementation Plan

1. Extend the one validator and the pose type; convert axes at the edge.
2. Round the offset relative to the distance in `viewFromAngles`.
3. Format and parse 7 parts.
4. Apply it in the opening view and the pose request.

## Boundaries

As O-116.

## Technical Verification

Focused tests while iterating; `quality_gates` at hand-off.

## Technical Evidence

Executor session plan-g039-20261228, 2026-12-28, branch o116-slide-the-view, uncommitted on c3b84e8d.

Per criterion:

- Every route carries the slide, absent when zero: `tests/slidPose.test.ts` "a slid view put back" (setCamera, copied link), "what a slid pose says", "a scene opens on a slid pose"; `tests/hostCameraDom.test.ts` "a slid pose through both embedding paths" (`onCameraChange`, handle, React `camera` prop).
- Same picture under 0.5 px at 600 px high: small scale, thousands of light-years, and a slide of thousands of light-years seen from 5 units; a moving focus; a held view.
- Old forms unchanged: "links" (4 and 5 parts), "has no offset while centred", "a held view that was never slid reads as before"; existing tests pass unedited. A bad 7-part link is ignored; malformed offsets throw `bad-camera` naming the field ("bad offsets").
- `api-surface.lock.json`, README address table and pose row, CHANGELOG 0.15.3 (unreleased) updated.

The field is `offsetEarthRadii`, not the design's `offset`: the public-type lint (API-04) requires a unit in the name.

Commands: `npm run lint`, `npm run typecheck`: exit 0 on the final tree. `npm run build`: exit 0 before the last change, which only added tests. `npm test -- --reporter=default --reporter=junit --outputFile.junit=junit.xml`: 416 files, 6462 passed, 2 skipped.

Changed: `src/presentation/startView.ts`, `src/app/viewLink.ts`, `renderCoordinates.ts` (`renderVectorToEqj`), `CameraController.tsx` (`switchFocus`), `sceneCamera.ts`, `sceneFrame.ts`, `DeveloperSettings.tsx`, `src/api/viewerLink.ts`, `cameraRequest.ts`, `planCamera.ts` (doc comment), docs and lock above; tests `slidPose.test.ts` (new), `hostCameraDom.test.ts` (added cases).

Extra reads: `src/app/renderCoordinates.ts` (axes), `tools/api-rules.mjs`, `packages/astraeus-site/tests/apiRules.test.ts` (the failed name rule), `tests/helpers/frameContext.ts` (fixture).

Limits: no browser run; the copy-link button was not pressed, its text and the reopened view are tested. An older engine opens a 7-part link at its own default view.

## Drift Notes

For T-536 to reconcile: `offsetEarthRadii` on `OrbitPose` and `StartView` in J2000 equatorial axes, converted in `viewLink.ts` and `sceneCamera.ts`; rounding beside the distance; 7-part addresses.
