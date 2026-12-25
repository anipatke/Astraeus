---
id: O-114
title: Fast tappable points
status: done
depends_on: [O-113]
release: G-038
priority: high
rank: 1
---

# O-114: Fast tappable points

## Outcome

1. A label that stays hidden costs no DOM write per frame, whatever hides it (switched off, no place, out of reach, or overlapped by another name). A label that starts off (`showLabel: false`) has no element until it may show.
2. The frame's hidden sets and object lists are rebuilt only when their inputs change, including in a scene with objects outside their `shownDuring` span and while looking out from a body.
3. The Labels switch, and its starting state, leave out a fixed-point set's selectable points that did not ask for a name (`showLabel` not true). Bodies and groups with `showLabel: false` still switch on, as documented.

## Why

G-038. With 8,714 selectable points 0.15.1 writes `hidden = true` on 8,714 elements every frame.

## Success Conditions

1. Tests that fail on 0.15.1: no `hidden` write on a steady frame for switched-off and for overlapped labels; no element for a label that starts off; first show, colour set before first show, and hide again.
2. Tests that the same lists and sets come back on steady frames (view hiding, spans, look-out) and new ones when any input changes.
3. Tests that the switch on keeps unnamed points hidden, names bodies and groups, and that off hides everything, including a point named one at a time (`?labels=<id>:on`, Developer drawer).
4. Measured before and after in the visible app with all 8,714 points selectable.
5. Engine download limit kept, or raised only by the owner with measured numbers. CHANGELOG and docs updated. Full Objective Check CLEAR.

## Architectural Considerations

- `app/SceneLabels.ts` owns label elements; `app/viewHiding.ts` and `app/sceneFrame.ts` own the hidden sets; `app/displaySwitches.ts` and `app/App.tsx` own the switch.
- A hidden set handed to the frame is never edited in place: answers are kept by identity, so the type is `ReadonlySet`.
- The supplied patch was reviewed, not taken as is. Found: overlapped labels still wrote `hidden` twice a frame; span scenes missed every kept answer; it measured 1,868,419 B raw / 537,229 B gzip against limits of 1,867,600 / 537,000.
- Guardrails: ARCH-02, ARCH-03, TEST-01..04, STYLE-05, STYLE-07, STYLE-10, CODE-01, CODE-02.

## Decisions

Owner, 2026-12-25 (session plan-g038-20261225): Labels switch "Leave those points out (Recommended)"; plan "Approve, and close 0.15.1 (Recommended)". Work stays on branch o114-tappable-stars; nothing is published.

## Boundaries

**In scope:** the three outcomes, tests, docs, measurement, Full Objective Check.

**Out of scope:** publishing; the visible repo; tap finding on demand; the Developer drawer's one-button-per-label list.
