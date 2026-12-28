---
id: I-241
title: "Wheel zoom jumps a step per click"
type: defect
status: resolved
source:
  kind: report
  actor: {role: owner, session: wheel-zoom-20261229}
  at: '2026-12-28T22:25:30Z'
severity: low
resolution:
  disposition: escalated
  actor: {role: planner, session: wheel-zoom-20261229}
  at: '2026-12-28T22:42:30Z'
  reason: 'Owner 2026-12-29 asked for a branch and a design before the build; the repair is now O-117.'
escalated_to: O-117
history:
  - at: '2026-12-28T22:25:30Z'
    actor: {role: executor, session: wheel-zoom-20261229}
    kind: observed
    note: 'Owner 2026-12-29: scrolling the mouse wheel zooms in increments and looks jumpy when making videos; asked for the engine to zoom smoothly.'
  - at: '2026-12-28T22:30:13Z'
    actor: {role: executor, session: wheel-zoom-20261229}
    kind: repair_attempted
    note: 'The wheel feeds a critically damped glide in log zoom (zoomGlide.ts), stepped by resolveCamera; Proof Needed cases are in cameraAndNamesDom.test.ts and sceneCamera.test.ts. wheelUntilSettled in driver.mjs waits two frames per turn. Uncommitted tree: npm test 418 files, 6515 passed, 2 skipped; lint, typecheck; browser quick tier plus look-out, slide, meteor-shower, synthetic-journey and orbit-lines, docs/evidence/browser-quick-20261228T222436Z. Size: 1,877,170 raw / 539,982 gzip, 570 over the raw engine limit of 1,876,600, which needs an owner decision. Not run: check:pack, the full tier, a real mouse or trackpad, Firefox, Safari.'
  - at: '2026-12-28T22:42:30Z'
    actor: {role: planner, session: wheel-zoom-20261229}
    kind: escalated
    note: 'Promoted into O-117 (G-040). The earlier repair stays uncommitted on branch smooth-wheel-zoom as a prototype.'
---

# I-241 — Wheel zoom jumps a step per click

## Summary

A mouse wheel click changed the camera's distance (or, looking out, the field of view) by about 13% within one frame, so a recorded zoom moved in visible steps.

## Evidence

`packages/astraeus/src/app/CameraController.tsx` `onWheel` called `zoomBy`, which set `state.distance` at once.

## Proof Needed

A wheel click moves no distance in the event itself and glides there with no jump in position or speed, also when a second click lands mid-glide; clicks add up to the same total zoom as before; the limits hold; the path does not depend on the frame rate; reduced motion lands at once; a drag leaves the zoom running, a pinch or a new framing ends it; a paused scene draws until the glide lands. The owner judges the feel on the preview.
