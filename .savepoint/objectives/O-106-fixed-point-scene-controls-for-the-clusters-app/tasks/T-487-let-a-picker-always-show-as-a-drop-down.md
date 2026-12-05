---
id: T-487
title: Let a picker always show as a drop-down
objective: O-106
status: done
check_waiver: {task: T-487, reason: 'Owner said "Orchestrate 0106" (2026-12-05): standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: orchestrate-o106-20261205}, recorded_at: '2026-12-05T08:36:16Z'}
depends_on: []
lane: bar
owner_validation: {required: false}
planned_by: {role: planner, session: plan-g030-20261205}
---

# Let a picker always show as a drop-down

## Outcome

`PickerInput` gains an optional `display: "auto" | "buttons" | "select"`. `"auto"` (the default) keeps today's fit rule; `"select"` always draws the compact drop-down on every width, in the bar and the phone drawer; `"buttons"` never collapses to the drop-down (the bar fits by its other steps).

## User Check

None (proved by tests; seen for real in clusters).

## Done When

- One table test across the three values and the absent field, at 375x667 and 1280x720 widths, names the drawn form (full, short, compact).
- A bad value throws the picker's existing `SceneError` code at `setPicker`.
- A press on the drop-down reports `onPick` exactly as a button press.
- `fitBar` never compacts a `"buttons"` picker and never expands a `"select"` one.
- Docs: README picker section, CHANGELOG, surface lock, API reference. If `packages/astraeus-site/tools/validate/driver.mjs` reads the picker, it follows in this Task.

## Context Files

`packages/astraeus/src/api/pickerInput.ts`, `packages/astraeus/src/api/planPicker.ts`, `packages/astraeus/src/shell/SwitchControl.tsx`, `packages/astraeus/src/shell/bar/fitBar.ts`, `packages/astraeus/src/shell/bar/barItems.ts`, `packages/astraeus/README.md` (picker heading), `packages/astraeus/CHANGELOG.md` (top section only).

## Design References

`.savepoint/Design.md` under Interfaces and Data Flow (bar and picker only).

## Guardrails

ARCH-03, API-01, API-02, API-04, API-05, TEST-01..04, STYLE-10.

## Implementation Plan

1. Add and check the field in the picker input and plan.
2. Carry it to the switch item so its starting form is fixed for `"select"` and excluded from the `compact` step for `"buttons"`.
3. Tests and docs.

## Boundaries

No new control, no change for pickers without the field.

## Technical Verification

Focused gates during the build: typecheck, eslint and prettier on changed files, vitest on added/changed and covering tests, plus any `grep -rl "<changed module>" packages/*/tests` hits, `packages/astraeus/tests/apiImports.test.ts` and `packages/astraeus-site/tests/packageBoundaries.test.ts`. The full gate runs once per wave and at the Full Objective Check (`docs/agents/verification.md`); evaluated under `agent-skills/references/check-method.md`.

## Technical Evidence

Per criterion:
- Table test across absent/auto/buttons/select at 1280 and 375 px: `packages/astraeus/tests/pickerDisplay.test.ts` (8 rows through `switchItem` + `fitBar` + `drawnSwitchForm`): absent/auto full then compact; buttons full then short (never compact); select compact on both. Passed.
- Bad value: same file, `display: "tabs"` throws `bad-picker` at `setPicker`; a given value reads back, absent stays absent. Passed.
- Press on the drop-down: same file, change event reports `choose("tarn")` once, no buttons drawn, `data-switch-param` kept. Passed.
- `fitBar` never compacts "buttons" (no `compact` form; the compact step now needs `has(item, "compact")`) and never expands "select" (only a `full` drop-down form). Covered by the table.
- Docs: README line for `setPicker`, CHANGELOG 0.14.1 entry, `npm run api:lock` regenerated, API reference test passes. `driver.mjs` does not read the host picker (only "Select object" and "Playback speed"): no change.

Commands (all passed): `npm run typecheck`; prettier on changed files; eslint (use-typescript6 form) on changed ts/tsx; vitest on pickerDisplay, picker, switchControl, fitBar, listSwitch, shortLabels, interfaceHeaders, apiImports, lookDrift, and site browserDriverPhoneBar, packageBoundaries, apiRules, apiSurface, apiReference, allowlistGrowth, releaseBreaks: 16 files, 172 tests. No allowlist or limit changes; releaseBreaks needed no breaking-changes line (optional input member).

Changed: pickerInput.ts, planPicker.ts, app/listSwitch.ts, shell/SwitchControl.tsx, shell/bar/barItems.ts, fitBar.ts, barEntries.tsx, tests/pickerDisplay.test.ts (new), README.md, CHANGELOG.md, api-surface.lock.json.
Not verified: no browser run; the real phone drawer path relies on the same SwitchControl (drawnSwitchForm applies there too).

## Drift Notes

Record architecture deltas for reconciliation before the Full Check.

- `ExperienceSwitch` gains optional `display`; `switchItem(id, options, display?)`; `SwitchControl` exports `drawnSwitchForm`. A `"select"` item has only a `full` form (a measured drop-down) rather than a missing `full`. Bar items spec (Design bar/picker) may mention that the compact step needs a compact form.

Coordinator, 2026-12-05: full gate passed (lint 0, typecheck 0, npm test 385 files / 5,998 tests). Marked done under the standing orchestration rule (owner: "Orchestrate 0106").
