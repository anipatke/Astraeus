---
id: T-516
title: Show live distances in a readout tile
objective: O-112
status: done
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

Extra reads (logged): `src/app/aidContract.ts`, `src/app/aidStage.ts`, `src/shelf/aidPart.ts`, `src/shelf/boundarySphere/factory.ts`, `src/shelf/distanceShells/View.ts`, `src/shelf/aid.ts` (`centreAt`), `src/app/App.tsx` (controls, `useShelf` call), `src/app/useShelf.ts` (`cellOf`), `src/app/sceneFrame.ts` (`absoluteOf`, `controlsChanged`), `src/app/AstraeusScene.tsx` (`SceneControls`), `src/presentation/scalePolicy.ts`, `tests/boundarySphere.test.ts`, `tests/readoutTile.test.ts`, `tests/domSetup.ts` (patterns), T-513/T-514/T-515 evidence. Reason: build on the aid contract and the tile's place.

| Done When | Evidence |
|---|---|
| Formatting table test | `tests/distanceReadout.test.ts` "the readout text": 12 rows (both units, one and two decimals, grouping, pc only, ly only, au under 0.01 pc, the 0.01 pc line, NaN and infinite give "—"). Pass. |
| Cell written only when the text changes | "the scene half writes the tile's cell": first target as value and the others as facts; measured from the camera with the floating origin; unchanged text and a text that rounds the same do not write; a frame inside 100 ms is not even measured; "—" under a policy with no `linearUnitsPerKm` or an unplaceable object; quiet without a cell. Pass. |
| Tile hidden while its switch is off, shown when on | "the tile shows only while its switch is on" (happy-dom shell): off hides the tile area, on shows it, off hides it again; a bare runtime (no switches) shows it. Pass. |
| Unknown target is `bad-part` at build | "distanceReadout in a scene": unknown target rejects `prepare` with `bad-part`; a held one resolves. Input table: 9 refusal rows at the call (targets empty, over 3, blank ids and labels, units), accept row. Pass. |
| Two tiles in one view still refused | Same describe: `checkTiles` names "far" and "b"; a repeated id is `duplicate-id`. Pass. |
| `check-shelf-split --import distanceReadout` | ok: imported distanceReadout; allowed distanceReadout, readoutTile; no other part's marker (script gains marker `aid-distance-readout`, a sample call, and "distanceReadout implies readoutTile"). |
| README, CHANGELOG, API lock | README "Scale aids" table row; CHANGELOG `## 0.15.0` Added (O-112 T-516) line; `npm run api:lock`: 50 added lines, no removals (`distanceReadout`, `DistanceReadoutInput`, `DistanceReadoutTarget`). No API-04 lint trip (no number fields). |

Bytes (`npm run measure:example`, first-open total): before 1,865,037 raw / 535,542 gzip; after 1,865,283 / 535,652: **+246 raw / +110 gzip** (the `ShelfTile.switch` rule in `useShelfTile`, the tile+aid split in `PartPlan.add`, one line in `App.tsx`, the cell in the aid frame). Measured with HEAD's versions of those three files copied back temporarily. Factory and view are not in the example build. Caps not raised.

Commands (repo root): `npm run typecheck` clean; eslint (use-typescript6) on 13 changed src/test/tool files clean; `npx prettier --check` on them, README, CHANGELOG, lock clean; `npm run api:lock`; `npx vitest run` tests/{distanceReadout, boundarySphere, distanceShellsFloorGrid, sceneAids, firstOpenGraph, apiImports, lookDrift, readoutTile, readoutTileAnnounce, shelfParts, shelfInputTable, shelfContentParts, viewDisposal, sceneFrame, switchToggles, hostLabels} + packages/astraeus-site/tests: 948 tests, 946 pass (the 2 failures are the known page caps, accepted). Also the 21 astraeus test files mentioning readoutTile, shelfParts or addParts: 736 pass. `node tools/check-shelf-split.mjs --import distanceReadout`: ok.

Files changed: new `src/shelf/distanceReadout/{factory.ts,View.ts}`, `tests/distanceReadout.test.ts`; modified `src/shelf/aidPart.ts` (`sceneAidOf`), `src/app/shelfContract.ts` (`ShelfTile.switch`, `.aid`), `src/app/aidContract.ts` (`AidFrame.cell`), `src/app/aidStage.ts`, `src/app/AstraeusScene.tsx` (`SceneControls.shelfCell`), `src/app/App.tsx`, `src/shell/useShelfTile.tsx`, `src/api/planParts.ts`, `src/api/index.ts`, `tools/check-shelf-split.mjs`, README, CHANGELOG, `api-surface.lock.json`.

Limitations: no browser run, nobody has seen it on screen. Distances divide by the policy's `linearUnitsPerKm`, so they read true km under any linear policy (true, readable, solar-system) and "—" under a policy without it. The factory is not tagged `@shelf`, so no catalogue entry. A target that names a non-body object gives "—" (the frame catches the failure). Rate limit uses `performance.now()`.

## Drift Notes

Design reconciliation (scale-aids.md "distanceReadout", "Drawing and cost"):
- The tile descriptor is the readout tile's own with `switch: "distanceReadout"` and `aid` (a `SceneAidPart` sharing the tile's id, made by `sceneAidOf` in `shelf/aidPart.ts`). `PartPlan.add` puts a tile that carries an aid in both lists; `ids` is de-duplicated. `placeAids` hides the aid in a view that does not list the tile.
- `AidFrame` gains optional `cell(id)` (fed from `SceneControls.shelfCell`, which App sets from `shelf.control.cell` each render).
- `ShelfTile.switch?` and `.aid?`; `useShelfTile` reads the runtime's switches (`on[switch] !== false` shows).
- Text: value `"<pc> pc · <ly> ly from <label>"`, facts the other targets as `{ label, value }` without "from"; au below 0.01 pc; "—" alone when the scale has no `linearUnitsPerKm`. Figures: 0 decimals from 10, 1 from 1, 2 below.
- Writes at most every 100 ms (`performance.now()`), only when the joined text changes.
- check-shelf-split marker `aid-distance-readout` (the empty group's name); "distanceReadout implies readoutTile".
- Eager cost +110 B gzip, over the note's "small" intent but under the first-pass aid steps.

Coordinator, 2026-12-06: full gate (after the coordinator repair noted in T-517) lint 0, typecheck 0, npm test 406 files / 6,318 tests twice. Design reconciled ("Viewer interface", docs/architecture/scale-aids.md as built). Marked done under the standing orchestration rule (owner: "Yes, build it as recommended (Recommended)").
