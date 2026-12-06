---
id: T-515
title: Draw a boundary sphere round a star set
objective: O-112
status: done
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

Extra reads (logged): `src/shelf/distanceShells/*`, `src/shelf/floorGrid/*`, `src/app/aidStage.ts`, `src/api/assembleScene.ts` (aid labels), `src/api/planLabels.ts`, `src/api/labelInput.ts`, `tests/distanceShellsFloorGrid.test.ts`, `tests/sceneAids.test.ts`, `tests/fixedPointsViews.test.ts` (view-hiding pattern), T-513/T-514 evidence. Reason: build on their structure.

| Done When | Evidence |
|---|---|
| Input checks (unknown set -> `bad-part` at build; radius > 0; centerKm triple) | `tests/boundarySphere.test.ts` "refuses bad input at the call": 11 refusal rows (not an object, blank id/set/label, radius 0/NaN/missing, centerKm of 2 numbers or with NaN, bad plane, bad colour) and an accept row. "in a scene": unknown set is `bad-part` in `prepare`; a held set builds. Pass. |
| Hidden where the view hides its set, shown where it shows; centre; switch off | "hides where the view hides its set": `follows` is the set id; through `hiddenByView` view a (lists the set) shows, view b (does not) hides, via `placeAids`. "is hidden by its switch". "stands at centerKm ... else at the set's middle": mesh position = set centre body + centerKm or mean of points, scale = radius x linearUnitsPerKm. Label anchor: set centre body + middle (+ r along plane u), or centerKm. Pass. |
| Shader and ring | "draws an edge-lit sphere": DoubleSide, no depth write, fragment `opacity * (1-|n.v|)^2`, follows the `boundarySpheres.opacity` look. "draws the equator ring": all ring vertices at radius in the galactic plane, still when nothing moved. Pass. |
| `check-shelf-split --import boundarySphere` | ok, no other part's marker class. |
| README, CHANGELOG, API lock | README "Scale aids" table row; CHANGELOG `## 0.15.0` Added (O-112 T-515); `npm run api:lock`: 48 added lines, no removals (`boundarySphere`, `BoundarySphereInput`). |

Bytes (`npm run measure:example`, first-open total): before 1,864,989 raw / 535,518 gzip; after 1,865,037 / 535,542: **+48 raw / +24 gzip** (the `labelsAt` hook in assembly). The sphere's factory and view are not in the example build.

Commands (repo root): `npm run typecheck` clean; eslint (use-typescript6) on 9 changed src/test/tool files clean; prettier --check on them plus README, CHANGELOG, lock clean; `npm run api:lock`; `npx vitest run` boundarySphere, distanceShellsFloorGrid, sceneAids, firstOpenGraph, apiImports, lookDrift, hostLabels, labelInput, fixedPointsViews, shelfInputTable, shelfParts, viewDisposal, sceneFrame + packages/astraeus-site/tests: 848 tests, 846 pass; the 2 failures are the known page caps (api/index.html gzip 49,711 > 48,800; api/shelf.html raw 43,060 > 35,000, up from 41,367 with the two new exports), accepted per brief.

Files changed: new `src/shelf/boundarySphere/{factory.ts,View.ts}`, `tests/boundarySphere.test.ts`; modified `src/app/aidContract.ts` (`labelsAt`), `src/api/assembleScene.ts`, `src/api/index.ts`, `src/shelf/aid.ts`, `src/shelf/aidPart.ts` (`meanKm` moved here, re-exported by `aid.ts`), `tools/check-shelf-split.mjs`, README, CHANGELOG, `api-surface.lock.json`.

Owner review (2026-12-06): "todal radius needs a number too". The name now shows the radius ("Tidal radius · 33 light-years", or "33 light-years" with no label) and `units?: "ly" | "pc"` is checked like `distanceLine`; both share `formatDistance` (moved to `src/shelf/aidPart.ts`, re-exported from the distanceLine factory). Test rows added in `tests/boundarySphere.test.ts`; two existing assertions (the label text, and "none without a label") changed to the new text.

Limitations: no browser run, nobody has seen it on screen (edge-lit look, ring opacity = 2 x sphere opacity, capped at 1, is my choice); radius and centre exact only under linear scale policies; a `set` naming a body set rather than a fixed-point set passes the build check and the sphere stands about the scene's centre; no new API-04 allowlist entry was needed.

## Drift Notes

Design reconciliation (scale-aids.md "boundarySphere", "Drawing and cost"):
- `SceneAidPart` gains optional `labelsAt(set layer)`: the label's anchor needs the set's centre body and middle, known only at assembly; assembly prefers it to `labels` (which still gives the ids). `meanKm` moved to `shelf/aidPart.ts`.
- `boundarySphere` sets `follows` to the set id (`refs` empty); label id `<id>-label`, priority 30, on the equator at the plane's `u`; `label` is optional.
- The view is a unit `SphereGeometry` scaled to the mapped radius plus an `AidLines` ring; group name `aid-boundary-sphere` is the check-shelf-split marker.
- Eager first-open cost +24 B gzip.

Coordinator, 2026-12-06: full gate (after the coordinator repair noted in T-517) lint 0, typecheck 0, npm test 406 files / 6,318 tests twice. Design reconciled ("Viewer interface", docs/architecture/scale-aids.md as built). Marked done under the standing orchestration rule (owner: "Yes, build it as recommended (Recommended)").
