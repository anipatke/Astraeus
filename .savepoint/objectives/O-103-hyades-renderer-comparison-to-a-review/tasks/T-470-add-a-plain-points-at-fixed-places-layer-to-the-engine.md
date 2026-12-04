---
id: T-470
objective: O-103
title: Add a plain points-at-fixed-places layer to the engine
status: done
check_waiver: {task: T-470, reason: 'Owner said "orchestrate O103" (G-029, 2026-12-04): standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: orchestrate-o103-20261204}, recorded_at: '2026-12-04T07:20:29Z'}
depends_on: [{task: T-469, requires: clear}]
owner_validation: {required: false}
planned_by: {role: planner, session: plan-g029-20261204}
---

# Add a plain points-at-fixed-places layer to the engine

## Outcome

The experimental scene method decided in the previous Task draws fixed points, each with its own position, colour and size. It reuses `dotMaterial`'s round dot and takes an optional host-supplied sprite picture with additive blending. A host-chosen subset is tappable to the usual info card and label. It holds no star, orbit, meteor or catalogue wording, and existing demos draw exactly as before.

## User Check

None at this step; the owner judges looks after the Hyades variants exist.

## Done When

- The layer's files under `packages/astraeus/src/app/` (and the scene method in `src/api/`) follow the previous Task's Drift Notes. Per-frame work is a named stage in `sceneFrame.ts` with a node test (CODE-02).
- A made-up contract test (ARCH-03) covers: per-point colour and size reach the GPU attributes; a sprite picture replaces the dot; picking returns the tapped point's id; a bad input throws a `SceneError` at the call (API-04, API-05); and two viewers keep separate state (API-03).
- The API-surface lock and CHANGELOG mark the method `@experimental` (branch only); no README section.
- Regression: the named group, body-set, sky and `PointsView` tests are unchanged and green, along with `apiImports.test.ts`, `packageBoundaries.test.ts` and the demo test greps (orchestration lesson O-099). `npm run measure:example` shows the engine first download within its cap; a red result goes to the owner with numbers, never a silent raise.

## Context Files

The previous Task's Drift Notes; `packages/astraeus/src/app/dotMaterial.ts`, `packages/astraeus/src/app/sceneFrame.ts`, `packages/astraeus/tests/sceneFrame.test.ts`, `packages/astraeus/src/api/scene.ts` (`addGroup` and the plan wiring it uses), `packages/astraeus/tests/apiImports.test.ts`, `packages/astraeus-site/tests/packageBoundaries.test.ts`, `packages/astraeus-site/tests/apiSurface.test.ts`.

## Design References

`.savepoint/Design.md` under `Core layers and demos`, `A lighter frame loop (O-087)`, `Size budgets are split`.

## Guardrails

ARCH-01..04, API-01..05, CODE-02, TEST-01..03, STYLE-05, STYLE-10.

## Implementation Plan

1. Confirm the previous Task's decision; return REPLAN REQUIRED if it is missing.
2. Add the layer and its scene method; wire picking and labels through the existing selection path.
3. Add the made-up contract tests; update the lock and CHANGELOG as experimental.
4. Run the regression list and measure the size.

## Boundaries

No change to `PointsView`, `KeplerPoints`, `BodySetView` or `SkyView` behaviour; no star vocabulary; no README.

## Technical Verification

Focused tests while iterating; the configured gates (`quality_gates`) at handoff.

## Technical Evidence

**Status: `stage: audit`; every focused gate is green.** The owner approved `index` ("Approve 'index' (Recommended)"), and the coordinator added the `unitless` entry to `apiTypeLint.allowlist.json`; apiRules is green.

**Fixes after the coordinator's full gate (3 tests, all from T-470).**
1. `tests/sceneInputCopies.test.ts` › "every public scene call has a row…": added an `addFixedPoints` row covering every field. `Scene.addFixedPoints` now hands the plan a `frozenCopy` (API-04). Before this, the set's `provenance` object was shared with the caller.
2. `tests/viewDisposal.test.ts` › "every exported class that builds geometry, materials or textures…": added a `FixedPointsView` row. `dispose()` now also frees the material's map (the round-dot texture or the picture).
3. `packages/astraeus-site/tests/releaseBreaks.test.ts`: the only name that changed since 0.13.0 is `SceneErrorCode` (a new code). The open section is now `## 0.14.0 (proposed; branch o103-hyades-renderer-spike only, not for main)` with `### Breaking changes in 0.14.0` naming it, in the wording 0.12.0 used for `bad-label`.

**History.** The first build stopped at the size gate (numbers below). Owner decision 2026-12-04, relayed by the coordinator: "Raise the limit on this branch only (Recommended)". The cap is raised on branch o103-hyades-renderer-spike only; main keeps its limit, and the proper fix is decided with the renderer choice.

**Done When → evidence.**

| Done When | Evidence |
|---|---|
| Layer files under `src/app/` and the method in `src/api/` follow T-469's Drift Notes; per-frame work is a named `sceneFrame.ts` stage with a node test (CODE-02) | `src/app/FixedPointsView.ts` (lazy chunk), `src/api/fixedPoints.ts`, `Scene.addFixedPoints` (`@experimental`). Stages 2b `syncFixedPoints` and 5c `placeFixedPoints` in `runFrame`. `tests/sceneFrame.test.ts` › "fixed-point stages (2b …, 5c …)", 3 cases: centre placement before the camera step, a wake only on a rewrite or a wobble, no-op without sets. Green. |
| Made-up contract test (ARCH-03): colour and size reach the GPU; a picture replaces the dot; picking returns the tapped id; bad input throws `SceneError` at the call (API-04, API-05); two viewers keep separate state (API-03) | `tests/fixedPoints.test.ts`, 27 cases, green: 18-row table of bad inputs → `bad-fixed-points` at the call; `duplicate-id` for a set or point id and `bad-fixed-points` for an unknown centre at build; the caller's array copied; sRGB→linear colour and size attributes, round-dot `DataTexture`; picture → non-DataTexture map loaded from the URL, `alphaTest` 0; additive → `AdditiveBlending`, no depth write; shader patch against three's own source (wobble off under reduced motion); origin rewrite puts a flown-to point at exactly 0; `pickTarget` returns `cloud-b`; focus, label and framing through `sceneTargets`; cards, Focus preset and reach `cover`; two viewers' views separate. `tests/farPointsReach.test.ts` gains "the fixed-point layer at 27-112 pc": the layer's own cover reaches the 900-point cloud under both policies, and the rewrite keeps a flown-to member at the origin. Green (15). |
| API lock and CHANGELOG mark the method experimental (branch only); no README section | `npm run api:lock` regenerated `packages/astraeus/api-surface.lock.json` (the lock has no experimental notion; the JSDoc carries `@experimental`). The CHANGELOG has "Unreleased (branch o103-hyades-renderer-spike, not for main)" with "Added (experimental)". README: only the generated error-table row `bad-fixed-points` (`npm run api:errors`, required by apiRules' README error-table sync test); no README section. |
| Regression: group, body-set, sky and PointsView tests unchanged and green, plus apiImports, packageBoundaries and the demo greps; `measure:example` within the cap | All 31 named files pass except the type-lint case above: groups ×8, PointsView ×5, bodySet ×2, sky ×3, logDepth, lookOut, sceneTargets, sceneHooksDom, apiImports (green after the move below; no allowlist growth), packageBoundaries, apiSurface, apiReference, allowlistGrowth, apiRules (1 red). The grep over `packages/*/tests` for every changed module found 136 files: 134 green; `publicBuild.test.ts` needed its cap pin moved (below); the other red is the same type-lint case. Size: 1,854,473 / 531,718 against the branch cap 1,854,800 / 531,820; `npm run check:pack` passes. |

**Size (`npm run measure:example`, local zlib).**

| Build | First download raw / gzip (B) | Change from HEAD (B) |
|---|---|---|
| HEAD | 1,849,338 / 530,472 | — |
| A: lazy view that imports `TrackedBodyView`, `renderCoordinates`, `disposeOwned`, `dotMaterial` | 1,855,943 / 533,854 | +6,605 / +3,382 |
| Static import (for comparison) | 1,857,145 / 533,018 | +7,807 / +2,546 |
| B, final (lazy view imports only `three` and `dotMaterial`) | **1,854,473 / 531,718** | **+5,135 / +1,246** |

The lazy chunk is 3,326 / 1,633 B, on demand. Cap in `packages/astraeus-site/tools/validate/engine-budget.mjs`: 1,854,800 / 531,820 (measured plus ~300 B raw / ~100 B gzip for the runner), within the owner's +6,000 / +1,400 ceiling. The comment beside the cap quotes "Raise the limit on this branch only" (O-103 T-470, branch-only, not for main). `packages/astraeus-site/tests/publicBuild.test.ts` pins `ENGINE_LIMIT`; the pin moved with the raise, as each earlier raise did (f53f8577, 3361543f). That is an expected value, not a setup change.

**apiImports fix (no allowlist growth).** `FixedPointsLayer` and `fixedPointMakers` (the dynamic `import()`) live in `app/experienceDefinition.ts`. `api/` imports only that allowed module.

**Other changes for the gates.** Complexity (lint): `FixedPointsPlan.add` split into `checkArrays`, `checkLook` and `checkSelectable`; the tap list in `updateOverlays` moved into `tapSets`. Type lint: `flicker.amount` renamed to `flicker.amountFraction` (unit suffix).

**Rerun after the fixes.** `npx vitest run` over the 3 fixed files, the changelog tests (`renamedInputs`, `apiSurface`, `releaseBreaks`), `publicBuild` and the 31 focused/regression files: 36 files, 702 passed, 1 skipped, 0 failed. `npm run typecheck` clean; eslint and prettier clean on the touched files. `npm run check:pack` passes ("engine budget: 1854417 B raw (limit 1854800), 531706 B gzip (limit 531820)").

**Commands run (before the fixes).** `npm run typecheck` (clean). `node --require ./tools/lint/use-typescript6.cjs node_modules/eslint/bin/eslint.js` over the 18 changed code and test files: 0 problems. `npx prettier --check` over the same plus CHANGELOG, README and the lock: clean. `npx vitest run` over the 31 named files: 446 passed, 1 failed (type lint), 1 skipped. Over the 136 grep-hit files: 2,408 passed, 2 failed (type lint, and the cap pin, since fixed: publicBuild 22 passed). `npm run api:lock`; `npm run api:errors`; `npm run measure:example` (final row); `npm run check:pack` passes ("engine budget: 1854473 B raw (limit 1854800), 531718 B gzip (limit 531820)"). No browser run.

**Files changed.** Added: `packages/astraeus/src/api/fixedPoints.ts`, `packages/astraeus/src/app/FixedPointsView.ts`, `packages/astraeus/tests/fixedPoints.test.ts`. Edited:
- api: `src/api/{scene,assembleScene,errors,index}.ts`
- app: `src/app/{experienceDefinition,sceneFrame,sceneTargets,sceneHooks,sceneContentsHooks}.ts`, `src/app/{App,AstraeusScene}.tsx`
- tests: `tests/{sceneFrame,farPointsReach}.test.ts` (new cases only); `tests/{sceneInputCopies,viewDisposal}.test.ts` (new table rows)
- package files: `api-surface.lock.json`, `CHANGELOG.md`, `README.md` (generated error row)
- site: `packages/astraeus-site/tools/validate/engine-budget.mjs`, `packages/astraeus-site/tests/publicBuild.test.ts` (cap pin)

**Reads.** Context Files as listed. Extra reads (wiring the layer through existing paths): `src/app/PointsView.ts` (material, place, shader patch), `src/app/BodySetView.ts` (screen, memberAbsolute), `src/app/scenePicking.ts` (`pickCandidatesOf`), `src/app/sceneHooks.ts`, `src/app/AstraeusScene.tsx` (runtime, views), `src/app/sceneContentsHooks.ts` (`useSceneFrame`), `src/app/App.tsx` (runtime build), `src/app/floatingOrigin.ts`, `src/app/renderCoordinates.ts`, `src/app/sceneCamera.ts` (`framingDistance`), `src/app/sceneFraming.ts` (cover, focus limits), `src/app/loadingWakes.ts` (picture loads wake), `src/api/planCamera.ts` (`viewEntries`), `src/api/planPaths.ts` (`pathCover`), `src/api/planBodySets.ts` (`objects`), `src/api/bodySetChecks.ts`, `src/api/errors.ts`, `src/api/index.ts`, `src/shell/experience.ts` (`ExperienceObject`), `tests/patchedShaders.test.ts`, `tests/helpers/frameContext.ts`, `tools/measure-example.mjs`, `tools/api-rules.mjs` (README table, unit rule), `packages/astraeus-site/tests/apiTypeLint.allowlist.json` (unitless list), `packages/astraeus-site/tools/validate/engine-budget.mjs`, three's `ShaderLib.points.vertexShader`.

**Limitations.**
- No WebGL run: the shader is checked against three's source text only.
- The flicker look and the near-plane clamp are not seen on screen.
- The picture test stubs `document` (node).
- A scene view (`setViews`) cannot name a set id; the views resolver does not list sets.
- The reach cover uses each point's distance from its own centre, not from the scene centre (negligible at parsecs).
- A focused set's Focus/zoom uses the stock point-target limits.

## Drift Notes

For Design.md `Core layers and demos` (reconcile before the Full Check):
- The fixed-point layer is built as T-469 decided. `Scene.addFixedPoints` (`@experimental`, code `bad-fixed-points`) takes `flicker.amountFraction`, renamed from `amount` for the unit rule (API-04 type lint). Points draw in one `THREE.Points` per call (`app/FixedPointsView.ts`, lazy chunk).
- The definition carries `fixedPoints` makers, filled in `prepare` through `fixedPointMakers` (`app/experienceDefinition.ts`, which holds the dynamic `import()` so `api/` imports only allowed modules). Each viewer makes its own views (`useFixedPointViews`).
- Two frame stages: 2b `syncFixedPoints` (centre placement and policy remap, before the camera step, so focus can find the set and its points) and 5c `placeFixedPoints` (floating-origin rewrite, wobble, selectable points on screen; wakes the draw rule on a rewrite or wobble).
- Taps reuse `pickCandidatesOf`'s batched-set input; focus, framing and labels go through `sceneTargets.fixedPointViews`. Reach: `FixedPointsPlan.cover` widens the paths' `cover` (I-114).

Deliberate duplication (STYLE-07, size): `FixedPointsView.ts` copies `TRACK_LAYER` (3) and the EQJ→render swap instead of importing `TrackedBodyView` and `renderCoordinates`. Importing them made rolldown re-split the first download (+1.8 KB raw, +2.2 KB gzip). Revisit if this layer is adopted into main.

For Design.md `Size budgets are split`: a dynamic `import()` of a module that itself imports shared engine modules makes rolldown re-split the first download into extra shared chunks plus a ~0.7 KB runtime. Measured: +6,605 / +3,382 B with those imports, against +5,135 / +1,246 B when the lazy module imports only `three` and a leaf helper. A lazy chunk should import only `three` and leaf modules. The engine cap was raised on branch o103-hyades-renderer-spike only (owner: "Raise the limit on this branch only"), to 1,854,800 / 531,820; main keeps 1,850,000 / 531,000.

Resolved: `FixedPointInput.index` is now an owner-approved `unitless` entry (an ordinal, no unit).
