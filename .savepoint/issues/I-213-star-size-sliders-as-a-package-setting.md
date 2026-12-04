---
id: I-213
title: Star size sliders as a package setting
type: other
status: open
source:
  kind: report
  actor: {role: owner, session: orchestrate-o103-20261204}
  at: '2026-12-04T09:22:04Z'
tasks: [T-473]
guardrail_ids: [API-06]
history:
  - at: '2026-12-04T09:22:04Z'
    actor: {role: planner, session: orchestrate-o103-20261204}
    kind: observed
    note: 'Owner, after tuning the Hyades demo sliders (O-103 T-473): "I think this cofigurable slider is great, should be part of the package".'
  - at: '2026-12-04T20:24:01Z'
    actor: {role: owner, session: morning-o103-20261205}
    kind: observed
    note: 'Owner, 2026-12-05, scoping the lean public addFixedPoints Goal: "no include the sliders in scope" (overrides the 2026-12-04 "leave the sliders ... out of this pass"). The next Goal carries this Issue.'
---

# I-213: Star size sliders as a package setting

## Summary

The Hyades spike (O-103 T-473) gives the demo two live controls, "Brightest star size" and "Faintest star size". They live in the demo, not the engine: a `customBlock` in the Camera panel feeds `packages/astraeus-demo-hyades/src/starMapping.ts`, and letting go reopens the scene with the camera carried. The owner wants this as part of the package: point and star sizes as public look settings with live sliders, as other looks already are (API-06, Design "Headless use and looks as settings").

This is held until the owner's renderer decision at the end of O-103, because the setting's shape depends on which renderer is adopted. The experimental fixed-points layer (`addFixedPoints`) can't change sizes without a rebuild, and the engine's first-download cap is nearly full (branch cap 1,854,800 / 531,820 B).

## Evidence

- `packages/astraeus-demo-hyades/src/experiences/hyades/sizeControls.ts`, `src/starMapping.ts` (`StarSizes`, `clampSizes`, `sizePxFromG`)
- The T-473 Technical Evidence, with the owner quotes.

## Proof Needed

A public look setting (or settings) for the size of the brightest and faintest points, with live sliders in the Developer drawer and the address override per API-06. It applies without rebuilding the scene and is proven with a made-up configuration (ARCH-03). Planned after the renderer decision, within the size budget or with an owner-approved raise.
