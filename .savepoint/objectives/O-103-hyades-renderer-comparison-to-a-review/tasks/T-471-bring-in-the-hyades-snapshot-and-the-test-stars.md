---
id: T-471
objective: O-103
title: Bring in the Hyades snapshot and the test stars
status: done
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

Extra reads (path, reason): none beyond Context Files; `agent-skills/savepoint-task/SKILL.md`, builder rules. Web (reason: reuse terms and Aldebaran record named by the brief): VizieR ASU I/311/hip2 and I/239/hip_main for HIP 21421; https://cds.unistra.fr/legals/ (200); https://gea.esac.esa.int/archive/documentation/GDR3/Miscellaneous/sec_credit_and_citation_instructions/ (checked 2026-12-04). The brief's CDS page cds.unistra.fr/vizier-org/licences_vizier.html and cds.u-strasbg.fr/vizier-org/licences_vizier.html returned 404.

| Done When | Evidence |
|---|---|
| fetch tool reproduces `data/hyades-hr24.json`, 927 rows with the named columns, checks count vs clusters.N | `node packages/astraeus-demo-hyades/tools/data/fetch-hyades.mjs` ran: "927 members written" (it throws unless rows = clusters.N 927, inrt count = clusters.Nt 386, ids unique, every parallax error < 10%, ranges). Columns: gaiaDr3, insideTidalRadius (inrt), membershipProbability (Prob), raDeg, decDeg, parallaxMas, parallaxErrorMas, gMag, bpRp. Tests `hyadesData.test.ts` "927-row schema check" (2 tests) and "fetch tool parsing and checks" (2 tests incl. count mismatch, malformed rows) |
| `data/aldebaran.json` HIP 21421, member false | File: Hipparcos new reduction I/311/hip2 (RA 68.98000194, Dec 16.50976158, plx 48.94+-0.77, pm), V 0.87 from I/239/hip_main, B-V 1.538, epoch J1991.25, not propagated (note in file); test "data/aldebaran.json" |
| `credits/hyades.md` content | `packages/astraeus-demo-hyades/credits/hyades.md`: sources, paper, J2016.0, units, ICRS, 927 members with 386 inside tidal radius, depth 1/parallax with all errors < 10%, G/BP-RP, Aldebaran foreground, CDS/VizieR and Gaia DR3 (ESA/Gaia/DPAC) terms quoted with URLs and date, stays out of distributable builds. Prose; no test |
| `src/stress.ts` seeded 1k/2k/5k/10k, one volume, magnitude spread, labelled synthetic; tests for determinism and 927-row schema | `stress.test.ts` (5 tests): synthetic name/flag/sourceType "illustrative"; deterministic and prefix property; r50 3-4.5 pc, 80-90% inside 10 pc, max 65 pc; G/BP-RP medians vs real members; centre vs snapshot medians. Schema test in `hyadesData.test.ts` |
| packageBoundaries stays green, imports only `astraeus` | `packageBoundaries.test.ts` passes; package added to PUBLIC_API_DEMOS (its src imports `astraeus` only; src imports nothing outside the package) and package count 13 to 14 |

Commands: `npm run typecheck` clean; eslint (use-typescript6) on packages/astraeus-demo-hyades/src and tests clean (the .mjs tool is ignored by the lint config); `npx prettier --check packages/astraeus-demo-hyades` clean; `npx vitest run packages/astraeus-demo-hyades packages/astraeus-site/tests/packageBoundaries.test.ts`: 3 files, 21 tests passed. `npm install` linked the workspace; package-lock.json gained only the two astraeus-demo-hyades entries (npm's other rewrite of `libc` fields was reverted by hand); no new third-party dependency.

Files changed: packages/astraeus-demo-hyades/{package.json, tools/data/fetch-hyades.mjs, tools/data/fetch-hyades.d.mts, data/hyades-hr24.json, data/aldebaran.json, credits/hyades.md, src/catalogue.ts, src/stress.ts, tests/hyadesData.test.ts, tests/stress.test.ts}; packages/astraeus-site/tests/packageBoundaries.test.ts (package count and PUBLIC_API_DEMOS entry); package-lock.json.

For T-472: `memberEntries(rows)` + `catalogueToPositionsKm(entries)` give `positionsKm` (EQJ km about the scene centre; ICRS treated as EQJ, under 0.1 arcsec apart; 1 pc = 3.0856775814913673e13 km); `makeSyntheticStressSet(count)` returns positionsKm, gMag, bpRp (counts in STRESS_COUNTS; N is a prefix of larger sets; seed STRESS_SEED). Centre of the stress volume is the median member direction (68.966, 15.851 deg) at the published dist50 47.19 pc (the median of 1/plx is 48.7 pc).

Limitations: the stress generator's G/BP-RP come from 11-point quantile tables of the real members (hardcoded; a test checks medians, not the table); Aldebaran has no Gaia G/BP-RP (T-473 converts V and B-V and states it); the per-catalogue ReadMe for J/A+A/686/A42 and Hipparcos terms were not checked; no browser run; full gate left to the coordinator. Data fetched 2026-12-04.

## Drift Notes

- Design.md `Core layers and demos` / codebase map: new private package `astraeus-demo-hyades` (data: HR24 snapshot, Aldebaran; tools: fetch-hyades; src: catalogue conversion and a synthetic stress generator); listed in the package-boundary test as a public-API demo; package count 14. Deferred to the integration Task (T-475) to account for.
- The brief's CDS licence URL is gone (404); credits cite https://cds.unistra.fr/legals/ instead.
