---
id: T-517
title: Document the scale aids and check them on a phone
objective: O-112
status: done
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

Extra reads (logged, beyond Context Files): T-511..T-516 Technical Evidence and Drift Notes (as-built reality, per brief); `agent-skills/savepoint-task/SKILL.md`; `docs/agents/browser-policy.md` (before the browser run); `src/shelf/{boundarySphere,floorGrid,distanceReadout}/factory.ts`, `src/shelf/{floorGrid,boundarySphere}/View.ts` (shaders), `src/app/{aidContract,aidStage}.ts`, `src/api/assembleScene.ts` (aid sections), `src/shelf/lookSliders/factory.ts` (input), `src/api/switches.ts` (places), `tests/{boundarySphere,distanceShellsFloorGrid,shelfInputTable}.test.ts`, site `tests/{shelfCatalogue,releaseBreaks}.test.ts`, `tools/validate/{driver,load-budget}.mjs` (catalogue helpers, page sets), `tools/site/{shelf-catalogue,api-reference}.mjs` (`@shelf` parsing, page sizes), `src/catalogue/{madeUpScene.ts,examples/*}`. Reason: the brief's items 4, 5 and 8.

| Done When | Evidence |
|---|---|
| README example present and type-checks | No README-snippet test existed, so new `packages/astraeus/tests/readmeScaleAids.test.ts`: the README "Scale aids" `js` block must equal its import line plus the test file's marked region (so `npm run typecheck` compiles the README example against the public types), and the example builds on a Sun + fixed-point-set scene with `prepare` resolving and 4 aid makers. The example: all four aids, `setSwitches` with place `"developer"` for the four switches (grid `on: false`), `KM_PER_PC`, one panel holding `switchToggles` (four switches) and `lookSliders` (`distanceShells.opacity`, `boundarySpheres.opacity`, `floorGrid.spacing`). Pass (2 tests); typecheck clean. |
| Catalogue entries added; `catalogue` step passes at both sizes | `switchToggles` example now one "Layers" panel with toggles for `labels` and a `floorGrid` ("Grid", placed `"developer"`) plus `lookSliders` for `floorGrid.opacity`/`.spacing`, and a `floorGrid` aid. `distanceReadout` tagged `@shelf`, with a catalogue entry (`data/shelf-catalogue.json`) and `src/catalogue/examples/distanceReadout.ts` (target Lantern). Journey: `ITS_WORDS.distanceReadout`, new `checkDistanceReadout` (own tile area inside the viewer, text measures "from Lantern", phone strip opens the sheet, desktop card top-left, long word fits); `load-budget.mjs` components page set gains `distanceReadout.js`. Browser: first run `npm run check:browser -- --tier quick --step catalogue` FAILED on console errors only (fit/overlap clean at 1280x720 and 375x667, 11 parts): the floor grid's ShaderMaterial did not compile, `isPerspectiveMatrix` undeclared (no `#include <common>`); evidence `docs/evidence/browser-quick-20261206T062358Z`. Fixed in `floorGrid/View.ts` and `boundarySphere/View.ts` (same defect), plus a mechanised check `tests/shaderCommonChunk.test.ts` (red on HEAD's floorGrid View, green after). Rerun passed: every step exit 0, catalogue 10 s, `docs/evidence/browser-quick-20261206T062652Z`. |
| CHANGELOG `## 0.15.0` complete; viewer-interface.md §11 updated | CHANGELOG: T-514/T-515 lines say a `set` must be a fixed-point set; new Added (O-112 T-517) line; Breaking list unchanged (PanelBlock/ControlFor, `Scene.addParts`), `releaseBreaks.test.ts` passes; every part has an Added line (T-511..T-516). §11: rows for `lookSliders`, `switchToggles`, `distanceReadout` and the three scene aids, and an "As built (O-112, scale aids)" paragraph. |
| (brief 3) scale-aids.md matches as-built | Intro now says reconciled; in-place fixes (lazy stage, `ShelfRuntime.switches.labelOf`, `placedSwitches`, `sets` check, aid contract fields) and a new "As built (T-511..T-517)" section covering aidPart.ts, aidStage.ts lazy stage, checks in prepare, labelsAt, AidFrame centre/fixedSet/cell, ShelfTile.switch/aid, ring opacity x2, markers, cost. |
| (brief 4) non-fixed-point `set` refused | `SceneAidPart.sets` (new optional field, `app/aidContract.ts`); `loadAids` takes the scene's fixed-point set ids (`fixedPoints.setIds()` from assembly) and throws `bad-part` `"<id>" is not a fixed-point set in the scene`; `boundarySphere` passes `sets: [set]`, `floorGrid` `center: { set }` passes `sets` (no longer `refs`). Tests: `boundarySphere.test.ts` (set "sun" refused; a grid about a held fixed set builds), `distanceShellsFloorGrid.test.ts` (grid centre set "earth" refused). Pass. |

