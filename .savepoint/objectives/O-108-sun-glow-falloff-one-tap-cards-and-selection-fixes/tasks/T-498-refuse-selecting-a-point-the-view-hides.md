---
id: T-498
title: Refuse selecting a point the view hides
objective: O-108
status: planned
check_waiver: {task: T-498, reason: 'Owner said "Yes, build and publish it (Recommended)" (2026-12-06), running O-108 like O-107: standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: plan-g032-20261206}, recorded_at: '2026-12-05T20:34:51Z'}
depends_on: []
owner_validation: {required: false}
planned_by: {role: planner, session: plan-g032-20261206}
---

# Refuse selecting a point the view hides

## Outcome

`handle.setSelected(id)` throws `bad-selection` for a selectable fixed point whose set the showing view hides, as its documentation already says for hidden ids; a view switch that hides a selected point's set drops the selection like any hidden object.

## User Check

None.

## Done When

- Regression test (fails on 0.14.2): a scene with two fixed-point sets and views over them; on the view hiding set B, `setSelected(<B point id>)` throws `bad-selection` and no card opens; on a view showing B it selects; switching to the view hiding B drops it with an `onSelect` drop report.
- Body-set members: check whether a view over body sets has the same gap through `setSelected`; if so fix it in the same rule and add the case to the test table; if not, say so with evidence.
- Fix at the rule: `hiddenByView` (or `cameraTargets`) counts a hidden set's points as hidden; do not add `partOf` (it would add related buttons). Taps and `setCamera` follow the same rule (`setCamera({ focus })` on such a point throws `bad-camera`, per its docs) — add that case.
- CHANGELOG `## 0.14.3` Fixed line.

## Context Files

`packages/astraeus/src/app/viewHiding.ts`, `packages/astraeus/src/app/App.tsx` (`cameraTargets`, `hostSetSelected` only), `packages/astraeus/src/api/viewerSelection.ts`, `packages/astraeus/src/api/fixedPoints.ts` (`objects()`), `packages/astraeus/src/api/planBodySets.ts` (member objects), `packages/astraeus/src/shell/AstraeusShell.tsx` (`selectionLost` only), existing view/selection tests (`grep -rl "bad-selection" packages/astraeus/tests`), `packages/astraeus/CHANGELOG.md` (top only).

## Design References

`.savepoint/Design.md` heading covering views / selection (narrowest).

## Guardrails

API-03, ARCH-02, TEST-01..04, STYLE-10.

## Implementation Plan

1. Map hidden fixed-point set ids to their point ids in `hiddenByView`.
2. Check body-set members; tests; CHANGELOG.

## Boundaries

No new API; error code and messages follow the existing `bad-selection`/`bad-camera` wording.

## Technical Verification

Focused gates during the build: typecheck, eslint (via `node --require ./tools/lint/use-typescript6.cjs node_modules/eslint/bin/eslint.js`) and prettier on changed files, vitest from the repo root on added/changed and covering tests, plus `grep -rl "<changed module>" packages/*/tests` hits, `packages/astraeus/tests/apiImports.test.ts`, `lookDrift.test.ts`, the API lock test and `packages/astraeus-site/tests`. No browser runs. The full gate runs at the Full Objective Check (`docs/agents/verification.md`); evaluated under `agent-skills/references/check-method.md`.

## Technical Evidence

Pending execution.

## Drift Notes

Record for reconciliation before the Full Check (T-check-land step reconciles them).
