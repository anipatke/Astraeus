---
id: I-238
title: "Some malformed offsets escape the camera error contract"
type: defect
status: open
source:
  kind: check
  check: C-251
  actor: {role: checker, session: check-o116-20261228}
  at: '2026-12-27T22:09:40Z'
tasks: [T-537]
checks: [C-251]
guardrail_ids: [API-04, API-05]
severity: low
history:
  - at: '2026-12-27T22:09:40Z'
    actor: {role: checker, session: check-o116-20261228}
    kind: observed
    check: C-251
    note: 'Independently reproduced while checking O-116 at 0436475c.'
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
