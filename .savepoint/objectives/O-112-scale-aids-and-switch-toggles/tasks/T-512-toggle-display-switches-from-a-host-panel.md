---
id: T-512
title: Toggle display switches from a host panel
objective: O-112
status: planned
check_waiver: {task: T-512, reason: 'Owner said "Yes, build it as recommended (Recommended)" for 0.15.0 (2026-12-06), running O-112 like O-111: standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: plan-g036-20261206}, recorded_at: '2026-12-06T04:03:45Z'}
depends_on: [{task: T-511, requires: clear}]
owner_validation: {required: false}
planned_by: {role: planner, session: plan-g036-20261206}
---

# Toggle display switches from a host panel

## Outcome

scale-aids.md "switchToggles": the `switchToggles` block, `ShelfRuntime.switches`, App binding, `checkSwitches` at build, rows reusing `switch-panel-row ui-row`, marker `shelf-switch-toggles`, exported from `astraeus`, check-shelf-split entry.

## User Check

None.

## Done When

- New `tests/switchToggles.test.ts`: a press sets the switch (handle.switches reads it, onChange hears it as visitor/host per existing rules); `handle.setSwitch` moves the toggle (aria-pressed); a toggle for a switch not placed with `setSwitches` throws `bad-part` naming the toggle at build; unknown id / empty / repeat refused at the call; a placed switch with nothing to show draws no row. Works for existing switches too (e.g. `labels`).
- `shelfInputTable.test.ts` row; `node tools/check-shelf-split.mjs --import switchToggles` passes (record).
- CHANGELOG Added line; API lock additions only.

## Context Files

`docs/architecture/scale-aids.md` (the sections named in Outcome — the contract and file:line pointers), `packages/astraeus/src/shelf/lookSliders/factory.ts`, `packages/astraeus/src/shelf/lookSliders/View.tsx`, `packages/astraeus/src/shelf/part.ts`, `packages/astraeus/src/app/shelfContract.ts`, `packages/astraeus/src/app/useShelfLook.ts`, `packages/astraeus/src/app/useShelf.ts`, `packages/astraeus/src/app/App.tsx` (shelf binding only), `packages/astraeus/src/api/planParts.ts`, `packages/astraeus/src/api/index.ts`, `packages/astraeus/src/shell/DisplaySwitches.tsx` (row classes only), `tools/check-shelf-split.mjs`, `packages/astraeus/CHANGELOG.md` (top only).

## Design References

`.savepoint/Design.md` under "Headless use and looks as settings" and "Viewer interface" (narrowest needed).

## Guardrails

API-01..07, ARCH-02, ARCH-04, TEST-01..04, STYLE-05, STYLE-07, STYLE-10.

## Implementation Plan

Follow the design note for this part; measure `npm run measure:example` at the end and record first-open bytes.

## Boundaries

Only this part; existing scenes unchanged; no new error codes; no new CSS file unless the design note says.

## Technical Verification

Focused gates during the build: typecheck, eslint (via `node --require ./tools/lint/use-typescript6.cjs node_modules/eslint/bin/eslint.js`) and prettier on changed files, vitest from the REPO ROOT on added/changed and covering tests plus `grep -rl "<changed module>" packages/*/tests` hits, `apiImports.test.ts`, `lookDrift.test.ts`, `npm run api:lock` + the API lock test when public types change, and `packages/astraeus-site/tests`. No browser runs unless the Task says. Full gate at the Full Objective Check (`docs/agents/verification.md`; `agent-skills/references/check-method.md`).

## Technical Evidence

Pending execution.

## Drift Notes

Record for reconciliation before the Full Check.
