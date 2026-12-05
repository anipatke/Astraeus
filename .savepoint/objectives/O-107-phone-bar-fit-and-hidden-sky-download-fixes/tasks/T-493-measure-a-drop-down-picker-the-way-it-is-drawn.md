---
id: T-493
title: Measure a drop-down picker the way it is drawn
objective: O-107
status: done
check_waiver: {task: T-493, reason: 'Owner said "Yes, plan and run it (Recommended)" (2026-12-05), running O-107 like O-106: standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: orchestrate-o107-20261205}, recorded_at: '2026-12-05T12:21:39Z'}
depends_on: []
owner_validation: {required: false}
planned_by: {role: planner, session: plan-g031-20261205}
---

# Measure a drop-down picker the way it is drawn

## Outcome

The bar's select ghost (a `display: "select"` picker, and an `"auto"` picker's compact form) is measured by its widest option label, capped as the drawn `.switch-compact` select is capped (one source for the cap), so at 375x667 nothing is pushed off screen and overflow moves into the Menu.

## User Check

None (clusters checks M7 and M39 after upgrading).

## Done When

- Table test: current option short / others long, current long / others short, all short, one over the cap: the measured width equals the widest option, capped.
- A 375x667 bar test with a `display: "select"` picker (current "M7", other options up to "Coma Berenices"), two top-bar views ("Main members", "All members") and three panel buttons: no item off screen, the panel buttons in the Menu.
- Existing `fitBar`/`barDom` tests unchanged and green. CHANGELOG `## 0.14.2` (top only) Fixed line naming clusters entry 4. If `packages/astraeus-site/tools/validate/driver.mjs` relies on the old measure, it follows here.

## Context Files

`packages/astraeus/src/shell/bar/barItems.ts` (`switchItem`), `packages/astraeus/src/shell/bar/useBarFit.ts`, `packages/astraeus/src/shell/bar/fitBar.ts`, `packages/astraeus/src/shell/bar/bar.css` (`.switch-compact`), `packages/astraeus/src/shell/SwitchControl.tsx`, `packages/astraeus/tests/fitBar.test.ts`, `packages/astraeus/tests/barDom.test.ts`, `/home/user/code/clusters/docs/astraeus-improvements.md` (entry 4), `packages/astraeus/CHANGELOG.md` (top only).

## Design References

`.savepoint/Design.md` under Viewer interface (bar only).

## Guardrails

TEST-01..04, STYLE-07, STYLE-10, ARCH-02.

## Implementation Plan

1. Give the select ghost all option labels (or the widest) and have the ghost measure apply the same max-width as the drawn select, from one shared value or class.
2. Regression tests as in Done When.
3. CHANGELOG line.

## Boundaries

No public API change; no other bar steps change.

## Technical Verification

Focused gates during the build: typecheck, eslint (via `node --require ./tools/lint/use-typescript6.cjs node_modules/eslint/bin/eslint.js`) and prettier on changed files, vitest from the repo root on added/changed and covering tests, plus `grep -rl "<changed module>" packages/*/tests` hits, `packages/astraeus/tests/apiImports.test.ts`, `lookDrift.test.ts` and `packages/astraeus-site/tests`. The full gate runs at the Full Objective Check (`docs/agents/verification.md`); evaluated under `agent-skills/references/check-method.md`.

## Technical Evidence

Per criterion:
- Table test (current short/others long, current long/others short, all short, one over the cap): `packages/astraeus/tests/barSelectGhost.test.ts` pins that the select ghost holds every option label and that its stubbed width equals the widest option, capped at 128 + padding. The pretend page has no layout, so the stub models the CSS rule (stacked options, cap); the real width is unverified in a browser (no browser run, per the builder brief).
- 375x667-style bar test: same file; a `display: "select"` picker (current "M7", options to "Coma Berenices") with three top-bar display buttons: the picker stays one drop-down in the row, the buttons go to the Menu. Fails on the old ghost (verified by stashing `barItems.ts`: 4 table tests fail; the bar test discriminates at row width 375 and passed at 200-300 on the old code, so 375 was chosen). Limit: the test harness has one switch slot, so the two top-bar views and panel buttons are not mounted; three display buttons stand in for the buttons that leave the row.
- Existing `fitBar`/`barDom`/`pickerDisplay` tests unchanged and green. `driver.mjs` has no dependence on the old measure; unchanged. CHANGELOG line is left to the coordinator.

Change: `Ghost.options` (barItems.ts `switchItem` passes all labels); `Bar.tsx` renders each as a stacked `.bar-ghost-option` and marks the ghost `.bar-ghost-compact`; `bar.css` caps `.switch-compact` and `.bar-ghost-compact` in one rule (`--astraeus-size-9`), so the object picker ghost (cap `size-12`) is untouched.

Commands: `npm run typecheck` (pass); prettier on changed files; eslint (typescript6 shim) on Bar.tsx, barItems.ts, barSelectGhost.test.ts (clean); vitest barSelectGhost, fitBar, barDom, pickerDisplay, lookDrift, apiImports, interfaceLeftovers, astraeus-site browserDriverPhoneBar: 93 tests pass.

Files read: the Task, Objective, Context Files (barItems, Bar.tsx, bar.css, SwitchControl, barEntries, useBarFit via grep), tests domSetup.ts/barDom/pickerDisplay/fitBar (extra reads: test harness, to write the new tests). Files changed: barItems.ts, Bar.tsx, bar.css, tests/barSelectGhost.test.ts (new).

Unverified: real browser width of the stacked-grid ghost vs the native select (padding/chevron parity assumed from the existing ghost padding); clusters M7/M39 check.

## Drift Notes

Record for reconciliation before the Full Check.

- Ghost model gains an optional `options` list (barItems.ts); Design.md viewer-interface bar section may mention that a drop-down ghost measures its widest option under the shared cap (non-architectural detail; reflect or dismiss at integration).
- The new test's width stub models the CSS rule rather than measuring it; a 375x667 browser step in the browser tier would be the true check (not run here).

Coordinator, 2026-12-05: full gate passed with both fixes (lint 0, typecheck 0, npm test 389 files / 6,028 tests). CHANGELOG 0.14.2 line written by the coordinator from the builder report. Marked done under the standing orchestration rule (owner: "Yes, plan and run it (Recommended)").
