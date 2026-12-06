# Prompt: start "clusters", the ten nearest star clusters on astraeus 0.14.0

> **Status: ready, astraeus 0.14.0 is on npm (2026-12-05).** Written from the Astraeus side after G-029 (Hyades) shipped. If this brief and the astraeus 0.14.0 changelog or README disagree, the package docs win.

Make the folder `/home/user/code/clusters`, open a new session there, and paste everything below the line.

---

## Goal

Build a new, separate web app, "clusters", that shows the **ten nearest star clusters to the Sun** in 3D, using the published `astraeus` package (0.14.0) and only its public API. **One cluster at a time** (owner, 2026-12-05: "Not show them all once but one by one like meteors"): a switch picks the cluster, the way the Astraeus meteor showers demo switches between the Perseids and the Geminids. Each cluster opens as its own scene, viewed from the Sun, with its member stars drawn from real Gaia measurements and the notable stars tappable for a card. The cluster's name and distance tell the visitor where it sits. The app also tests whether `scene.addFixedPoints`, which Astraeus made public in 0.14.0, is enough for a real consumer.

Set this repository up the way the owner's other Astraeus apps are set up (see `/home/user/code/zodiac` or `/home/user/code/neo`: a Vite + TypeScript app, `AGENTS.md`, and the Savepoint workflow starting with `savepoint-idea`). Ask the owner before copying anything beyond that scaffolding.

## Ground rules

- **Do not change the engine.** Use `astraeus` from npm only, with no deep imports and no copied engine internals. If the app needs something the engine does not offer, write it in `docs/astraeus-improvements.md` (what you needed, what you tried with the public API, the smallest general primitive that would solve it) and tell the owner. Engine changes happen in the Astraeus repo, not here.
- **The data belongs to the app.** Catalogue data lives in this repo, never in the engine.
- **Reliable where data exists, plausible where it doesn't, and explicit about the difference.** Every number shown comes from a named source, or is labelled as derived or illustrative.
- **The owner judges the look** on a local preview, on desktop and on a phone. Panels must not overlap at 375x667 or 1280x720; design phone-first.
- **Tune looks through settings with live sliders**, not hardcoded constants. Astraeus's point-size looks (`pointMaxPx`/`pointMinPx`) are the model for this.
- Prefer the long-term general fix over a special case. When the same trap could recur, add a test that catches it.

## Decisions to put to the owner before planning

Ask one at a time, each with a recommendation:

1. **What counts as a cluster.** Bound open clusters only, or also moving groups and associations? The nearest groups (the Ursa Major group, about 25 pc) are not bound clusters, and the answer changes the top ten. Recommend open clusters only, as classed in Hunt & Reffert 2024, with a note naming the nearer groups that were left out.
2. **How to rank "nearest".** Recommend the catalogue's distance to the cluster centre, from the mean parallax. State the source and the uncertainty on each card.
3. **Which members to show.** All members, or a membership-probability or tidal-radius cut? For the Hyades the owner chose the main cluster by default (459 stars within 9 pc of the centre), with all 927 as a toggle.
4. **The switch.** The shape is already settled: one cluster at a time, chosen from a switch, like the meteor showers. Ask the order: nearest first, recommended, so the default is the nearest cluster. Ask what each scene opens on: the view from the Sun toward the cluster, as the Hyades demo does, recommended. And ask whether a "Fly to core" and a Moon-size circle for scale carry over from the Hyades.
5. **Bright stars without Gaia values** (for example Aldebaran in front of the Hyades): leave them out, source them from Hipparcos (CC BY-NC 3.0 IGO, "Credit: ESA"; non-commercial only), or source them from HYG v4.2 (CC BY-SA 4.0, which Astraeus already credits)? For the Hyades the owner kept Hipparcos with "Credit: ESA". Here, recommend HYG or leaving them out, to keep the app free of non-commercial data.
6. **Where it is hosted, and the name.**

## Data

- **Clusters and members:** Hunt & Reffert 2024, "Improving the open cluster census. III", A&A 686, A42, available as VizieR catalogue `J/A+A/686/A42` (tables `clusters` and `members`). Derive the top ten from the `clusters` table by distance, after the owner settles decisions 1 and 2. Do not take a list from memory.
- **Star values:** the members table carries Gaia DR3 positions, parallaxes, G and BP−RP. The distance is 1/parallax. For the Hyades every member's parallax error was under 10%, so no depth was modelled; check that per cluster. Farther clusters (about 100–300 pc) will have noisier depths, so say so, and consider the cluster's mean distance plus a scatter that is labelled as such.
- **Size of the data:** the Hyades extract (927 stars) is about 100 KB of JSON (46 KB compressed). Ten clusters can run to several thousand stars. Measure the download, and load each cluster's members only when they are needed if it is large.
- **A fetch tool:** copy the approach of the Astraeus repo's `packages/astraeus-demo-hyades/tools/data/fetch-hyades.mjs` (VizieR ASU TSV queries). Keep the raw source files' provenance: the query URL and the date fetched.

## Licences and credits (read 2026-12-05 for the Hyades)

- **Gaia DR3:** free to use with credit, "Credit: ESA, Gaia DPAC". Cite Gaia Collaboration 2016 (A&A 595, A1) and 2023 (A&A 674, A1). <https://gea.esac.esa.int/archive/documentation/GDR3/Miscellaneous/sec_credit_and_citation_instructions/>
- **Hunt & Reffert 2024 via CDS/VizieR:** the catalogue states no separate licence (its ReadMe returned 404 that day). The CDS asks that the data set and "CDS/VizieR" are cited. The preprint (arXiv:2403.05143) is CC BY 4.0. The owner's decision for the Hyades was "Cite and publish". Ask again here.
- **Hipparcos:** CC BY-NC 3.0 IGO, "Credit: ESA". It is non-commercial only; see decision 5.
- Give the app a short visitor credits list (one line per source, each with its link) and keep the technical licence notes in a separate file. In the Hyades demo, the notes file once leaked into the About panel; add a test so that can't happen.

