---
id: T-521
title: Put a panel's button in the bar's Menu
objective: O-112
status: planned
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

Pending execution.

## Drift Notes

Design.md "Viewer interface" bar note gains the Menu placement.
