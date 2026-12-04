---
id: O-103
title: Hyades renderer comparison to a review
status: done
depends_on: []
release: G-029
priority: high
rank: 1
last_check: C-229
---

# O-103: Hyades renderer comparison to a review

## Outcome

On `npm run preview:owner` (localhost:5490, local build only), a Hyades entry shows Hunt & Reffert's 927 Gaia DR3 members at J2016.0 from the Earth view, switchable between A (baseline points), B (Star Explorer treatment) and C (hybrid, at most floor(5%) rich). A benchmark page measures every variant at the same counts, camera path, viewport and pixel ratio. A review page brings back the evidence. The Objective stops there, with no renderer chosen.

## Why

G-029. Spike hypothesis (Astraeus Project Rules, "Spikes test engine hypotheses"): **the engine's presentation layer can draw thousands of individually coloured, sized and tappable points at stellar distances from the Earth view, through one generic layer that knows nothing about stars, at phone-acceptable frame times; and a richer sprite treatment's cost and value can be measured against it.** Demo data fidelity is not an acceptance target beyond the documented snapshot.

## Success Conditions

1. **Layer.** An experimental fixed-position points layer: each point has its own position, colour and size, can be tapped to the usual info card, and takes an optional host-supplied sprite picture with additive blending. It contains no star, orbit, meteor or catalogue words (ARCH-01). It is proven with a made-up configuration (ARCH-03). It is marked experimental, kept out of the README, and the API-surface lock and CHANGELOG note it as experimental on this branch only.
2. **No regressions.** The existing group, body-set and sky drawing paths behave as before: their named tests are unchanged and green, and the browser quick tier plus the `look-out` step and the steps for the Sun, planet lighting, belt and showers run at the Full Check per `docs/agents/browser-policy.md`.
3. **Data.** `packages/astraeus-demo-hyades/data/` holds the snapshot (all 927 members; Gaia DR3 id, ICRS RA/Dec at J2016.0, parallax, G, BP−RP, membership probability, tidal-radius flag). A provenance note states the source (VizieR J/A+A/686/A42), epoch, units, frame, membership selection and depth rule (1/parallax; every error is under 10%, so none is assumed). Aldebaran comes from Hipparcos, marked as a foreground non-member and left out of counts. Reuse terms (CDS/VizieR, Gaia DR3) are recorded, and the file stays out of every distributable build. Seeded stress points (one seed, one fixed cluster volume) are a separate, labelled-synthetic generator.
4. **Scene.** Opens in the Earth view toward the cluster; visitors can orbit away. `sky: false`, `setTimeline({ none: true, at: "2016-01-01T12:00:00Z" })`. Hand-picked cards and labels: γ, δ, ε, θ¹ and θ² Tau, and Aldebaran, independent of C's subset. Registered in the site for dev and local builds only; the public build is unchanged.
5. **Variants.** A uses the layer's round dots, with magnitude-driven size and BP−RP-driven colour, and adds no effects. B reproduces Star Explorer's `starGlowTextures.ts` and `starGlow.ts` look (core, halo, spikes on the brightest, twinkle off under reduced motion) in batched draws, never one object per star. C draws the rich look on a curated subset of at most floor(0.05 × rendered) stars: the 42 members with G ≤ 6 for Hyades, and 50, 100 or 250 at the stress counts. The A/B/C switch keeps the camera.
6. **Benchmark.** A page on the local preview runs a fixed camera path (the Earth view, then one orbit through the core) at a fixed viewport and pixel ratio. It runs for each variant (A, B, C off, C at ceiling) at 1k, 2k, 5k and, as a stretch, 10k stress points plus the real 927. It reports device, browser, median and p95 frame time, draw calls and label count, with a copy button. Matched captures come from the same path.
7. **Review.** An artifact page covers reuse and extraction, what changed, matched visuals, the owner's table, notes on clarity, clutter, touch picking and glow/twinkle value, any tests not run, and a recommendation. The renderer decision is left to the owner.

## Architectural Considerations

- **Reach.** Scenes are kilometre-based and solar-system-tuned. The cluster sits at about 1.45e15 km (27–112 pc), so the floating origin, logarithmic depth, camera reach and far plane, scale policy and float32 precision must hold there. T-469 tests this before the layer is built and returns REPLAN REQUIRED if it fails.
- **Where the layer sits.** `src/app/` beside `PointsView`, reusing `dotMaterial`. It does not reuse `PointsView`'s fill machinery (orbit- and clock-driven) or `SkyView` (directions only), so no behaviour change reaches them. Per-frame work is a named stage (CODE-02).
- **How the demo reaches it.** Demos import only the front door (API-01, `packageBoundaries.test.ts`), so the layer is reached through one scene method marked `@experimental` in the API lock. T-469 records the exact method shape. Being on an unmerged branch is what keeps it reversible.
- **Data ownership.** Snapshot, stress generator, credits and Star Explorer textures live in the demo package (story-data-not-engine); the engine sees arrays and an optional picture.
- **Star Explorer.** It is the owner's own project with no licence file. Only its star look is ported; the per-star three-sprite structure becomes batched draws, as the brief requires.
- Guardrails: ARCH-01..04, API-01, API-03, PROV-01, CODE-02, TEST-01..04; the size budgets must not move (demo data is never in the engine's first download).

## Decisions

Owner, 2026-12-04: G-029 Decisions 1–4. Planner, 2026-12-04: one Objective rather than two, to keep to one Full Check. The rich subset rule is G ≤ 6, which is 42 of 927 against a ceiling of 46. The fixed epoch is J2016.0, Gaia DR3's reference epoch, so the catalogue positions need no propagation. Steps run sequentially because they share files.

## Boundaries

**In scope:**
- The reach trial; the experimental layer and its made-up proof; the Hyades demo package (data, tools, scene, variants); local-only site registration; the benchmark page; matched captures; the review artifact; Design.md reconciliation before the Full Check.

**Out of scope:**
- Pleiades; merging, pushing or publishing; a stable public API; README sections; changes to Sun, lighting, time controls, sky, groups or body sets; Star Explorer UI.