## What astraeus 0.14.0 gives you

Read the package README sections "Bodies and paths", "Sky, camera, looks and views" and "Page address", plus the 0.14.0 changelog section. The main parts:

- **`scene.addFixedPoints(set)`:** points at fixed places about a body, drawn as one batch, each with its own colour and size. Input: `{ id, label, plane: "EQJ", center?, positionsKm, colors, sizesPx?, sizeWeights?, sizeScale?, picture?, blending?: "additive", flicker?, listed?, selectable?, provenance }`.
  - **Positions:** EQJ kilometres from `center` (default the scene's centre). Convert RA, Dec and distance yourself (ICRS treated as EQJ; they differ by under 0.1 arcsec).
  - **Sizes:** `sizeWeights` (0 to 1) draw between the looks `pointMinPx` and `pointMaxPx`, which change live through `setLook`, the page address (`pointmax`, `pointmin`) and the Developer drawer's sliders. Use `sizesPx` only for fixed markers. `sizeScale` multiplies a set's sizes, so a glow layer over a weighted set follows the same sliders.
  - **Styling:** `picture` plus `blending: "additive"` give host-drawn star glows. `flicker` twinkles the points; it steps only about 12 times a second while the scene is still, and is off under reduced motion.
  - **Tappable stars:** `selectable` points (`{ index, id, label, description?, facts?, knownLimitations?, provenance?, showLabel? }`) answer a tap with the same card a body-set member has.
  - **Hidden layers:** `listed: false` keeps a layer (for example a glow) out of the object menu and the labels.
  - **Errors:** bad input throws `SceneError` code `bad-fixed-points`.
- **The Sun as the centre:** the Hyades demo uses `addBody(sun)` and views from `lookOut("sun")`. At parsec scales the 1 au between Sun and Earth is invisible, and star distances are heliocentric.
- **Reach:** the camera's far plane and zoom-out widen to cover the farthest fixed point, which was proven at 27–112 pc for the Hyades. Ten clusters reach about 300 pc or more; check this early and record an improvement ask if it fails.
- **Known gaps** (from the Astraeus design notes). These may matter for a tour:
  - There is no runtime show/hide of a set; the Hyades Main/All toggle rebuilds the scene and carries the camera with `setStartView`.
  - `setViews` cannot name a fixed-point set.
  - An opening camera cannot stand at a fixed point.
  - A host cannot open the Developer drawer from its own button; the Hyades Sizes button calls `setLook` instead.
  - There is no renderer stats API.
  - Write each of these up as an ask if the app needs it. Do not work around one with internals.
- **Performance evidence:** in the Hyades bench, a real phone (Mali-G715) and a desktop both stayed at their refresh cap at 1,000, 2,000 and 5,000 stars for every renderer variant.

## Reference implementation: the Hyades demo

Public on GitHub at <https://github.com/anipatke/Astraeus>, under `packages/astraeus-demo-hyades/` (MIT). Live at <https://astraeus.anipatke.com/app.html?experience=hyades>. Read it before designing; copy what fits, with credit in a comment:

- `src/starMapping.ts`: one display mapping, with size weight from G and colour from BP−RP (a display choice, not a measured colour). Defaults are 6 px for the brightest and 1 px for the faintest.
- `src/starGlow.ts` and `src/starGlowTextures.ts`: the owner's chosen "C" look, dots for every star plus a core/halo/spike glow (ported from the owner's Star Explorer project) on the brightest stars, capped at 5% of those shown, as extra `listed: false` sets with `sizeScale` 5 and 5 × 1.8.
- `src/experiences/hyades/hyadesScene.ts`, `hyadesBar.ts`, `membership.ts`, `centre.ts`, `moonToggle.ts`, `sizeControls.ts`: the scene, the bar (Main/All, Fly to core, Fly to Sun, Moon, Sizes), the membership cut, the Sun marker, a Moon-size circle for scale, and the size sliders mapped onto `setLook` and carried across a rebuild.
- `credits/CREDITS.md` (the visitor credits) and `credits/hyades.md` (the notes).

**The switch pattern: the meteor showers demo** (live at <https://astraeus.anipatke.com/app.html?experience=showers>; code in the same repo):
- `packages/astraeus-site/src/showerSwitch.ts`: one data file per shower; the address names the choice (`?experience=showers&shower=geminids`); the lowest `order` is the default; the switch lists every entry.
- `packages/astraeus-demo-showers/src/experiences/`: each shower's scene and settings. Each cluster can be one entry in the same shape: a settings file with name, label, order, distance and source, plus its members file. Load only the chosen cluster's data, so the first download stays small whatever the cluster count.
- Changing the cluster rebuilds the scene; there is no runtime show/hide of a set. That matches the showers, so it is not a gap here.

## First steps

1. Scaffold the repo and run `savepoint-idea` with the owner. Use this brief as the source, and ask decisions 1–6.
2. Write a small fetch tool and pull the `clusters` table. Show the owner the candidate top ten (name, distance, member count, source) before fetching members.
3. Spike the switch with two clusters, the nearest and the farthest of the ten, before building panels. Each is its own scene viewed from the Sun. Confirm camera reach at the farthest distance, frame rate on the largest member list, and that switching loads only the chosen cluster's data.
4. Keep `docs/astraeus-improvements.md` current, and tell the owner when it gains an entry.
