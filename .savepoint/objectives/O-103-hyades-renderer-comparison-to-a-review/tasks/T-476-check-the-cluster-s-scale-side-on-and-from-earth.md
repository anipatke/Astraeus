---
id: T-476
objective: O-103
title: Check the cluster's scale side-on and from Earth
status: done
check_waiver: {task: T-476, reason: 'Owner said "orchestrate O103" (G-029, 2026-12-04): standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: orchestrate-o103-20261204}, recorded_at: '2026-12-04T08:36:14Z'}
depends_on: []
owner_validation: {required: true, accepted_check: C-229, accepted_by: {role: owner, session: morning-o103-20261205}}
planned_by: {role: planner, session: orchestrate-o103-20261204}
---

# Check the cluster's scale side-on and from Earth

## Outcome

A developer-only scale check in the Hyades demo shows whether the sparse spread past the bright cluster comes from the catalogue, the coordinate transform or the camera framing, without moving or resizing any star to make it look right. It has two parts:
- a side-on, effectively orthographic view of the real scene, with Earth, the cluster centre, a parsec ruler and a 9 pc reference sphere marked, and a toggle between the stars inside 9 pc and all 927 candidates;
- from Earth, a degree grid or reference circles plus a half-degree Moon-sized marker.

It ends with matched screenshots, measured distances and counts, and a short verdict: geometry error or visual presentation.

## Why

Owner request, 2026-12-04, pasted during the T-473 look: "Sanity-check the physical scale of the Hyades demo before changing how it looks … Find out whether that spread comes from the catalogue, the coordinate transform, or the way the camera frames the scene. Do not shrink or reposition stars to make the image look right."

Coordinator pre-check, read-only, 2026-12-04. Every figure comes from `data/hyades-hr24.json` with the HR24 cluster centre RA 66.70864584, Dec 16.08079780, dist50 47.19065976 pc:
- Earth to centre is 47.19 pc (153.9 ly). The 9 pc sphere spans 22.0° from Earth, and its near edge is 38.2 pc away.
- 459 of 927 members lie within 9 pc of the centre. By radius: 231 within 5 pc, 496 within 10, 639 within 15, 717 within 20, 787 within 30.
- HR24's own tidal-radius flag (`inrt`, rt = 8.62 pc) marks 386 members.
- Median membership probability falls with radius: 0.66 within 9 pc, 0.34 at 9–20 pc, 0.25 at 20–40 pc and 0.25 at 40–90 pc.
- The outermost six members are 72.5–81.8 pc from the centre and 99.6–112.0 pc from Earth, all with probability about 0.24–0.25 and `inrt` 0.
- Three rows (Gaia DR3 3000485116724033792, 2951798192092949760, 48026706558487040) were re-fetched from VizieR and match the file exactly.
- HR24 does not label the outer stars as tidal-tail members, so don't call them that.

## User Check

The owner opens the developer scale view on localhost:5490 (`app.html?experience=hyades&…`, addresses in Technical Evidence). Side-on, they toggle "inside 9 pc" and "all 927" at the same zoom and read the ruler and the sphere. From Earth, they compare the grid or circles and the Moon marker with the cluster. Then they read the verdict.

## Done When

- **Same coordinates.** A test captures the exact `addFixedPoints` positions the scene passes (public call, as in the T-472 tests). It proves:
  - Earth (the scene centre) is the origin of the star positions, and both are in km;
  - each star's distance from the origin equals 1000/parallax pc to 1e-9 relative;
  - one uniform scale applies on all three axes, with no depth stretch: the vector norm equals the catalogue distance, and the direction equals the RA/Dec unit vector;
  - Earth to the HR24 centre is 47.19 pc;
  - the counts above (459 within 9 pc, and the others) come from the scene's own positions.
- **Side-on view, developer-only.** It reuses existing Astraeus controls where possible: the camera views and presets, the experimental layer for the ruler and the sphere outline drawn as reference points (flagged as display aids in their card), and the existing picker or address for the toggle. An orthographic camera isn't required. A far-away, narrow-field camera whose perspective error across the cluster is under 1% is acceptable; state the error. Earth, the cluster centre, a parsec ruler (ticks every 1 pc, labelled every 10 pc, as long as the Earth–centre line) and the 9 pc sphere are marked. Aldebaran is marked as foreground and excluded from the counts.
- **Toggle.** "Inside 9 pc" (459) and "all 927", at the same zoom. The counts and the outermost points' distances, from the centre and from Earth, appear in the card or the evidence.
- **From Earth.** Reference circles or a degree grid (the existing `addSkyFigures` reference circles if they suit), the 22° circle of the 9 pc sphere around the centre direction, and a half-degree Moon-sized marker. These are display aids only.
- **Separation.** The catalogue positions are untouched. Display choices (minimum point size, halo size, faint-star visibility) stay in `starMapping.ts` / `starGlow.ts` and are not used to fix geometry.
- **Owner-requested screenshots** (an explicit owner ask, an exception to the browser policy's no-screenshot rule for checks). They're saved under `docs/evidence/hyades-scale-<utc>/`: side-on inside 9 pc, side-on all 927, Earth view with grid and Moon marker, all at the same viewport (1280x720), pixel ratio and zoom. One browser job at a time.
- **Verdict and recommendation** in Technical Evidence: geometry error or visual presentation. If the coordinates check out, recommend a main-cluster default with the wider catalogue as a toggle. That's a recommendation only, not built as the default in this Task.

## Context Files

`packages/astraeus-demo-hyades/src/catalogue.ts`, `packages/astraeus-demo-hyades/src/experiences/hyades/hyadesScene.ts`, `packages/astraeus-demo-hyades/tests/hyadesScene.test.ts` (capture pattern), `packages/astraeus/src/api/fixedPoints.ts`, `packages/astraeus/src/api/scene.ts` (`addSkyFigures`, camera presets, `setViews`), `docs/agents/browser-policy.md`; the T-470, T-472 and T-473 Drift Notes.

## Design References

`.savepoint/Design.md` under `Sky figures`, `The sky view`, `Views of one scene`.

## Guardrails

ARCH-01, ARCH-02, PROV-01, TEST-01..03.

## Implementation Plan

1. Write the coordinates test.
2. Build the side-on view, ruler, sphere and toggle (developer-only).
3. Add the Earth-view grid and Moon marker.
4. Take the screenshots and write the verdict.

## Boundaries

No change to catalogue positions, and no shrinking or moving of stars. No renderer choice, no Pleiades, and nothing in the public build. An engine change only if a generic capability is missing, and then report first.

## Technical Verification

Demo and site tests; the configured gates at handoff; one headless capture run for the screenshots.

## Technical Evidence

Builder session 2026-12-04 (orchestrated, step check waived). Stages: build -> test -> audit. Owner validation pending.

### Addresses (owner preview, localhost:5490)

- Side-on, inside 9 pc: `http://localhost:5490/app.html?experience=hyades&scale=side-core`
- Side-on, all 927: `http://localhost:5490/app.html?experience=hyades&scale=side-all` (`&scale=1` is the same)
- From Earth, all 927: `http://localhost:5490/app.html?experience=hyades&scale=earth-all` (`earth-core` for inside 9 pc)
- The scale picker (top bar) switches the four; the normal entry `?experience=hyades` is unchanged (A/B/C picker, opening view). The side-on modes open from Earth and the host turns the camera side-on about a second after load; the Camera panel's "Side-on (scale check)" does the same by hand.

### Verdict (for the owner)

**Visual presentation, not a geometry error.** The positions are exactly the catalogue's: each star sits at 1000/parallax pc along its RA/Dec direction, measured from Earth, with one km-per-pc factor on all three axes (worst relative distance error < 1e-9, direction < 1e-12). The engine's scale policies all map km linearly (`scalePolicy.ts`: `EarthRadiusScale.mapPosition` is a plain multiplication), so nothing stretches depth. The sparse spread is in the catalogue: 459 of the 927 HR24 members lie within 9 pc of the centre, and 210 lie more than 20 pc out. Those outer members have a median membership probability of 0.25 and are flagged outside the tidal radius. Their distance errors are small (median 0.21 pc), and their line-of-sight spread (RMS 22.7 pc) matches their sideways spread (23.7 pc per axis), so parallax error is not smearing the cluster along the line of sight. 193 of those 210 lie farther from Earth than the centre does. HR24 does not call them tidal-tail members. From Earth they cover a sky area far wider than the 22° the main cluster covers. Every star is drawn at a fixed screen size, and the 40° opening view mixes these faint, low-probability outliers with the core, so the cluster looks diluted.

**Recommendation (not built):** open on the main cluster by default (the members within about 9 pc of the centre, or HR24's tidal-radius flag, 386), and offer the full 927 as a toggle with a card saying what the outer members are.

### Measured from the scene's own positions (`tests/hyadesScale.test.ts`)

- Earth to HR24 centre: 47.19065976 pc (HR24 dist50; `snapshot.provenance.published.distanceMedianPc`). The 386 members flagged inside the tidal radius have a median distance of 46.98 pc. The median of all 927 is 48.74 pc, pulled outward by the outer members.
- HR24 centre and radii: re-fetched in this session from VizieR J/A+A/686/A42/clusters, Melotte_25, via the fetch tool's mirror (vizier.cfa.harvard.edu): RA 66.70864584, Dec +16.08079780, dist50 47.19065976 pc, rt 8.62 pc, rtot 55.06 pc, N 927, Nt 386. These match the coordinator's figures. The coordinator's three member-row spot-checks are reused, not re-fetched.
- Counts by distance from the centre: 231 within 5 pc, 459 within 9, 496 within 10, 639 within 15, 717 within 20, 787 within 30. HR24 flags 386 members inside the tidal radius. Aldebaran is a separate set and is not counted.
- The 9 pc sphere is 21.99° across from Earth, and its near edge is 38.19 pc from Earth.
- Median membership probability: 0.66 within 9 pc, 0.34 at 9–20 pc and 0.25 at 20–40 pc.
- The six outermost members (pc from the centre / pc from Earth / probability):

  | Gaia DR3 | From centre | From Earth | Probability |
  |---|---|---|---|
  | 3000485116724033792 | 81.84 | 112.00 | 0.246 |
  | 2951798192092949760 | 78.25 | 105.60 | 0.251 |
  | 3025000751394634880 | 75.33 | 111.85 | 0.244 |
  | 673103877311631232 | 74.35 | 99.62 | 0.242 |
  | 3024726904277042048 | 74.28 | 111.62 | 0.244 |
  | 3006412996226400896 | 72.55 | 103.58 | 0.244 |

  All six have `inrt` 0.
- Line-of-sight and sideways offsets from the centre: from a scratch script (`los.mjs`, same formulas, not kept), not a test. Within 9 pc: line of sight RMS 3.28 pc, sideways 3.05 pc per axis. Past 20 pc: 22.67 and 23.74 pc. Median distance error (d·σϖ/ϖ): 0.08 pc within 9 pc and 0.21 pc past 20 pc.

### Side-on camera and its perspective error

The orbit camera's field is fixed at 45° (`sceneFraming.ts` `CAMERA_FOV_DEG`), so a far orbit camera cannot be both nearly orthographic and well framed. The narrowest camera the engine has is a look-out at its minimum 5° field. At runtime a look-out can stand at any focus target, including a fixed-point set, but an opening camera or `setStartView` can name only a body or trajectory. So the scale check adds a one-point display-aid set (`scale-aid-vantage`) 1000 pc from the picture plane. The camera looks along the direction of increasing RA at the centre, with RA 336.71° and Dec 0 as the look direction. The picture plane holds Earth, the centre, the ruler and the sphere outline. The frame half-height at that plane is 43.66 pc.

Perspective error against the ruler is |depth|/(1000 − |depth|):
- inside 9 pc, at most **0.87%** (depth up to 8.67 pc, under 1%);
- all 927, at most **7.4%** (depth 68.7 pc, outer members only).

Every member and Earth fall inside the 16:9 frame: up to 0.85 of the half-height vertically and up to 1.3 half-heights across, which is within the 1.78 the 16:9 frame allows. In the picture Earth is on the right and the cluster's far side on the left: the camera looks from the cluster's east side, mirrored from the planned layout. The Earth–centre line is tilted 16° by the centre's declination, because the look-out keeps celestial north up.

### Screenshots (owner-requested; one headless run at a time)

`docs/evidence/hyades-scale-20261204T085700Z/`: `side-on-inside-9pc.png`, `side-on-all-927.png` (same camera and zoom), `earth-view-grid-moon.png`. All are 1280x720 at device pixel ratio 1, chromium-headless-shell (playwright-core) with SwiftShader WebGL, waiting 15 s after load. `capture-log.txt` records the URLs and times, with no console errors or warnings. The script's source is `capture-scale.mjs.txt`; it ran from the session scratch folder, outside `tools/validate`. An earlier run (085508Z) had the Moon marker at the cluster centre, hidden among the stars, so the marker was moved 17.5° south-west and the shots were retaken. The earlier folder was deleted, uncited.

### Done When -> evidence

| Done When | Evidence |
|---|---|
| Same coordinates: Earth is the origin, positions are in km | `hyadesScale.test.ts` "measures every position from Earth…": scene bodies are `[earth]`, no set names a centre, and KM_PER_PARSEC = 648000/π au |
| Distance = 1000/parallax to 1e-9 relative | "puts each star at exactly 1000/parallax…": worst < 1e-9, all 927 members and Aldebaran |
| One uniform scale, no depth stretch, direction = RA/Dec unit vector | Same test: every axis equals pc·KM_PER_PARSEC·u_i (worst < 1e-12), with u written independently in the test. The engine side is linear (`scalePolicy.ts`, read) |
| Earth to HR24 centre 47.19 pc | "has Earth 47.19 pc…": equals the snapshot's recorded dist50; the inside-tidal-radius median of 46.98 pc agrees within 0.25 pc |
| Counts from the scene's own positions | "counts the members…": 231/459/496/639/717/787 and 386; "finds the six outermost…"; "finds membership probability falling…" |
| Side-on view, developer-only, reusing controls | `&scale=` address (local-only entry, as before) plus the existing picker and Camera panel (`actions`). Aid sets use the experimental fixed-point layer, `listed: false`, illustrative provenance, and cards beginning "Display aid, not catalogue data, not counted." Test: "keeps the display aids apart…" |
| Perspective error stated (< 1%) | "is nearly orthographic side-on…": 0.87% inside 9 pc (< 1%), 7.4% for the outermost members; the frame contains everything |
| Earth, centre, ruler (1 pc ticks, 10 pc labels, Earth→centre), 9 pc sphere marked; Aldebaran foreground and uncounted | "marks Earth and the centre, a ruler tick each parsec…": 47 ticks at 1..47 pc on the Earth–centre line, 7 px every 10 pc with 10/20/30/40 pc cards, and a 9 pc outline in the picture plane. Aldebaran's own set says "(foreground)" and the centre card says it is not counted. Screenshots show the ruler labels for 20 and 30 pc; the label overlap rule hides the 10 and 40 pc labels, whose cards remain |
| Toggle 459 / 927 at the same zoom; counts and outermost distances in the card | Picker `side-core`/`side-all`, both on the one `SIDE_ON_CAMERA` (same vantage, 5°). Test "leaves members out for 'inside 9 pc' (459)…". The centre card (test-asserted text) gives the counts and the outermost member at 81.8 pc from the centre and 112.0 pc from Earth; the table above has all six |
| From Earth: circles, 22° circle, half-degree Moon marker, aids only | "from Earth: circles every 5°…": 5/10/15/20° circles about the centre, the 9 pc edge 21.99° across, and a 0.5° Moon circle 17.5° away. All are sky figures with "Display aid" cards and no aid point sets; the camera is a look-out from Earth at the HR24 centre, 45° field. Screenshot `earth-view-grid-moon.png` |
| Separation: catalogue positions untouched, display mapping not used for geometry | "leaves members out … never moves or resizes one": every drawn member's position equals its plain-scene position, its size equals the plain scene's and `sizePxFromG`, and its colour equals `rgbFromBpRp`. `starMapping.ts` and `starGlow.ts` are unchanged |
| Owner-requested screenshots, 1280x720, same pixel ratio and zoom | `docs/evidence/hyades-scale-20261204T085700Z/` (three PNGs plus the log and the script source) |
| Verdict and recommendation | Verdict section above: visual presentation; recommend a main-cluster default with the 927 as a toggle (not built) |

### Commands (focused gates, rule 7)

- `npm run typecheck`: pass.
- `node --require ./tools/lint/use-typescript6.cjs node_modules/eslint/bin/eslint.js` on the four changed or new source and test files: clean.
- `npx prettier --check` on the same files: clean.
- `npx vitest run packages/astraeus-demo-hyades/tests/ packages/astraeus-site/tests/loadingCoverChain.test.ts packages/astraeus-site/tests/demoAbout.test.ts packages/astraeus-site/tests/packageBoundaries.test.ts packages/astraeus-site/tests/publicBuild.test.ts`: 9 files, 102 tests passed. The demo folder alone is 5 files and 56 tests, 13 of them new in `hyadesScale.test.ts`.
- One headless capture job at a time (owner-approved exception), run twice as described above. No `check:browser` was run. The full gate is left to the coordinator.

### Files

Changed: `packages/astraeus-demo-hyades/src/experiences/hyades/hyadesScene.ts` (`scale` option, member text, scale picker and Camera action), `packages/astraeus-site/src/main.tsx` (reads `&scale=`, the scale picker's address switch, `showSideOn`).
New: `packages/astraeus-demo-hyades/src/experiences/hyades/scaleCheck.ts`, `packages/astraeus-demo-hyades/tests/hyadesScale.test.ts`, `docs/evidence/hyades-scale-20261204T085700Z/`.
No engine change: first download unchanged.

### Reads

Context Files read as listed. Extra reads, each to find out whether a narrow-field or orthographic camera exists and how the transform maps positions:
- `packages/astraeus/src/presentation/scalePolicy.ts` (mapPosition: linear?)
- `packages/astraeus/src/app/FixedPointsView.ts` (sync: policy remap)
- `packages/astraeus/src/api/cameraRequest.ts`, `presentation/startView.ts` (orbit pose fields, look-out field range 5–100°)
- `packages/astraeus/src/app/sceneFraming.ts` (CAMERA_FOV_DEG 45)
- `packages/astraeus/src/app/lookOut.ts`, `app/sceneCamera.ts` `applyLookOut`, `app/sceneTargets.ts` `focusAbsoluteOf` and `fixedPointAbsolute` (a look-out can stand at a fixed point)
- `packages/astraeus/src/api/planCamera.ts` `lookOut` and `#start` (the opening needs a body)
- `api/planParts.ts` `checkCameras`, `api/viewerCamera.ts` `setCamera`, `api/mount.ts` `MountedScene` and `api/viewerLink.ts` `whenAttached`
- `api/skyFigureInput.ts`, `core/provenance.ts` (source types), and `app/sceneFrame.ts` lines 380–391 (figures draw with the sky off)
- `packages/astraeus-site/src/main.tsx` (the hyades entry), `src/addressNavigation.ts` `switchAddress` (it deletes `view`, so the mode is one `scale` parameter)
- `packages/astraeus-demo-hyades/src/experiences/hyades/variantSwitch.ts`, `tools/data/fetch-hyades.mjs` (VizieR mirror), `data/*.json` headers

### Limitations

- The side-on view opens from Earth and is turned by the host: it retries `setCamera` every 250 ms, up to 10 s, until the camera stands at the vantage point. The screenshots show that it works headless. It was not tried on a phone.
- Perspective error over the outer members is 7.4%, not under 1%: a 5° look-out field is the engine's narrowest. The ruler and outline lie in the picture plane and read true.
- Labels: the 10 and 40 pc ruler labels and the 20° circle label are hidden by the overlap rule or the frame edge in the screenshots.
- The coordinator's three VizieR member-row spot-checks were reused, not re-fetched. The cluster row was re-fetched.
- The owner has not yet judged how it looks.

### Owner acceptance (2026-12-04T20:00:46Z)

Owner, 2026-12-05: chose "C: dots + glow on the brightest (Recommended)" as the stellar renderer, and answered "Accept all four (Recommended)" to signing off T-473 (the look, including the Moon button), T-474 (the phone and desktop bench tables), T-476 (the scale check verdict) and T-475 (the review and the C choice). This is recorded against C-229 (CLEAR) and marked done by the coordinator on the owner's instruction.

## Drift Notes

For Design.md `Core layers and demos` (deferred to the integration Task T-475): the Hyades entry also takes `&scale=side-core|side-all|earth-core|earth-all` (`&scale=1` = side-all). This developer scale check lives in `astraeus-demo-hyades/src/experiences/hyades/scaleCheck.ts`. Its display aids are separate unlisted fixed-point sets and sky figures with illustrative provenance, and the scale picker replaces the renderer switch in that mode.

Engine follow-ups for a decision, not made here (size cap):
- An opening camera (`camera.lookOut` / `setStartView`) cannot stand at a fixed point, although a runtime `setCamera` or an action can. The host works around this with `showSideOn` retries.
- There is no orbit-camera field of view and no orthographic option; a 5° look-out from an aid point stands in.
