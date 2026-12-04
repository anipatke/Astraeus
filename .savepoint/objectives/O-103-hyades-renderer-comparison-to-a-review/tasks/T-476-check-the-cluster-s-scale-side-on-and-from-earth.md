---
id: T-476
objective: O-103
title: Check the cluster's scale side-on and from Earth
status: planned
check_waiver: {task: T-476, reason: 'Owner said "orchestrate O103" (G-029, 2026-12-04): standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: orchestrate-o103-20261204}, recorded_at: '2026-12-04T08:36:14Z'}
depends_on: [{task: T-473, requires: clear}]
owner_validation: {required: true}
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

Pending execution.

## Drift Notes

Pending.
