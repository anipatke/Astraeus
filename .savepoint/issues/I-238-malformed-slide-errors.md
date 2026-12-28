---
id: I-238
title: "Some malformed offsets escape the camera error contract"
type: defect
status: resolved
source:
  kind: check
  check: C-251
  actor: {role: checker, session: check-o116-20261228}
  at: '2026-12-27T22:09:40Z'
tasks: [T-537]
checks: [C-251, C-252, C-253]
guardrail_ids: [API-04, API-05]
severity: low
resolution:
  disposition: verified
  check: C-253
  actor: {role: checker, session: recheck-o116-c253-20261228}
  at: '2026-12-27T23:37:00Z'
  reason: 'C-253 CLEAR: independently verified on b80a2036; all 9 non-JSON/malformed offset values report SceneError bad-camera naming offsetEarthRadii across setStartView, mount handle.setCamera and React AstraeusScene camera prop with immediate valid recovery, and all fresh gates passed.'
history:
  - at: '2026-12-27T22:09:40Z'
    actor: {role: checker, session: check-o116-20261228}
    kind: observed
    check: C-251
    note: 'Independently reproduced while checking O-116 at 0436475c.'
  - at: '2026-12-27T22:25:38Z'
    actor: {role: executor, session: plan-g039-20261228}
    kind: repair_attempted
    note: 'Owner 2026-12-28: "Fix all nine (Recommended)". The offset''s error text never serialises the value, and the React camera key falls back when a target has no text. slidPose.test.ts and hostCameraDom.test.ts I-238 cover a BigInt, a loop, a symbol and a bare object through setStartView, the handle and the React prop, with a good pose accepted after. Red on 0436475c source, green after. Gates on the repaired tree: lint, typecheck, npm test (418 files, 6511 passed, 2 skipped), check:pack (1,876,158 / 539,694; limits raised by the owner to 1,876,600 / 540,200); build and check:public-build before the limit numbers changed; browser steps slide, views, look-out and two-viewers, docs/evidence/browser-steps-20261227T221910Z. Not run: the full tier, a real phone, Firefox, Safari.'
  - at: '2026-12-27T23:12:14Z'
    actor: {role: checker, session: recheck-o116-20261228}
    kind: rechecked
    check: C-252
    note: 'C-252 recheck at 72784acc: Proof Needed met. Independent DOM/Node probe verified [0,0,1n], circular array, [0,0,Symbol], [0,0,Object.create(null)], 1n, Symbol, Object.create(null), sparse [0,,2] and [MAX_VALUE,MAX_VALUE,0] all return SceneError bad-camera naming offsetEarthRadii through setStartView, handle.setCamera and React <AstraeusScene camera>, with a valid pose accepted immediately after each. Stays open only because C-252 is NEEDS WORK on I-234; the next CLEAR Check closes this Issue as verified unless its files change.'
  - at: '2026-12-27T23:37:00Z'
    actor: {role: checker, session: recheck-o116-c253-20261228}
    kind: rechecked
    check: C-253
    note: 'C-253 CLEAR at b80a2036: Proof Needed independently re-verified across all 9 malformed offset inputs on setStartView, mount handle.setCamera and React camera prop with immediate recovery; all fresh gates green; closed verified.'
---

# I-238 — Some malformed offsets escape the camera error contract

## Summary

C-251 matrix E; O-116-SC3/6, T-537 malformed offsets.

## Evidence

In JavaScript, call scene.camera.setStartView with a valid Earth pose whose offsetEarthRadii is [0,0,1n]. Try the same pose through the handle and as a React camera prop. A circular array also reproduces the start-view failure.

The documented error should be bad-camera and name offsetEarthRadii. The start-view call and React render threw a native TypeError about BigInt serialization. The handle’s parser produced bad-camera but omitted the field name. Ordinary short, sparse, string and non-finite arrays produced the expected field error.

packages/astraeus/src/presentation/startView.ts:61 formats invalid input with JSON.stringify before it can throw RangeError. packages/astraeus/src/api/planCamera.ts:144 only wraps RangeError. The prop computes its value key at packages/astraeus/src/api/AstraeusScene.tsx:184 before the effect calls setCamera.

## Proof Needed

Verify a field-named camera error through all three paths for non-JSON JavaScript values, plus successful valid input after failure. slidPose.test.ts tests JSON-representable bad tuples.
