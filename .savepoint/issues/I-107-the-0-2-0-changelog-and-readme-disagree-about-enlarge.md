---
id: I-107
title: 'The 0.2.0 changelog and the README disagree about which scale enlarge applies in'
type: drift
status: resolved
source:
  kind: report
  actor: {role: owner, session: voyager-feedback-20261030}
  at: '2026-10-30T20:08:15Z'
severity: low
resolution:
  disposition: accepted
  actor: {role: owner, session: check-o117-c254-20261229}
  at: '2026-12-29T00:41:07Z'
  reason: 'Dropped, not fixed: one stale sentence in the 0.2.0 changelog.'
history:
  - at: '2026-10-30T20:08:15Z'
    actor: {role: planner, session: voyager-feedback-20261030}
    kind: observed
    note: 'Reported from the Voyager downstream app (astraeus@0.3.0 from npm, public API only, JPL Horizons data), pasted by the owner.'
  - at: '2026-12-29T00:41:07Z'
    actor: {role: owner, session: check-o117-c254-20261229}
    kind: owner_decision
    note: 'Owner chose "Clear all 14 (Recommended)" after a review of the 20 open Issues. Dropped, not fixed: one stale sentence in the 0.2.0 changelog. Closed by owner acceptance, not by a Check.'
---

# I-107: The 0.2.0 changelog and the README disagree about which scale enlarge applies in

## Summary

The 0.2.0 changelog says `enlarge` applies in the "readable" scale; the README says the "Solar system" scale.

## Evidence

- Reported against the published 0.3.0 package docs.

## Proof Needed

- The README and changelog agree with the code on which scale `enlarge` applies in (a dated correction note in the changelog is enough).
