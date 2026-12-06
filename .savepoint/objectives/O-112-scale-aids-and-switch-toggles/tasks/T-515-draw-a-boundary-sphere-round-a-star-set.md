---
id: T-515
title: Draw a boundary sphere round a star set
objective: O-112
status: planned
check_waiver: {task: T-515, reason: 'Owner said "Yes, build it as recommended (Recommended)" for 0.15.0 (2026-12-06), running O-112 like O-111: standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: plan-g036-20261206}, recorded_at: '2026-12-06T04:03:45Z'}
depends_on: [{task: T-513, requires: clear}]
owner_validation: {required: false}
planned_by: {role: planner, session: plan-g036-20261206}
---

# Draw a boundary sphere round a star set

## Outcome

scale-aids.md "boundarySphere": factory (exported), checks, edge-lit sphere + equator ring + label, centre from `centerKm` or the set middle, hidden with its set under views.

## User Check

None.

## Done When

- Input checks (unknown set → `bad-part` at build; radius > 0; centerKm triple).
- Tests: hidden in a view that hides its set (through `hiddenByView`) and shown where the set shows; centre equals `centerKm` when given, else the set middle; switch off hides it.
- `node tools/check-shelf-split.mjs --import boundarySphere` passes; README "Scale aids" entry; CHANGELOG Added line; API lock additions only.

## Context Files

`docs/architecture/scale-aids.md` (the sections named in Outcome — the contract and file:line pointers), `packages/astraeus/src/shelf/aid.ts`, `packages/astraeus/src/app/aidContract.ts`, `packages/astraeus/src/api/fixedPoints.ts`, `packages/astraeus/src/app/viewHiding.ts`, `packages/astraeus/src/api/index.ts`, `tools/check-shelf-split.mjs`, `packages/astraeus/README.md` ("Scale aids" section only), `packages/astraeus/CHANGELOG.md` (top only).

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
