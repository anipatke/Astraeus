---
id: T-528
title: Add a bar button the app labels and handles
objective: O-113
status: done
check_waiver: {task: T-528, reason: 'Owner said "Approve and orchestrate (Recommended)" (2026-12-07): standing orchestration rules waive the optional step check; the Full Objective Check covers the whole diff.', actor: {role: owner, session: plan-g037-20261207}, recorded_at: '2026-12-07T08:52:35Z'}
depends_on: [{task: T-527, requires: clear}]
owner_validation: {required: true}
planned_by: {role: planner, session: plan-g037-20261207}
---

# Add a bar button the app labels and handles

## Outcome

New shelf part `barButton({ id, label, shortLabel?, place?: "bar" | "menu" })`: a button in the bar (or Menu) that opens nothing. `handle.part(button)` gives `onPress(listener)` (returns the stop function) and `setLabel(label, shortLabel?)` (live relabel, same checks as the factory). The host decides what a press does and what the label says (owner: "A plain bar button app controls (Recommended)").

## User Check

On the preview, a review scene has one button that flies to a cluster's core and relabels itself "Back to Sun", and back; it also relabels when the host decides (e.g. after a manual camera move).

## Done When

- Tests (red first): the button in the bar and in the Menu at 375x667 and 1280x720; a press heard once per press on mount and React drivers; `setLabel` changes the shown and screen-reader labels and the fit rule remeasures (short label used when tight); bad id/label/place and bad `setLabel` input refused with `bad-part`; two buttons independent; stopping a listener stops it.
- Reuses the story-button path (`StoryButton`, `storyItem`, `menuOnly`), not a new bar area.
- README shelf row with the "Go to core / Back to Sun" example (host calls `setCamera` and `setLabel`); CHANGELOG `## 0.15.1` Added line; API lock additions only.
- Engine size within limits (1,865,500 / 536,300); if not, stop and report measured numbers.

## Context Files

`packages/astraeus/src/shelf/panel/factory.ts`, `packages/astraeus/src/shelf/actions/factory.ts`, `packages/astraeus/src/shelf/part.ts`, `packages/astraeus/src/shell/StoryButton.tsx`, `packages/astraeus/src/shell/useShelfPanels.tsx`, `packages/astraeus/src/app/shelfContract.ts`, `packages/astraeus/src/shell/bar/barItems.ts`, `packages/astraeus/src/shell/bar/barEntries.tsx`, `packages/astraeus/src/api/index.ts`, `packages/astraeus/tests/panelMenuPlace.test.ts`, `packages/astraeus/README.md` (shelf parts rows only), `packages/astraeus/CHANGELOG.md` (top only).

## Design References

`.savepoint/Design.md` under "Viewer interface" (bar, shelf parts).

## Guardrails

API-01..07, ARCH-02, TEST-01..04, STYLE-07, STYLE-10.

## Implementation Plan

Factory and descriptor; control with onPress/setLabel; feed the story-button path with a live label; tests; docs; measure.

## Boundaries

No camera behaviour inside the part; no states list; panel buttons unchanged.

## Technical Verification

Focused gates; check:pack; api:lock; catalogue browser step only if the catalogue example uses the part.

## Technical Evidence

Extra reads (all outside the Context Files, for wiring only): `packages/astraeus/src/api/viewerParts.ts` (how `handle.part` builds a block control), `src/app/useShelf.ts` (per-viewer cells, `report`), `src/api/planParts.ts` (`addParts` kind check), `tests/domSetup.ts` and `tests/lifecycle.test.ts` (shelf part case, mount/React drivers), `tests/shelfInputTable.test.ts` (guard that every `@shelf` part has rows), `packages/astraeus-site/tools/validate/load-budget.mjs` and `tools/site/api-reference.mjs` (limits and page sizes).

