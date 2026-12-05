---
id: O-107
title: Phone bar fit and hidden-sky download fixes
status: in_progress
depends_on: []
release: G-031
priority: critical
rank: 1
---

# O-107: Phone bar fit and hidden-sky download fixes

## Outcome

1. **Bar fit measures a drop-down as drawn.** The bar's ghost for a select (a `display: "select"` picker, and the compact form of an `"auto"` picker) is measured as the drawn native `<select>` is sized: its widest option label, capped as `.switch-compact` caps it (128 px), rather than by the current option. At 375x667 a bar with such a picker, top-bar views and panel buttons keeps every item on screen and moves the overflow into the Menu.
2. **No star download for a hidden sky.** The viewer's star status (`App.tsx` `starStatus` effect, read by `withSkyObject`) loads `hyg-v42-naked-eye.json` only when needed: the sky shown, a sky figure that names a star, or the place that reports the status opened. A scene that opens with `skyVisible: false` and never shows its sky makes no request for the file, through the whole viewer, not just the sky view.

## Why

G-031; clusters entries 3 and 4. Entry 4 breaks M7 and M39 on phones. Entry 3 contradicts the 0.14.1 CHANGELOG: T-490 made the sky view lazy, but its tests covered only the sky hook, so the second caller at mount was missed (strategic-fix rule: the new test is at the whole-viewer level so the same trap fails next time).

## Success Conditions

1. A table test over pickers whose current option is short and others long (and the reverse): the measured select width equals the width of the widest option, capped; a 375x667 bar with a `display: "select"` picker, two top-bar views and three panel buttons has nothing off screen and the panel buttons in the Menu. Existing fit tests unchanged.
2. A whole-viewer (mount) test: a scene opening with `skyVisible: false` and never showing its sky makes no request for the star file; showing it later makes exactly one; a scene opening with the sky shown reports its star status as before.
3. CHANGELOG `## 0.14.2` with both fixes; no public surface change (lock unchanged).
4. A Full Objective Check is CLEAR, including the browser tier's bar steps at phone size; merge with the owner's go-ahead; 0.14.2 published on the owner's yes.

## Architectural Considerations

- Ghost measurement stays in the bar's measuring path (`shell/bar/barItems.ts`, `useBarFit.ts`); the cap has one source (STYLE-07), so the CSS cap and the measured cap cannot drift apart.
- The star status stays presentation (ARCH-02); `loadStarCatalogue`'s module cache stays the one loader.
- Guardrails: ARCH-02, API-03, TEST-01..04, TEST-02 (regression tests), STYLE-07, STYLE-10.

## Decisions

Owner, 2026-12-05: "Yes, plan and run it (Recommended)" (plan stated in the question: bar measures the drop-down as drawn; star file only when needed; final check, merge, publish 0.14.2 on the owner's yes). Version 0.14.2 named in the owner's brief.

## Boundaries

**In scope:**
- The two fixes, their tests, CHANGELOG, Design note, Full Check, merge, release.

**Out of scope:**
- New API, other bar layout changes, clusters repo changes.
