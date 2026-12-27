---
id: I-234
title: "Sliding can put the camera inside a visible body-set member"
type: defect
status: open
source:
  kind: check
  check: C-251
  actor: {role: checker, session: check-o116-20261228}
  at: '2026-12-27T22:09:40Z'
tasks: [T-534]
checks: [C-251]
guardrail_ids: [ARCH-03, TEST-01]
severity: high
history:
  - at: '2026-12-27T22:09:40Z'
    actor: {role: checker, session: check-o116-20261228}
    kind: observed
    check: C-251
    note: 'Independently reproduced while checking O-116 at 0436475c.'
---

# I-234 — Sliding can put the camera inside a visible body-set member

## Summary

C-251 matrix C; O-116-SC5, T-534 clearance.

## Evidence

Use an Earth-centred scene at true scale with a visible body-set sphere of radius one Earth radius at EQJ [15,0,0] Earth radii. Keep Earth focused, use azimuth 90°, elevation 0°, distance 12 and offset [3,0,0]. Draw a frame.

The camera should stand outside the sphere and preserve its near surface. The independent distance between the actual camera and the drawn member centre was 1.92e-15 Earth radii, inside its radius of 1.

packages/astraeus/src/app/sceneFrame.ts:332 asks for a body-set radius only for orbit.focus. BodySetView draws the other members as spheres as well (packages/astraeus/src/app/BodySetView.ts:194). The probe synced a real BodySetView and used its actual position and radius as the oracle.

## Proof Needed

Exercise the projection stage with a visible member other than the focus, beside and inside its radius, and check near plane and camera position. cameraSlide.test.ts sweeps ordinary Earth and Moon spheres.
