---
id: T-495
title: Check, land and release 0.14.2
objective: O-107
status: done
check_waiver: {task: T-495, reason: 'Owner said "Yes, plan and run it (Recommended)" (2026-12-05), running O-107 like O-106: standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: orchestrate-o107-20261205}, recorded_at: '2026-12-05T12:21:39Z'}
depends_on: [{task: T-493, requires: clear}, {task: T-494, requires: clear}]
owner_validation: {required: true, accepted_check: C-235, accepted_by: {role: owner, session: orchestrate-o107-20261205}}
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

Coordinator, 2026-12-05 (session orchestrate-o107-20261205):
- Size: `npm run measure:example` 1,859,406 B raw / 533,521 B gzip (0.14.1: 1,859,037 / 533,441). Owner: "Raise to 533,900 (Recommended)" and "Yes, raw to 1,860,000 (Recommended)"; `ENGINE_LIMIT` and its pin in `publicBuild.test.ts` moved together (I-220 lesson). check:pack passes.
- CHANGELOG `## 0.14.2` with both Fixed lines and an empty `### Breaking changes in 0.14.2` (releaseBreaks requires the list in an open section).
- Design reconciled: T-493 drop-down ghost -> "Viewer interface"; T-494 star status -> "The sky view".
- Full gate: lint 0, typecheck 0, npm test 389 files / 6,028 tests.

## Drift Notes

None yet.
- 2026-12-05T12:46:12Z: C-235 CLEAR (no Issues; browser probes of the bar at 375x667/1280x720 and of the star-file requests). Owner, before bed: "I'm about to head to bed, so you have permission to push merge and publish if clean" and "if available in next 30 then proceed": fast-forward to main and push.
- 2026-12-05T13:07:06Z: release prep (gates, full browser tier 390 s, dry run nine packages); GitHub release v0.14.2, publish run 47522246991 success, all nine "+ name@0.14.2". Done under the owner's pre-authorisation ("you have permission to push merge and publish if clean"). Objective and Goal closure left for the owner.
