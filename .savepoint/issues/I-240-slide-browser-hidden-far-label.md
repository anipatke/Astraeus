---
id: I-240
title: "The phone slide check can finish waiting before the far label appears"
type: verification
status: resolved
source:
  kind: check
  check: C-251
  actor: {role: checker, session: check-o116-20261228}
  at: '2026-12-27T22:09:40Z'
tasks: [T-536]
checks: [C-251, C-252, C-253]
guardrail_ids: [TEST-01]
severity: medium
resolution:
  disposition: verified
  check: C-253
  actor: {role: checker, session: recheck-o116-c253-20261228}
  at: '2026-12-27T23:37:00Z'
  reason: 'C-253 CLEAR: independently verified on b80a2036; deterministic driver probe confirmed visibility wait past 4 nulls, named timeout on persistent null, and flapping-to-null detection; fresh diff-selected Chromium browser run (docs/evidence/browser-quick-20261227T232945Z) passed 13/13 including slide phone far-star drag, tap and return (46 s).'
history:
  - at: '2026-12-27T22:09:40Z'
    actor: {role: checker, session: check-o116-20261228}
    kind: observed
    check: C-251
    note: 'Independently reproduced while checking O-116 at 0436475c.'
  - at: '2026-12-27T22:25:38Z'
    actor: {role: executor, session: plan-g039-20261228}
    kind: repair_attempted
    note: 'Owner 2026-12-28: "Fix all nine (Recommended)". journey-slide.mjs waits for the far star''s name to show (15 s, then fails by name) before it waits for it to stand still. The phone''s far drag, tap and return ran in both runs on the repaired tree. The delayed case was not forced in a browser. Red on 0436475c source, green after. Gates on the repaired tree: lint, typecheck, npm test (418 files, 6511 passed, 2 skipped), check:pack (1,876,158 / 539,694; limits raised by the owner to 1,876,600 / 540,200); build and check:public-build before the limit numbers changed; browser steps slide, views, look-out and two-viewers, docs/evidence/browser-steps-20261227T221910Z. Not run: the full tier, a real phone, Firefox, Safari.'
  - at: '2026-12-27T23:12:14Z'
    actor: {role: checker, session: recheck-o116-20261228}
    kind: rechecked
    check: C-252
    note: 'C-252 recheck at 72784acc: Proof Needed met. Independent deterministic driver probe confirmed 4 nulls then visible [180,420] waits and settles on [180,420], persistently null fails with a named timeout, and flapping-to-null fails the non-null check. The fresh Chromium diff-selected browser run (docs/evidence/browser-quick-20261227T230438Z) passed all 13 steps (slide exit 0, 48 s, desktop + phone far-star drag, tap and return). Stays open only because C-252 is NEEDS WORK on I-234; the next CLEAR Check closes this Issue as verified unless its files change.'
  - at: '2026-12-27T23:37:00Z'
    actor: {role: checker, session: recheck-o116-c253-20261228}
    kind: rechecked
    check: C-253
    note: 'C-253 CLEAR at b80a2036: Proof Needed independently re-verified via deterministic driver probe and fresh 13/13 Chromium browser run (docs/evidence/browser-quick-20261227T232945Z, slide 46 s); closed verified.'
---

# I-240 — The phone slide check can finish waiting before the far label appears

## Summary

C-251 matrix G/H; O-116-SC4/7, T-536 far touch proof.

## Evidence

Run the selected quick browser tier with the slide step and the phone’s ordinary motion. In the far-star leg, let the focus glide keep the label hidden for four consecutive reads. A deterministic driver probe supplied null four times followed by a visible point at [180,420].

The journey should wait for a visible, stable label or report a bounded visibility timeout. It accepted the fourth null as settled, before reading the visible fifth point in the driver probe. The official run failed at the visibility assertion. Its phone far drag, tap and return assertions never ran.

packages/astraeus-site/tools/validate/journey-slide.mjs:35 sends null to waitUntilStable and journey-slide.mjs:157 immediately asserts that the result is non-null. packages/astraeus-site/tools/validate/driver.mjs:738 compares equal readings including null. See docs/evidence/browser-quick-20261227T215757Z/slide/results.json. The run does not establish how long the label actually stayed hidden.

## Proof Needed

Distinguish visibility from stability during the glide. Independently verify the far-star drag and label tap on the touch viewport and that a persistently missing label still fails. The builder’s previous passing run does not cover delayed visibility.
