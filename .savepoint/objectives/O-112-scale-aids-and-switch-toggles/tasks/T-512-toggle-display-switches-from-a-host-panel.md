---
id: T-512
title: Toggle display switches from a host panel
objective: O-112
status: done
check_waiver: {task: T-512, reason: 'Owner said "Yes, build it as recommended (Recommended)" for 0.15.0 (2026-12-06), running O-112 like O-111: standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: plan-g036-20261206}, recorded_at: '2026-12-06T04:03:45Z'}
depends_on: [{task: T-511, requires: clear}]
owner_validation: {required: false}
planned_by: {role: planner, session: plan-g036-20261206}
---

# Toggle display switches from a host panel

## Outcome

scale-aids.md "switchToggles": the `switchToggles` block, `ShelfRuntime.switches`, App binding, `checkSwitches` at build, rows reusing `switch-panel-row ui-row`, marker `shelf-switch-toggles`, exported from `astraeus`, check-shelf-split entry.

## User Check

None.

## Done When

- New `tests/switchToggles.test.ts`: a press sets the switch (handle.switches reads it, onChange hears it as visitor/host per existing rules); `handle.setSwitch` moves the toggle (aria-pressed); a toggle for a switch not placed with `setSwitches` throws `bad-part` naming the toggle at build; unknown id / empty / repeat refused at the call; a placed switch with nothing to show draws no row. Works for existing switches too (e.g. `labels`).
- `shelfInputTable.test.ts` row; `node tools/check-shelf-split.mjs --import switchToggles` passes (record).
- CHANGELOG Added line; API lock additions only.

## Context Files

`docs/architecture/scale-aids.md` (the sections named in Outcome — the contract and file:line pointers), `packages/astraeus/src/shelf/lookSliders/factory.ts`, `packages/astraeus/src/shelf/lookSliders/View.tsx`, `packages/astraeus/src/shelf/part.ts`, `packages/astraeus/src/app/shelfContract.ts`, `packages/astraeus/src/app/useShelfLook.ts`, `packages/astraeus/src/app/useShelf.ts`, `packages/astraeus/src/app/App.tsx` (shelf binding only), `packages/astraeus/src/api/planParts.ts`, `packages/astraeus/src/api/index.ts`, `packages/astraeus/src/shell/DisplaySwitches.tsx` (row classes only), `tools/check-shelf-split.mjs`, `packages/astraeus/CHANGELOG.md` (top only).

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

Extra reads (all small, to wire the part): `packages/astraeus/src/api/planViews.ts` (placed switches for the build check), `packages/astraeus/src/api/switches.ts` (switch ids), `packages/astraeus/src/app/displaySwitches.ts` (`hostReachable`, labels), `packages/astraeus/src/app/liveLook.ts` (`presentationOf`), `packages/astraeus/tests/lookSliders.test.ts` and `shelfInputTable.test.ts` (test pattern), `packages/astraeus-site/tests/shelfCatalogue.test.ts`, `data/shelf-catalogue.json`, `tools/validate/{journey-catalogue,load-budget}.mjs` (site catalogue gate required an entry per `@shelf` part).

| Done When | Evidence |
|---|---|
| A press sets the switch (`handle.switches`, onChange as visitor); `setSwitch` moves the toggle; host origin heard | `tests/switchToggles.test.ts` "a press sets the switch and is heard; setSwitch from code moves the toggle" (uses `labels`, placed `"developer"` with a label, so it also proves an existing switch and the setSwitches label default) |
| Toggle for a switch not placed throws `bad-part` naming the toggle at build | same file "a switch the scene did not place is refused at build, naming the toggle" |
| Unknown id / empty / repeat / blank label refused at the call | same file "switchToggles input" (4 rows) plus a keeps-order row |
| A placed switch with nothing to show draws no row | same file "a placed switch with nothing to show draws no row" (floorGrid, no aid in scene) |
| `shelfInputTable.test.ts` row; check-shelf-split passes | six `switchToggles` rows added (part count 9 -> 10); `node tools/check-shelf-split.mjs --import switchToggles` -> "ok, no other part's marker class" (emitted 2,244,340 B raw, 767,537 B gzip) |
| CHANGELOG Added line; API lock additions only | `packages/astraeus/CHANGELOG.md` 0.15.0 Added line plus Breaking list entry (PanelBlock, ControlFor, SceneErrorCode doc, same form as 0.14.1 lookSliders); `npm run api:lock` diff: new `switchToggles`, `SwitchTogglesInput`, `SwitchToggleInput`, and widened `PanelBlock`/`ControlFor`/`SceneErrorCode` signatures only |

Commands run: `npm run typecheck` (clean); eslint (typescript6 shim) on all changed .ts/.tsx/.mjs files (clean); `npx prettier --check` on them, CHANGELOG and catalogue JSON (clean); `npm run api:lock`; `npm run api:errors` (README error table); `npx vitest run packages/astraeus/tests packages/astraeus-site/tests` (356 files: 355 pass; 5412 tests pass, 2 fail, see below); `node tools/check-shelf-split.mjs --import switchToggles`; `npm run measure:example` before and after.

Bytes (`npm run measure:example`, first-open total): before 1,863,483 raw / 535,004 gzip; after 1,864,334 raw / 535,239 gzip; delta +851 raw / +235 gzip (engine gzip cap 535,000 was already exceeded before this Task, by 4).

Known cap failures (accepted per brief, caps not raised): `apiReference.test.ts` "api/index.html" page gzip 49,386 vs cap 48,800; and "api/shelf.html" raw 36,952 vs cap 35,000 (new from the added catalogue entry and its example; raise needs an owner decision). I did not measure the shelf.html size before this Task.

Files changed: `packages/astraeus/src/shelf/switchToggles/{factory.ts,View.tsx}` (new); `src/app/{shelfContract,useShelfLook,useShelf,App}.ts(x)`; `src/api/{planParts,planViews,assembleScene,index,errors,viewerParts}.ts`; `src/shelf/part.ts`; `tests/switchToggles.test.ts` (new); `tests/shelfInputTable.test.ts`; `api-surface.lock.json`; `CHANGELOG.md`; `README.md` (error table, generated); `tools/check-shelf-split.mjs` (MARKERS entry and calls entry); site: `data/shelf-catalogue.json`, `src/catalogue/examples/switchToggles.ts` (new), `tests/shelfCatalogue.test.ts` (expected part list gained `switchToggles`), `tools/validate/journey-catalogue.mjs` and `load-budget.mjs` (map and chunk entries).

Limitations: browser scripts (`journey-catalogue.mjs`) edited but not run (no browser runs allowed); no new CSS file; owner has not looked at the toggle on screen. Deviation from the note: `ShelfRuntime.switches` also has `labelOf(id)` (the setSwitches label default needs it) and `read()` returns a cached object until a switch changes (needed by `useSyncExternalStore`); `useShelfLook` now returns `switches` too, and its change key covers both looks and switches.

## Drift Notes

Design reconciliation (scale-aids.md, switchToggles): `ShelfRuntime.switches` is `{ read, labelOf, set, subscribe }` (the note lists read/set/subscribe); `PartPlan.checkSwitches(placed)` is fed by a new `ViewPlan.placedSwitches()`; the site shelf catalogue (entry, example, journey maps, load-budget chunk) needed a `switchToggles` entry, not named in the note. The shelf.html page is over its 35,000 raw cap (36,952) pending an owner decision.

Coordinator, 2026-12-06: full gate (after the coordinator repair noted in T-517) lint 0, typecheck 0, npm test 406 files / 6,318 tests twice. Design reconciled ("Viewer interface", docs/architecture/scale-aids.md as built). Marked done under the standing orchestration rule (owner: "Yes, build it as recommended (Recommended)").
