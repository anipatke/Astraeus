---
id: I-213
title: Star size sliders as a package setting
type: other
status: resolved
source:
  kind: report
  actor: {role: owner, session: orchestrate-o103-20261204}
  at: '2026-12-04T09:22:04Z'
tasks: [T-473]
checks: [C-230]
guardrail_ids: [API-06]
resolution:
  disposition: verified
  check: C-230
  actor: {role: checker, session: check-o104-20261205}
  at: '2026-12-04T22:30:22Z'
  reason: 'C-230 CLEAR: public looks pointMaxPx/pointMinPx (0..32 px, defaults 6/1) in the one look table with address pointmax/pointmin (API-06 mapping test green), Developer drawer sliders, applied live with no rebuild on made-up sets (fixedPointsSizes.test.ts plus an independent probe: radius 3 -> 10 px on the same view, idle twinkle back to 12 frames/s); budgets owner-approved (apiReference 48,500 gzip; engine 1,855,000 / 532,100).'
history:
  - at: '2026-12-04T09:22:04Z'
    actor: {role: planner, session: orchestrate-o103-20261204}
    kind: observed
    note: 'Owner, after tuning the Hyades demo sliders (O-103 T-473): "I think this cofigurable slider is great, should be part of the package".'
  - at: '2026-12-04T20:24:01Z'
    actor: {role: owner, session: morning-o103-20261205}
    kind: observed
    note: 'Owner, 2026-12-05, scoping the lean public addFixedPoints Goal: "no include the sliders in scope" (overrides the 2026-12-04 "leave the sliders ... out of this pass"). The next Goal carries this Issue.'
  - at: '2026-12-04T21:23:06Z'
    actor: {role: executor, session: build-t479-20261205}
    kind: repair_attempted
    note: 'O-104 T-479: FixedPointsInput.sizeWeights (0 to 1, in place of sizesPx, which stays for fixed-px sets) drawn between two new looks pointMaxPx (default 6) and pointMinPx (default 1), 0 to 32 px, in the one look table with address keys pointmax/pointmin and two Developer drawer sliders (Camera and view, shown when the scene has fixed points); a change reaches the shader uniform in the next frame through placeFixedPoints with no rebuild. Proof re-run on a made-up configuration: tests/fixedPointsSizes.test.ts (check at the call, setLook to live controls, frame stage on the same view; a px set unaffected) and tests/look.test.ts (API-06 cases for both keys) pass. Unverified: the sliders in a browser (owner looks at T-480); budgets red pending owner: engine first download 531,958 gzip vs branch cap 531,820, API reference page 48,047 vs 48,000.'
  - at: '2026-12-04T21:39:28Z'
    actor: {role: executor, session: build-t479-20261205}
    kind: repair_attempted
    note: 'O-104 T-479, after owner decisions relayed by the coordinator: per-set FixedPointsInput.sizeScale (above 0, default 1; owner "Add the multiplier (Recommended)", API-04 unitless entry) so a layer over a weighted set follows the sliders; API reference page gzip limit 48,000 -> 48,500 (owner "Raise it by 0.5 KB"; page 48,105). Proof re-run: tests/fixedPointsSizes.test.ts (11 tests, incl. a sizeScale 5 layer whose radius goes 15 -> 25 px with the sliders on the same view) and the 141-file focused set pass (2,354 tests). Engine first download 1,854,690 raw / 531,993 gzip, over the branch gzip cap 531,820, left for T-481 (owner "Fold into the step-5 raise"). Unverified: the sliders in a browser (owner looks at T-480).'
  - at: '2026-12-04T22:30:22Z'
    actor: {role: checker, session: check-o104-20261205}
    kind: rechecked
    note: 'Verified by the Full Objective Check C-230 (CLEAR).'
    check: C-230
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
