---
id: I-234
title: "Sliding can put the camera inside a visible body-set member"
type: defect
status: resolved
source:
  kind: check
  check: C-251
  actor: {role: checker, session: check-o116-20261228}
  at: '2026-12-27T22:09:40Z'
tasks: [T-534]
checks: [C-251, C-252, C-253]
guardrail_ids: [ARCH-03, TEST-01]
severity: high
resolution:
  disposition: verified
  check: C-253
  actor: {role: checker, session: recheck-o116-c253-20261228}
  at: '2026-12-27T23:37:00Z'
  reason: 'C-253 CLEAR: slidNear yields its 1e-3 floor to open/2 when 0 < open < 0.002; independently verified across 41 BodySetView radii from 0.05 km to 696,340 km (including the full 3.19-10.62 km 28-moon band) with a Three.js frustum projection oracle, closest-zoom member slide, overlapping balls, hidden/out-of-bounds sets, cameraSlide.test.ts 18-radius sweep, and all fresh gates.'
history:
  - at: '2026-12-27T22:09:40Z'
    actor: {role: checker, session: check-o116-20261228}
    kind: observed
    check: C-251
    note: 'Independently reproduced while checking O-116 at 0436475c.'
  - at: '2026-12-27T22:25:38Z'
    actor: {role: executor, session: plan-g039-20261228}
    kind: repair_attempted
    note: 'Owner 2026-12-28: "Fix all nine (Recommended)". Every ball of every shown, drawn body set joins the clearance (BodySetView.solidBalls), and the keep-out leaves room for the nearest near plane round a 1 km ball. cameraSlide.test.ts I-234 uses a real BodySetView at true scale, radii 6371 km and 1 km, inside and beside, near plane included, and a hidden set. Red on 0436475c source, green after. Gates on the repaired tree: lint, typecheck, npm test (418 files, 6511 passed, 2 skipped), check:pack (1,876,158 / 539,694; limits raised by the owner to 1,876,600 / 540,200); build and check:public-build before the limit numbers changed; browser steps slide, views, look-out and two-viewers, docs/evidence/browser-steps-20261227T221910Z. Not run: the full tier, a real phone, Firefox, Safari.'
  - at: '2026-12-27T23:12:14Z'
    actor: {role: checker, session: recheck-o116-20261228}
    kind: rechecked
    check: C-252
    note: 'C-252 recheck at 72784acc (NEEDS WORK): still open. Visible body-set balls now join clearance (6371 km and 1 km pass; hidden and out-of-bounds sets are ignored), so the camera no longer stands inside a ball. However, the new keepOut cap in slideClearance.ts:19-20 (Math.min(..., Math.max(MEMBER_MIN_DISTANCE, 1.6 * radius))) caps keepOut below radius + MIN_NEAR for every sphere of scaled radius 0.0005 to 0.001667 ER (3.19 to 10.62 km at true scale, covering 28 moons in Astraeus''s moon packages including Deimos 6.2 km, Adrastea 8.2 km, Styx 5.2 km, Kerberos 6 km, Ymir 9.5 km). At 6.2 km, gap is 0.000584 ER while camera.near is 0.001000 ER (near plane 2.65 km inside the front surface, clipping 43% of its radius). cameraSlide.test.ts tests only 1 km and 6371 km.'
  - at: '2026-12-27T23:18:38Z'
    actor: {role: executor, session: plan-g039-20261228}
    kind: repair_attempted
    note: 'After C-252 (the owner had asked for all nine to be fixed): slidNear''s floor gives way to half the open space, so the near plane never cuts into a ball; the keep-out is unchanged, so centred framing and a slide from a member''s closest zoom do not move. cameraSlide.test.ts I-234 now sweeps 18 radii from 0.5 to 6371 km through a real BodySetView at true scale (3.2, 3.5, 4.8, 5.97, 6.2, 8.2, 9.5 and 10.5 km among them), inside and beside each ball; red on 72784acc at 3.2 km, green after. Gates: lint, typecheck, build, npm test (418 files, 6511 passed, 2 skipped), check:pack (engine budget: 1876187 B raw (limit 1876600), 539706 B gzip (limit 540200)), browser step slide (docs/evidence/browser-steps-20261227T231744Z). Not run: the other browser steps, check:engine-alone, check:three-newest, check:public-build.'
  - at: '2026-12-27T23:37:00Z'
    actor: {role: checker, session: recheck-o116-c253-20261228}
    kind: rechecked
    check: C-253
    note: 'C-253 CLEAR at b80a2036: Proof Needed met. Independent 41-radius BodySetView sweep (0.05-696,340 km, covering the entire 3.19-10.62 km band) verified gap > 0, 0 < camera.near < gap, and unclipped Three.js frustum projection (-1 < ndc.z < 1) for every laterally in-frustum surface sample, plus zero jump/clipping when sliding from a focused small member at closest zoom, 3 overlapping reverse-order balls, hidden/out-of-bounds sets, and all fresh gates green; closed verified.'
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

## Re-check C-252 (remaining evidence)

Visible body-set members now join clearance through `BodySetView.solidBalls()`, and hidden or out-of-bounds (`!drawn`) sets are ignored. At 1 km (`gap = 0.001200 > near = 0.001000`) and 6371 km (`gap = 0.050000 > near = 0.005000`) both camera position and near plane pass.

However, the new `keepOut` cap at `packages/astraeus/src/app/slideClearance.ts:19-20` — `Math.min(Math.max(1.05 * radius, radius + 1.2 * MIN_NEAR), Math.max(MEMBER_MIN_DISTANCE, 1.6 * radius))` — drops below `radius + MIN_NEAR` for every ball with scaled radius in `(0.0005, 0.001667)` ER (`3.19 km` to `10.62 km` at true scale), which includes 28 moons across Astraeus's moon packages (Mars: Deimos 6.2 km; Pluto: Styx 5.2 km, Kerberos 6 km; Jupiter: 5 moons incl. Adrastea 8.2 km, Callirrhoe 4.8 km; Saturn: 14 moons incl. Ymir 9.5 km; Uranus: 6 moons incl. Ferdinand 10.5 km).

Reproduction (same true-scale `BodySetView` setup, Earth focused, az 90°, el 0°, dist 12, member at EQJ `[15 * 6371, 0, 0]` km, camera slid onto the member):
- Expected (`O-116-SC5`, `T-534` DW3, I-234): camera outside the ball (`gap > 0`) and `camera.near < gap` so the near plane does not clip the sphere's front surface.
- Actual: `3.5 km` (`gap 0.000951 < near 0.001000`), `4.8 km` (`0.000747 < 0.001000`), `6.2 km` (`0.000584 < 0.001000`, near plane 2.65 km / 43% of radius inside the ball), `8.2 km` (`0.000772 < 0.001000`), `9.5 km` (`0.000895 < 0.001000`), `10.5 km` (`0.000989 < 0.001000`).
- Test gap: `packages/astraeus/tests/cameraSlide.test.ts:296` tests only `6371 km` and `1 km`, leaving the capped intermediate range uncovered.

Remaining Proof Needed: keep `camera.near < gap` across the full radius range (including 3.2–10.6 km moons such as 6.2 km at true scale) without breaking centred framing or sliding from a focused member, and cover that intermediate radius in `cameraSlide.test.ts`.
