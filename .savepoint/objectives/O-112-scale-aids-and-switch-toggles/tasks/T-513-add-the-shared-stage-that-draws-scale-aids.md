---
id: T-513
title: Add the shared stage that draws scale aids
objective: O-112
status: done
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

First pass stopped on the byte rule (+657 B gzip). The coordinator then asked for the proposed cut, with an eager target of about 250 B gzip or less: "do the cut you proposed ... target: eager delta for this step <= ~250 B gzip, measured". This record is the state after that cut.

Extra reads (logged, beyond Context Files): `packages/astraeus/src/app/App.tsx` `buildRuntime` and the controls builder (where `SceneRuntime` is filled); `src/app/hostLabels.ts` (how host labels hide); `src/app/viewHiding.ts` (`ViewHidden.panels`, preserved by `hiddenWithLookOut`/`hiddenWithShownSpans`); `src/app/sceneContentsHooks.ts` `FrameInputs`/`useSceneFrame`; `src/app/floatingOrigin.ts`; `src/app/shelfContract.ts` `idsOfPart`; `src/app/look.ts` `AID_LOOK_DEFAULTS`/`aidLookOf` (T-511); `tests/helpers/frameContext.ts`, `tests/glowAndHooksDom.test.ts` (hook test pattern), `tests/viewDisposal.test.ts` (scan scope), `tools/check-shelf-split.mjs` (MARKERS scans folders only, so `shelf/aid.ts` needs none); `tests/apiImports.test.ts`, `packages/astraeus-site/tests/releaseBreaks.test.ts` (failures to resolve); T-511/T-512 evidence and drift notes.

Shape after the cut:
- The frame stage `placeAids`, the aid-label merge `withAidLabels` and the loader `loadAids` live in the lazy `app/aidStage.ts`. `loadAids` does three things in `prepare`: it checks refs/follows (`bad-part`) and aid label ids (`duplicate-id`), fetches each aid's `load()`, and hands over the stage.
- `scenePart` (`app/aidContract.ts`, reached only by aid factories) puts the `stage: () => import("./aidStage")` loader on each part, so the core never imports the stage.
- `definition.aids` / `runtime.aids` hold `{ makers, stage? }`.
- What stays eager in the core:
  - `PartPlan` takes a scene part (its id is a part id) and has an `aids` getter;
  - assembly has the `sceneAids` entry/settle and the label merge;
  - `useAidViews` shares one generic `useOwnViews` with `useFixedPointViews`;
  - `sceneFrame` has two null-checked calls through `runtime.aids?.stage`;
  - the runtime passes `aids` through, and `AstraeusScene` renders `<primitive>`s.

