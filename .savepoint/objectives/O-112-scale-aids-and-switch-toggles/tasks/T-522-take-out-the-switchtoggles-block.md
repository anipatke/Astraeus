---
id: T-522
title: Take out the switchToggles block
objective: O-112
status: done
check_waiver: {task: T-522, reason: 'Owner: "I dont need to have it in its own panel, just in a settings panel is fine with everything else" (2026-12-06): standing orchestration rules waive the optional step check; the Full Objective re-check covers the whole diff.', actor: {role: owner, session: plan-g036-20261206}, recorded_at: '2026-12-06T09:20:28Z'}
depends_on: [{task: T-521, requires: clear}]
owner_validation: {required: false}
planned_by: {role: planner, session: plan-g036-20261206}
---

# Take out the switchToggles block

## Outcome

Owner, 2026-12-06: the aid toggles sit in the one Display panel with every other switch ("I dont need to have it in its own panel, just in a settings panel is fine with everything else"), which projects already configure with `setSwitches` (place `"panel"`, `on`, `label`). Remove `switchToggles` completely: factory, view, `ShelfRuntime.switches` and its App/useShelf/useShelfLook binding, `PartPlan.checkSwitches` / `ViewPlan.placedSwitches` (if only switchToggles used them), `PanelBlock`/`ControlFor` widening, the shelf catalogue entry and example, check-shelf-split marker/call, journey/driver/load-budget entries, tests of it, README/CHANGELOG/docs text. Keep `boundarySphere`, `distanceLine`, the aid switches and looks, the Menu placement (`button.place: "menu"`), the shared lazy stage, `KM_PER_PC`, and the opening-clock fix.

## User Check

The owner looks at the review page (aid toggles in the Display panel) before publishing.

## Done When

