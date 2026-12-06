---
id: T-514
title: Draw distance rings and a floor grid
objective: O-112
status: done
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

The build first stopped on the brief's rule: the new public number field `FloorGridInput.cells` tripped the API-04 unit lint. The owner then approved it as unitless ("Yes, approve as unitless (Recommended)"). The coordinator added `cells` to `packages/astraeus-site/tests/apiTypeLint.allowlist.json`, and `apiRules.test.ts` passes (19/19).

Extra reads (logged):
- `src/app/aidStage.ts`
- `src/app/experienceDefinition.ts` (`ExperienceLabel`, `FixedPointsLayer`, `sceneCenterOf`)
- `src/api/planLabels.ts` (`resolved`), `src/api/labelInput.ts`, `src/api/fixedPoints.ts` (center default)
- `src/api/assembleScene.ts` (aid labels, `sceneAids`)
- `src/app/sceneFrame.ts` `FrameContext`
- `src/shelf/part.ts` helpers; `src/shelf/switchToggles/factory.ts` (factory pattern)
- `src/app/look.ts` aid looks; `src/app/renderCoordinates.ts`; `src/app/floatingOrigin.ts`
- `src/app/OrbitSetView.ts` (logdepth chunks)
- `tests/sceneAids.test.ts`, `tests/firstOpenGraph.test.ts`, `tests/shelfInputTable.test.ts`
- `packages/astraeus-site/tests/shelfCatalogue.test.ts`
- `tools/api-rules.mjs`
- `packages/astraeus-site/tools/site/api-reference.mjs` `shelfExports` (the shelf.html size question)
- T-512/T-513 evidence

| Done When | Evidence |
|---|---|
| Input check tables for both | `tests/distanceShellsFloorGrid.test.ts` "distanceShells and floorGrid refuse bad input at the call (bad-part)": 25 refusal rows (no rings, 13 rings, radius 0/NaN, equal and decreasing radii, blank label, bad plane/form/colour/centre; spacing 0/missing, cells 3/81/4.5, bad centre shapes, centre point not EQJ, blank set) and 4 accept rows (12 rings; cells 4 and 80). "in a scene": an unknown centre body or set is `bad-part` at build (prepare), for the rings and for each grid centre form, and a held one builds. A repeated id is `duplicate-id`, both rings+rings and rings+grid. Pass. |
| Geometry tests | "distance ring geometry": every vertex is at radius x `linearUnitsPerKm` under `trueScale`, in the plane (galactic, ecliptic, equatorial; 10 and 30 pc), about the centre and rebased about the origin; frame returns false when nothing moved. A globe draws three circles, each in its plane. The opacity look is followed. "names each ring at four points...": 4 labels per shell at i x 22.5 deg + k x 90 deg, in the plane, at the radius; the label anchor centre is the scene centre when absent. "floor grid geometry": the uU/uV uniforms are the plane's u/v x spacingKm x linearUnitsPerKm (normal component 0); the cells geometry is 2 x (cells+1) lines at the edge with z 0. A spacing look change sets `uScale` and keeps the same geometry, attribute, array and version. The centre is a body, a fixed set's mean, or a point. Pass. |
| check-shelf-split | `node tools/check-shelf-split.mjs --import distanceShells`: ok, no other part's marker. `node tools/check-shelf-split.mjs --no-build --import floorGrid` (tarball just built by the first run): ok. |
| README, CHANGELOG, API lock | README "Scale aids" section (both factories, switches/looks, example with `KM_PER_PC`). CHANGELOG `## 0.15.0` Added (O-112 T-514) line. `npm run api:lock`: additions only (`distanceShells`, `DistanceShellsInput`, `DistanceShellInput`, `floorGrid`, `FloorGridInput`, `FloorGridCenterInput`, `KM_PER_PC`). |

Bytes (`npm run measure:example`): before 1,864,970 raw / 535,511 gzip; after 1,864,989 raw / 535,518 gzip, so **+19 raw / +7 gzip** (the `resolvedLabel` call for aid labels in assembly). The factories and views are not in the example build.

