---
id: T-491
title: Ready-made sliders panel, used by the Hyades demo
objective: O-106
status: done
check_waiver: {task: T-491, reason: 'Owner said "Orchestrate 0106" (2026-12-05): standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: orchestrate-o106-20261205}, recorded_at: '2026-12-05T08:36:16Z'}
depends_on: [{task: T-486, requires: clear}]
lane: looks
owner_validation: {required: true, accepted_check: C-234, accepted_by: {role: owner, session: orchestrate-o106-20261205}}
planned_by: {role: planner, session: plan-g030-20261205}
---

# Ready-made sliders panel, used by the Hyades demo

## Outcome

A new panel block `lookSliders({ id, sliders? })` (a shelf part like `explainer`, placed in a `panel`) draws live sliders bound to numeric looks. Without `sliders` it shows `pointMaxPx`, `pointMinPx` and `pointBrightness` with plain labels ("Largest point", "Smallest point", "Point brightness"). Each entry `{ look, label?, low?, high? }` may rename or re-range one slider; each slider keeps the look's own step. A move calls the same path as `setLook`, live, no rebuild. The Hyades demo's Sizes panel is rebuilt from it ("Brightest star size", "Faintest star size", and now brightness), removing the hand-built `customBlock` sliders.

## User Check

On localhost:5490 (`npm run preview:owner`), open the Hyades demo, press Sizes: three sliders, each changes the stars at once; check at phone size (375x667) and desktop that nothing overlaps.

## Done When

- One table test: default block, renamed entries, re-ranged entries; a look that is not a numeric look, or low at or above high, throws a `SceneError` at the call (API-04, API-05).
- A slider move changes `handle.look` and the drawn size/brightness; a `setLook` from code moves the slider (both directions).
- Labels contain no dataset words (ARCH-01); styling uses the viewer's tokens under the part's own class (API-03 CSS scan).
- The Hyades demo uses `lookSliders`; its `sizeControls.ts` shrinks to labels and ranges (or is removed), and its tests follow without changing existing fixtures' setup.
- Docs: README shelf parts section, CHANGELOG, surface lock, API reference. If `packages/astraeus-site/tools/validate/driver.mjs` reads the Hyades Sizes panel, it follows in this Task.
- Owner look recorded.

## Context Files

`packages/astraeus/src/shelf/explainer/factory.ts`, `packages/astraeus/src/shelf/explainer/View.tsx`, `packages/astraeus/src/shelf/part.ts`, `packages/astraeus/src/api/index.ts` (shelf exports), `packages/astraeus/src/api/look.ts`, `packages/astraeus-demo-hyades/src/experiences/hyades/sizeControls.ts`, `packages/astraeus-demo-hyades/src/experiences/hyades/hyadesBar.ts`, `packages/astraeus/README.md` (shelf parts heading), `packages/astraeus/CHANGELOG.md` (top section only).

## Design References

`.savepoint/Design.md` under Interfaces and Data Flow (shelf parts and looks only).

## Guardrails

ARCH-01, ARCH-03, API-01, API-02, API-03, API-04, API-05, API-06, TEST-01..04, STYLE-07.

## Implementation Plan

1. Add the factory, its input check and its view in a new `src/shelf/lookSliders/` folder, following `explainer`.
2. Bind each slider to the viewer's live look (read and write) through the existing look path.
3. Export from the front door; regenerate the lock.
4. Move the Hyades Sizes panel onto it; keep the demo a public-API consumer.
5. Tests, docs, then owner look.

## Boundaries

Only numeric looks; no new look settings; no other demo changes.

## Technical Verification

Focused gates during the build: typecheck, eslint and prettier on changed files, vitest on added/changed and covering tests, plus any `grep -rl "<changed module>" packages/*/tests` hits, `packages/astraeus/tests/apiImports.test.ts` and `packages/astraeus-site/tests/packageBoundaries.test.ts`. The full gate runs once per wave and at the Full Objective Check (`docs/agents/verification.md`); evaluated under `agent-skills/references/check-method.md`.

## Technical Evidence

Stage `audit` (ready for the Full Objective Check; optional Task Check waived). Per criterion:

- Table test: `packages/astraeus/tests/lookSliders.test.ts` (12 rows: default block, renamed, re-ranged, non-numeric look, unknown look, min above max, range outside the look's own, missing label, blank label, zero step, duplicate look, empty list), plus rows for the part in `shelfInputTable.test.ts`. Passes. Bad inputs throw `SceneError` code `bad-part` at the call.
- Move changes `handle.look` and `setLook` moves the slider: live-viewer case in the same file (mount, open panel, input event, `look.pointMaxPx` 9.5; `setLook({pointBrightness: 1.5})` moves the slider and its value text). Passes. The drawn size/brightness follows because the move goes through `applyLook`, the path `setLook` and the drawer share; the scene component is a stand-in in the test, so the drawn pixels are not observed here.
- Labels carry no dataset words; styling is `.astraeus-shell .shelf-look-slider*` on `--astraeus-*` tokens in `shelf/lookSliders/part.css` (the API-03 CSS scan test is in the apiRules run below: passes).
- Hyades demo: `sizeControls.ts` now holds the type, defaults, ranges and `sizeBlock = lookSliders({...})` (three sliders: "Brightest star size" 4-16 step 0.5, "Faintest star size" 0.5-4 step 0.25, "Star brightness"); `fillSizeControls`, `onSizeChange` and the `customBlock` are gone; `main.tsx` no longer calls `onSizeChange`. `hyadesSizesAndEarth.test.ts`: the two tests of the removed DOM filler were replaced by one test of the block's labels/ranges and the tail of the carry test (which mounted the filler) was dropped; no fixture setup changed. `hyadesBar.test.ts` unchanged and passes. `packages/astraeus-site/tools/validate/driver.mjs` does not read the Hyades Sizes panel: no change.
- Docs: README (shelf row of "Sky, camera, looks and views" and the `bad-part` row), CHANGELOG 0.14.1 (Added and Breaking changes entries), `api:lock` regenerated, API reference/shelf page generated from the doc comments; catalogue entry (`data/shelf-catalogue.json`), example (`src/catalogue/examples/lookSliders.ts`), journey words (`journey-catalogue.mjs`), load-budget file list (`lookSliders.js` on components.html).
- Owner look: not recorded (coordinator).

Commands run (repo root): `npm run typecheck` pass; prettier `--check` on changed files pass; eslint (`node --require ./tools/lint/use-typescript6.cjs node_modules/eslint/bin/eslint.js <changed ts/tsx>`) clean; `npm run api:lock`; vitest on 32 covering files found by grep (shelfContract/useShelf/DeveloperDrawer/look/shelf part/sizeControls importers) plus lookSliders, pointBrightness, lifecycle, twoViewers, apiImports: 499 + 183 pass; site tests packageBoundaries, apiSurface, apiReference, allowlistGrowth, releaseBreaks, shelfCatalogue: pass; apiRules: ONE FAILURE, see below.

Resolved (coordinator, following owner's O-081 low/high choice): the public input uses `low`/`high` (existing `low`/`high` unitless entries cover them) and has no `step`; each slider uses the look's own step. `apiRules`, `allowlistGrowth`, `apiSurface`, `apiReference` (api/shelf.html within its limit), `releaseBreaks`, `shelfCatalogue`, packageBoundaries, apiImports, lookSliders, shelfInputTable and all Hyades demo tests pass (272 tests); typecheck, prettier and eslint clean; `api:lock` rerun.

Files read beyond Context Files (reason): `app/shelfContract.ts`, `app/useShelf.ts`, `app/App.tsx` (bind the viewer's live looks to the view), `app/liveLook.ts`, `app/look.ts` (LOOK_FIELDS ranges), `app/DeveloperDrawer.tsx` (Points fold, shared steps), `tests/shelfInputTable.test.ts`, `site/tests/shelfCatalogue.test.ts`, `site/tools/validate/journey-catalogue.mjs` and `load-budget.mjs` (every `@shelf` part needs rows, entry, example), `tools/api-rules.mjs` (unit rule).

Not verified: browser look and phone/desktop overlap (owner look); engine and components-page download caps (`npm run measure:example`, load-budget run) not run; the journey-catalogue browser step not run; full gate not run.

## Drift Notes

- Design: the shelf runtime (`ShelfRuntime`) gains an optional `look` (`ShelfLook`: read, set, subscribe) fed by `app/useShelfLook.ts`; App binds it each render and announces from the effect that already follows the look state. Deferred to the integration Task's Design.md reconciliation: Interfaces and Data Flow (shelf parts and looks): a block view may now read and set the viewer's looks.
- `api/shelf.html` was 958 B over its 35,000 B raw limit with the part's full docs; trimmed doc comments (no `@example`, no exported control type; `handle.part(lookSliders)` gives `{}`) to fit. The page now sits just under the limit (about 34.99 KB); the next shelf part needs an owner-approved raise.
- Public input is `low`/`high` with no `step` (coordinator, following owner's O-081 low/high choice; avoids new unitless entries). The Hyades size slider steps were 0.5 and 0.25 and are now the look's own 0.25 for both.
- The Hyades Main/All reopen now also carries `pointBrightness` (`pointSizesOf`, optional field; new test case).
- `shelfInputTable.test.ts` (`expect(parts.length).toBe(8)` to 9) and `shelfCatalogue.test.ts` (the `@shelf` name list) each gained the new part: an expected-list change, no fixture setup touched.

Coordinator, 2026-12-05: lookDrift full-gate failure (typed 44px fallback in shelf/lookSliders/part.css) fixed to `var(--astraeus-hit)`; full gate otherwise green (lint 0, typecheck 0, 383/384 files passed before the fix; lookDrift 13/13 after). Owner look on localhost:5490 (Hyades Sizes panel, three sliders live, brightness kept across Main/All): "Looks good, carry on (Recommended)". Acceptance is recorded against the Full Objective Check id (owner_validation).

Coordinator, 2026-12-05T10:07:44Z: owner accepted against C-234 and approved the merge ("Accept, merge and push (Recommended)"). Marked done under the standing orchestration rule.
