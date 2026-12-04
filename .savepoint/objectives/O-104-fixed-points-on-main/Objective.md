---
id: O-104
title: Fixed points on main
status: in_progress
depends_on: [O-103]
release: G-029
priority: high
rank: 1
---

# O-104: Fixed points on main

## Outcome

On main, `scene.addFixedPoints` is a lean, documented public call. It draws points at fixed positions, each with its own colour and size, and they stay steady at stellar distances. A host-chosen subset can be tapped, opening the same rich cards body-set members have. An optional host picture with additive blending lets the host do its own styling, and twinkle is optional and doesn't keep an idle scene drawing. The brightest and faintest point sizes are look settings, with live sliders in the Developer drawer and page-address values, and they apply without rebuilding the scene. The repeated `api/` input checks are shared. The Hyades demo runs on main as a local-only entry in its chosen C look. The experiment's A/B variants, bench page and scale view are removed. The branch merges to main after a clear Full Objective Check and the owner's approval of the size raise and the merge.

## Why

G-029 (reopened, owner 2026-12-05). The owner chose C ("C: dots + glow on the brightest") from O-103's evidence (C-229 CLEAR; review https://claude.ai/artifact/7LJfERy2SBF6uz8msFSMuZ; audit https://claude.ai/artifact/XSxgjaiTxHsbskU4ffRtzB). On the scope: "what does addFixedPoints let us reuse or consolidate, and what genuinely needs to be new? ... Keep the star styling optional ... Then Pleiades can test whether the resulting public API is actually enough", then "no include the sliders in scope" (I-213). A separate Pleiades consumer project will test the API afterwards.

## Success Conditions

1. **Shared checks.** The duplicated `api/` input helpers (`isText` and its kin, found in about 10 modules, plus the card-field checks of `addBody`, `addBodySet` and `addFixedPoints`) have one home. Behaviour is unchanged (the same errors and codes), and the before and after first download are measured.
2. **Lean API.** The `addFixedPoints` input is `id, label, plane: "EQJ", center?, positionsKm, colors, sizes (see 3), picture?, blending?: "additive", flicker?, listed?, selectable?, provenance`. Selectable points take the body-set member card fields (`index`, `id`, `label`, `description?`, `facts?`, `knownLimitations?`, `provenance?`, `showLabel?`). It is no longer marked experimental, and it has a README section and API lock and CHANGELOG entries (the API-01..07 checks). The copied `TRACK_LAYER` and EQJ-to-render swap are replaced by leaf imports if a re-measure shows no size cost, and otherwise kept with the measurement recorded. Arrays are copied once. `PickFrame.bodySetViews` is renamed to fit what it holds.
3. **Size settings.** Point sizes are given as a per-point weight from 0 to 1, or another generic per-point form recorded at T-479. The brightest and faintest sizes in px are look settings (`LookInput`), each with a Developer-drawer slider and a page-address override (API-06 mapping test). They apply live, without rebuilding the scene, and are proven with a made-up configuration (ARCH-03). This resolves I-213.
4. **Twinkle that idles.** With `flicker` set, a scene that is otherwise still does not draw at full rate indefinitely. The chosen rule (for example, a reduced twinkle rate, or pausing when the camera and clock are still or the tab is hidden) is measured as frames drawn per second while idle, recorded, and tested. Reduced motion turns twinkle off, as now.
5. **Hyades on main.** The Hyades scene is in C only, on the lean API and the look settings. It keeps Main/All, Fly to core, Fly to Earth, Sizes (now the engine sliders or the look settings), Moon, the Earth marker, the six cards and the 6 / 1 px defaults. The A/B variants, bench page (`&bench`), scale view (`&scale`) and their tests are removed; `docs/evidence` keeps their outputs. The entry stays local-only, and the public build is unchanged.
6. **Size on main.** The engine first download is measured. Main's cap is raised only to the measured size plus the usual publish-runner margin, with the owner's approval (G-029 decision: about +3.5 KB raw / +0.5 KB gzip after sharing the checks; sliders measured on top). The branch-only cap note is removed.
7. **No regressions.** The Full Objective Check runs the quality gates, `check:public-build`, the packs, node-consumer, engine-alone and the browser steps for the Sun, planet lighting, time controls, belt, showers and packed examples.

## Architectural Considerations

- **Starting point.** Branch `o103-hyades-renderer-spike` (owner: "Build on the experiment branch"). The work lands on main as one merge after the Full Check.
- **What exists and what is new.** Fixed points reuse body-set picking (`pickCandidatesOf`), focus and framing, the label layer, `cover` and the floating origin. The genuinely new parts are a per-point size in the shader, the near-plane clamp, picture plus additive blending, and one scene method with one error code (audit, 2026-12-04).
- **Size.** Keep `FixedPointsView` a lazy chunk; importing it statically would cost about +2.7 KB raw / +1.3 KB gzip more. Budget reds go to the owner with measured options. The I-214 load-budget rule (engine plus library chunks) stays.
- **Settings.** Look settings follow the one look table (`app/look.ts`, precedence address > `setLook` > Developer drawer > default) and API-06.
- **Out of scope** (owner): label overrides and always-show labels, the renderer stats API, a shared point batch with body sets, Pleiades, and any release or publish.
- Guardrails: ARCH-01..06, API-01..07, CODE-01/02, TEST-01..04, STYLE-07/10.

## Decisions

Owner, 2026-12-04 and 2026-12-05: renderer C. "Share checks, smaller raise". "Keep twinkle". Body-set card fields for selectable points (audit recommendation). "no include the sliders in scope". "Reopen G-029". "Build on the experiment branch". "Keep the demo in C, remove the tools". Plan confirmed: https://claude.ai/artifact/LXuZhnX5gfR8YRwHCANjYB.

## Boundaries

**In scope:**
- Sharing the api input checks, the lean `addFixedPoints`, the size look settings with sliders, the twinkle idle rule, the Hyades demo trimmed to C, README, lock, CHANGELOG and Design.md updates, the measured cap raise, the Full Check, and the merge to main.

**Out of scope:**
- Label overrides, a stats API, a shared point batch with body sets, Pleiades, and any npm release or publish.
