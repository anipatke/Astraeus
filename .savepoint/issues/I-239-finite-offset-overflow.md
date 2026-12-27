---
id: I-239
title: "A very large finite slide reopens at the centre"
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
severity: low
history:
  - at: '2026-12-27T22:09:40Z'
    actor: {role: checker, session: check-o116-20261228}
    kind: observed
    check: C-251
    note: 'Independently reproduced while checking O-116 at 0436475c.'
  - at: '2026-12-27T22:25:38Z'
    actor: {role: executor, session: plan-g039-20261228}
    kind: repair_attempted
    note: 'Owner 2026-12-28: "Fix all nine (Recommended)". With the clamp gone (I-233) there is no direction to keep: an offset longer than 1e21 Earth radii, or one whose length overflows, is refused as bad-camera naming the field, and such a link is ignored. This differs from the Issue''s expected clamp and follows owner Decision 7. slidPose.test.ts I-239 also opens one at the bound with finite camera planes. Red on 0436475c source, green after. Gates on the repaired tree: lint, typecheck, npm test (418 files, 6511 passed, 2 skipped), check:pack (1,876,158 / 539,694; limits raised by the owner to 1,876,600 / 540,200); build and check:public-build before the limit numbers changed; browser steps slide, views, look-out and two-viewers, docs/evidence/browser-steps-20261227T221910Z. Not run: the full tier, a real phone, Firefox, Safari.'
---

# I-239 — A very large finite slide reopens at the centre

## Summary

C-251 matrix C/E; O-116-SC3, T-534 limit and T-537 clamping.

## Evidence

Set reach to 200 and open a pose with offsetEarthRadii [Number.MAX_VALUE,Number.MAX_VALUE,0]. All three components are finite. Compare the direction and magnitude with the same diagonal vector at an ordinary over-limit length.

The direction should be retained at length 200 (about [141.421,141.421,0] in EQJ). The measured pan was [0,0,0]. Single-axis lengths 199.999, 200, 200.001 and 1e10 gave 199.999, 200, 200 and 200 as expected.

packages/astraeus/src/app/cameraSlide.ts:12 takes the norm, which overflows for the diagonal. At cameraSlide.ts:28 the scaling factor becomes zero. The input validator correctly recognizes each individual component as finite.

## Proof Needed

Exercise a finite vector whose norm exceeds the representable range via a start pose and host request. Check both direction and cap, alongside the existing ordinary over-limit example.
