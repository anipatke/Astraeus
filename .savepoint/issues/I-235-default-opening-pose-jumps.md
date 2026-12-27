---
id: I-235
title: "An early orbit pose jumps to its focus with panning off"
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

# I-235 — An early orbit pose jumps to its focus with panning off

## Summary

C-251 matrix A/D; O-116-SC1, legacy poses.

## Evidence

Mount Earth and Moon without the panning option or a start view. Before the first frame, set a plain orbit pose focused on the Moon at 30°, 10°, distance 12, with motion enabled. Compare the displayed target one 16 ms frame later on the supplied base and head.

The first frame should retain the 0.15.2 glide. In the same true-scale fixture at 2026-01-01 UTC, the base target was [1.741,1.933,−3.495] and the head target [22.641,25.141,−45.458], the full lunar position. The first frames differed by 52.31 Earth radii.

packages/astraeus/src/app/sceneCamera.ts:306 clears the entire first-frame transition whenever the opening was not an overview, including ordinary host pose requests. The comparison used the base versions of sceneFrame, sceneCamera and CameraController against the same time, input and camera fixture.

## Proof Needed

Compare first and subsequent projected frames for an early ordinary setCamera pose with the option absent. hostCameraDom.test.ts verifies the queued ready-time request, and the legacy link parser tests verify shape. Neither compares the first rendered target.
