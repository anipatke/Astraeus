---
id: T-471
objective: O-103
title: Bring in the Hyades snapshot and the test stars
status: planned
check_waiver: {task: T-471, reason: 'Owner said "orchestrate O103" (G-029, 2026-12-04): standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: orchestrate-o103-20261204}, recorded_at: '2026-12-04T07:20:29Z'}
depends_on: []
owner_validation: {required: false}
planned_by: {role: planner, session: plan-g029-20261204}
---

# Bring in the Hyades snapshot and the test stars

## Outcome

A new private package, `packages/astraeus-demo-hyades` (in the pattern of `astraeus-demo-showers`), holds the real snapshot, its fetch tool, credits and a seeded stress generator. Nothing from it reaches the engine.

## User Check

None. The owner sees the data through the scene.

## Done When

- `tools/data/fetch-hyades.mjs` reproduces `data/hyades-hr24.json` from VizieR J/A+A/686/A42 `members` (`Name=Melotte_25`): 927 rows with Gaia DR3 id, RA/Dec (ICRS, J2016.0, deg), parallax (mas), G, BP−RP, `Prob` and `inrt`. The tool checks the count against `clusters.N` = 927.
- `data/aldebaran.json`: Hipparcos (HIP 21421) position, parallax, magnitude and colour, flagged `member: false`.
- `credits/hyades.md`: source and paper citation; epoch J2016.0; units; frame ICRS; membership is every HR24 member (with the 386 inside the tidal radius noted); depth is 1/parallax, with every error under 10% and no assumed depth; colour and size come from G and BP−RP; Aldebaran is foreground. It also records the CDS/VizieR and Gaia DR3 (ESA/Gaia/DPAC) reuse terms as checked, and that the file stays out of distributable builds.
- `src/stress.ts`: seeded points (one fixed seed) for 1k, 2k, 5k and 10k in one fixed cluster-sized volume at the Hyades distance, with a magnitude spread; labelled synthetic in name and data. Tests cover determinism and a 927-row schema check.
- `packageBoundaries.test.ts` stays green (the package imports only `astraeus`).

## Context Files

`packages/astraeus-demo-showers/package.json`, `packages/astraeus-demo-showers/tools/data/fetch-meteoroid-orbits.mjs` (structure only), `packages/astraeus-demo-showers/credits/` (one file, as a pattern), `packages/astraeus-site/tests/packageBoundaries.test.ts`.

## Design References

`.savepoint/Design.md` under `Core layers and demos`.

## Guardrails

ARCH-01, PROV-01, DATA-01, TEST-01.

## Implementation Plan

1. Scaffold the package and workspace entry.
2. Write the fetch tool, run it once, and commit the JSON extract.
3. Write the Aldebaran record and the credits.
4. Write the stress generator and tests.

## Boundaries

No scene yet; nothing in the engine; nothing in a public build.

## Technical Verification

Package tests; configured gates at handoff.

## Technical Evidence

Pending execution.

## Drift Notes

Pending.
