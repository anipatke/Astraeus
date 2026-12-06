---
id: T-511
title: Add the aid switches and their looks
objective: O-112
status: planned
check_waiver: {task: T-511, reason: 'Owner said "Yes, build it as recommended (Recommended)" for 0.15.0 (2026-12-06), running O-112 like O-111: standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: plan-g036-20261206}, recorded_at: '2026-12-06T04:03:45Z'}
depends_on: []
owner_validation: {required: false}
planned_by: {role: planner, session: plan-g036-20261206}
---

# Add the aid switches and their looks

## Outcome

scale-aids.md "Switch ids" and "Looks": four switch ids (closed list, labels, applies-when-added rule, start on), the look rows with params and ranges, `LOOK_STEPS` (renamed from `POINT_LOOK_STEPS`, kept exported name compatible internally), `LookRead` groups, start precedence like `milkyWay`, the `"developer"` place doc reword. The switches show nowhere until an aid of that kind exists (no aid parts yet in this step, so tests use the applies rule directly).

## User Check

None.

## Done When

- Tests: `displaySwitches` (ids, labels, applies only when an aid kind is present, start on / `on: false`), `look.test.ts` table rows + params (good/bad values per kind), `sceneLookReads` (defaults filled in), `lookSliders` accepts `distanceShells.opacity` and `floorGrid.spacing` (step 0.25), address `?shells=off&gridopacity=0.5` read with `address: true`.
- README "Page address" table rows; CHANGELOG: create `## 0.15.0` at the top with `### Breaking changes in 0.15.0` / `- None` and an Added line.
- Record `npm run measure:example` before/after in evidence (first-open cost of this step).

## Context Files

`docs/architecture/scale-aids.md` (the sections named in Outcome — the contract and file:line pointers), `packages/astraeus/src/app/displaySwitches.ts`, `packages/astraeus/src/api/switches.ts`, `packages/astraeus/src/app/look.ts`, `packages/astraeus/src/api/look.ts`, `packages/astraeus/src/app/liveLook.ts`, `packages/astraeus/src/app/App.tsx` (switch bindings only), `packages/astraeus/README.md` ("Page address" section), `packages/astraeus/CHANGELOG.md` (top only).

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
