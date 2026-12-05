---
id: O-106
title: Fixed-point scene controls for the clusters app
status: in_progress
depends_on: []
release: G-030
priority: high
rank: 1
lanes:
  - {key: looks, title: Looks and sliders}
  - {key: bar, title: Top bar}
  - {key: engine, title: Engine inside}
---

# O-106: Fixed-point scene controls for the clusters app

## Outcome

Six optional additions, each with a public name a host can adopt, released as 0.14.1:

1. **Size sliders for fixed-point scenes.** The Developer drawer's "Largest point (px)" and "Smallest point (px)" sliders show whenever the scene holds at least one fixed-point set (`addFixedPoints`), whatever else it holds. This makes the 0.14.0 CHANGELOG line (O-104 T-479) true. No new name.
2. **Picker display.** `PickerInput.display?: "auto" | "buttons" | "select"`; default `"auto"` is today's fit rule; `"select"` always draws the compact drop-down, `"buttons"` never collapses to it.
3. **Brightness look.** `pointBrightness`, a number from 0 to 2, default 1, scales every fixed-point set's brightness, glow layers included. It is a public look (`setLook`, `look`), has a page address key `pointbrightness`, and a "Point brightness" slider beside the size sliders in the drawer. Live, no rebuild.
3b. **Ready-made sliders block.** `lookSliders({ id, sliders? })`, a panel block (shelf part, like `explainer`) of live sliders bound to look settings. Without `sliders` it shows `pointMaxPx`, `pointMinPx` and `pointBrightness` with plain, dataset-free labels; each entry `{ look, label?, low?, high? }` may rename or re-range one, and each slider uses the look's own step (owner, I-221: "Keep as built (Recommended)", replacing the planned `min?, max?, step?`). The Hyades demo replaces its hand-built Sizes block with it.
4. **Views over fixed-point sets.** A view's `objects` (`setViews`) may name fixed-point set ids, listed or not; a view hides the sets it doesn't name, as it does bodies. A view with no `camera` leaves the camera where it is. README example: Main/All in the top bar beside a `display: "select"` picker, fitting at 375x667.
5. **Frame report.** `ViewerHandle.onFrameStats(fn)` returns a stop function; about once a second it calls `fn` with `FrameStatsReading { fps, frameMs, drawnFrames, skippedFrames }`. The React component takes the same as an `onFrameStats` prop (API-02). Counting runs only while a listener (or the Developer drawer's frame section) is active.
6. **Sky stars on first show.** `hyg-v42-naked-eye.json` is fetched only when the sky is first shown; a scene that never shows its sky never fetches it.

## Why

G-030: the clusters app's stage three needs these, through the public API only (clusters docs/astraeus-improvements.md entries 1 and 2, and the owner's brief).

## Success Conditions

1. Each item above behaves as stated, proven by tests on a synthetic fixed-points-only scene (ARCH-03), not only by Hyades.
2. Defaults unchanged: an app that uses none of the new names sees identical behaviour; existing tests keep their setup.
3. Each public name is in the API-surface lock, the README (tables and a short example where the item is used from code), the CHANGELOG under 0.14.1, and the API reference page.
4. The Hyades demo's Sizes panel is built from `lookSliders`, and the owner judges it on localhost:5490.
5. The engine's first download is measured; any cap raise is shown to the owner with numbers and needs their approval, keeping ≥300 B gzip headroom for the publish runner.
6. A Full Objective Check is CLEAR; then, with the owner's go-ahead, the work lands on main and 0.14.1 release prep is done (publish only on the owner's yes).

## Architectural Considerations

- Public API only for consumers; additions only (API-01 surface lock and CHANGELOG in the same change; API-04 names and early checks; API-05 `SceneError` codes; API-06 looks are public settings, address only overrides).
- Fixed-point view hiding goes through the existing hidden-set path in `src/app/sceneFrame.ts` (`hiddenOf`), so taps and labels follow it; new per-frame work is a named stage (CODE-02).
- Frame counting reuses `src/app/frameStats.ts` (STYLE-07); the handle reading is a presentation read, never State (ARCH-02).
- Two viewers on one page keep separate frame reports and sky loads (API-03).
- Builders of `src/app` or `src/api` changes also run the demo tests that import changed modules, `packages/astraeus/tests/apiImports.test.ts` and `packages/astraeus-site/tests/packageBoundaries.test.ts`.
- UI changes that the site browser driver relies on migrate the driver in the same Task (O-079 lesson).
- Guardrails: ARCH-01, ARCH-02, ARCH-03, API-01..07, CODE-02, TEST-01..04, STYLE-07, STYLE-10.

## Decisions

See G-030 Why (owner, 2026-12-05). Version 0.14.1. Plan page: https://claude.ai/artifact/Vz6KPzoopfF2pnaG576HTK

## Boundaries

**In scope:**
- The six items, the Hyades demo adopting `lookSliders`, docs, tests, the size measurement, the Full Check, landing on main, 0.14.1 prep.

**Out of scope:**
- Per-set look calls, a second bar picker, changes to the clusters repo, new demos, changed defaults, publishing without the owner's yes.
