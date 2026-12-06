---
id: T-513
title: Add the shared stage that draws scale aids
objective: O-112
status: planned
check_waiver: {task: T-513, reason: 'Owner said "Yes, build it as recommended (Recommended)" for 0.15.0 (2026-12-06), running O-112 like O-111: standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: plan-g036-20261206}, recorded_at: '2026-12-06T04:03:45Z'}
depends_on: [{task: T-511, requires: clear}]
owner_validation: {required: false}
planned_by: {role: planner, session: plan-g036-20261206}
---

# Add the shared stage that draws scale aids

## Outcome

scale-aids.md "Drawing and cost": `app/aidContract.ts`, `ScenePart` in `shelf/part.ts`, `addParts` accepting scene parts, `PartPlan` accepting `sceneAid` with the refs check, assembly (labels merged, `prepare` awaits `load()`), `useAidViews`, `placeAids` frame stage after view visibility, aid labels hiding with their aid, `src/shelf/aid.ts` (plane bases from `galacticAxes`/ecliptic/EQJ, ring builder, line shader with clip clamp, Float64 rebasing).

## User Check

None.

## Done When

- Unit test of the stage with a fake aid view: visibility follows the look/switch, the view (`follows` hidden), and a panel-scope id; `frame()` returning true wakes a draw; dispose on unmount.
- Test that `src/shelf/aid.ts` is not reachable from the engine entry (extend the first-open graph test) and that a scene without aids loads no aid chunk.
- Plane basis tests (galactic basis equals `galacticAxes()`; ecliptic and equatorial normals).
- `npm run measure:example` recorded; if first-open grows by more than ~450 B gzip in this step, stop and report with numbers.

## Context Files

`docs/architecture/scale-aids.md` (the sections named in Outcome — the contract and file:line pointers), `packages/astraeus/src/shelf/part.ts`, `packages/astraeus/src/api/planParts.ts`, `packages/astraeus/src/api/scene.ts` (`addParts` only), `packages/astraeus/src/api/assembleScene.ts`, `packages/astraeus/src/app/experienceDefinition.ts`, `packages/astraeus/src/app/sceneHooks.ts`, `packages/astraeus/src/app/AstraeusScene.tsx`, `packages/astraeus/src/app/sceneFrame.ts`, `packages/astraeus/src/app/FixedPointsView.ts` (pattern only), `packages/astraeus/src/app/SkyFiguresView.ts` (material pattern only), `packages/astraeus/src/assets/sky.ts` (`galacticAxes`), `packages/astraeus/src/app/viewUp.ts`, existing first-open graph test (`grep -rln firstOpen packages/astraeus/tests`), `packages/astraeus/CHANGELOG.md` (top only).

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
