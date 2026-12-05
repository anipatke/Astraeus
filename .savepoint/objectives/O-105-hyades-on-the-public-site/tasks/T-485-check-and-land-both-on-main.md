---
id: T-485
title: Check and land both on main
objective: O-105
status: done
check_waiver: {task: T-485, reason: 'Owner said "ok continue" to running O-105 the same way as O-104 (orchestrate, 2026-12-05): standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: orchestrate-o105-20261205}, recorded_at: '2026-12-05T01:51:37Z'}
depends_on: [{task: T-482, requires: clear}, {task: T-484, requires: clear}]
owner_validation: {required: true, accepted_check: C-232, accepted_by: {role: owner, session: orchestrate-o105-20261205}}
planned_by: {role: planner, session: plan-o105-20261205}
---

# Check and land both on main

## Outcome

Design.md is reconciled from the O-105 drift notes, a Full Objective Check of O-105 is CLEAR, and, with the owner's go-ahead, branch `o103-hyades-renderer-spike` fast-forwards to main and is pushed. That one merge lands O-104 and O-105 together, and Vercel updates the live site.

## User Check

The owner approves the merge after the Full Check. After the push, the owner can open https://astraeus.anipatke.com/ once Vercel has deployed, to see the four cards and the public Hyades demo.

## Done When

- Design.md: `Core layers and demos` says Hyades is public and names its credits; the codebase map row follows; `Size budgets are split` notes any new page limit.
- The Full Objective Check of O-105 is CLEAR. If O-104's C-230 needs reassessment for the new commits, the checker records it.
- The merge and push are recorded with the owner's quote, here and in T-481.

## Context Files

All O-105 Task Drift Notes; `.savepoint/Design.md` under the headings named above; `.savepoint/objectives/O-104-fixed-points-on-main/tasks/T-481-settle-the-size-limit-and-land-on-main.md`.

## Design References

`.savepoint/Design.md` under `Core layers and demos`, `Size budgets are split`.

## Guardrails

TEST-01..04.

## Implementation Plan

1. Reconcile Design.
2. Run the Full Check.
3. Merge and push with the owner's go-ahead.

## Boundaries

No npm publish or release.

## Technical Verification

Full Objective Check per `docs/agents/verification.md`.

## Technical Evidence

Coordinator (orchestrate-o105-20261205):
- Design.md reconciled from the T-482..T-484 Drift Notes: the codebase map row for `astraeus-demo-hyades` (public since O-105); `Core layers and demos` (the Hyades paragraph: `DEMOS` record and `demo` entry kind, landing card in a 2 by 2 grid, title "The Hyades", credits and the owner's licence decisions; the size tidy-ups); `Size budgets are split` (Hyades page limit and `publicPageSets.test.ts`). `docs/architecture/codebase-details.md` (`src/experiences/` row) no longer implies three demos in all.
- Owner, during this step: "we will also need to publish a new Astraeus version after merge". The npm release (0.14.0) is a separate step after the merge, done with the owner's go-ahead under the project's release procedure; it stays outside this Task's Boundaries.

## Drift Notes

None beyond the reconciliation above.

C-231 NEEDS WORK (I-218, I-219) → one repair (980e26ca) plus the owner's Sun rename (8ea1e378) → C-232 CLEAR. Owner merge go-ahead, 2026-12-05T03:52:29Z: "Accept, merge and push (Recommended)". Branch o103-hyades-renderer-spike fast-forwarded to main and pushed (lands O-104 and O-105). Marked done by the coordinator.
