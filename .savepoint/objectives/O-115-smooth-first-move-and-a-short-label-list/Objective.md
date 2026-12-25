---
id: O-115
title: Smooth first move and a short label list
status: done
depends_on: [O-114]
release: G-038
priority: high
rank: 2
---

# O-115: Smooth first move and a short label list

## Outcome

1. The work of putting a body's picture on the graphics card is done when the picture lands, not in the frame that first shows the body, so the first move away from a body the camera stands inside does not freeze for it.
2. The Developer drawer's Labels section has no button for a selectable point that asked for no name.

## Why

G-038. Measured in the visible app with the processor slowed 4x: the first slider move holds two pictures of 0.12 to 0.17 s (the Sun's 2048x1024 picture is uploaded then, 106 to 128 ms), with 389 or 8,714 tappable points alike; opening the Labels section takes 0.74 s and makes 8,719 buttons with 8,714.

## Success Conditions

1. A test that a body's picture is uploaded when it lands, before any frame draws it, once per use; red on 34e6deef.
2. The first move re-measured in the visible app, with what is left stated.
3. A test that the Labels section lists named and opted-out objects but no unnamed selectable point; red on 34e6deef. `?labels=<id>:on` still names one.
4. Engine download limit kept, or raised only by the owner with measured numbers. CHANGELOG 0.15.2 updated. Full Objective Check CLEAR.

## Architectural Considerations

- `app/useBodyTexture.ts` is the one place a body picture becomes a texture. A picture is fetched only for a body drawn as a disc, so no picture is uploaded for a speck.
- One rule names an unnamed point (O-114, `App.tsx`); the drawer uses it too (STYLE-07).
- Guardrails: API-03, ARCH-03, TEST-01..04, STYLE-05, STYLE-07, STYLE-10.

## Decisions

Owner, 2026-12-25: "Fix both before 0.15.2 (Recommended)", told that 0.15.2 then waits for another round of checks and may need a slightly higher download limit. Same branch, o114-tappable-stars.

## Boundaries

**In scope:** the two outcomes, tests, CHANGELOG, measurement, Full Objective Check.

**Out of scope:** publishing; the visible repo's start-up fix; splitting the download.
