---
id: I-237
title: "Back to centre runs underneath open side panels"
type: defect
status: open
source:
  kind: check
  check: C-251
  actor: {role: checker, session: check-o116-20261228}
  at: '2026-12-27T22:09:40Z'
tasks: [T-538, T-536]
checks: [C-251]
guardrail_ids: [TEST-01]
severity: medium
history:
  - at: '2026-12-27T22:09:40Z'
    actor: {role: checker, session: check-o116-20261228}
    kind: observed
    check: C-251
    note: 'Independently reproduced while checking O-116 at 0436475c.'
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
