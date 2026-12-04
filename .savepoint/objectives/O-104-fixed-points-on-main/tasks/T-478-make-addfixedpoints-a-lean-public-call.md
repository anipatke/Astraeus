---
id: T-478
objective: O-104
title: Make addFixedPoints a lean public call
status: planned
check_waiver: {task: T-478, reason: 'Owner said "orchestrate 104" (G-029, 2026-12-05): standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: orchestrate-o104-20261205}, recorded_at: '2026-12-04T20:55:09Z'}
depends_on: [{task: T-477, requires: clear}]
owner_validation: {required: false}
planned_by: {role: planner, session: plan-o104-20261205}
---

# Make addFixedPoints a lean public call

## Outcome

`scene.addFixedPoints` is a documented public call that is no longer marked experimental, with the input set in O-104 Success Condition 2:
- Selectable points take the body-set member card fields.
- The extra array copy is gone.
- `PickFrame.bodySetViews` is renamed for what it holds.
- The copied `TRACK_LAYER` and EQJ swap become leaf imports, provided a re-measure shows no size cost. The O-103 measurement that argued against this also pulled in the non-leaf `TrackedBodyView`.

Twinkle (`flicker`) stays, with an idle rule: an otherwise still scene does not draw at full rate indefinitely.

## User Check

None at this step. The owner sees twinkle in the Hyades demo at T-480.

## Done When

- Card fields: a made-up contract test shows `facts`, `knownLimitations` and `provenance` on a fixed point's card, matching a body-set member's card (ARCH-03).
- Twinkle idle rule: choose it by measuring frames drawn per second for an otherwise still scene with `flicker`, before and after. Candidates are a reduced twinkle rate, pausing when the camera, clock and input are still, and pausing when the tab is hidden. Record the numbers and the choice in Drift Notes. A node test covers the rule through the draw decision (`decideDraw`). Reduced motion still turns it off.
- README: an `addFixedPoints` section within the README's API tables, checked against the types (API-07). The API lock and CHANGELOG are updated, and "experimental" is removed.
- The size of the leaf-import change is recorded. Without it, the copy is kept with the reason.
- `fixedPoints.test.ts` and the must-stay-unchanged suites listed in T-470's evidence stay green. Also green: apiImports, packageBoundaries, api surface, rules and reference, allowlistGrowth, releaseBreaks, sceneInputCopies and viewDisposal.

## Context Files

`packages/astraeus/src/api/fixedPoints.ts`, `packages/astraeus/src/app/FixedPointsView.ts`, `packages/astraeus/src/app/sceneFrame.ts` (stages 2b, 5c and the draw rule), `packages/astraeus/src/app/sceneTargets.ts`, `packages/astraeus/src/api/bodySetInput.ts` (member card fields); `packages/astraeus/README.md` (the API section for scene calls, by heading); the T-470 Drift Notes in `.savepoint/objectives/O-103-hyades-renderer-comparison-to-a-review/tasks/`.

## Design References

`.savepoint/Design.md` under `Core layers and demos`, `A lighter frame loop (O-087)`, `Size budgets are split`.

## Guardrails

ARCH-01..06, API-01..07, CODE-02, TEST-01..03, STYLE-07.

## Implementation Plan

1. Align the selectable input with the body-set member card fields, sharing T-477's checks.
2. Remove the double copy, rename the pick field, and re-measure the leaf imports.
3. Design and measure the twinkle idle rule, then test it.
4. Update the README, lock and CHANGELOG.

## Boundaries

No size settings (T-479). No change to existing paths beyond the rename. No label overrides or stats.

## Technical Verification

Focused tests. Then `measure:example` and `check:pack` against the branch cap, and `check:public-build`.

## Technical Evidence

Pending execution.

## Drift Notes

Pending.
