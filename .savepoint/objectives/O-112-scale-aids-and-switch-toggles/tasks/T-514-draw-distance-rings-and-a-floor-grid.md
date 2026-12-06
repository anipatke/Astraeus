---
id: T-514
title: Draw distance rings and a floor grid
objective: O-112
status: planned
check_waiver: {task: T-514, reason: 'Owner said "Yes, build it as recommended (Recommended)" for 0.15.0 (2026-12-06), running O-112 like O-111: standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: plan-g036-20261206}, recorded_at: '2026-12-06T04:03:45Z'}
depends_on: [{task: T-513, requires: clear}]
owner_validation: {required: false}
planned_by: {role: planner, session: plan-g036-20261206}
---

# Draw distance rings and a floor grid

## Outcome

scale-aids.md "distanceShells" and "floorGrid": both factories (exported), input checks, lazy views on the shared stage, staggered repeated shell labels as host labels, grid fade shader with spacing as a uniform, `KM_PER_PC` and `AidPlane` exported, check-shelf-split markers.

## User Check

None.

## Done When

- Input check tables for both (radii increasing, 1..12, cells 4..80, spacing > 0, unknown centre body → `bad-part` at build, duplicate id).
- Geometry tests: ring vertices at radius × linearUnitsPerKm under True scale in the chosen plane; globe draws three circles; label positions staggered (i × 22.5°, four per shell); grid lines lie in the plane basis and spacing look rescales without rebuilding geometry.
- `node tools/check-shelf-split.mjs --import distanceShells` and `--import floorGrid` pass (record).
- README "Scale aids" section started (distance rings, floor grid) and CHANGELOG Added lines; API lock additions only.

## Context Files

`docs/architecture/scale-aids.md` (the sections named in Outcome — the contract and file:line pointers), `packages/astraeus/src/shelf/aid.ts`, `packages/astraeus/src/app/aidContract.ts`, `packages/astraeus/src/app/hostLabels.ts`, `packages/astraeus/src/api/index.ts`, `packages/astraeus/src/core/constants.ts`, `tools/check-shelf-split.mjs`, `packages/astraeus/README.md` (new "Scale aids" section only), `packages/astraeus/CHANGELOG.md` (top only).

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