| Done When | Evidence |
|---|---|
| Stage unit test with a fake aid view: look/switch, `follows` hidden, panel-scope id; `frame()` true wakes; dispose on unmount | `tests/sceneAids.test.ts` "the aid frame stage (placeAids)" (look on/off and another kind's switch; follows hidden / other object hidden / own id in `viewHidden.panels`; wake +1 only when `frame` is true; labels hidden with the aid via `shownUnderView` and shown again, merged set reused) and "useAidViews" (one view per maker, disposed once on unmount, react root under happy-dom); the definition test also disposes a made aid. Pass. |
| `src/shelf/aid.ts` not reachable from the entry; a scene without aids loads no aid chunk | `tests/firstOpenGraph.test.ts` new case: the graph from `api/index.ts` reaches none of `shelf/aid.ts`, `app/aidContract.ts`, `app/aidStage.ts`. `tests/sceneAids.test.ts`: the `load` spy is not called at build and is called once in `prepare`, and the stage arrives with the aids; plain scene: `definition.aids` undefined. The `measure:example` build (no aids) emits no aid chunk. Pass. |
| Plane basis tests | `tests/sceneAids.test.ts` "shelf/aid.ts plane bases and lines": galactic = `galacticAxes()`; ecliptic normal (0, -sin e, cos e) = matrix column 3, e = 23.4393 deg, u = equinox; equatorial normal = EQJ z; all orthonormal and right-handed; ring in plane, at radius, closed; `AidLines` Float64 rebasing 1e12 units out and re-map on policy change; material has no depth write and has the clip clamp. Pass. |
| `measure:example` recorded | Before (HEAD) 1,864,334 raw / 535,239 gzip. After the cut 1,864,970 raw / 535,511 gzip: **+636 raw / +272 gzip** (first pass was +1,935 / +657). Caps not raised. Engine gzip is over 535,000 as it already was before this Task (accepted per brief). |

Commands run (repo root): `npm run typecheck` clean. eslint (`node --require ./tools/lint/use-typescript6.cjs node_modules/eslint/bin/eslint.js`) on the 17 changed src/test files: clean. `npx prettier --check` on them and the CHANGELOG: clean. `npm run api:lock`: the lock gains `ScenePart`, `AidPlane` and the wider `Scene.addParts` only. `npx vitest run` tests/{sceneAids, firstOpenGraph, apiImports, lookDrift, fixedPoints, fixedPointsCards, fixedPointsListed, fixedPointsReadout, fixedPointsSizes, fixedPointsTwinkle, fixedPointsViews, hostLabels, hostLabelsTap, sceneFrame, sceneViews, sceneViewsDisposalDom, shelfBar, shelfContentParts, shelfInputTable, shelfParts, syntheticViews, viewDisposal, viewsDom, glowAndHooksDom}.test.ts + packages/astraeus-site/tests: 955 tests, 953 pass. The 2 failures are the known page caps, accepted per brief: api/index.html gzip 49,563 > 48,800 (49,386 before), api/shelf.html raw 37,495 > 35,000 (36,952 before). The API-04 lint passes. `npm run measure:example` before/after.

Files changed:
- New: `packages/astraeus/src/app/aidContract.ts`, `packages/astraeus/src/app/aidStage.ts`, `packages/astraeus/src/shelf/aid.ts`, `packages/astraeus/tests/sceneAids.test.ts`.
- Modified source: `src/shelf/part.ts` (`ScenePart`), `src/api/planParts.ts`, `src/api/scene.ts` (`addParts`), `src/api/index.ts` (type exports), `src/api/assembleScene.ts`, `src/app/experienceDefinition.ts` (`aids`), `src/app/App.tsx` (runtime pass-through), `src/app/AstraeusScene.tsx`, `src/app/sceneHooks.ts` (`useOwnViews`, `useAidViews`; `useFixedPointViews` now uses the shared hook with the same behaviour), `src/app/sceneContentsHooks.ts`, `src/app/sceneFrame.ts`.
- Tests: `tests/firstOpenGraph.test.ts` (new case); `tests/apiImports.test.ts` (ALLOWED gains `app/aidContract`, types only, which the coordinator accepted).
- Other: `packages/astraeus/CHANGELOG.md` (0.15.0 Added line, and a breaking-list line for the wider `Scene.addParts`); `packages/astraeus/api-surface.lock.json`.

Limitations:
- No browser run.
- Nothing draws yet (the first factory is T-514), so the stage is proven with fake views only.
- `check-shelf-split` was not run (no new shelf folder).
- The refs/follows `bad-part` check and the aid label `duplicate-id` check now fire in `prepare` (part of the build: mount's `ready` rejects, as an unknown sky-figure star does), not during the synchronous definition build. I adjusted the two test cases for that.
- A shown aid's `AidLines.place` reports a change whenever the floating origin moves, so it wakes during camera moves (the scene is already drawing then).
- At +272 B gzip the step is slightly over the ~250 target.

## Drift Notes

Design reconciliation (scale-aids.md "Drawing and cost"):
- The descriptor is `{ kind: K, id, aid }`, made by `scenePart(kind, aid)` in `app/aidContract.ts`. That helper adds the `stage` loader (`import("./aidStage")`), so the stage code loads only with aids.
- The frame stage, label merge and build-time aid checks live in `app/aidStage.ts`, not `sceneFrame.ts`/`PartPlan`. The refs/follows `bad-part` and aid label `duplicate-id` checks fire in `prepare`. Aid label ids are checked against objects, aids and labels there, not in the `addParts` namespace.
- `definition.aids` / `runtime.aids` are `{ makers, stage? }`, and a `PlacedAid` carries `dispose()`. `useAidViews` and `useFixedPointViews` share `useOwnViews`.
- `AidFrame` = `{ timeUtcMs, origin, camera, policy, absoluteOf, look, widthPx, heightPx, up }`.
- `FrameState.aidLabelsOff` holds the hidden aids' label ids.
- `AidPlane` is in `app/aidContract.ts`.
- `api/` may import `app/aidContract` (types only).
- Eager cost is measured at +272 B gzip, against the note's 150-200 B estimate.

Coordinator, 2026-12-06: full gate (after the coordinator repair noted in T-517) lint 0, typecheck 0, npm test 406 files / 6,318 tests twice. Design reconciled ("Viewer interface", docs/architecture/scale-aids.md as built). Marked done under the standing orchestration rule (owner: "Yes, build it as recommended (Recommended)").
