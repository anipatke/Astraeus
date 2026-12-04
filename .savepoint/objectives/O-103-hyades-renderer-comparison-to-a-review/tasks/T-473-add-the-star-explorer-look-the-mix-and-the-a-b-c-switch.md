---
id: T-473
objective: O-103
title: Add the Star Explorer look, the mix, and the A/B/C switch
status: planned
check_waiver: {task: T-473, reason: 'Owner said "orchestrate O103" (G-029, 2026-12-04): standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: orchestrate-o103-20261204}, recorded_at: '2026-12-04T07:20:29Z'}
depends_on: [{task: T-472, requires: clear}]
owner_validation: {required: true}
planned_by: {role: planner, session: plan-g029-20261204}
---

# Add the Star Explorer look, the mix, and the A/B/C switch

## Outcome

The Hyades scene offers a quick A/B/C switch that keeps the camera. B ports Star Explorer's star look faithfully (`starGlowTextures.ts`: core, halo and six-plus-two spike textures; `starGlow.ts`: size, brightness and twinkle constants) onto the experimental layer in batched draws, with no object or DOM node per star. C draws baseline points for every star and the rich look only on the curated subset, at most floor(5% of rendered). For Hyades that is the 42 members with G ≤ 6; a stress-count hook takes 0, 50, 100 or 250.

## User Check

The owner opens localhost:5490 `?experience=hyades` (desktop and phone), switches A/B/C in the Earth view and on an orbit through the core, and judges bright-star clarity, clutter, tapping a star, and whether glow or twinkle adds anything.

## Done When

- The textures and constants are ported unchanged in the demo package, with a comment naming the source files. Any deviation beyond batching (for example, how focus softness is handled without per-star frames) is listed in Drift Notes; ask the owner before any visual deviation.
- Twinkle is off under `prefers-reduced-motion`. No Star Explorer palette, type, controls or cards are used.
- Tests: the C subset is never more than floor(0.05 × rendered), Hyades C is exactly the G ≤ 6 set, the switch keeps the camera pose, and B's draw count doesn't grow with star count.
- Owner validation recorded after the look.

## Context Files

`/home/user/code/star-explorer` is not assumed. The three source files are fetched with `gh api repos/anipatke/star-explorer/contents/src/features/starMap/<file>`: `starGlowTextures.ts`, `starGlow.ts`, `StarGlow.tsx`. Also the Hyades scene file and the shared star mapping from the previous Task, and the experimental layer's input type.

## Design References

`.savepoint/Design.md` under `Core layers and demos`.

## Guardrails

ARCH-01, API-01, API-06, TEST-01..03, STYLE-07.

## Implementation Plan

1. Port the textures and constants.
2. Build B and C on the layer.
3. Add the switch using an existing Astraeus panel part (`filterChips` or similar).
4. Tests, then the owner look.

## Boundaries

No engine change unless the layer lacks a generic capability; that goes back as REPLAN REQUIRED rather than a star-specific engine change.

## Technical Verification

Demo tests; configured gates at handoff; the owner look on localhost:5490.

## Technical Evidence

Pending execution.

## Drift Notes

Pending.
