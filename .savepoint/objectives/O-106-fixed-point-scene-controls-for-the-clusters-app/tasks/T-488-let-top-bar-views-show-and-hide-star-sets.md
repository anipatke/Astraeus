---
id: T-488
title: Let top-bar views show and hide star sets
objective: O-106
status: planned
check_waiver: {task: T-488, reason: 'Owner said "Orchestrate 0106" (2026-12-05): standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: orchestrate-o106-20261205}, recorded_at: '2026-12-05T08:36:16Z'}
depends_on: []
lane: bar
owner_validation: {required: false}
planned_by: {role: planner, session: plan-g030-20261205}
---

# Let top-bar views show and hide star sets

## Outcome

A view's `objects` (`setViews`) may name fixed-point set ids, listed or not. Switching views shows only the sets the view names (and hides the rest, with their taps and labels), as views already do for bodies and groups. A view without `camera` leaves the camera where it is. The README shows a Main/All example in the top bar beside a `display: "select"` picker.

## User Check

None (proved by tests; seen for real in clusters).

## Done When

- `setViews` accepts fixed-point set ids, unknown ids still throw the existing views code; a synthetic Sun plus two set families (main, all, each with one unlisted glow layer) switches between views and the hidden sets are not drawn, not tappable and their labels hidden.
- The camera pose before and after a switch to a view with no `camera` is equal (test through the frame stages).
- The bar with a two-option picker set to `display: "select"` (falling back to `"auto"` if T-487 has not landed, then re-run when it does) and a two-view top-bar choice fits at 375x667 with no overlap (existing bar fit test style).
- Docs: README views section with the Main/All example, CHANGELOG, API reference.

## Context Files

`packages/astraeus/src/api/views.ts`, `packages/astraeus/src/api/planViews.ts`, `packages/astraeus/src/api/scene.ts` (the `objects:` scope near `setViews`), `packages/astraeus/src/api/assembleScene.ts` (views scope), `packages/astraeus/src/app/sceneFrame.ts` (`hiddenOf` and the fixed-point stages), `packages/astraeus/src/app/FixedPointsView.ts`, `packages/astraeus/README.md` (views heading), `packages/astraeus/CHANGELOG.md` (top section only).

## Design References

`.savepoint/Design.md` under Interfaces and Data Flow (views only).

## Guardrails

ARCH-02, ARCH-03, API-01, API-04, API-05, CODE-02, TEST-01..04.

## Implementation Plan

1. Add fixed-point set ids to the views scope in both build paths.
2. Make each `FixedPointsView` follow the frame's hidden set (visibility, tap screen, label) inside an existing or new named stage.
3. Confirm the camera holds on a camera-less view; fix only if it does not.
4. Tests and docs.

## Boundaries

No second picker, no new bar control.

## Technical Verification

Focused gates during the build: typecheck, eslint and prettier on changed files, vitest on added/changed and covering tests, plus any `grep -rl "<changed module>" packages/*/tests` hits, `packages/astraeus/tests/apiImports.test.ts` and `packages/astraeus-site/tests/packageBoundaries.test.ts`. The full gate runs once per wave and at the Full Objective Check (`docs/agents/verification.md`); evaluated under `agent-skills/references/check-method.md`.

## Technical Evidence

Pending execution.

## Drift Notes

Record architecture deltas for reconciliation before the Full Check.
