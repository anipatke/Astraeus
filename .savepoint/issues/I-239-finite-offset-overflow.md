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
