---
id: T-475
objective: O-103
title: Write the review page and run the final check
status: planned
check_waiver: {task: T-475, reason: 'Owner said "orchestrate O103" (G-029, 2026-12-04): standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: orchestrate-o103-20261204}, recorded_at: '2026-12-04T07:20:29Z'}
depends_on: [{task: T-474, requires: clear}]
owner_validation: {required: true}
planned_by: {role: planner, session: plan-g029-20261204}
---

# Write the review page and run the final check

## Outcome

Design.md is reconciled from this Objective's Drift Notes. A private review artifact brings back: what was reused or extracted and what changed; matched visuals A/B/C from both poses; the owner's benchmark table (phone first); notes on bright-star clarity, clutter, touch picking and glow or twinkle value; tests not run; and a recommendation. The renderer decision is left to the owner. Then comes the Full Objective Check, including the regression evidence for the Sun, planet lighting, belt and showers.

## User Check

The owner reads the review page and decides A, B, C or neither, which settles the next step (Pleiades is a separate project).

## Done When

- Design.md `Core layers and demos` (and any heading the Drift Notes name) states the layer as experimental and branch-only.
- The review artifact is published privately, with its link in Technical Evidence.
- The Full Objective Check ran (gates plus the browser steps per `docs/agents/browser-policy.md`, including `look-out` and the planets and showers steps for lighting, belt and meteors).
- Nothing is merged, pushed or published.

## Context Files

All O-103 Task Drift Notes and Technical Evidence, `docs/evidence/hyades-*/`, `.savepoint/Design.md` under `Core layers and demos`.

## Design References

`.savepoint/Design.md` under `Core layers and demos`.

## Guardrails

TEST-01..04, PROV-01.

## Implementation Plan

1. Reconcile Design.md.
2. Write and publish the review page.
3. Hand off to the Full Objective Check.

## Boundaries

No renderer decision, no merge, no push, no Pleiades.

## Technical Verification

Full Objective Check per `docs/agents/verification.md`.

## Technical Evidence

Pending execution.

## Drift Notes

Pending.
