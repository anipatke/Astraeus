---
id: I-237
title: "Back to centre runs underneath open side panels"
type: defect
status: resolved
source:
  kind: check
  check: C-251
  actor: {role: checker, session: check-o116-20261228}
  at: '2026-12-27T22:09:40Z'
tasks: [T-538, T-536]
checks: [C-251, C-252, C-253]
guardrail_ids: [TEST-01]
severity: medium
resolution:
  disposition: verified
  check: C-253
  actor: {role: checker, session: recheck-o116-c253-20261228}
  at: '2026-12-27T23:37:00Z'
  reason: 'C-253 CLEAR: verified on b80a2036; areas.css places recentre on its own row at <= 960 px (with and without tile), and fresh Chromium browser run (docs/evidence/browser-quick-20261227T232945Z, slide exit 0, 46 s) verified real non-overlapping rectangles at 701, 760, 900, 961 and 1280 px with two, one and zero panels.'
history:
  - at: '2026-12-27T22:09:40Z'
    actor: {role: checker, session: check-o116-20261228}
    kind: observed
    check: C-251
    note: 'Independently reproduced while checking O-116 at 0436475c.'
  - at: '2026-12-27T22:25:38Z'
    actor: {role: executor, session: plan-g039-20261228}
    kind: repair_attempted
    note: 'Owner 2026-12-28: "Fix all nine (Recommended)". At 960 px and narrower (wide layout) the button has a row of its own under the bar. journey-slide.mjs checks real rectangles at 701, 760, 900, 961 and 1280 px with two, one and no side panels; red with the old areas.css at 701 px (both panels overlapped). Red on 0436475c source, green after. Gates on the repaired tree: lint, typecheck, npm test (418 files, 6511 passed, 2 skipped), check:pack (1,876,158 / 539,694; limits raised by the owner to 1,876,600 / 540,200); build and check:public-build before the limit numbers changed; browser steps slide, views, look-out and two-viewers, docs/evidence/browser-steps-20261227T221910Z. Not run: the full tier, a real phone, Firefox, Safari.'
  - at: '2026-12-27T23:12:14Z'
    actor: {role: checker, session: recheck-o116-20261228}
    kind: rechecked
    check: C-252
    note: 'C-252 recheck at 72784acc: Proof Needed met. areas.css gives recentre its own row at @container astraeus-viewer (max-width: 960px) (with and without tile), leaving >= 201 px in column 2 at >= 961 px. The fresh Chromium browser run (docs/evidence/browser-quick-20261227T230438Z, slide exit 0, 48 s) verified real rectangles at 701, 760, 900, 961 and 1280 px across two, one and zero open side panels (all insideWindow, topmost, overlaps []). Stays open only because C-252 is NEEDS WORK on I-234; the next CLEAR Check closes this Issue as verified unless its files change.'
  - at: '2026-12-27T23:37:00Z'
    actor: {role: checker, session: recheck-o116-c253-20261228}
    kind: rechecked
    check: C-253
    note: 'C-253 CLEAR at b80a2036: Proof Needed re-verified in fresh Chromium run (docs/evidence/browser-quick-20261227T232945Z, slide exit 0, 46 s; real rectangles clear at 701-1280 px across 2/1/0 panels; all fresh gates green); closed verified.'
---

# I-237 — Back to centre runs underneath open side panels

## Summary

C-251 matrix F; T-538 button fit and no overlap.

## Evidence

Use a 760 CSS px wide, desktop-pointer viewer without a tile. Open a left information panel and a right story panel, then slide the camera. Inspect the button in the row directly under the bar.

The whole control should fit between the panels. The layout gives that row two 360 px panels, two 8 px gaps and 24 px outer padding. The middle track is zero and there are only 16 px between panels. The button’s padding and borders alone require 26 px before its text. Its ends are therefore behind the higher-layer panels. The same inequality holds at 701 px.

packages/astraeus/src/shell/areas/areas.css:14 sets the columns and areas.css:50 centres the unwrapped button in the middle one. The widths come from packages/astraeus/src/shell/look/look.css:64 and packages/astraeus/src/shell/parts/controls.css:16. The independent calculation uses these checked-in CSS values. It does not claim a screenshot or a measured overlap on a device.

## Proof Needed

Check actual control and panel rectangles just above the 700 px breakpoint with both panels open. journey-slide.mjs:9 uses 1280 and 390 px, and its fit check runs before opening the side panels.
