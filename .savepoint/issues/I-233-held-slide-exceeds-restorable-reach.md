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
