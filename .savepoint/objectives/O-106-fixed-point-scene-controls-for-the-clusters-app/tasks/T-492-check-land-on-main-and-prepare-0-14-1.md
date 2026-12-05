---
id: T-492
title: Check, land on main and prepare 0.14.1
objective: O-106
status: planned
check_waiver: {task: T-492, reason: 'Owner said "Orchestrate 0106" (2026-12-05): standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: orchestrate-o106-20261205}, recorded_at: '2026-12-05T08:36:16Z'}
depends_on: [{task: T-486, requires: clear}, {task: T-487, requires: clear}, {task: T-488, requires: clear}, {task: T-489, requires: clear}, {task: T-490, requires: clear}, {task: T-491, requires: clear}]
owner_validation: {required: true}
planned_by: {role: planner, session: plan-g030-20261205}
---

# Check, land on main and prepare 0.14.1

## Outcome

The engine's first download is measured and any cap raise is approved by the owner. Design.md is reconciled from the O-106 drift notes. A Full Objective Check of O-106 is CLEAR. With the owner's go-ahead, the work lands on main and is pushed. Release 0.14.1 is prepared (nine packages at 0.14.1, data peers unchanged at `>=0.14.0 <0.15.0`, changelogs, `docs/release-notes-0.14.1.md`, publish dry run). Publishing happens only on the owner's yes through a GitHub release. The owner is then given the version and each item's exact public name for clusters.

## User Check

The owner approves any cap raise (with measured numbers), the merge, and the publish. After publishing, `npm view astraeus version` shows 0.14.1.

## Done When

- First-download size measured (`npm run measure:example` and `check:pack`); a raise, if any, keeps at least 300 B gzip headroom for the publish runner and quotes the owner's approval.
- Design.md reconciled for each drift note (reflected, or non-architectural with a reason).
- Full Objective Check CLEAR (full gate, `check:browser` once, engine-alone, check:pack, node consumer, health check).
- Merge and push on the owner's go-ahead; release prep per `docs/RELEASING.md`; publish dry run passes.
- A short owner summary lists 0.14.1 and the names: drawer sliders for fixed-point scenes (no name), `PickerInput.display`, look `pointBrightness` (`?pointbrightness=`), `lookSliders`, `setViews` `objects` with fixed-point ids, `ViewerHandle.onFrameStats` / `onFrameStats` prop with `FrameStatsReading`, lazy sky star file (no name).

## Context Files

`docs/RELEASING.md`, `.savepoint/Design.md` (headings named by the drift notes), `packages/astraeus/CHANGELOG.md` (top section only), `docs/agents/build.md`.

## Design References

`.savepoint/Design.md` under Current Technical State.

## Guardrails

API-01, API-07, TEST-01..04.

## Implementation Plan

1. Measure; bring any red to the owner with numbers.
2. Reconcile Design from drift notes.
3. Request the Full Objective Check; repair once on NEEDS WORK, else report.
4. On the owner's go-ahead, merge and push; prepare 0.14.1 on a branch; dry run.
5. On the owner's yes, create the GitHub release and confirm all nine packages on npm.

## Boundaries

Never `npm publish` or `tools/publish-packages.mjs` without `--dry-run`; no data-peer change.

## Technical Verification

Full Objective Check under `docs/agents/verification.md` and `agent-skills/references/check-method.md`.

## Technical Evidence

Pending execution.

## Drift Notes

None yet.