Bytes and sizes (caps not raised; the coordinator asks the owner):
- `npm run measure:example` first-open total: 1,865,298 raw / 535,657 gzip (T-516 left 1,865,283 / 535,652: +15 raw / +5 gzip, the set ids passed to `sceneAids`). Engine gzip cap 535,000 exceeded by 657.
- api/index.html: 227,022 raw (cap 230,000) / 49,738 gzip (cap 48,800, over by 938).
- api/shelf.html: 45,347 raw (cap 35,000, over by 10,347) / 9,082 gzip (cap 8,000, over by 1,082).

Commands run (repo root): `npm run typecheck` clean; eslint (`node --require ./tools/lint/use-typescript6.cjs node_modules/eslint/bin/eslint.js`) on the 18 changed .ts/.mjs files clean; `npx prettier --check` on all changed files (docs, README, CHANGELOG, JSON included) clean; `npm run api:lock` (no change: the `@shelf` tag and `SceneAidPart` are not in the lock); `npx vitest run packages/astraeus/tests/{readmeScaleAids,shaderCommonChunk,boundarySphere,distanceShellsFloorGrid,distanceReadout,sceneAids,firstOpenGraph,apiImports,lookDrift,switchToggles,lookSliders,shelfInputTable,shelfParts,hostLabels,fixedPointsViews,sceneFrame,viewDisposal}.test.ts packages/astraeus-site/tests`: 874 tests, 872 pass; the 2 failures are the known page caps in `apiReference.test.ts` (sizes above). `npm run check:browser -- --tier quick --step catalogue` twice (fail, then pass after the shader fix; both evidence folders above). `npm run measure:example`.

Files changed: `packages/astraeus/src/app/aidContract.ts` (`sets?`), `src/app/aidStage.ts` (set check), `src/api/assembleScene.ts` (set ids), `src/shelf/boundarySphere/{factory,View}.ts`, `src/shelf/floorGrid/{factory,View}.ts`, `src/shelf/distanceReadout/factory.ts` (`@shelf`), `README.md`, `CHANGELOG.md`; tests: new `tests/readmeScaleAids.test.ts`, `tests/shaderCommonChunk.test.ts`; new rows in `tests/boundarySphere.test.ts`, `tests/distanceShellsFloorGrid.test.ts`, `tests/shelfInputTable.test.ts` (6 distanceReadout rows; part count 10 -> 11, as T-512 did); site: `data/shelf-catalogue.json`, `src/catalogue/examples/switchToggles.ts`, new `src/catalogue/examples/distanceReadout.ts`, `tests/shelfCatalogue.test.ts` (expected @shelf list gains `distanceReadout`), `tools/validate/journey-catalogue.mjs`, `tools/validate/load-budget.mjs`; docs: `docs/architecture/scale-aids.md`, `docs/architecture/viewer-interface.md`.

