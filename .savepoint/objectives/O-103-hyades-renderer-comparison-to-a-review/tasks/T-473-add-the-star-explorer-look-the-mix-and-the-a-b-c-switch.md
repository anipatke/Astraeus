---
id: T-473
objective: O-103
title: Add the Star Explorer look, the mix, and the A/B/C switch
status: in_progress
stage: audit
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

**Status: `stage: audit`; owner validation (the look on localhost:5490) is pending.** No engine change. No browser run (the coordinator arranges the owner's look).

**Reads.** Context Files: the three Star Explorer files fetched with `gh api repos/anipatke/star-explorer/contents/src/features/starMap/<file>` into the session scratchpad (not the repo); `hyadesScene.ts`, `starMapping.ts`, `src/api/fixedPoints.ts` (the layer's input type). Extra reads (path, reason): Star Explorer `starMarker.ts` (the default visual state: core opacity 1, multipliers 1); `packages/astraeus/src/app/FixedPointsView.ts` (how picture, additive and flicker are drawn: one sine per point, phase by vertex index, colour times texel); `src/api/viewerHandle.ts`, `pickerInput.ts`, `viewerLink.ts` (CameraPose), `planCamera.ts` (`setStartView`, `pose`), `app/address.ts`, `app/viewLink.ts` (address parameters, for a free `variant` name) — how a host switches and keeps the camera through public calls; `packages/astraeus-site/src/main.tsx`, `listChoice.ts`, `addressNavigation.ts` (the site's picker-to-address pattern); `src/stress.ts`, `src/catalogue.ts`, `tests/hyadesScene.test.ts` (shapes to reuse); `tests/packageBoundaries.test.ts` › `publicApiOffences` (a comment with the word "from" and a backticked file name read as an import; reworded); `packages/astraeus/tests/fixedPoints.test.ts` (case names). T-470 and T-472 evidence and Drift Notes.

**How the switch works (public calls only).** A set cannot be shown or hidden at runtime (no handle call names a set; views cannot name sets, T-470 limitation), so a switch is a new scene. The scene's picker (`Scene.setPicker`, the existing top-bar / phone-drawer control) offers A, B, C. `onVariantPick(handle, open)` (variantSwitch.ts) hears a press and hands `open` the variant and `handle.camera` at that moment. The site's `hyades` entry (as its `hostControl`) keeps that pose and opens `?experience=hyades&variant=<X>` through the site's existing navigation (`switchAddress`, boot cover, rebuild). The next build passes it as `startView`, and `buildHyadesScene` opens there with `scene.camera.setStartView(pose)` (either a sky pose or an orbit pose about a card star), so there is no ease from the opening view. Back/forward opens the variant at the Earth view.

**Done When → evidence.**

| Done When | Evidence |
|---|---|
| Textures and constants ported unchanged in the demo package, with a comment naming the source files; deviations beyond batching in Drift Notes | `packages/astraeus-demo-hyades/src/starGlowTextures.ts` (header names Star Explorer `src/features/starMap/starGlowTextures.ts`; same canvas sizes 128/256, core and halo stops, six rays from π/2 every π/3 plus the 0.4 horizontal pair, line width 1.5, 0.9→0 gradient; hand-over as PNG data URLs). `src/starGlow.ts` (header names `starGlow.ts` and `StarGlow.tsx`): HALO_TO_CORE_SIZE 5, SPIKES_TO_HALO_SIZE 1.8, HALO_BASE_OPACITY 0.9, SPIKE_BASE_OPACITY 0.8, TWINKLE_AMOUNT 0.14, TWINKLE_FAST_RATE 2.3. Tests in `tests/hyadesVariants.test.ts`: › "draws the core and halo gradients and the six-plus-two spikes as Star Explorer does" (recording canvas: sizes, every stop, 8 rays' angle and length, line width); › "keeps Star Explorer's ratios and opacities on the shared mapping's size…" (all 927 cores = A's dot, halos 5×, spikes 9× for the 5 members at G ≤ 4, halo light 0.9× and spike light 0.8× the star colour in linear light, core white). Every deviation is in Drift Notes; the visual ones go to the owner at the look (focus softness omitted, twinkle shape, no twinkle in size). |
| Twinkle off under `prefers-reduced-motion`; no Star Explorer palette, type, controls or cards | Twinkle is the layer's `flicker` (`TWINKLE` on core and halo, none on spikes): › "twinkles the core and halo by Star Explorer's 0.14 … spikes stay steady". The layer zeroes it under reduced motion: `packages/astraeus/tests/fixedPoints.test.ts` › "its shader patch lands on three's own point shader: size per point, wobble, clip clamp, stock log depth kept" (`flicker.value[0]` 0 with reducedMotion true), green, 27/27. Colours are the shared `starMapping.ts` stops; the switch is Astraeus's own picker; the cards are T-472's six (› "variant %s builds, passes scene.check and keeps the same six cards", A/B/C). No Star Explorer palette, font, control or card code was ported (review by diff). |
| Tests: C subset ≤ floor(0.05 × rendered); Hyades C is exactly the G ≤ 6 set; the switch keeps the camera pose; B's draw count doesn't grow with star count | › "never draws the glow on more than floor(5% of rendered) stars: at or under the ceiling builds, one over throws" (stress 1,000/2,000/5,000/10,000 × rich 0/50/100/250/500; at the ceiling builds, ceiling+1 throws; floors 1→0, 20→1, 927→46, 10,000→500; duplicate index throws). › "for the Hyades is exactly the 42 members at G <= 6, under the ceiling of 46…" (rich core positions equal the dots at exactly the G ≤ 6 indices; 5 rich spikes; Aldebaran's own dot + glow, outside the count). › "a press hands the next scene a sky pose from Earth / an orbit pose about a member card, which it opens at exactly" (fake handle: other picker and unknown value ignored; the carried pose becomes `scene.camera.pose` and the scene passes `check`) and › "opens in the Earth view toward the cluster when nothing is carried". › "does not grow its draw count with the star count: the same three sets for 1,000 and 10,000 stress points" (Hyades B: 6 sets, 3 per group, › "draws halo, spikes and core per group"). |
| Owner validation recorded after the look | Pending: the owner looks on localhost:5490 `?experience=hyades` (`&variant=B`/`C`, or the picker). |

**Stress hook for T-474.** `starGlow.ts`: `variantSets(variant, group, stars, pictures, richIndices)`, `richSets` (B), `hybridSets(group, stars, richIndices, pictures)` (C; enforces the ceiling), `brightestIndices(gMag, count)` (0/50/100/250, 500 at 10k), `richCeiling(rendered)`. A `SyntheticStressSet` is a `Stars` as is. Pictures: `getStarPictures()` (browser canvas).

**Commands run.** `npm run typecheck`: clean. `node --require ./tools/lint/use-typescript6.cjs node_modules/eslint/bin/eslint.js` and `npx prettier --check` over the 6 changed code/test files: clean. `npx vitest run packages/astraeus-demo-hyades packages/astraeus-site/tests`: 48 files, 514 passed (first run: 1 failed, packageBoundaries › "holds across the real packages", a comment parsed as an import, reworded; rerun green). `npx vitest run packages/astraeus/tests/fixedPoints.test.ts`: 27 passed. No `npm run build` (no build tooling or entry-point change), no browser run.

**Files changed.** Added: `packages/astraeus-demo-hyades/src/starGlowTextures.ts`, `src/starGlow.ts`, `src/experiences/hyades/variantSwitch.ts`, `tests/hyadesVariants.test.ts`. Edited: `packages/astraeus-demo-hyades/src/experiences/hyades/hyadesScene.ts` (third optional `options` argument; `hyadesSets`; the picker; `startView`), `packages/astraeus-site/src/main.tsx` (hyades entry: variant from the address, carried camera, picker press → navigation). Existing tests unchanged (`hyadesScene.test.ts` green with the default A).

**Limitations.**
- Nothing seen on screen: the look, the twinkle, the switch's cover flash and the restored pose are for the owner's look.
- The switch test uses a stand-in handle for `onPick`/`camera` and checks the next scene's start pose; that the viewer honours `setStartView` on a pose about a fixed point is the engine's (not re-proved here). The rebuild shows the site's boot cover for a moment.
- Large points: a G 3 star's spikes are 81 CSS px (243 device px at DPR 3); a GPU whose largest point size is smaller clamps them.
- The pictures are made on a canvas at build time (`document`); node tests pass stand-ins.

## Drift Notes

Deviations from Star Explorer (port otherwise unchanged):
1. **Batched, not per star**: one `addFixedPoints` set per picture (halo, spikes, core) instead of three sprites per star; B is 3 draws per group however many stars (members + Aldebaran = 6). Pictures are PNG data URLs from the same canvas code, not CanvasTextures.
2. **Size**: Star Explorer sizes are world units from luminosity (core 0.04 + b²·0.07); here the core is the shared mapping's dot size in screen px (A's dot), and Star Explorer's ratios are kept (halo 5×, spikes 1.8× halo). Sizes are screen-fixed, so stars do not grow as the camera nears them.
3. **Spike rule**: Star Explorer's luminosity ≥ 2 becomes G ≤ 4 (5 members — γ, δ¹, ε, θ¹, θ² Tau — and Aldebaran).
4. **Opacity**: set by colour (light × 0.9 halo, × 0.8 spikes, computed in linear light), equal to sprite opacity under additive blending. Core opacity 1, as Star Explorer's default state.
5. **Twinkle shape** (visual): Star Explorer multiplies two waves, sin(2.3t+φ)·sin(0.9t+1.7φ), amount 0.14; the layer has one wave per point: 0.14·sin(2πt/2.732 s + index·2.4). So it pulses more regularly and reaches ±0.14 every cycle. Star Explorer also puts 30% of the twinkle into the core's size; the layer cannot change size, so it is dropped. Star Explorer caps the core's opacity at 1 (a twinkle only dims it); here the core also brightens to 1.14. Phase is per index, not a hash of the id. Off under reduced motion (the layer), steady spikes as in Star Explorer.
6. **Focus softness omitted** (visual): Star Explorer softens each star by its distance from the orbit target every frame (core shrinks, halo grows, spikes hide past 0.7). Batched sets cannot do this without an engine change, so every star is drawn sharp. No preview boost or hover "lock-on" either (Astraeus's own selection is used).
7. **C draws the A dot under the glow** for the 42 rich members (the Task's "baseline points for every star"), so a rich star is a dot plus core, halo and, at G ≤ 4, spikes.
8. **Aldebaran**: follows the members' magnitude rule (glow in B and C, spikes since G 0.19), as its own sets, and is never counted in C's rendered number or ceiling.
9. **Extra menu items**: each set is an object-menu item, so B and C list the halo/spikes/core sets beside the base sets (no public way to hide a set from the menu). The cards stay on the base set (B: the core set, C: the dots), so the tap target is A's dot size in every variant.
10. **Switch = new scene**: no runtime show/hide for sets, so a press rebuilds through the address (`&variant=`) and opens at the carried pose (`setStartView`); a brief boot cover shows.

For Design.md `Core layers and demos` (deferred to T-475, the integration Task): the Hyades entry takes `&variant=A|B|C`; `astraeus-demo-hyades` holds the Star Explorer glow port (`starGlowTextures.ts`, `starGlow.ts`) and the switch (`variantSwitch.ts`); a demo switches renderers by rebuilding with a carried `setStartView` pose. Engine-side follow-ups for a renderer decision, not made here: per-point opacity/size flicker and a two-wave shape, a distance-based softness, sets hidden from the object menu, and runtime show/hide of a set.
