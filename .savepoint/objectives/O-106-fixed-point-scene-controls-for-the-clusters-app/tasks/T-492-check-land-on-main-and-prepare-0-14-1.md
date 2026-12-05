---
id: T-492
title: Check, land on main and prepare 0.14.1
objective: O-106
status: done
check_waiver: {task: T-492, reason: 'Owner said "Orchestrate 0106" (2026-12-05): standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: orchestrate-o106-20261205}, recorded_at: '2026-12-05T08:36:16Z'}
depends_on: [{task: T-486, requires: clear}, {task: T-487, requires: clear}, {task: T-488, requires: clear}, {task: T-489, requires: clear}, {task: T-490, requires: clear}, {task: T-491, requires: clear}]
owner_validation: {required: true, accepted_check: C-234, accepted_by: {role: owner, session: orchestrate-o106-20261205}}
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

Coordinator, 2026-12-05 (session orchestrate-o106-20261205):
- Size: `npm run measure:example` first-open total 1,859,037 B raw / 533,441 B gzip (was 1,854,711 / 531,997 at 0.14.0) against 1,855,000 / 532,500. Owner: "Raise to 1,859,500 / 533,800 (Recommended)"; `ENGINE_LIMIT` in `packages/astraeus-site/tools/validate/engine-budget.mjs` updated with the quote (~360 B gzip runner headroom). Earlier in T-489 the owner raised `api/index.html` gzip 48,500 -> 48,800 ("Raise to 48,800 (Recommended)").
- Design reconciliation, one line per drift note: T-486 Points fold, `uBright`, `pointBrightnessOf` -> Design "Headless use and looks as settings" and "Core layers and demos" (fixed points); T-487 picker `display` and the compact-form rule -> "Viewer interface"; T-488 views over set ids and stage 5b -> "Views of one scene", fixed-point known gaps updated; T-489 shared counter, `countDrawnFrame`, `useFrameReport` -> "A lighter frame loop"; T-490 lazy star file, stage 4a -> "The sky view"; T-491 `ShelfRuntime.look`, `lookSliders` low/high, Hyades Sizes -> "Viewer interface" and the Hyades paragraph; the `api/shelf.html` headroom note -> "Size budgets are split". `POINT_LOOK_STEPS` shared -> looks paragraph. None left non-architectural.
- Full gate on the branch after T-490: lint 0, typecheck 0, npm test 387 files / 6,016 tests pass.
- Pending: Full Objective Check; then the owner's merge go-ahead; release prep; publish only on the owner's yes.

## Drift Notes

None yet.

- 2026-12-05T10:07:44Z: C-234 CLEAR (supersedes C-233). Owner: "Accept, merge and push (Recommended)": fast-forward of o106-clusters-controls to main and push. Next: 0.14.1 release prep; publish only on the owner yes.
- 2026-12-05T10:33:51Z: release prep 0c6d8c6e (gates, full browser tier 382 s, publish dry run all nine). Owner: "Yes, publish 0.14.1 (Recommended)": GitHub release v0.14.1, publish run 47509082880 success, all nine "+ name@0.14.1" in the log. Marked done under the standing orchestration rule.
