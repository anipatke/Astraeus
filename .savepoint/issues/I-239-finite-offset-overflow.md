---
id: I-239
title: "A very large finite slide reopens at the centre"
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
severity: low
resolution:
  disposition: verified
  check: C-253
  actor: {role: checker, session: recheck-o116-c253-20261228}
  at: '2026-12-27T23:37:00Z'
  reason: 'C-253 CLEAR: independently verified on b80a2036 against Owner Decision 7; overflowing and over-1e21 offsets throw SceneError bad-camera naming offsetEarthRadii and return undefined from viewFromSearch, boundary [0,6e20,8e20] and [1e21,0,0] open with finite camera and planes, and all fresh gates passed.'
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
  - at: '2026-12-27T23:12:14Z'
    actor: {role: checker, session: recheck-o116-20261228}
    kind: rechecked
    check: C-252
    note: 'C-252 recheck at 72784acc against Owner Decision 7: Proof Needed met. Independent probe confirmed [MAX_VALUE,MAX_VALUE,0], [MAX_VALUE,0,0], [1e308,1e308,0], [1e21,1e21,0] and [0,0,-1.0001e21] throw SceneError bad-camera naming offsetEarthRadii via setStartView, setCamera and React camera prop, and return undefined from viewFromSearch; boundary [0,6e20,8e20] and [1e21,0,0] open with finite camera position and planes. Stays open only because C-252 is NEEDS WORK on I-234; the next CLEAR Check closes this Issue as verified unless its files change.'
  - at: '2026-12-27T23:37:00Z'
    actor: {role: checker, session: recheck-o116-c253-20261228}
    kind: rechecked
    check: C-253
    note: 'C-253 CLEAR at b80a2036 against Owner Decision 7: Proof Needed independently re-verified (5 over-bound/overflowing offsets refused; [0,6e20,8e20] and [1e21,0,0] finite; all fresh gates green); closed verified.'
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
