---
id: O-110
title: Fact lists, tap framing and lazy pictures
status: in_progress
depends_on: []
release: G-034
priority: critical
rank: 1
---

# O-110: Fact lists, tap framing and lazy pictures

## Outcome

1. **Card fact lists.** `CardFactInput.value: string | readonly string[]`; a list draws as one tile with one line per entry (a list inside the fact's `dd`), a string as today. Checked like other card input (empty list / non-string entries refused with the existing code for bad card facts). Fact rows keyed by position, so repeated labels are safe. Applies wherever `CardFactInput` is accepted (bodies, body sets, fixed points, sky figures).
2. **Tap on the framed body selects only.** A scene tap (or name-label tap) on the body the camera currently focuses or follows selects it (and opens its card under the usual `pickOpensInfo` rule) without a camera request; a tap on any other body still flies to it as today; the object menu's Focus is unchanged.
3. **Pictures load when a disc is drawn.** A body's surface picture (and desktop variant) is requested only the first time the body is drawn as a disc (not as a marker/glow, i.e. above the marker swap size); once requested it stays. A scene whose Sun is only ever a glow requests no `sun-*.jpg`. Bodies drawn as discs at open load as today.

## Why

G-034; owner brief 2026-12-06. Entry 8 (one "Did you know" tile with 2–3 facts each on its own line); entry 7 (stray Sun selections and cards on phones, root cause the re-framing tap); sun-2k.jpg is the largest first-load file in the clusters app.

## Success Conditions

1. Fact test: list value renders one line per entry in order; string unchanged; two facts with the same label render both (no key clash warning); bad list input refused; API lock gains only the widened `CardFactInput.value`.
2. Tap test (shell unit, fails on 0.14.4): camera focused on X, tapping X selects X with no camera request; tapping Y requests focus on Y. A public-API browser probe at the Full Check: `setCamera({ focus: "sun", distance: <65 pc> })`, tap the Sun, after 3 s `handle.camera.distance` unchanged; a tap 120 px away fires no `onSelect`.
3. Picture test: a mount-level test where the Sun stays sub-pixel issues no request for its texture; when the camera moves close enough to draw the disc, exactly one request; a planet drawn as a disc at open loads at open. Browser probe at the Full Check: the clusters-like scene makes no `sun-*.jpg` request.
4. README and CHANGELOG `## 0.14.5` (empty breaking list); Full Objective Check CLEAR; 0.14.5 published (owner brief: "publish 0.14.5 to npm"); each item verified from npm.

## Architectural Considerations

- Card facts: one renderer in `shell/InfoPanel.tsx` (`.info-panel-fact`); input checks in the existing card fact checker; no HTML in values (text only).
- Tap rule lives in the shell's `pickObject` (`shell/AstraeusShell.tsx`); it needs the live camera target from App (pattern: `hostCameraSet`), one source.
- Pictures: `BodyView.tsx`/`BodyMesh.tsx` mount the textured material; gate it on the same marker-swap decision the draw already makes (STYLE-07), and keep the first-draw/onFirstDraw behaviour for discs at open.
- Engine gzip headroom ~293 B on the runner at 0.14.4 (cap 534,600); any raise to the owner with measured numbers.
- Guardrails: API-03, API-07, ARCH-02, TEST-01..04, STYLE-07, STYLE-10.

## Decisions

Owner, 2026-12-06: "A list: value can be a list of lines (Recommended)"; "Every body, as a fix (Recommended)" (lazy pictures for all bodies, default); "Already-framed body: select only (Recommended)". Version 0.14.5 and publishing named in the brief. Standing orchestration rules (branch o110-clusters-0-14-5, Sonnet builders, waived step checks, one Full Check).

## Boundaries

**In scope:**
- The three items, tests, README, CHANGELOG, Design reconciliation, Full Check, release, npm verification.

**Out of scope:**
- A tap-never-moves-camera option; per-body pick radius; clusters changes.