Limitations / deviations:
- The shader fix in `floorGrid/View.ts` and `boundarySphere/View.ts` is outside the brief's list: a real compile defect from T-514/T-515 that the catalogue step exposed (happy-dom tests cannot see it). The Full Check's browser step should still cover a scene with a boundary sphere drawn; the catalogue only draws the grid.
- The browser command ran twice (the first failed on that defect); the quick tier also ran smoke, planets-phone and the four hello examples, all passing.
- The journey does not press the grid toggle or move the sliders (the overlap/fit and long-word checks cover the panel); nobody has looked at the aids on screen.
- `check-shelf-split` not rerun (no marker or import change). Full `npm test` not run (coordinator's gate).
- Engine gzip and both API page caps exceeded (numbers above); not raised.

Coordinator repair (2026-12-06, after the wave's full `npm test` showed 11 failures in 6 files):
- `useSyncExternalStore` without `getServerSnapshot` broke every server render with a switch-aware tile ("Missing getServerSnapshot": experiencePlugInContract, listedOrbitGroup, syntheticRing, astraeus-demo-apollo11 pointsLayer). `src/shell/useShelfTile.tsx` and `src/shelf/switchToggles/View.tsx` now pass the same reader as the server snapshot; the switchToggles view also reads one frozen `NO_SWITCHES` constant instead of a fresh `{}` per read (an uncached snapshot). `lookSliders/View.tsx` (O-106, not O-112) left as is.
- `src/app/sceneFrame.ts` `withAidLabels` read `ctx.runtime.aids` and threw for a FrameContext without `runtime` (shownDuring.test.ts); now `ctx.runtime?.aids`. Tests unchanged.
- clockHoldStrictMode "opens at the opening time" (1072 ms > 1000 under load): `buildRuntime` opened the clock playing, then took the opening hold, so real time between `play()` and `hold()` leaked at x600. New `openHeldClock` in `src/app/openClock.ts` takes the hold before `play()`; `App.tsx` `buildRuntime` uses it. `openClock` keeps its behaviour (clockHold.test.ts, publicApiStory.test.ts unchanged and green). Test not loosened.
- Gates: `npm run typecheck` clean; eslint + prettier on the 5 files clean; focused vitest (clockHold, clockHoldStrictMode, shownDuring, experiencePlugInContract, listedOrbitGroup, syntheticRing, apollo11 pointsLayer, publicApiStory) 172 pass; full `npm test` twice: 406 files, 6318 passed, 2 skipped, both runs; `npm run check:browser -- --step hello-scene --step hello-react` pass (evidence `docs/evidence/browser-steps-20261206T073341Z`).

I-228 repair (2026-12-06, after C-244 NEEDS WORK; Issue I-228 holds the full evidence):
- Cause: `App.tsx` bound the aid switches with `aids.present: new Set()` (a T-511 placeholder), so no aid switch was listed, toggled or settable. Fix at the rule: assembly records `definition.aidSwitches` (each aid part's `switch`, the readout tile's scene half included; `experienceDefinition.ts`, `assembleScene.ts` `sceneAids`) and App derives `present` from it, the one list.
- Red-first: new `packages/astraeus/tests/aidSwitchesMounted.test.ts` (one table over the four kinds, mounted viewer: `handle.switches` lists the switch, a `switchToggles` row shows and a press sets it with `look[kind].on` following, `setSwitch` moves the row, the readout tile hides while off; and a `"top-bar"` placement draws its bar button) failed 8/8 before the fix, 8/8 pass after.
- Catalogue step: `journey-catalogue.mjs` `checkSwitchToggles` + `driver.mjs` `catalogueSwitchToggle`/`pressCatalogueSwitchToggle`/`waitForCatalogueSwitchToggle`: the example's Grid row is drawn, labelled "Grid", and a press turns it off and on again, at both sizes.
- C-244 observation (StrictMode clock leak): the scene's first-draw hold now takes the viewer's opening hold over (`openHeldClock().takeOver`, `holdForFirstDraw(clock, state, takeOpening)`, `SceneRuntime.takeOpeningHold`); only the first drawn frame lets it go, so the replayed layout effect never leaves the clock unheld. Scratch probe of clockHoldStrictMode under 6 busy CPU loops: opening leak 191-204 ms before, 0 ms after (3 runs each). Two new cases in `tests/clockHold.test.ts`; existing tests unchanged.
- `docs/architecture/scale-aids.md`: Cost line states the owner-approved cap raises; As-built line for the repair; no trailing blank line.
- Gates: typecheck clean; eslint + prettier on the 10 changed code/test/tool files clean; full `npm test` twice: 407 files, 6328 passed, 2 skipped, both runs; `npm run measure:example` 1,865,619 / 535,777 (caps 1,866,000 / 536,200); `npm run check:browser -- --tier quick --step catalogue` pass (catalogue 15 s of 16 s limit; `docs/evidence/browser-quick-20261206T080438Z`); `npm run check:browser -- --step hello-scene --step hello-react` pass (`docs/evidence/browser-steps-20261206T080651Z`).

## Drift Notes

- Design reconciliation input: `docs/architecture/scale-aids.md` now has an "As built (T-511..T-517)" section; Design.md takes it from there before the Full Check.
- New in T-517: `SceneAidPart.sets` and the fixed-point-set check in `loadAids` (`bad-part`, no new code); `distanceReadout` is a `@shelf` part with a catalogue entry (the three scene aids stay off the catalogue); hand-written log-depth vertex shaders must `#include <common>` (`tests/shaderCommonChunk.test.ts`).
- Owner decisions pending: engine gzip cap (535,657 vs 535,000), api/index.html gzip (49,738 vs 48,800), api/shelf.html raw/gzip (45,347 / 9,082 vs 35,000 / 8,000).

Coordinator, 2026-12-06: full gate (after the coordinator repair noted in T-517) lint 0, typecheck 0, npm test 406 files / 6,318 tests twice. Design reconciled ("Viewer interface", docs/architecture/scale-aids.md as built). Marked done under the standing orchestration rule (owner: "Yes, build it as recommended (Recommended)").
