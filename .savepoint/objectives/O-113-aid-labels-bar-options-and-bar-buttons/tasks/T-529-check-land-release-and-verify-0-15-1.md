---
id: T-529
title: Check, land, release and verify 0.15.1
objective: O-113
status: planned
depends_on: [{task: T-525, requires: clear}, {task: T-526, requires: clear}, {task: T-527, requires: clear}, {task: T-528, requires: clear}]
owner_validation: {required: true}
planned_by: {role: planner, session: plan-g037-20261207}
---

# Check, land, release and verify 0.15.1

## Outcome

O-113's items pass one Full Objective Check, land on main, ship as 0.15.1 on the owner's go, and are re-verified from a scratch consumer installing 0.15.1 from npm.

## User Check

Before the Full Check, the owner looks on the preview (`npm run preview:owner`, localhost:5490) at the aid label at phone size, the phone Menu Display panel, and the flipping bar button. The owner says "go" before publishing.

## Done When

- Design.md and `docs/architecture/viewer-interface.md` reconciled from T-525..T-528 drift notes before the Check.
- First download measured (`npm run measure:example`); any limit raise asked of the owner with measured numbers (keep >= 300 B gzip headroom for the runner).
- Full Objective Check CLEAR (one repair round on NEEDS WORK, else ask).
- Merge ff to main; release prep (nine packages at 0.15.1, data peers stay `>=0.15.0 <0.16.0`, changelogs, `docs/release-notes-0.15.1.md`, "Breaking changes in 0.15.1: None", previous-surface fixture refreshed); gates, full browser tier and publish dry run pass.
- On the owner's go: `gh release create v0.15.1`, run watched, all nine packages at 0.15.1 on npm; scratch consumer re-verifies each item.

## Context Files

`docs/RELEASING.md`, `docs/agents/build.md`, `docs/agents/browser-policy.md`, `.savepoint/Design.md` under "Viewer interface", O-113 Task Drift Notes, `packages/astraeus/CHANGELOG.md` (top only).

## Design References

`.savepoint/Design.md` under "Viewer interface".

## Guardrails

API-01..07, TEST-01..04.

## Implementation Plan

1. Owner look; reconcile Design; measure.
2. Full Objective Check; one repair round on NEEDS WORK.
3. Merge, release prep, dry run, publish on go, verify from npm.

## Boundaries

Never `npm publish` ourselves; publish only on the owner's go.

## Technical Verification

The Full Objective Check per `docs/agents/verification.md`; the full browser tier at release.

## Technical Evidence

Pending execution.

## Drift Notes

None yet.
