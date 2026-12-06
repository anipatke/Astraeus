---
id: T-519
title: Take out the three aids the owner dropped
objective: O-112
status: done
check_waiver: {task: T-519, reason: 'Owner said "Yes, trim, recheck, then ask me (Recommended)" (2026-12-06): standing orchestration rules waive the optional step check; the Full Objective re-check covers the whole diff.', actor: {role: owner, session: plan-g036-20261206}, recorded_at: '2026-12-06T08:30:49Z'}
depends_on: []
owner_validation: {required: false}
planned_by: {role: planner, session: plan-g036-20261206}
---

# Take out the three aids the owner dropped

## Outcome

After reviewing on the preview, the owner dropped `distanceShells`, `floorGrid` and `distanceReadout` from 0.15.0 (Objective Decisions, 2026-12-06). Remove them completely — factories, views, switch ids, looks and address params (`shells`, `shellsopacity`, `grid`, `gridopacity`, `gridspacing`, `distances`), `LOOK_STEPS` entry, catalogue entries and examples, check-shelf-split markers/calls/rules, README/CHANGELOG/design-note text, unitless allowlist entries that no longer match (`spacing`, `cells`; keep `opacity` while boundarySpheres.opacity uses it), and their tests — leaving `boundarySphere`, `switchToggles`, the shared lazy aid stage, `KM_PER_PC`, `AidPlane`, `ScenePart`, and the opening-clock fix. Then re-measure and lower the raised size limits as far as the new numbers allow with the usual margins.

## User Check

The owner looks at the trimmed release on the preview before publishing.

## Done When

- No reference to the three removed parts remains (`grep -rn` over packages, tools, docs/architecture/scale-aids.md, README, CHANGELOG — record it); API lock: removals of the three parts' names only versus the branch, so versus 0.14.6 it is additions only (`boundarySphere`, `BoundarySphereInput`, `switchToggles`, its input types, `ScenePart`, `AidPlane`, `KM_PER_PC`, the `boundarySpheres` switch/looks, widened unions as the CHANGELOG breaking list says).
- `ShelfTile.switch`/`aid` and anything added only for the readout are removed if nothing else uses them; the shared stage keeps only what `boundarySphere` needs (keep it general, but no dead branches).
- Tests of removed parts are deleted (list each); tests of what stays (aidSwitchesMounted table now over `boundarySpheres` only, switchToggles, boundarySphere, sceneAids, clockHold, firstOpenGraph, readmeScaleAids example updated to sphere + toggles) are green; full `npm test` green.
- Sizes: `npm run measure:example` and the api/index.html, api/shelf.html page sizes and the astraeus unpacked size recorded; each raised limit (engine 1,866,000 / 536,200; api/index.html gzip 50,000; api/shelf.html 46,000 / 9,500; unpacked 10 MB) is lowered to the measured value plus the usual margin (engine: runner +~210 gzip +~190 raw plus ~300 B; pages: ~1–2%) but never below its 0.14.6 value; the pins move together (`publicBuild.test.ts` with `ENGINE_LIMIT`); comments record the owner's "lower back where possible".
- README "Scale aids" becomes a short boundary sphere + switchToggles section; CHANGELOG `## 0.15.0` lists only what ships; docs/architecture/scale-aids.md and viewer-interface.md §11 say the three were dropped (owner, 2026-12-06) and why.
- Browser: `npm run check:browser -- --tier quick --step catalogue` once.

## Context Files

`docs/architecture/scale-aids.md`, the T-511..T-517 Task files (what was added where), `packages/astraeus/CHANGELOG.md` (top only), `packages/astraeus/README.md` ("Scale aids" and "Page address" sections only).

## Design References

`.savepoint/Design.md` under "Viewer interface" (the O-112 paragraph).

## Guardrails

API-01..07, ARCH-02, TEST-01..04, STYLE-07, STYLE-10.

## Implementation Plan

Remove part by part, re-running typecheck as you go; then sizes; then docs.

## Boundaries

