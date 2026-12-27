---
id: I-232
title: "A saved slide reports the destination during a glide"
type: defect
status: open
source:
  kind: check
  check: C-251
  actor: {role: checker, session: check-o116-20261228}
  at: '2026-12-27T22:09:40Z'
tasks: [T-537]
checks: [C-251, C-252]
guardrail_ids: [API-02, TEST-01]
severity: high
history:
  - at: '2026-12-27T22:09:40Z'
    actor: {role: checker, session: check-o116-20261228}
    kind: observed
    check: C-251
    note: 'Independently reproduced while checking O-116 at 0436475c.'
  - at: '2026-12-27T22:25:38Z'
    actor: {role: executor, session: plan-g039-20261228}
    kind: repair_attempted
    note: 'Owner 2026-12-28: "Fix all nine (Recommended)". slideFromFocus reports the displayed centre (pan plus the running transition) while the camera is off centre; the button goes by the lasting slide alone. slidPose.test.ts I-232 compares projected points for setCamera and a reopened link on the first frame of a key press, of the way back, and of a focus change from a slid view. Red on 0436475c source, green after. Gates on the repaired tree: lint, typecheck, npm test (418 files, 6511 passed, 2 skipped), check:pack (1,876,158 / 539,694; limits raised by the owner to 1,876,600 / 540,200); build and check:public-build before the limit numbers changed; browser steps slide, views, look-out and two-viewers, docs/evidence/browser-steps-20261227T221910Z. Not run: the full tier, a real phone, Firefox, Safari.'
  - at: '2026-12-27T23:12:14Z'
    actor: {role: checker, session: recheck-o116-20261228}
    kind: rechecked
    check: C-252
    note: 'C-252 recheck at 72784acc: Proof Needed met. Independent true-scale 600 px frame probes matched reopened links to 0.00019 px on ArrowRight frame 1 (-4.6130 px), 0.00317 px on Home frame 1 (-55.3870 px, onSlid [true, false]), 0.000027 ER mid-glide from centred Earth to slid Moon, and 0.000032 ER mid-glide on held-slid recentre. Stays open only because C-252 is NEEDS WORK on I-234; the next CLEAR Check closes this Issue as verified unless its files change.'
---

# I-232 — A saved slide reports the destination during a glide

## Summary

C-251 matrix D; O-116-SC2, T-537 round trips.

## Evidence

With motion enabled, start at Earth, 30° azimuth, 10° elevation, distance 12 on a 600 px high canvas. Press Right once and read the pose after one 16 ms frame. Reopen its seven-part address immediately at the same time, scale and up. Repeat during the first frame after Home.

The projected Earth centre should agree within pose rounding. Relative to the centred view, the original was at −4.613 px and the reopened view at −60.000 px. On the first Home frame the original was at −55.387 px and the link opened centred. The settled replay agreed within 0.001 px.

packages/astraeus/src/app/sceneCamera.ts:78 returns the lasting pan or no offset. The frame draws the remaining transition as well, but publishes only the former at packages/astraeus/src/app/sceneFrame.ts:405. The copy action reads that same frame value at packages/astraeus/src/app/DeveloperDrawer.tsx:207.

## Proof Needed

Compare projected screen coordinates from a non-reduced-motion frame to both a pose restore and an address reopen during a nudge and return. The settled cases in slidPose.test.ts and journey-slide.mjs do not cover either intermediate frame.
