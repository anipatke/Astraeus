---
id: T-521
title: Put a panel's button in the bar's Menu
objective: O-112
status: in_progress
stage: audit
check_waiver: {task: T-521, reason: 'Owner said "Yes, in 0.15.0" (2026-12-06): standing orchestration rules waive the optional step check; the Full Objective re-check covers the whole diff.', actor: {role: owner, session: plan-g036-20261206}, recorded_at: '2026-12-06T09:03:54Z'}
depends_on: [{task: T-520, requires: clear}]
owner_validation: {required: false}
planned_by: {role: planner, session: plan-g036-20261206}
---

# Put a panel's button in the bar's Menu

## Outcome

Owner, 2026-12-06 ("also why isnt sizes sky and scale in the settings" -> "Yes, in 0.15.0"): a host can place a panel's button in the bar's Menu, a settings-style place, instead of on the bar: `panel({ id, button: { label, shortLabel?, place?: "bar" | "menu" }, ... })`, default `"bar"` (today). A `"menu"` panel's button is always a Menu item (at every width), opens the same panel in the same place, and the Menu button shows whenever any item lives there.

## User Check

The owner looks on the preview (the review page puts "Sizes, sky and scale" in the Menu) before publishing.

## Done When

- First read how the bar decides what goes in the Menu today (`shell/bar/useBarFit.ts`, `fitBar.ts`, `barItems.ts`, `Bar.tsx`) and reuse that path: a `"menu"` button is an item pinned to the Menu, not a second menu.
- Tests (red first): a `place: "menu"` panel's button is in the Menu and not the bar at 1280x720 and 375x667; opening it from the Menu opens the panel (and `onOpenChange`/`setOpen` behave as for a bar panel); the Menu button shows even when every bar item fits; default `"bar"` unchanged (existing bar/fit tests green, unchanged setups); bad `place` → `bad-part`.
- The browser driver (`packages/astraeus-site/tools/validate/driver.mjs`) and the catalogue journey handle a Menu panel if the catalogue example uses one (O-079 lesson); run `npm run check:browser -- --tier quick --step catalogue` once.
- README panel row and the "Scale aids" example use `place: "menu"` for the settings panel; CHANGELOG `## 0.15.0` Added line; API lock additions only (the widened button type); doc page limits (api/shelf.html 41,800 / 8,500; api/index.html gzip 49,900; engine 1,865,500 / 536,100) — if exceeded, stop and report numbers.

## Context Files

`packages/astraeus/src/shelf/panel/factory.ts`, `packages/astraeus/src/shell/bar/useBarFit.ts`, `packages/astraeus/src/shell/bar/fitBar.ts`, `packages/astraeus/src/shell/bar/barItems.ts`, `packages/astraeus/src/shell/bar/Bar.tsx`, `packages/astraeus/src/shell/bar/bar.css`, existing bar tests (`grep -rln "fitBar\|barItems\|Menu" packages/astraeus/tests`), `packages/astraeus-site/tools/validate/driver.mjs` (Menu helpers only), `packages/astraeus/README.md` (panel row and "Scale aids" only), `packages/astraeus/CHANGELOG.md` (top only), `docs/architecture/viewer-interface.md` (bar section only).

## Design References

`.savepoint/Design.md` under "Viewer interface".

## Guardrails

API-01..07, ARCH-02, TEST-01..04, STYLE-07, STYLE-10.

## Implementation Plan

Reuse the overflow path; one new optional field; tests; docs.

## Boundaries

No new bar area; no change for panels without `place`; no settings drawer.

## Technical Verification

Focused gates (typecheck, eslint via the use-typescript6 shim, prettier, vitest from the repo root on touched and covering tests + packages/astraeus-site/tests), full `npm test` once, check:pack, the catalogue browser step.

## Technical Evidence