No new features; boundarySphere and switchToggles behaviour unchanged.

## Technical Verification

Typecheck, eslint (use-typescript6 shim), prettier, full `npm test` from the repo root, check:pack, check-shelf-split default + `--import boundarySphere` and `--import switchToggles`, the catalogue browser step. Full Objective re-check follows.

## Technical Evidence

Builder session (orchestrated, 2026-12-06). Extra reads (outside Context Files), each for locating what T-511..T-517 added: `git diff 32fe6fd2..HEAD` (the branch base, router commit after 0.14.6) of the changed source, test and tool files; T-516 "Files changed" line; `docs/architecture/viewer-interface.md` §11 rows and "As built (O-112)" paragraph (Done When names it); `packages/astraeus-site/tests/apiReference.test.ts` (how the page sizes are measured); `tools/check-packs.mjs` `packOf` (how unpacked is measured).

### Done When -> evidence

| Done When | Evidence |
|---|---|
| No reference remains; grep recorded | `grep -rnE "distanceShells\|floorGrid\|distanceReadout\|DistanceShell\|FloorGrid\|DistanceReadout\|shellsopacity\|gridopacity\|gridspacing" packages tools docs/architecture/scale-aids.md` (node_modules, dist, .packs excluded; covers README, CHANGELOG): only 3 hits, all deliberate history: `docs/architecture/scale-aids.md:7` (the "Dropped before release" section, required), `apiTypeLint.allowlist.json:147,151` (the `opacity` entry's reason now says the two were dropped, and the owner's approval quote is kept verbatim). `viewer-interface.md` hit only in its "Dropped" sentence (required). No `"shells"`/`"grid"`/`"distances"` param left in `src`. |
| API lock: versus 0.14.6 additions only | `npm run api:lock` rewrote the lock (-230 lines vs HEAD: the three parts' names only). `git diff 32fe6fd2 -- api-surface.lock.json`: 4 changed entries, all the widened unions the CHANGELOG breaking list names (`Scene.addParts`, `PanelBlock`, `ControlFor`, `SceneErrorCode` bad-part doc); all else additions (`boundarySphere`, `BoundarySphereInput`, `switchToggles`, `SwitchTogglesInput`, `SwitchToggleInput`, `ScenePart`, `AidPlane`, `KM_PER_PC`, `AidLookInput`, `BoundarySpheresLook`, `boundarySpheres` look/read). `releaseBreaks.test.ts` and `apiSurface` tests green. |
| `ShelfTile.switch`/`aid` and readout-only code removed; stage keeps only what boundarySphere needs | Removed: `ShelfTile.switch`/`.aid`; `useShelfTile.tsx` restored to the 0.14.6 file (its only change was the switch-gated tile); `AidFrame.cell`, `SceneControls.shelfCell` and App's `controls.current.shelfCell`; `sceneAidOf` folded back into `scenePart`; `PartPlan.add` tile-with-aid path (file now equals T-513's); `SceneAidPart.refs` and `checkedBody` (nothing names objects any more; `follows` check kept); `LOOK_STEPS` rename reverted to `POINT_LOOK_STEPS` (the rename existed only for `floorGrid.spacing`; `DeveloperDrawer.tsx` and `lookSliders/factory.ts` back to 0.14.6). Kept: `aid.ts` (`ringKm`, `AidLines`, `aidLineMaterial`, `AID_CLIP_*`, `centreAt`: all used by `boundarySphere/View.ts`), `aidPart.ts` (`planeBasis`, `onRing`, `meanKm`, `checkedPlane`, `checkedPositive`), `aidStage.ts`, `ShelfRuntime.switches`, clock hand-over. |
| Tests of removed parts deleted (list); kept tests green; full `npm test` green | Deleted files: `tests/distanceShellsFloorGrid.test.ts`, `tests/distanceReadout.test.ts`. Deleted cases: `look.test.ts` CASES rows `distanceShells.on/.opacity`, `distanceReadout.on`, `floorGrid.on/.opacity/.spacing` and the `?gridspacing`/`?gridopacity` bad-value cases (replaced by new `?boundaryopacity=2` / `?boundaryopacity=` cases); `shelfInputTable.test.ts` the six `distanceReadout` rows (part count 11 -> 10); `lookSliders.test.ts` row "the aid opacity and grid spacing" (new row "the boundary spheres' opacity"); `displaySwitches.test.ts` the four-kind "aid switches" cases (new boundarySpheres-only cases, same four behaviours); `sceneLookReads.test.ts` "aid looks" case narrowed to `boundarySpheres`; `addressDom.test.ts` aid-address case now `?boundary=off&boundaryopacity=0.5`; `boundarySphere.test.ts` the floorGrid-about-a-set lines; `sceneAids.test.ts` `refs` cases (fake part's switch now `boundarySpheres`; the "another kind's switch" check uses a fake switch id `anotherAid`); `aidSwitchesMounted.test.ts` table now one row (`boundarySpheres`), readout tile asserts gone; `switchToggles.test.ts` the switch id `floorGrid` swapped for `boundarySpheres` (forced: the id no longer exists); `readmeScaleAids.test.ts` example now sphere + toggle + slider (1 maker); site `shelfCatalogue.test.ts` drops `distanceReadout`. Catalogue example `distanceReadout.ts` deleted. Full `npm test` from repo root twice: 405 files, 6230 passed, 2 skipped (before and after the limit changes). |
| Sizes recorded; limits lowered with margins, never below 0.14.6; pins in sync; comments | Before (T-518 evidence) -> after (this Task). Engine `npm run measure:example`: 1,865,619 / 535,777 -> **1,864,837 / 535,530**; limit 1,866,000 / 536,200 -> **1,865,500 / 536,100** (measured + runner ~190 raw / ~210 gzip + ~300 B, rounded up), `ENGINE_LIMIT` and the `publicBuild.test.ts` pin moved together. api/index.html (generated by `renderApiPage`, as `apiReference.test.ts`): 227,022 / 49,738 -> **224,090 / 49,387**; gzip limit 50,000 -> **49,900** (+1%; raw limit 230,000 unchanged). api/shelf.html: 45,347 / 9,082 -> **39,105 / 8,017**; limit 46,000 / 9,500 -> **39,800 / 8,150** (~+1.8% / +1.7%). astraeus unpacked (`npm pack --dry-run --json --ignore-scripts` in dist): 9.53 MB -> **9,502,550 B**; limit 10 MB -> **9.6 MB** (+1%). Every 0.14.6 value (1,862,500 / 535,000; 48,800; 35,000 / 8,000; 9.5 MB) is below the measured size, so none could be restored; no limit set below it. Comments in `engine-budget.mjs`, `load-budget.mjs`, `check-packs.mjs` and the pin quote the owner's "lower the size limits back where possible". `npm run check:pack` pass with the new limits. |
| README, CHANGELOG, scale-aids.md, viewer-interface §11 | README "Scale aids": short boundarySphere + switchToggles section with one type-checked example (`readmeScaleAids.test.ts`); Page address rows now `boundary`, `boundaryopacity` only; `npm run api:errors` regenerated the error table. CHANGELOG `## 0.15.0`: boundarySpheres switch/looks, switchToggles, shared stage + ScenePart + AidPlane + KM_PER_PC, boundarySphere, the opening-clock fix, README/catalogue; breaking list unchanged (matches the lock). scale-aids.md: new "Dropped before release (owner, 2026-12-06, T-519)" section with the owner's reasons, sections for the three parts removed, as-built lines pruned. viewer-interface.md §11: `distanceReadout` row removed, aid row is `boundarySphere` only, "As built" paragraph records the drop and why. |
| Browser: catalogue step once | `npm run check:browser -- --tier quick --step catalogue`: exit 0, all quick steps pass, catalogue 14 s of 16 s; evidence `docs/evidence/browser-quick-20261206T084410Z`. The journey's toggles check now presses the example's "Names" (labels) row off and on; `checkDistanceReadout` removed. |

### Commands run (repo root)

`npm run typecheck` clean; eslint (`node --require ./tools/lint/use-typescript6.cjs node_modules/eslint/bin/eslint.js` on all changed .ts/.tsx/.mjs) clean; `npx prettier --check` on all changed files clean; `npm run api:lock`; `npm run api:errors`; focused `npx vitest run` of the 16 kept engine test files + site shelfCatalogue/releaseBreaks/publicBuild/catalogueEntries: 19 files, 402 passed; `npx vitest run packages/astraeus-site/tests tools`: 48 files, 514 passed; full `npm test` twice (405 files, 6230 passed, 2 skipped); `npm run measure:example`; `npm run check:pack` twice (pass; second with the new limits); `node tools/check-shelf-split.mjs` default, `--import boundarySphere`, `--import switchToggles`: all ok; the catalogue browser step once (pass).

### Files changed

Deleted: `src/shelf/{distanceShells,floorGrid,distanceReadout}/{factory.ts,View.ts}`, `tests/distanceShellsFloorGrid.test.ts`, `tests/distanceReadout.test.ts`, site `src/catalogue/examples/distanceReadout.ts`. Modified (packages/astraeus): `src/api/{index,look,planParts,scene}.ts`, `src/app/{App.tsx,AstraeusScene.tsx,DeveloperDrawer.tsx,aidContract.ts,aidStage.ts,displaySwitches.ts,experienceDefinition.ts,look.ts,shelfContract.ts}`, `src/shelf/{aidPart.ts,part.ts,boundarySphere/factory.ts,lookSliders/factory.ts}`, `src/shell/useShelfTile.tsx`, README, CHANGELOG, `api-surface.lock.json`, tests listed above. Site: `data/shelf-catalogue.json`, `src/catalogue/examples/switchToggles.ts`, `tests/{apiSettings,apiTypeLint}.allowlist.json`, `tests/shelfCatalogue.test.ts`, `tests/publicBuild.test.ts`, `tools/validate/{journey-catalogue,load-budget,engine-budget}.mjs`. Root: `tools/check-shelf-split.mjs`, `tools/check-packs.mjs`. Docs: `docs/architecture/scale-aids.md`, `docs/architecture/viewer-interface.md`.

### Limitations and deviations

- Allowlists: `apiSettings` lost `shells`, `shellsopacity`, `distances`, `grid`, `gridopacity`, `gridspacing`; `apiTypeLint` lost `spacing` and `cells` (unitless), `opacity` kept (boundarySpheres.opacity).
- `switchToggles` catalogue example is now the labels toggle only, labelled "Names" (no `lookSliders`; the grid it drove is gone); its catalogue text says "boundary spheres" instead of "distance rings".
- `LOOK_STEPS` was renamed back to `POINT_LOOK_STEPS` rather than only dropping its entry (smaller diff vs 0.14.6; internal name, not exported).
- None of the five limits could return to its 0.14.6 value (all measured above it); the owner may want to see that before publishing.
- The opening-clock fix got its own CHANGELOG "Fixed" line (it ships in 0.15.0 and had none).

## Drift Notes

- Design.md "Viewer interface" O-112 paragraph must drop `distanceShells`, `floorGrid`, `distanceReadout` (switch ids, looks, address params, the tile-with-aid and `ShelfTile.switch` details, `SceneAidPart.refs`, `AidFrame.cell`, `LOOK_STEPS`) and the raised caps; record the owner's drop (2026-12-06) and the new limits (engine 1,865,500 / 536,100; api/index.html gzip 49,900; api/shelf.html 39,800 / 8,150; astraeus unpacked 9.6 MB). Not edited by this builder; for the coordinator's reconciliation before the Full Check.

Coordinator, 2026-12-06: site tests 501/501 after the owner approvals ("Keep from/to, record exception (Recommended)", "Raise to 41,800 / 8,500 (Recommended)"); check:pack passes (1,865,010 / 535,569; unpacked 9.51 MB). Marked done under the standing orchestration rule.