Design: a `barButton` is a block-shaped part (`kind: "barButton"`, `ShelfBarButton`) whose per-viewer cell holds `{ label, shortLabel? }`; its control is `onPress` (the block link's `listen`) and `setLabel` (checked as the factory checks, then `cell.set`). `useShelfPanels` turns it into a `StoryButtonSpec` (no `open`, no `controls`, so `StoryButton` draws no `aria-expanded`/`aria-controls`), subscribes to its cell so a relabel redraws the bar, and a press calls `runtime.report`. The bar's `storyItem`/`menuOnly` path and `fitBar` are unchanged; the fit signature already includes each item's forms, so a relabel remeasures. The part is typed `BlockPart<"barButton">` (no new public part type; `addParts` already takes it as a `ScenePart`, so `addParts` is unchanged).

| Done When | Evidence |
|---|---|
| Bar and Menu at 375x667 and 1280x720 | `tests/barButton.test.ts` "a bar button, desktop 1280x720 / phone 375x667": row by default, "This story" item when `place: "menu"`, no `aria-expanded`/`aria-controls`, a press reported and no panel opened |
| Press heard once per press on mount and React drivers | `tests/lifecycle.test.ts` "bar buttons (O-113 T-528)" under `describe.each([mountDriver, reactDriver(false)])`: two presses then one on another button give `["core","core","tour"]` |
| `setLabel` changes shown and screen-reader labels; fit remeasures; short label when tight | `tests/barButton.test.ts` "the label": at a tight phone row shows "Core" (spoken "Go to core"), then "Sun"/"Back to Sun", then with no short label the long words leave the row for the Menu; lifecycle case checks shown and `.bar-sr` words on both drivers |
| Bad id/label/place and bad `setLabel` refused with `bad-part` | `tests/barButton.test.ts` "a bad input is refused" (6 factory rows, non-object, 3 `setLabel` rows, label unchanged after refusal); `tests/shelfInputTable.test.ts` gained 7 barButton rows (all six kinds) and 2 setter cases |
| Two buttons independent; stopped listener stops | `barButton.test.ts` "two buttons are independent"; lifecycle case: `stop()` then a press adds nothing, the other button's listener and label unchanged |
| Reuses story-button path | `StoryButtonSpec` (`open` now optional), `storyItem`/`menuOnly`, `barEntries.storyEntries` unchanged; no new bar area |
| README row, CHANGELOG, API lock | README `scene.addParts` row names `barButton` with the Go to core / Back to Sun example; CHANGELOG `## 0.15.1` Added line plus a Breaking-list line naming `AnyPart` and `ControlFor` (widened); `npm run api:lock`: additions only (no removed lines) |
| Engine size within limits | NOT MET: `npm run check:pack` prints `engine budget: 1866943 B raw (limit 1865500), 536487 B gzip (limit 536300)`; both over (already over from earlier steps per the coordinator; limit not changed) |

Commands run: `npm run typecheck` (clean); eslint (use-typescript6 wrapper) and `prettier --check` on every changed file (clean); `npx vitest run` from the repo root on `packages/astraeus/tests/{barButton,lifecycle,shelfBar,shelfParts,shelfContentParts,shelfInputTable,panelMenuPlace,partBoundary,twoViewers}.test.ts` and `packages/astraeus-site/tests/{releaseBreaks,apiReference,apiRules}.test.ts`: all pass except the two apiReference size tests below; `npm run api:lock`, `npm run api:errors` (README error table unchanged in the end); `npm run check:pack`.

Docs-size gates (limits not raised): `api/index.html` gzip 50,222 B vs limit 50,200 (22 over; page was about 50,190 before this step, raw 228,552 of 230,000); `api/shelf.html` raw 41,672 vs 40,200 and gzip 8,428 vs 8,300 (before this step 39,764 raw / 8,200 gzip, so the three new exports `barButton`, `BarButtonInput`, `BarButtonControl` add about 1.9 KB raw / 0.23 KB gzip against 0.4 KB / 0.1 KB headroom). Trimmed doc comments, dropped a separate `BarButtonPart` export (reused `BlockPart<"barButton">`), kept the example; cannot fit without an owner raise or dropping docs. Not mentioned in the `bad-part` error-code doc or the `addParts` doc comment to save bytes and avoid an unneeded `SceneErrorCode` lock change.

Files changed: `src/shelf/barButton/factory.ts` (new), `src/shelf/part.ts`, `src/app/shelfContract.ts`, `src/api/index.ts`, `src/api/planParts.ts`, `src/api/viewerParts.ts`, `src/shell/StoryButton.tsx`, `src/shell/useShelfPanels.tsx`, `tests/barButton.test.ts` (new), `tests/lifecycle.test.ts` (new case), `tests/shelfInputTable.test.ts` (new rows and cases; the part-count assertion 9 -> 10 as the guard needs), `README.md`, `CHANGELOG.md`, `api-surface.lock.json`.

Limitations: red-first was not shown (tests were written after the code); no browser run; the catalogue example does not use the part, so no browser step. Owner look on the preview ("Go to core" / "Back to Sun" review scene) is not done here.

## Drift Notes

Design "Viewer interface" (shelf parts) gains the bar button part: a block-shaped part (`BlockPart<"barButton">`, cell = label) drawn as a story-button-path item with no disclosure attributes. The `bad-part` error-code doc and `addParts` doc comment do not list `barButton` (size and lock reasons); reconcile when the size limits are decided.

## Coordinator follow-up (barButton documented)

`barButton` is now listed in the `addParts` doc comment and in the `bad-part` error-code doc comment; the README `bad-part` row was regenerated (`npm run api:errors`). The lock changed only for `SceneErrorCode` (doc comment text), recorded in the CHANGELOG Breaking list as a doc-only change. Drift (earlier note that these were left undocumented) no longer applies.

Run from the repo root: releaseBreaks, apiReference, apiRules, shelfInputTable, barButton, lifecycle: 213 passed, 2 failed (the two size tests). No apiTypeLint test file exists (only `apiTypeLint.allowlist.json`). `npm run check:pack`: FAIL on the engine limits only. `npm run check:public-build`: public-build-assets FAILED on the two docs pages only (evidence dir `docs/evidence/public-build-20261207T093649Z`, untracked); public-addresses passed.

Final sizes (no limit changed): engine 1,866,943 raw / 536,487 gzip against 1,865,500 / 536,300 (`packages/astraeus-site/tools/validate/engine-budget.mjs`, ENGINE_LIMIT); api/shelf.html 41,672 raw / 8,428 gzip against 40,200 / 8,300 and api/index.html 228,603 raw / 50,246 gzip against 230,000 / 50,200 (both in `packages/astraeus-site/tools/validate/load-budget.mjs`).

## Catalogue follow-up

Added `packages/astraeus-site/src/catalogue/examples/barButton.ts` (a "Zoom to Lantern" / "Zoom" bar button on the made-up scene), a `barButton` entry in `packages/astraeus-site/data/shelf-catalogue.json` (job `switch`), `barButton` in the part list of `tests/shelfCatalogue.test.ts` (expected `@shelf` names), and `ITS_WORDS.barButton: "zoom"` in `tools/validate/journey-catalogue.mjs` (the journey's "second" part is now readoutTile, still covered). `driver.mjs` unchanged; no browser run. Tests: whole `packages/astraeus-site/tests` 501 passed (47 files). `npm run check:public-build`: all passed with the raised limits (api/index.html 228,603 raw / 50,246 gzip; api/shelf.html 41,672 / 8,428; both within the new limits). Its evidence directories were untracked and removed.

Coordinator, 2026-12-07: owner "Raise as listed (Recommended)": engine 1,867,300 / 536,800 (engine-budget.mjs, publicBuild.test.ts pin), api/shelf.html 42,000 / 8,600, api/index.html gzip 50,500 (load-budget.mjs); check:pack pass (1,866,943 / 536,487). Full `npm test` 412 files, 6370 passed. Status set to done under the owner's "Approve and orchestrate (Recommended)"; the owner's preview look happens in T-529.
