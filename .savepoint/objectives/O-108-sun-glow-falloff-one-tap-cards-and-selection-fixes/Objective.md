---
id: O-108
title: Sun glow falloff, one-tap cards and selection fixes
status: in_progress
depends_on: []
release: G-032
priority: critical
rank: 1
---

# O-108: Sun glow falloff, one-tap cards and selection fixes

## Outcome

1. **Sun glow fades with distance (opt-in).** New looks `sunGlow.falloff: "fixed" | "distance"` (default `"fixed"`, today) and `sunGlow.minPx` (default 4, range 0 to 400). With `"distance"` the halo's width is `max(minPx, sizePx × min(1, 1 pc ÷ camera distance to the Sun))`, still at least `scale` times the projected disc; inside 1 pc nothing changes, so Solar System scenes look as today. Live via `setLook`, read back in `handle.look.sunGlow`, Developer drawer controls ("Shrink with distance" switch, "Smallest Sun" slider) in the Sun fold, README note. `lookSliders` drives `sunGlow.sizePx`, `brightness`, `scale` and the new `minPx` (nested look names already accepted; pinned by a test and a README example).
2. **Sun tap area no larger than its drawn glow.** For a body whose halo is drawn, the tap radius is `max(disc radius, min(pointer tolerance, halo radius))`; tapping its shown name still selects it; other bodies and fixed points are unchanged.
3. **Hidden points cannot be selected.** `handle.setSelected(id)` throws `bad-selection` for a fixed point whose set the showing view hides (as documented for any hidden id), and a view switch that hides a selected point's set drops it; body-set members get the same treatment if they show the same gap.
4. **One-tap cards on phones (opt-in).** `openCardOnTap?: boolean` on `MountOptions` and `AstraeusSceneProps` (default false): on the phone layout the first tap on a body, fixed point or sky figure opens its card as on desktop. Quiet story-panel asks keep the card closed.

## Why

G-032; the owner's 2026-12-06 brief. Item 1 is the main request: at a cluster's core 30 pc away the Sun looks as large as from beside it. Item 3a contradicts `setSelected`'s own documentation. Item 3b: the 22 px touch tolerance exceeds a glow the host makes small, so a tap on visible empty sky picks the Sun.

## Success Conditions

1. A table test over camera distances (0.1, 1, 10, 30, 300 pc) for both falloffs and several `minPx`/`sizePx`, including the disc rule close up; a `setLook` round trip and `handle.look.sunGlow` read; a drawer test; `lookSliders` with `sunGlow.sizePx` and `sunGlow.minPx` builds and moves the look; bad `falloff`/`minPx` values are refused with `bad-look`.
2. A picking test: with a 12 px glow, a touch 10 px from the Sun's centre selects nothing, a touch 4 px away selects it; with the default 72 px glow touch behaviour is as today; a planet's tolerance is unchanged.
3. A regression test (fails on 0.14.2): `setSelected` on a point of a view-hidden set throws `bad-selection`; showing the set allows it; a view switch hiding the set drops the selection.
4. A phone-layout test: with `openCardOnTap` a tap opens the card; without it the card stays closed (today); story quiet asks unchanged.
5. API lock gains only the named additions; CHANGELOG `## 0.14.3` with an empty breaking list; README notes; Full Objective Check CLEAR with real-browser probes of each item; 0.14.3 published (owner: "Yes, build and publish it (Recommended)") and each item re-verified from a scratch consumer installing 0.14.3 from npm.

## Architectural Considerations

- Looks stay in the one look table (`src/app/look.ts` `LOOK_FIELDS`); `falloff` needs a `choice` field. Halo sizing stays in `bodyDraw.ts` (`glowSizePx`/`applyGlowLook`); the 1 pc reference is one named constant.
- Picking stays in `scenePicking.ts`; the drawn halo size already reaches `bodyScreenReadouts` (`sceneBodies.ts`) and must be the same number the draw uses (STYLE-07, one source).
- Hidden-set logic stays in `viewHiding.ts`/`cameraTargets`; prefer treating a set's points as hidden over adding `partOf` (which would add related buttons).
- `openCardOnTap` follows the `developerTools` path (mount.ts → App → shell); the rule lives in `phoneLayout.ts` `pickOpensInfo`.
- Engine gzip headroom ~379 B at 0.14.2 (cap 533,900); any raise goes to the owner with measured numbers; the runner can be ~230 B worse than local.
- Guardrails: API-03, API-07, ARCH-02, TEST-01..04, STYLE-07, STYLE-10.

## Decisions

Owner, 2026-12-06: "Yes, mark it done (Recommended)" (O-107/G-031 closed first); "Never larger than its glow (Recommended)" (Sun tap area); "Yes, build and publish it (Recommended)" on the plan page https://claude.ai/artifact/NjNsvYXP6Mp7YDLsU5K6tX (names `sunGlow.falloff`, `sunGlow.minPx` default 4, 1 pc start, `openCardOnTap`; publish once the Full Check is CLEAR). Version 0.14.3 named in the brief; additions only, data peers unchanged. Run under the standing orchestration rules (branch o108-clusters-0-14-3, Sonnet builders, step checks waived, one Full Check).

## Boundaries

**In scope:**
- The four items, tests, README, CHANGELOG, drawer controls, Design reconciliation, Full Check, merge, release, post-publish verification.

**Out of scope:**
- Address parameters for the new looks; a magnitude-to-size scale; clusters repo changes; other tap or selection behaviour.
