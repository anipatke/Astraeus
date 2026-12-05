---
id: T-483
title: Put Hyades in the public build
objective: O-105
status: done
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

| Done When | Evidence |
|-----------|----------|
| `hyades` public, out of SYNTHETIC and SYNTHETIC_KEYS; lists name it | `main.tsx`: entry moved to a new `DEMOS` record (outside the `__PUBLIC_BUILD__` switch), `LISTS.demos = Object.keys(DEMOS)`, `build()` handles `kind: "demo"`. `entryChoice.ts`: new `demo` kind and optional `demos` list. `SYNTHETIC_KEYS` no longer lists "hyades". `entryChoice.test.ts`: new case opens hyades when listed, default when not. `publicBuild.test.ts`: the "same entry keys main.tsx mounts" regex no longer includes hyades (planned edit; the pinned list otherwise unchanged). `demoAbout.test.ts`: comment only (count 4 unchanged). pageTitle/publicBuild public-addresses lists: `DEMO_ADDRESSES` (public-addresses.mjs) NOT changed: it is the list the home page must link (homePage.test), so adding it needs the landing card (next Task). Browser driver (`browser-smoke.mjs`, `browser-steps.mjs`) does not list hyades and was not changed. |
| `npm run check:public-build` green with Hyades data, no local-only bytes | Run 2026-12-05, evidence `docs/evidence/public-build-20261205T015617Z/`: public-build-assets passed, public-addresses passed. `public-build.log` lists `hyades-hr24-*.js` 98.89 kB / 45.87 kB gzip, `aldebaran`, `hyadesScene`, `hyades` (credits), `membership`, `sizeControls`, `hyadesBar`, `moonToggle` chunks; the data-local check passed. |
| Page download measured vs page limit | No Hyades page entry exists in `load-budget.mjs`; the check passes because the Hyades chunks are runtime-only (I-217). Own share by build log: raw about 119.4 kB, gzip about 56.4 kB (hr24 98.89/45.87, hyadesScene 8.78/4.26, credits 4.63/2.40, aldebaran 1.23/0.73, sizeControls 2.40/1.12, membership 1.50/0.77, hyadesBar 1.14/0.68, moonToggle 0.86/0.54); FixedPointsView 3.72/1.81 may be shared. Plus the Moon switch fetches the moon/Earth pictures. Not set or changed: owner decides whether to add a page limit. |
| credits/hyades.md public | Rewritten: spike/local wording removed; reuse terms 2026-12-04/05 and owner decisions "Keep it, credit ESA", "Cite and publish" recorded. |
| assets.html Credits rows | Three rows added before "Orbits and positions": Hyades stars (Gaia DR3), Hyades membership, Aldebaran (Hipparcos). New test in `assetsPageCredits.test.ts` checks their licence, credit lines and `ok` status. |

Follow-up (owner 2026-12-05, "Limit plus guard test (Recommended)"): `load-budget.mjs` has a Hyades page set `app.html?experience=hyades` (APP_SHARED, hyadesScene, hyades-hr24, aldebaran, hyades credits, membership, sizeControls, hyadesBar, moonToggle, FixedPointsView, centre, scene). Own share on the public build: 1,783,480 B raw, 562,894 B gzip (first load 2,373,856 / 749,271 less engine 590,376 / 186,377; the earlier 119 kB figure was only the Hyades-specific chunks). Limits 1,873,000 raw / 592,000 gzip (plus 5%, next 1,000 B). No pictures listed: the Moon switch is a drawn sky figure (the sets list the pictures an experience draws). Guard: `tests/publicPageSets.test.ts` derives the public ids from main.tsx's DEMOS keys, `PUBLIC_PLANETS`, the Apollo default and the showers package's data files, and fails when any lacks a PAGES entry; planted-key cases (a demo key, a shower file) prove it fails on a missing set. `publicBuild.test.ts` pinned PAGES id list gained the hyades id (planned edit). `npm run check:public-build` passed again (evidence docs/evidence/public-build-20261205T015908Z/) with the Hyades page measured.

Commands: `npm run typecheck` (clean); eslint (use-typescript6) on changed TS/mjs files clean; prettier --check on changed files, assets.html and hyades.md clean (main.tsx reformatted); `npx vitest run` on entryChoice, assetsPageCredits, assetsSections, publicBuild, demoAbout, pageTitle, packageCredits, checkPublicBuild, packageBoundaries, homePage tests and all of packages/astraeus-demo-hyades: 17 files, 166 tests passed; `npm run check:public-build` passed. No browser run.

Files changed: packages/astraeus-site/src/main.tsx, src/entryChoice.ts, assets.html, tests/entryChoice.test.ts, tests/assetsPageCredits.test.ts, tests/publicBuild.test.ts, tests/demoAbout.test.ts, tools/validate/public-build-assets.mjs, packages/astraeus-demo-hyades/credits/hyades.md. Limitations: no browser check of the opened page; page limit undecided.

## Drift Notes

- Design.md `Core layers and demos`: site entry now has a `demo` entry kind (single-scene real-data demos, `DEMOS`) beside planets, showers and made-up scenes; Hyades is public.
- Design.md `Size budgets are split`: Hyades now has a page set and limit (1,873,000 raw / 592,000 gzip, owner 2026-12-05) and a guard test (`publicPageSets.test.ts`) that fails when a public experience has no page set.

Coordinator wave gate (orchestrate-o105-20261205): `npm run typecheck && npm run lint && npm test` exit 0; 378 files, 5941 passed, 2 skipped. Owner decision on the page limit: "Limit plus guard test (Recommended)". Coordinator compared own shares in docs/evidence/public-build-20261205T015908Z: Hyades 1,783,480 / 562,894 against Apollo 4,148,149 / 2,743,933, Jupiter 6,499,613 / 4,436,999, showers 8,652,596 / 6,469,077 (same measure). Marked done by the coordinator under the owner's "ok continue".
