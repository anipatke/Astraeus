---
id: O-113
title: Aid labels on screen, bar options and bar buttons
status: in_progress
depends_on: []
release: G-037
priority: critical
rank: 1
---

# O-113: Aid labels on screen, bar options and bar buttons

## Outcome

1. **Aid labels stay on screen (default, all apps).** An aid's ring label (boundarySphere, and any aid label placed on a ring) stands at its fixed ring point while that point is on screen (today); when the point would put the label off screen, the label moves to the on-screen point of the ring nearest the screen centre. No new option. Desktop opening views unchanged.
2. **Phone Menu display panel clear of the drawer handle.** At 375x667, the Display switch panel opened inside the Menu never covers the drawer's "Hide controls" handle; the handle stays tappable.
3. **Distance helpers public.** `KM_PER_LY` exported beside `KM_PER_PC`; `formatDistance(km, units: "ly" | "pc")` exported (the text aids show, e.g. "33 light-years").
4. **Bar options.** `mount(el, scene, { bar: { hide: ["info", "picker"] } })` and the same prop on `AstraeusScene`: hides the bar's Info button and/or the "Select object" picker. Unknown names refused (named error, listing the known names), as `developerTools.hide`. Absent: today.
5. **Bar buttons a host controls.** New shelf part `barButton({ id, label, shortLabel?, place?: "bar" | "menu" })`: a button in the bar (or Menu) that opens nothing. `handle.part(button)` gives `onPress(listener)` (returns stop) and `setLabel(label, shortLabel?)` (live relabel, same checks as the factory). The host decides what a press does (e.g. `setCamera`) and what the label says.

## Why

G-037; the clusters app's 2026-12-07 brief. Item 1: at 375x667 the boundary-sphere label runs off screen for 7 of 10 clusters. Item 2 is a layout bug every app can hit. Items 3-5 let a host build what it needs without engine copies or duplicate controls. Item 5 is the general primitive behind the app's "Go to core / Back to Sun" wish (owner chose it over a two-state panel button and over relabelling panel buttons).

## Success Conditions

1. A table test of the label rule over camera poses (point on screen: unchanged; off screen: nearest on-screen ring point, label box inside the view) at 375x667 and 1280x720; desktop opening views unchanged (existing label tests green with unchanged setups).
2. A layout test (and the browser quick-tier phone step) proving the open Display panel and the drawer handle do not overlap at 375x667, and that the handle closes the drawer.
3. Both helpers in the API lock; `formatDistance` matches what a boundarySphere shows (test).
4. `bar.hide` table test over `[]`, `["info"]`, `["picker"]`, both, unknown name → refused; mount and React drivers; absent unchanged.
5. `barButton` tests: in the bar and the Menu at both sizes; press heard once per press; `setLabel` changes the shown and screen-reader labels and the fit rule remeasures; bad input refused; two buttons independent.
6. API lock gains only these additions; CHANGELOG `## 0.15.1` with "Breaking changes in 0.15.1: None"; README rows; Full Objective Check CLEAR; 0.15.1 published on the owner's go and re-verified from npm.

## Architectural Considerations

- Aid labels are host labels built at the call (`shelf/boundarySphere/factory.ts` `labelsAt`, ring points from `shelf/aidPart.ts` `onRing`); the per-frame place lives where host labels are placed (`app/hostLabels.ts`, `app/SceneLabels.ts`). Prefer one general anchor kind "ring" (centre, radius, plane basis, preferred angle) over special-casing boundarySphere (STYLE-07, one source).
- Bar items come from `shell/bar/barEntries.tsx`; `objectControlParts` (`shell/ObjectControls.tsx`) is where Info and picker are made. `bar.hide` follows the `developerTools` path (`api/mount.ts` → App → shell; `api/developerTools.ts` for the check shape).
- `barButton` reuses the story-button path (`shell/StoryButton.tsx`, `useShelfPanels.tsx`, `storyItem` + `menuOnly` from T-521) rather than a new bar area; part controls follow `PanelControl`/`ActionsControl`.
- Sizes: engine limit 1,865,500 raw / 536,300 gzip; 0.15.0 measured 1,864,959 / 535,690 locally; runner can be ~250 B worse. Any raise goes to the owner with measured numbers.
- Guardrails: API-01..07, ARCH-02, TEST-01..04, STYLE-07, STYLE-10.

## Decisions

Owner, 2026-12-07 (session plan-g037-20261207): items 1-5 "All four (Recommended)"; item 6 "Include it"; aid label "Slide along the ring, always on (Recommended)"; bar button "A plain bar button app controls (Recommended)". Version 0.15.1, additions only, data peers unchanged.
Plan approved 2026-12-07: "Approve and orchestrate (Recommended)". Run under the standing orchestration rules (branch o113-clusters-0-15-1, Sonnet builders one at a time, step checks waived, one Full Check, publish only on the owner's go).

## Boundaries

**In scope:**
- The five outcomes, tests, README, CHANGELOG, Design reconciliation, Full Check, merge, release, post-publish verification.

**Out of scope:**
- Clusters repo changes; a public label-text read; panel button states; edge-pinned labels for bodies; other bar layout changes.
