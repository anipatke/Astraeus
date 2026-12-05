---
id: T-483
title: Put Hyades in the public build
objective: O-105
status: planned
check_waiver: {task: T-483, reason: 'Owner said "ok continue" to running O-105 the same way as O-104 (orchestrate, 2026-12-05): standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: orchestrate-o105-20261205}, recorded_at: '2026-12-05T01:51:37Z'}
depends_on: []
owner_validation: {required: false}
planned_by: {role: planner, session: plan-o105-20261205}
---

# Put Hyades in the public build

## Outcome

A public build (`ASTRAEUS_PUBLIC_BUILD=1`) includes `app.html?experience=hyades`, opening the C look with its data. Its credits are written for public use, and the Data page carries the credit lines each source asks for.

## User Check

None at this step. The owner sees the public demo at the landing-card step.

## Done When

- `hyades` is a public entry in `packages/astraeus-site/src/main.tsx`, not in SYNTHETIC. It is removed from `SYNTHETIC_KEYS` in `public-build-assets.mjs`. The publicBuild, public-addresses, entryChoice, pageTitle and demoAbout checks list it as public. Every check that lists public pages names it (lesson O-079: if `check:browser`'s driver lists public addresses, add it there too).
- `npm run check:public-build` is green, and its results show the Hyades data in the public build and no local-only bytes.
- The Hyades page's own download (raw and gzip) is measured against its page limit in `load-budget.mjs`. If a new page limit is needed, or the measure is over, stop and report the numbers; the owner decides.
- `packages/astraeus-demo-hyades/credits/hyades.md` no longer says local-only or spike-only. It records the reuse terms read on 2026-12-05 (O-105 Decisions) and the owner's decisions "Keep it, credit ESA" and "Cite and publish".
- `assets.html` Credits has rows for Gaia DR3 ("Credit: ESA, Gaia DPAC"; Gaia Collaboration 2016 and 2023), Hunt & Reffert 2024 (A&A 686, A42) via CDS/VizieR, and Hipparcos for Aldebaran ("Credit: ESA", CC BY-NC 3.0 IGO). The credits tests (`assetsPageCredits`, `assetsSections`) cover them.

## Context Files

`packages/astraeus-site/src/main.tsx` (the SYNTHETIC map and the hyades entry), `packages/astraeus-site/tools/validate/public-build-assets.mjs`, `packages/astraeus-site/tools/validate/public-addresses.mjs`, `packages/astraeus-site/tools/validate/load-budget.mjs`, `packages/astraeus-site/tests/publicBuild.test.ts`, `packages/astraeus-site/tests/demoAbout.test.ts`, `packages/astraeus-site/tests/assetsPageCredits.test.ts`, `packages/astraeus-site/assets.html` (Credits section), `packages/astraeus-demo-hyades/credits/hyades.md`; `.savepoint/objectives/O-105-hyades-on-the-public-site/Objective.md` (Decisions).

## Design References

`.savepoint/Design.md` under `Core layers and demos`, `Size budgets are split`.

## Guardrails

ARCH-01, PROV-02, TEST-01..04.

## Implementation Plan

1. Move the entry to public and update every public list and check.
2. Build public, then measure the page and its data.
3. Rewrite the credits and add the Data page rows.

## Boundaries

No engine change. No landing page change (the landing-card step). No change to other demos' public status.

## Technical Verification

Focused site and demo tests, then `npm run check:public-build`. A browser step only if the driver lists public addresses; ask the coordinator first.

## Technical Evidence

Pending execution.

## Drift Notes

Pending.
