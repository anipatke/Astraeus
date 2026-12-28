---
id: I-235
title: "An early orbit pose jumps to its focus with panning off"
type: defect
status: resolved
source:
  kind: check
  check: C-251
  actor: {role: checker, session: check-o116-20261228}
  at: '2026-12-27T22:09:40Z'
tasks: [T-534, T-537]
checks: [C-251, C-252, C-253]
guardrail_ids: [TEST-01]
severity: medium
resolution:
  disposition: verified
  check: C-253
  actor: {role: checker, session: recheck-o116-c253-20261228}
  at: '2026-12-27T23:37:00Z'
  reason: 'C-253 CLEAR: independently verified on b80a2036; early plain Moon pose preserves exact 0.15.2 frame-1 glide with offCentre false, explicit slid startView lands with transition [0,0,0], and all fresh gates passed.'
history:
  - at: '2026-12-27T22:09:40Z'
    actor: {role: checker, session: check-o116-20261228}
    kind: observed
    check: C-251
    note: 'Independently reproduced while checking O-116 at 0436475c.'
  - at: '2026-12-27T22:25:38Z'
    actor: {role: executor, session: plan-g039-20261228}
    kind: repair_attempted
    note: 'Owner 2026-12-28: "Fix all nine (Recommended)". The first-frame transition reset is removed; a request made before the first frame glides as in 0.15.2. slidPose.test.ts I-235 checks the first frame''s target against that glide''s own formula. Red on 0436475c source, green after. Gates on the repaired tree: lint, typecheck, npm test (418 files, 6511 passed, 2 skipped), check:pack (1,876,158 / 539,694; limits raised by the owner to 1,876,600 / 540,200); build and check:public-build before the limit numbers changed; browser steps slide, views, look-out and two-viewers, docs/evidence/browser-steps-20261227T221910Z. Not run: the full tier, a real phone, Firefox, Safari.'
  - at: '2026-12-27T23:12:14Z'
    actor: {role: checker, session: recheck-o116-20261228}
    kind: rechecked
    check: C-252
    note: 'C-252 recheck at 72784acc: Proof Needed met. stepCameraTarget now matches c3b84e8d byte-for-byte; independent true-scale frame-1 probe on an early plain Moon pose matched 0.15.2 ([1.740748, 1.932945, -3.495009], offCentre false), and an explicit slid startView still landed on frame 1 with transition [0,0,0]. Stays open only because C-252 is NEEDS WORK on I-234; the next CLEAR Check closes this Issue as verified unless its files change.'
  - at: '2026-12-27T23:37:00Z'
    actor: {role: checker, session: recheck-o116-c253-20261228}
    kind: rechecked
    check: C-253
    note: 'C-253 CLEAR at b80a2036: Proof Needed independently re-verified (early plain Moon pose frame-1 glide matches 0.15.2 exactly with offCentre false; explicit slid startView transition [0,0,0]; all fresh gates green); closed verified.'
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