shelf.html growth: `shelfExports` puts every export from a `shelf/` module on api/shelf.html, so all six new exports land there. As first written they added about 4.85 KB: `DistanceShellsInput` 1,435, `FloorGridInput` 1,242, `FloorGridCenterInput` 567, `distanceShells` 550, `DistanceShellInput` 540, `floorGrid` 513. Trimming the doc comments brought the page from 42,342 to 41,367 raw (-975), leaving 3,872 B for the six entries. The rest is per-field markup. Cutting further would mean dropping exported types or moving the aids off the shelf page, which is the owner's call. Caps not raised.

Commands run (repo root):
- `npm run typecheck`: clean.
- eslint (`node --require ./tools/lint/use-typescript6.cjs node_modules/eslint/bin/eslint.js`) on the 13 changed src/test/tool files: clean.
- `npx prettier --check` on them plus README, CHANGELOG and the API lock: clean.
- `npm run api:lock`.
- `npx vitest run` on packages/astraeus/tests/{distanceShellsFloorGrid, sceneAids, firstOpenGraph, apiImports, lookDrift, hostLabels, hostLabelsTap, labelInput, groupSetSelection, sceneReadsFixedPoints, sceneInputCopies, shelfInputTable, shelfParts, shelfContentParts, viewDisposal, sceneFrame, switchToggles}.test.ts plus packages/astraeus-site/tests: 1,062 tests, 1,060 pass. The 2 failures are the known page caps, accepted per brief: api/index.html gzip 49,687 > 48,800; api/shelf.html raw 41,367 > 35,000.
- The two check-shelf-split runs.
- `npm run measure:example` before and after.

Files changed:
- New: `packages/astraeus/src/shelf/aidPart.ts`, `src/shelf/distanceShells/{factory.ts,View.ts}`, `src/shelf/floorGrid/{factory.ts,View.ts}`, `tests/distanceShellsFloorGrid.test.ts`.
- Modified: `src/app/aidContract.ts`, `src/app/aidStage.ts`, `src/shelf/aid.ts`, `src/api/assembleScene.ts`, `src/api/planLabels.ts`, `src/api/index.ts`, `api-surface.lock.json`, `README.md`, `CHANGELOG.md`, `tools/check-shelf-split.mjs`.
- `apiTypeLint.allowlist.json` was edited by the coordinator, not me.

Limitations:
- No browser run, and nobody has looked at it on screen (fade, label stagger, logdepth shader).
- Ring, grid and label positions are exact only under linear scale policies: offsets are mapped about the centre.
- A grid `{ set }` naming a body set (not a fixed-point set) passes the build check and stands about the scene's centre.
- The factories are not tagged `@shelf`, so they have no shelf catalogue entry.

## Drift Notes

Design reconciliation (scale-aids.md "Shared inputs", "distanceShells", "floorGrid", "Drawing and cost"):
- `scenePart`, `planeBasis`, `onRing` and the shared aid input checks live in `shelf/aidPart.ts`; `aidContract.ts` and `aid.ts` re-export them. This keeps the static first-open graph off `aidContract.ts` and `aid.ts` (`firstOpenGraph.test.ts`) now that the factories are root exports.
- `SceneAidPart.labels` takes `LabelInput`; a fixed-point label without `center` stands about the scene's centre. Assembly resolves aid labels with `resolvedLabel` (exported from `planLabels.ts`; +7 B gzip eager).
- `AidFrame` gains `centre` (`runtime.sceneCenter`) and `fixedSet(id)` (a fixed-point set's layer). `aid.ts` gains `centreAt` and `meanKm` (the set middle is the mean), and the clamp on its own as `AID_CLIP_CLAMP`.
- Aids hide only by switch or view panel id: neither aid sets `follows`.
- Ring labels: ids `<id>-<ring>-<1..4>`, priority 30, the aid's colour.
- The grid is a `ShaderMaterial` with logdepth chunks, holding geometry in cell units with uniforms uU/uV/uOffset/uScale/uOpacity/uHalf/uRadius.
- check-shelf-split markers are `aid-distance-shells` and `aid-floor-grid` (the group names).
- The factories are not `@shelf`, so they have no catalogue entry, but they still appear on api/shelf.html (module rule).
- `cells` is on the API-04 unitless list (owner).

Coordinator, 2026-12-06: full gate (after the coordinator repair noted in T-517) lint 0, typecheck 0, npm test 406 files / 6,318 tests twice. Design reconciled ("Viewer interface", docs/architecture/scale-aids.md as built). Marked done under the standing orchestration rule (owner: "Yes, build it as recommended (Recommended)").