- `grep -rn "switchToggles\|switch-toggles\|ShelfRuntime.switches"` over packages, tools and docs finds only "dropped" notes (record it); API lock versus 0.14.6: additions only plus the breaking-list entries that still apply.
- The aid switches still work through every existing place: the mounted test (`aidSwitchesMounted`) checks, for `boundarySpheres` and `distanceLines`, placed `"panel"` (Display panel row: a press sets the switch, the aid's look follows, `handle.setSwitch` moves the row, `on: false` starts it off), `"top-bar"` (bar button) and `"developer"` (not in the panel; the Developer drawer section follows in T-523).
- README "Scale aids" example: the two aids, their switches placed with defaults, and their strengths as looks (the Developer drawer section lands in T-523); `readmeScaleAids` test in sync.
- Docs: scale-aids.md and viewer-interface.md §11 note switchToggles dropped (owner, 2026-12-06, reason); CHANGELOG `## 0.15.0` lists only what ships, breaking list as releaseBreaks requires.
- Sizes measured (engine, api/index.html, api/shelf.html, astraeus unpacked); limits lowered toward measured + margin where the drop allows (never below 0.14.6 values; keep ≥300 B gzip engine margin for the runner and ≥2% on doc pages); pins in sync.
- Full `npm test` green; `npm run check:browser -- --tier quick --step catalogue` once.

## Context Files

T-512 and T-517..T-521 Task files (where switchToggles was added), `docs/architecture/scale-aids.md`, `packages/astraeus/README.md` ("Scale aids" section), `packages/astraeus/CHANGELOG.md` (top only).

## Design References

`.savepoint/Design.md` under "Viewer interface" (O-112 paragraph).

## Guardrails

API-01..07, ARCH-02, TEST-01..04, STYLE-07, STYLE-10.

## Implementation Plan

Remove; retarget the mounted switch test at the Display panel; docs; sizes.

## Boundaries

No change to how the Display panel works; no new features.

## Technical Verification

Typecheck, eslint (use-typescript6 shim), prettier, full `npm test` from the repo root, check:pack, check-shelf-split default + the aid imports, the catalogue browser step.

## Technical Evidence

Builder session (orchestrated, 2026-12-06). Extra reads (outside Context Files), each to locate what T-512 added: `git diff main` of the files T-512's "Files changed" line names (`src/app/{shelfContract,useShelf,useShelfLook,App,displaySwitches}`, `src/api/{planParts,planViews,assembleScene,index,errors,viewerParts}`, `src/shelf/part.ts`, `src/shelf/panel/factory.ts`, site `data/shelf-catalogue.json`, `tools/validate/{driver,journey-catalogue,load-budget}.mjs`, `tools/check-shelf-split.mjs`); `src/shell/DisplaySwitches.tsx` (Display panel row markup, for the retargeted mounted test); `src/api/look.ts` "AidLookInput" (look shape for the README example); `packages/astraeus-site/tests/apiReference.test.ts` lines 1-35, 79-90 (how the API pages are measured); `tools/check-packs.mjs` `packOf` (how unpacked is measured); T-519 evidence (measuring method and limit-comment form); `docs/architecture/viewer-interface.md` §11 lines 475, 491.

| Done When | Evidence |
|---|---|
| grep finds only "dropped" notes; API lock vs 0.14.6 additions only plus breaking entries | `grep -rn "switchToggles\|switch-toggles\|ShelfRuntime.switches" packages tools docs` (excluding node_modules, dist, evidence, research, prds): 11 hits, all drop notes: `aidSwitchesMounted.test.ts:5` and `readmeScaleAids.test.ts:3` (header notes), `engine-budget.mjs:29`, `load-budget.mjs:139,141`, `check-packs.mjs:20` (limit comments), `scale-aids.md:9,11,23,78,85` (drop section and as-built notes), `viewer-interface.md:491` ("Dropped ... T-522"). `npm run api:lock` regenerated; `git diff main -- api-surface.lock.json` removes only two signatures, `Scene.addParts` (wider: `PanelPart \| TilePart \| ScenePart`) and `PanelInput.button` (gains `place`), both in the CHANGELOG breaking list; `PanelBlock`, `ControlFor` and the `bad-part` doc are back to 0.14.6, so their breaking entry was removed. |
| Aid switches through every place, mounted (`aidSwitchesMounted`) | `tests/aidSwitchesMounted.test.ts` rewritten (written in this release; the `switchToggles` case replaced, fixture and top-bar case unchanged), a table over `boundarySpheres` and `distanceLines`: placed `"panel"` (the Display panel row shows with its label, a press sets the switch and the aid's look `on` follows, `handle.setSwitch` moves the row); `"panel"` with `on: false` starts off (switch, look and row); `"top-bar"` bar button (unchanged); `"developer"` listed, no Display row and no bar button, `setSwitch` still sets the look. 8 tests pass. |
| README "Scale aids" example; `readmeScaleAids` in sync | README example now: both aids, `setSwitches` place `"panel"` with labels (the line `on: false`), `scene.setLook` with both opacities; prose says how to place an aid's switch (no `switchToggles`). `tests/readmeScaleAids.test.ts` marked block matches it character for character and its build test also checks `definition.displaySwitches` and `definition.look`. 2 tests pass. |
| Docs and CHANGELOG | `scale-aids.md`: title drops switchToggles; new section "switchToggles dropped before release (owner, 2026-12-06, T-522)" with both owner quotes; the switchToggles API section removed; Switch ids, Shape, check-shelf-split and as-built lines updated. `viewer-interface.md` §11: `switchToggles` table row removed; "As built" paragraph records the drop and reason and states aid switches are placed with `setSwitches`. CHANGELOG `## 0.15.0`: the T-512 Added line and the `PanelBlock`/`ControlFor` breaking entry removed; T-521 line no longer says the README panel uses the Menu; T-517 line rewritten for the new example. `releaseBreaks` passes in the full run. |
| Sizes measured; limits lowered; pins in sync | Engine `npm run measure:example` (and check:pack): **1,864,264 / 535,355** B (T-519 recorded 1,864,837 / 535,530 before T-520/T-521); limit 1,865,500 / 536,100 -> **1,865,000 / 535,900** (measured + runner ~190 raw / ~210 gzip + ~300 B, rounded up; gzip headroom over measure+runner 335 B), `ENGINE_LIMIT` and the `publicBuild.test.ts` pin moved together. api/index.html (`renderApiPage`): 224,868 / **49,440** B; gzip limit **49,900 kept** (only +0.9% over the measure, under the 2% doc-page margin, so not lowered). api/shelf.html (`renderShelfApiPage`): **39,390 / 8,096** B (T-520 recorded 41,003 / 8,337); limit 41,800 / 8,500 -> **40,200 / 8,300** (+2.1% / +2.5%). astraeus unpacked (`npm pack --dry-run --json --ignore-scripts` in dist): **9,507,375 B**; limit **9.6 MB kept** (+1%). No limit set below 0.14.6 (1,862,500 / 535,000; 48,800; 35,000 / 8,000; 9.5 MB), none of which is reachable. Each changed or kept limit's comment quotes the owner ("lower the size limits back where possible"). |
| Full `npm test`; catalogue browser step | `npm test`: 406 files passed, 6264 tests passed, 2 skipped. `npm run check:browser -- --tier quick --step catalogue`: exit 0, every quick step and catalogue pass (catalogue 9 s of 16 s); evidence `docs/evidence/browser-quick-20261206T093213Z`. |

### Tests removed or rewritten

- Deleted `packages/astraeus/tests/switchToggles.test.ts` (tests of the removed part).
- `packages/astraeus/tests/shelfInputTable.test.ts`: the six `switchToggles` rows and import removed, part count 10 -> 9 (file now identical to main/0.14.6).
- `packages/astraeus-site/tests/shelfCatalogue.test.ts`: `switchToggles` dropped from the expected list (identical to main).
- `packages/astraeus-site/tools/validate/journey-catalogue.mjs`: `checkSwitchToggles` and its map entries removed (identical to main); `driver.mjs`: the three catalogue switch-toggle helpers removed (identical to main).
- `packages/astraeus/tests/aidSwitchesMounted.test.ts`: rewritten as above (allowed: written in this release).
- `packages/astraeus/tests/readmeScaleAids.test.ts`: example block and build assertions follow the new README example.

### Commands run (repo root)

`npm run typecheck` clean; eslint (`node --require ./tools/lint/use-typescript6.cjs node_modules/eslint/bin/eslint.js`) on all 23 changed .ts/.tsx/.mjs files clean; `npx prettier --check` on them plus README, CHANGELOG, docs and the catalogue JSON clean (after `--write` on the two edited tests); `npm run api:lock`; `npm run api:errors`; `npx vitest run packages/astraeus/tests/aidSwitchesMounted.test.ts` (8 pass), `.../readmeScaleAids.test.ts` (2 pass); `node tools/check-shelf-split.mjs` default, `--import boundarySphere`, `--import distanceLine`: all ok; `npm run measure:example`; `npm run check:pack` (pass, engine 1,864,264 / 535,355 against the old limits); full `npm test` once (406 files, 6264 passed, 2 skipped, after the limits were lowered); the catalogue browser step once (pass). `check:pack` was not rerun after lowering the limits; the measured sizes sit under the new ones and the pin test passed in `npm test`.

### Files changed

Removed: `packages/astraeus/src/shelf/switchToggles/{factory.ts,View.tsx}`, `packages/astraeus/tests/switchToggles.test.ts`, `packages/astraeus-site/src/catalogue/examples/switchToggles.ts`. Back to main exactly: `src/app/{useShelf,useShelfLook}.ts`, `src/api/{errors,planViews,viewerParts}.ts`, `tests/shelfInputTable.test.ts`, site `data/shelf-catalogue.json`, `tests/shelfCatalogue.test.ts`, `tools/validate/{driver,journey-catalogue}.mjs`. Edited: `src/api/{index,planParts,assembleScene}.ts` (export, `checkSwitches` and its call removed), `src/app/shelfContract.ts` (`ShelfSwitches`, `ShelfRuntime.switches` removed; `button.place` kept), `src/app/App.tsx` (useShelf/shelfLook binding back to look-only), `src/app/displaySwitches.ts` (doc sentence naming switchToggles removed), `src/shelf/part.ts` (`PanelBlock`/`ControlFor` back to 0.14.6; `ScenePart` kept), `tests/{aidSwitchesMounted,readmeScaleAids}.test.ts`, `README.md`, `CHANGELOG.md`, `api-surface.lock.json`, `tools/check-shelf-split.mjs`, `tools/check-packs.mjs`, site `tools/validate/{engine-budget,load-budget}.mjs`, `tests/publicBuild.test.ts`, `docs/architecture/{scale-aids,viewer-interface}.md`, `.savepoint/Design.md`. Kept: `boundarySphere`, `distanceLine`, aid switches and looks, `button.place: "menu"`, the shared lazy stage, `KM_PER_PC`, the opening-clock fix.

### Limitations

- The owner has not looked at the aid rows in the Display panel on the review page (User Check). The :5641 review page still destructures `switchToggles` (undefined, unused), as the brief allowed; not edited.
- api/index.html gzip (49,900) and unpacked (9.6 MB) limits are unchanged: the drop left them under the margins the Done When rule requires.

## Drift Notes

Design.md O-112 paragraph drops switchToggles: done in this Task ("Viewer interface", O-112 sentence now says an aid switch is placed like any other with `setSwitches`; the dropped list names `switchToggles`, T-519, T-522). No other Design drift.
