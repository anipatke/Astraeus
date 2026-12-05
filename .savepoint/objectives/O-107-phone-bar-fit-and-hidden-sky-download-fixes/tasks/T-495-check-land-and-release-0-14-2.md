---
id: T-495
title: Check, land and release 0.14.2
objective: O-107
status: planned
check_waiver: {task: T-495, reason: 'Owner said "Yes, plan and run it (Recommended)" (2026-12-05), running O-107 like O-106: standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: orchestrate-o107-20261205}, recorded_at: '2026-12-05T12:21:39Z'}
depends_on: [{task: T-493, requires: clear}, {task: T-494, requires: clear}]
owner_validation: {required: true}
planned_by: {role: planner, session: plan-g031-20261205}
---

# Check, land and release 0.14.2

## Outcome

Design reconciled from the drift notes; a Full Objective Check of O-107 CLEAR; with the owner's go-ahead, merged to main and pushed; 0.14.2 prepared (nine packages at 0.14.2, data peers unchanged, changelogs, `docs/release-notes-0.14.2.md`, size measured, full browser tier, publish dry run) and published on the owner's yes. The owner gets a prompt for the clusters project.

## User Check

The owner approves the merge and the publish.

## Done When

- First-download size measured; any cap raise asked with numbers.
- Full Check CLEAR; the Check confirms the whole-viewer star-file test and a phone-size bar check.
- Merge, release prep per `docs/RELEASING.md`, publish on the owner's yes; when the engine limit moves, its pin in `packages/astraeus-site/tests/publicBuild.test.ts` moves too (I-220 lesson).

## Context Files

`docs/RELEASING.md`, `.savepoint/Design.md` (headings named by the drift notes), `packages/astraeus/CHANGELOG.md` (top only).

## Design References

`.savepoint/Design.md` under Current Technical State.

## Guardrails

API-07, TEST-01..04.

## Implementation Plan

1. Measure; reconcile Design.
2. Full Objective Check; one repair round on NEEDS WORK.
3. Merge on the owner's go-ahead; release prep; dry run; publish on the owner's yes.

## Boundaries

Never `npm publish` or `tools/publish-packages.mjs` without `--dry-run`.

## Technical Verification

Full Objective Check under `docs/agents/verification.md` and `agent-skills/references/check-method.md`.

## Technical Evidence

Pending execution.

## Drift Notes

None yet.
