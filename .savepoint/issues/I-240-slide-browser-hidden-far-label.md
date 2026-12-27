---
id: I-240
title: "The phone slide check can finish waiting before the far label appears"
type: verification
status: open
source:
  kind: check
  check: C-251
  actor: {role: checker, session: check-o116-20261228}
  at: '2026-12-27T22:09:40Z'
tasks: [T-536]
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

# I-240 — The phone slide check can finish waiting before the far label appears

## Summary

C-251 matrix G/H; O-116-SC4/7, T-536 far touch proof.

## Evidence

Run the selected quick browser tier with the slide step and the phone’s ordinary motion. In the far-star leg, let the focus glide keep the label hidden for four consecutive reads. A deterministic driver probe supplied null four times followed by a visible point at [180,420].

The journey should wait for a visible, stable label or report a bounded visibility timeout. It accepted the fourth null as settled, before reading the visible fifth point in the driver probe. The official run failed at the visibility assertion. Its phone far drag, tap and return assertions never ran.

packages/astraeus-site/tools/validate/journey-slide.mjs:35 sends null to waitUntilStable and journey-slide.mjs:157 immediately asserts that the result is non-null. packages/astraeus-site/tools/validate/driver.mjs:738 compares equal readings including null. See docs/evidence/browser-quick-20261227T215757Z/slide/results.json. The run does not establish how long the label actually stayed hidden.

## Proof Needed

Distinguish visibility from stability during the glide. Independently verify the far-star drag and label tap on the touch viewport and that a persistently missing label still fails. The builder’s previous passing run does not cover delayed visibility.
