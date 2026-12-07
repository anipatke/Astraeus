---
id: I-230
title: A ring label hides when its nearest-centre ring point collides with the focused set's own label, though the ring is on screen
type: defect
status: resolved
source:
  kind: check
  check: C-246
  actor: {role: checker, session: check-o113-20261207}
  at: '2026-12-07T10:35:24Z'
tasks: [T-525]
checks: [C-246, C-247]
guardrail_ids: [TEST-01]
severity: medium
resolution:
  disposition: verified
  check: C-247
  actor: {role: checker, session: check-o113-r2-20261207}
  at: '2026-12-07T10:59:00Z'
  reason: 'C-247 CLEAR: placement loop tries the ring''s further fitting points nearest the centre first and hides only when none is clear; ringLabelCompeting.test.ts covers both sizes, the hidden case and the reappear frame; real browser at 375x667 shows the label inside the view and 7-133 px clear of the focused set label at all 12 poses where 0.15.0 ran off screen (the 5 previously hidden included); 1280x720 24/24 identical to 0.15.0.'
history:
  - at: '2026-12-07T10:35:24Z'
    actor: {role: checker, session: check-o113-20261207}
    kind: observed
    note: 'Found by the O-113 Full Objective Check real-browser label probe at 375x667 (checker probe page, head against a 0.15.0 baseline).'
    check: C-246
  - at: '2026-12-07T10:59:00Z'
    actor: {role: checker, session: check-o113-r2-20261207}
    kind: rechecked
    note: 'Proof Needed met under C-247 (probe recheck-o113/probe2.mjs, 2026-12-07T10:52-10:57Z; fresh suite green); closed verified.'
    check: C-247
---

# I-230: A ring label hides when its nearest-centre ring point collides with the focused set's own label, though the ring is on screen

## Summary

O-113 Outcome 1 and T-525 say that when an aid label's fixed ring point would put it off screen, the label moves to the on-screen ring point nearest the screen centre. CHANGELOG `## 0.15.1` and the README say it "hides only when the whole ring is off screen". The code does something narrower. `SceneLabelLayer.#onRing` (`app/SceneLabels.ts` lines 196-197 and 257-274) picks one ring point by distance to the view centre and box fit only, before and apart from the overlap rule. The placement loop (lines 221-241) then tries only that point's three positions. A boundary sphere is centred on its set, and the focused or selected set's label sits near the view centre with `SELECTED_PRIORITY`. When the two meet, the ring label loses the overlap and hides, even though other on-screen ring points would fit clear of it. Once hidden, the reappear margin (`LABEL_REAPPEAR_MARGIN_PX` 14) keeps it hidden on later frames. This is the clusters app's main case (the camera focused on a cluster with its tidal sphere), so on a phone the label the app asked to keep in view can disappear at ordinary poses.

## Evidence

Checker probe page (scratchpad `check-o113/probe/src/main.ts`): a made-up 80-point set "grp" about 60 pc away, `boundarySphere` radius 9 pc labelled "Edge", camera focused on the set at 40 pc. `handle.setCamera` set azimuths 0-330 in steps of 30 and elevations 10 and 60. `probe.mjs label` read `[data-label-id="edge-label"]` on HEAD (port 5646) and on a 0.15.0 source baseline (de1212dc, port 5645), 2026-12-07T10:27:29Z:

- 1280x720: all 24 poses match 0.15.0 to the pixel (desktop unchanged).
- 375x667: in 9 poses the 0.15.0 label ran off screen. HEAD put it inside the view in 5 of them (az30/el60, az60/el10, az60/el60, az300/el60, az330/el60). In the other 4 (az0/el10, az0/el60, az30/el10, az330/el10) HEAD **hid** it, and az300/el10 also hid it. Every pose kept "grp" shown at [196,250]x[320,347] (selected="grp").
- `diag2.mjs`, az0/el10: with the group label shortened to "." the ring label shows at [224,367]x[326,352], just beside the group label. With "Group" or a long name it is hidden. So the ring is on screen and a fitting point exists, and the ring label is hidden by the overlap with the selected set's label. At az300/el10 and az330/el10 it stayed hidden even with ".", which is consistent with the reappear margin and the nearest-centre point lying on the set's label.
- The independent single-label matrix (`check-o113/harness/ringRule.check.test.ts`, 300 random rings at 375x667 and 1280x720 against a brute-force 3,600-angle oracle) passed: 218 stays, 62 moves, 20 hidden. The geometric rule is right when a label is alone. The defect appears only when another label is present.
- `tests/ringLabelAnchor.test.ts` has one label only, with no competing label, so it cannot catch this.

## Proof Needed

- Change the rule: when the preferred point does not fit, choose a ring point that fits the view **and** clears the labels already placed (for example, try fitting ring points in order of distance to the centre inside the placement loop). Alternatively, the owner accepts the narrower rule and README and CHANGELOG stop claiming "hides only when the whole ring is off screen".
- A table test with a competing higher-priority label at the set centre (the selected/focused set) at 375x667 and 1280x720: the ring label is shown inside the view and clear of it while any on-screen ring point allows that, and is hidden only when none does. Include a frame after a hidden frame, to cover the reappear margin.
- Existing label tests unchanged; desktop opening placement unchanged.