Builder session 2026-12-06 (stage build -> test -> audit). Extra reads (outside Context Files): `packages/astraeus/src/shell/StoryButton.tsx`, `src/shell/useShelfPanels.tsx` (story button spec, where the panel's button reaches the bar), `src/app/shelfContract.ts` (`ShelfPanel.button` type), `tests/shelfBar.test.ts`, `tests/lifecycle.test.ts` (shelf parts case, to reuse its setup for a new case), `tests/shelfInputTable.test.ts`, `tests/readmeScaleAids.test.ts`, `packages/astraeus-site/tools/validate/load-budget.mjs` (doc page limits).

Design: reuse of the overflow path. `BarItem` gains `menuOnly?: true`; `storyItem(..., place)` sets it for `"menu"`; `fitBar` starts a `menuOnly` item in the menu (as a phone's engine items), no step moves it, `shorten` touches row items only (no change for existing items: none is in the menu when `shorten` runs), and the existing `menuHolds()` shows the menu button. `BarMenu` draws it under "This story" like an overflowed story button, with the same `onPress`. `panel` checks `button.place` (`"bar" | "menu"`, else `bad-part` naming `button.place`) and keeps it on the descriptor; `useShelfPanels` passes it to the story button spec; `barEntries` passes it to `storyItem`. No new bar area, no second menu.

| Done When | Evidence |
|---|---|
| Reuse the overflow path (no second menu) | `fitBar.ts` initial placement + `menuOnly`; `BarMenu.tsx` unchanged; `fitBar.test.ts` new describe 'a panel button placed "menu"' |
| Red first | Before the source change: `fitBar.test.ts` 2 failed (1280 case; wide/unmeasured case), `panelMenuPlace.test.ts` 7 of 8 failed, `lifecycle.test.ts -t "O-112 T-521"` 2 failed (both drivers: the button was on the row) |
| In the Menu, not the bar, at 1280x720 and 375x667 | `fitBar.test.ts` (1280 wide, 375 phone, widths 0 and 4000); `panelMenuPlace.test.ts` describe.each desktop 1280x720 / phone 375x667 (DOM: not in `.top-bar`, in `.bar-menu-story`) |
| Opening from the Menu opens the panel; onOpen/setOpen as for a bar panel | `panelMenuPlace.test.ts` (a press in the menu closes the menu and opens the left panel); `lifecycle.test.ts` new case 'a panel placed "menu" (O-112 T-521)' on the mount and React drivers: the menu press is heard once by `onOpen`, `setOpen(false/true)` works silently |
| Menu button shows when every bar item fits | `fitBar.test.ts` 1280 case (`menuButton` true, rest of row full, `fits`); `panelMenuPlace.test.ts` (menu button present on a 1244 px row) |
| Default `"bar"` unchanged | existing `fitBar`, `shelfBar`, `pickerDisplay`, `interfaceHeaders`, `barDom` tests green with unchanged setups; `panelMenuPlace.test.ts` '"bar" stays the default' (no menu button, both buttons on the row); `storyItem` without a place has no `menuOnly` |
| Bad place -> bad-part | `panelMenuPlace.test.ts` "a bad place" ("side", "", 1, null -> `bad-part` naming `button.place`; a lawful place kept on the descriptor) |
| Browser driver / catalogue journey | The catalogue examples use no Menu panel (unchanged) and the driver's `reveal` already opens the menu for a hidden control, so no driver change. `npm run check:browser -- --tier quick --step catalogue`: all 8 steps exit 0, 0 error lines, total 130 s (evidence `docs/evidence/browser-quick-20261206T091018Z`) |
| README panel row + "Scale aids" example `place: "menu"` | README `scene.addParts` row and the Scale aids example (+ prose "its button in the bar's Menu"); `readmeScaleAids.test.ts` README block kept in sync (passes) |
| CHANGELOG `## 0.15.0` Added line | Added (O-112 T-521) line; also a "Breaking changes in 0.15.0" entry for the widened `PanelInput.button`, required by `releaseBreaks.test.ts` (API-01), following the `addParts` widening precedent |
| API lock additions only | `npm run api:lock`: one signature widened (`PanelInput.button` gains `readonly place?: "bar" \| "menu"`), nothing removed; `apiTypeLint` green |
| Size limits | `npm run check:pack`: engine 1,865,115 B raw (limit 1,865,500), 535,610 B gzip (limit 536,100). `npm run check:public-build`: api/index.html gzip 49,495 (limit 49,900); api/shelf.html 41,466 raw / 8,466 gzip (limits 41,800 / 8,500). No limit changed |

Commands and results:

- `npm run typecheck`: pass.
- `node --require ./tools/lint/use-typescript6.cjs node_modules/eslint/bin/eslint.js` on the 11 changed/added .ts/.tsx files: clean. `npx prettier --check` on them plus README, CHANGELOG, viewer-interface.md, api-surface.lock.json: clean (fitBar.test.ts formatted with --write; additions only).
- `npx vitest run` (repo root) packages/astraeus/tests/{fitBar,panelMenuPlace,lifecycle,shelfBar,shelfInputTable,pickerDisplay,interfaceHeaders,readmeScaleAids,barDom}.test.ts packages/astraeus-site/tests: 56 files, 764 tests; 1 failure first (`releaseBreaks`: `PanelInput.button` unnamed), fixed by the Breaking changes entry; rerun green.
- Full `npm test` once: 407 files, 6279 passed, 2 skipped, 1 failed (`shelfParts.test.ts` asserts the factory's "give button as { label, shortLabel? }" message, which I had widened). The message was restored to its exact old text (existing test unchanged); `shelfParts.test.ts` + `panelMenuPlace.test.ts` rerun: 18 passed. The full suite was not rerun after that one-string fix.
- `npm run check:pack`: pass. `npm run check:public-build`: pass. Browser catalogue step: pass.

Files changed: `packages/astraeus/src/shell/bar/barItems.ts`, `src/shell/bar/fitBar.ts`, `src/shell/bar/barEntries.tsx`, `src/shell/StoryButton.tsx`, `src/shell/useShelfPanels.tsx`, `src/app/shelfContract.ts`, `src/shelf/panel/factory.ts`, `api-surface.lock.json`, `README.md`, `CHANGELOG.md`; tests `tests/fitBar.test.ts` (new describe), `tests/lifecycle.test.ts` (new case, existing setup reused), `tests/panelMenuPlace.test.ts` (new), `tests/readmeScaleAids.test.ts` (README block in sync); `docs/architecture/viewer-interface.md` section 4 (story row and fit-rule start).

Limitations: the `bad-part` message for a missing `button` still reads "give button as { label, shortLabel? }" (kept so the existing `shelfParts` test stays unchanged); `place` is named by its own message. The review page that shows "Sizes, sky and scale" is not in this repo, so the owner's preview look at it is for the coordinator/owner. Headroom is now small: engine gzip 490 B, shelf page gzip 34 B.

## Drift Notes

Design.md "Viewer interface" bar note gains the Menu placement.

Builder: `docs/architecture/viewer-interface.md` section 4 is updated (story row "May live" and the fit rule's start). Design.md "Viewer interface" bar note still needs the Menu placement (`button.place: "menu"`: a story item pinned to the menu; the menu button shows while it holds one) at Design reconciliation.
