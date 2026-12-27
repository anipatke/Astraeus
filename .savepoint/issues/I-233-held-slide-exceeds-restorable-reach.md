---
id: I-233
title: "A held slide stops round-tripping as its focus moves away"
type: defect
status: open
source:
  kind: check
  check: C-251
  actor: {role: checker, session: check-o116-20261228}
  at: '2026-12-27T22:09:40Z'
tasks: [T-534, T-537]
checks: [C-251]
guardrail_ids: [TEST-01]
severity: medium
history:
  - at: '2026-12-27T22:09:40Z'
    actor: {role: checker, session: check-o116-20261228}
    kind: observed
    check: C-251
    note: 'Independently reproduced while checking O-116 at 0436475c.'
  - at: '2026-12-27T22:25:38Z'
    actor: {role: executor, session: plan-g039-20261228}
    kind: repair_attempted
    note: 'Owner 2026-12-28: "Fix all nine (Recommended)". Owner decision (Objective, Decision 7): a pose or link past the slide limit opens exactly as saved; the limit is the visitor''s own. The clamp in stepCameraTarget is gone. slidPose.test.ts I-233 replays the reported case (reach 20, true scale, ten days). A held view that is not slid still reads without an offset, as in 0.15.2. Red on 0436475c source, green after. Gates on the repaired tree: lint, typecheck, npm test (418 files, 6511 passed, 2 skipped), check:pack (1,876,158 / 539,694; limits raised by the owner to 1,876,600 / 540,200); build and check:public-build before the limit numbers changed; browser steps slide, views, look-out and two-viewers, docs/evidence/browser-steps-20261227T221910Z. Not run: the full tier, a real phone, Firefox, Safari.'
---

# I-233 — A held slide stops round-tripping as its focus moves away

## Summary

C-251 matrix D; O-116-SC2, T-537 held and moving-focus round trips.

## Evidence

Set camera reach to 20 on a true-scale Earth–Moon scene, start on the Moon at distance 12 with offset [1,0,0], and hold the camera (a view with camera set to "stay"). Advance from 2026-01-01 UTC by ten days. Copy the pose and reopen it at that same time.

The held target should be reproduced. The saved displacement measured 112.300 Earth radii. The reopened displacement was 20, putting the new view centre 92.300 Earth radii from the held centre.

packages/astraeus/src/app/sceneCamera.ts:83 adds the focus motion to the reported offset while held. The receiving frame clamps that combined offset at packages/astraeus/src/app/sceneCamera.ts:305.

## Proof Needed

Replay a held view at the same date after the body has moved beyond the configured reach. Compare world targets or projected independent points. slidPose.test.ts uses one day and reach 200, which keeps the combined displacement within reach.
