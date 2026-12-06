---
id: T-517
title: Document the scale aids and check them on a phone
objective: O-112
status: planned
check_waiver: {task: T-517, reason: 'Owner said "Yes, build it as recommended (Recommended)" for 0.15.0 (2026-12-06), running O-112 like O-111: standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: plan-g036-20261206}, recorded_at: '2026-12-06T04:03:45Z'}
depends_on: [{task: T-512, requires: clear}, {task: T-514, requires: clear}, {task: T-515, requires: clear}, {task: T-516, requires: clear}]
owner_validation: {required: false}
planned_by: {role: planner, session: plan-g036-20261206}
---

# Document the scale aids and check them on a phone

## Outcome

README "Scale aids" section complete with the example from scale-aids.md (toggles and sliders in one panel); viewer-interface.md §11 rows for the new parts; site component catalogue entries for a switchToggles + lookSliders panel and a distanceReadout tile so the catalogue browser step checks overlap at 1280x720 and 375x667; the browser driver migrated if any selector changes (O-079 lesson). This Task MAY run the browser: `npm run check:browser -- --tier quick --step catalogue` once.

## User Check

None.

## Done When

- README example present and type-checks (a docs example test if one exists for README snippets, else a test file compiling the example).
- Catalogue entries added; the `catalogue` browser step passes at both sizes (record the run).
- CHANGELOG `## 0.15.0` complete; `docs/architecture/viewer-interface.md` §11 updated.

## Context Files

`docs/architecture/scale-aids.md` (the sections named in Outcome — the contract and file:line pointers), `packages/astraeus/README.md` ("Scale aids" section), `docs/architecture/viewer-interface.md` (§11 only), `packages/astraeus-site/` catalogue sources (find with `grep -rln "lookSliders" packages/astraeus-site/src`), `packages/astraeus-site/tools/validate/journey-catalogue.mjs`, `packages/astraeus/CHANGELOG.md` (top only).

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
