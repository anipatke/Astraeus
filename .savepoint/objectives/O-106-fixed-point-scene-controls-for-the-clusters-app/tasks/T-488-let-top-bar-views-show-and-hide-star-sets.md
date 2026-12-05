---
id: T-488
title: Let top-bar views show and hide star sets
objective: O-106
status: done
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

Changed: `packages/astraeus/src/api/fixedPoints.ts` (new `FixedPointsPlan.setIds()`), `src/api/scene.ts` (`views` getter scope adds set ids; doc), `src/api/assembleScene.ts` (views scope adds set ids), `src/api/views.ts` (doc), `src/app/sceneFrame.ts` (stage 5b `applyViewVisibility` sets each `FixedPointsView.group.visible` from the hidden set; no allocation), `tests/fixedPointsViews.test.ts` (new), `tests/fitBar.test.ts` (new describe appended), `packages/astraeus/README.md` (Views of one scene), `CHANGELOG.md` (0.14.1). `api:lock` run: lock unchanged.

Criteria:
- setViews accepts set ids, unknown still `bad-view`; two families (main/all, each with an unlisted glow) hide/show: fixedPointsViews.test.ts (read lists, table over views main/everything: group.visible, tap screen not visible, `shownUnderView` objects exclude hidden sets, so labels/taps hidden). Passed. Root cause: both build paths' views scope held only selectable point ids, never set ids.
- Camera held on a camera-less switch: it already did (no cameraRequest is made for rule "stay"; viewCameraDom covers it). New test proves pose/fov equal through `stepAndPoseCamera` after the hidden set changes. No fix needed.
- 375x667 bar: fitBar.test.ts new case with `switchItem(..., "select")` picker (T-487 landed) plus two-view switch: both in row, picker `full`, total width within 351. Pure fit rule only, no browser.
- Docs: README Main/All example, CHANGELOG, API reference (lock unchanged; api reference tests pass).

Extra reads (all within Context Files plus): src/api/fixedPoints.ts (set ids source), tests/helpers/frameContext.ts and tests/sceneFrame.test.ts fixed-point stages (test style), src/app/viewHiding.ts (hiddenByView), src/app/scenePicking.ts (pick sets), src/shell/bar/barItems.ts, tests/fitBar.test.ts, tests/pickerDisplay.test.ts.

Gates: `npm run typecheck` clean; prettier check clean; eslint (use-typescript6) clean on changed ts; vitest on 36 files (fixedPoints*/sceneFrame/planViews/assembleScene-referencing tests, apiImports, lookDrift, fitBar, sceneViews, fixedPointsViews, site packageBoundaries/apiRules/apiSurface/apiReference/allowlistGrowth/releaseBreaks): 496 passed.

Limitations: no browser run; fit test uses made-up measured widths, not real DOM widths; frame test uses made-up FixedPointsView over the frame helper's Earth centre (not a real Sun mount). The `bad-view` message text still reads "(addBody, addGroup, addTrajectory)" (pinned by sceneViews.test.ts, left).

## Drift Notes

Record architecture deltas for reconciliation before the Full Check.

- Design.md (views under Interfaces and Data Flow): a view's `objects` scope now includes fixed-point set ids; stage 5b (`applyViewVisibility`) also drives fixed-point set visibility, and stage 5c's tap `screen.visible` follows it. Not yet reflected in Design.md; reconcile at the integration Task.

Coordinator, 2026-12-05: full gate passed (lint 0, typecheck 0, npm test 386 files / 6,003 tests). Marked done under the standing orchestration rule (owner: "Orchestrate 0106"). Noted for the Full Check: the `bad-view` message still lists only addBody, addGroup, addTrajectory.
