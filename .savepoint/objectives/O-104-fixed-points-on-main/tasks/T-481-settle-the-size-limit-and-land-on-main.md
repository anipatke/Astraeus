---
id: T-481
objective: O-104
title: Settle the size limit and land on main
status: done
check_waiver: {task: T-481, reason: 'Owner said "orchestrate 104" (G-029, 2026-12-05): standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: orchestrate-o104-20261205}, recorded_at: '2026-12-04T20:55:09Z'}
depends_on: [{task: T-480, requires: clear}]
owner_validation: {required: true, accepted_check: C-230, accepted_by: {role: owner, session: orchestrate-o105-20261205}}
planned_by: {role: planner, session: plan-o104-20261205}
---

# Settle the size limit and land on main

## Outcome

The engine's first download is measured after T-477..T-480. The owner sees the measured options and approves main's new cap: the measured size plus the publish-runner margin (about 55 B gzip worse than local, per G-028). The branch-only cap note goes. Design.md is reconciled from the O-104 Drift Notes. After a CLEAR Full Objective Check and the owner's go-ahead, the branch fast-forwards to main and is pushed.

## User Check

The owner approves the cap raise with the measured numbers. After the Full Check, the owner approves the merge. Merging lets Vercel rebuild the public site, where Hyades stays local-only.

## Done When

- `engine-budget.mjs` and the cap pins in tests hold the approved values, with the owner's quote beside them.
- Design.md: `Core layers and demos` (no longer experimental or branch-only), `Size budgets are split` and `Headless use and looks as settings` are reconciled.
- The Full Objective Check is CLEAR.
- The merge and push are recorded with the owner's quote.

## Context Files

`packages/astraeus-site/tools/validate/engine-budget.mjs`, `packages/astraeus-site/tests/publicBuild.test.ts` (the cap pin); all O-104 Task Drift Notes; `.savepoint/Design.md` under the headings named above.

## Design References

`.savepoint/Design.md` under `Size budgets are split`.

## Guardrails

API-07, TEST-01..04.

## Implementation Plan

1. Measure, then bring the owner the options.
2. Set the approved cap and reconcile Design.
3. Hand to the Full Check, then merge with the owner's go-ahead.

## Boundaries

No npm publish or release.

## Technical Verification

Full Objective Check per `docs/agents/verification.md`.

## Technical Evidence

Coordinator (orchestrate-o104-20261205), acting for this step:
- Measured after T-477..T-480 and the I-217 repair: `npm run measure:example` first download 1,854,690 B raw / 531,993 B gzip (main cap 1,850,000 / 531,000; branch cap 1,854,800 / 531,820).
- Owner decision (2026-12-05), asked with the measured numbers: "Raise to 1,855,000 / 532,100 (Recommended)" (measured plus ~300 B raw / ~100 B gzip for the publish runner's zlib, ~55 B worse than local per G-028). The alternative offered was "Trim first, then raise".
- `ENGINE_LIMIT` in `packages/astraeus-site/tools/validate/engine-budget.mjs` set to 1,855,000 / 532,100 with the quote; the O-103 branch-only note replaced. The cap pin in `packages/astraeus-site/tests/publicBuild.test.ts` moved to the same values (22 tests pass). `npm run check:pack`: pass ("engine budget: 1854690 B raw (limit 1855000), 531993 B gzip (limit 532100)").
- CHANGELOG 0.14.0 heading no longer says branch-only; its size line states the new limit.
- Design.md reconciled from the T-477..T-480 Drift Notes: codebase-map row for `astraeus-demo-hyades`; `A lighter frame loop` (twinkle steps); `Size budgets are split` (new cap, apiReference 48,500, leaf `renderCoordinates.ts`, I-217 runtime-only chunk rule); `Core layers and demos` (Fixed points public, two size forms and `sizeScale`, shared checks in `api/inputChecks.ts`, `cardFault`, `pointSets`; Hyades demo in C only); `Headless use and looks as settings` (point-size looks). T-477's `inputChecks.ts` note: reflected under Fixed points. T-480's note that a host cannot open the Developer drawer: recorded as a known gap.
- Pending: the owner's look at T-480, the Full Objective Check, and the owner's merge go-ahead.

## Drift Notes

None beyond the reconciliation above.

Owner (2026-12-05, during the Full Check): "lets hold off merge until we put it up on the public site". The merge to main waits until I-216 (Hyades as the public fourth demo) is built on this branch.

Cap approved by the owner ("Raise to 1,855,000 / 532,100 (Recommended)"); Full Check C-230 CLEAR, kept current by C-232. Merge go-ahead, 2026-12-05T03:52:29Z: "Accept, merge and push (Recommended)". Landed on main together with O-105 (fast-forward, pushed). Marked done by the coordinator.
