---
id: T-516
title: Show live distances in a readout tile
objective: O-112
status: planned
check_waiver: {task: T-516, reason: 'Owner said "Yes, build it as recommended (Recommended)" for 0.15.0 (2026-12-06), running O-112 like O-111: standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: plan-g036-20261206}, recorded_at: '2026-12-06T04:03:45Z'}
depends_on: [{task: T-513, requires: clear}]
owner_validation: {required: false}
planned_by: {role: planner, session: plan-g036-20261206}
---

# Show live distances in a readout tile

## Outcome

scale-aids.md "distanceReadout": tile factory reusing the readout tile views, scene-side half computing camera distances, text formatting (pc · ly, au below 0.01 pc, "—" when not linear), writes only on text change at most 10 Hz, `ShelfTile.switch` honoured by `useShelfTile`, targets checked at build, check-shelf-split rule "distanceReadout implies readoutTile".

## User Check

None.

## Done When

- Formatting table test; cell written only when the text changes; tile hidden while its switch is off and shown when on; unknown target → `bad-part` at build; two tiles in one view still refused.
- `node tools/check-shelf-split.mjs --import distanceReadout` passes (with readoutTile implied); README "Scale aids" entry; CHANGELOG Added line; API lock additions only.

## Context Files

`docs/architecture/scale-aids.md` (the sections named in Outcome — the contract and file:line pointers), `packages/astraeus/src/shelf/readoutTile/factory.ts`, `packages/astraeus/src/shelf/readoutTile/View.tsx`, `packages/astraeus/src/app/shelfContract.ts`, `packages/astraeus/src/shell/useShelfTile.tsx`, `packages/astraeus/src/app/viewerPort.ts` (`ShelfControl.cell`), `packages/astraeus/src/app/sceneTargets.ts`, `packages/astraeus/src/app/floatingOrigin.ts`, `packages/astraeus/src/api/planParts.ts`, `packages/astraeus/src/api/index.ts`, `tools/check-shelf-split.mjs`, `packages/astraeus/CHANGELOG.md` (top only).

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
