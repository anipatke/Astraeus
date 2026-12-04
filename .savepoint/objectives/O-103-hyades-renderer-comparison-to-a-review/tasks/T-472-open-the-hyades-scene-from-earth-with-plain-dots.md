---
id: T-472
objective: O-103
title: Open the Hyades scene from Earth with plain dots
status: done
check_waiver: {task: T-472, reason: 'Owner said "orchestrate O103" (G-029, 2026-12-04): standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: orchestrate-o103-20261204}, recorded_at: '2026-12-04T07:20:29Z'}
depends_on: [{task: T-470, requires: clear}, {task: T-471, requires: clear}]
owner_validation: {required: false}
planned_by: {role: planner, session: plan-g029-20261204}
---

# Open the Hyades scene from Earth with plain dots

## Outcome

On localhost:5490 (dev and local builds only), `?experience=hyades` opens the 927 members as variant A: baseline points coloured from BP−RP and sized from G, with no added effects. It opens in the Earth view toward the cluster, and visitors can orbit away. The sky is off, time is frozen at J2016.0 with `setTimeline({ none: true, at: "2016-01-01T12:00:00Z" })`, and hand-picked cards and labels are shown for γ, δ, ε, θ¹ and θ² Tau and Aldebaran (foreground, non-member) in the usual Astraeus panel.

## User Check

None at this step; the owner looks once all three variants exist.

## Done When

- A scene file under `packages/astraeus-demo-hyades/src/experiences/hyades/` uses only the front door and the experimental layer. A magnitude-to-size and colour mapping lives in one place, shared by later variants (the same exposure everywhere).
- Site registration: a dev and local entry like the made-up scenes, left out of the public build (`publicBuild`/`checkPublicBuild` tests green). If any browser step lists entries, `driver.mjs` is updated here (lesson O-079).
- Tests: the scene builds and `scene.check` passes; rendered member count is 927 and Aldebaran is excluded from it; the opening is the Earth view; the timeline is frozen at J2016.0.

## Context Files

`packages/astraeus-site/src/main.tsx` (registration, `__PUBLIC_BUILD__`), `packages/astraeus-site/src/entryChoice.ts`, `packages/astraeus-demo-showers/src/experiences/showers/showerScene.ts` (as a pattern), `packages/astraeus/src/api/scene.ts` (`setTimeline` none mode, `setViews`), `packages/astraeus/src/api/look.ts` (`sky`), `docs/agents/browser-policy.md`.

## Design References

`.savepoint/Design.md` under `Core layers and demos`, `The sky view`, `Views of one scene`.

## Guardrails

ARCH-01, API-01, API-06, TEST-01..03.

## Implementation Plan

1. Write the scene and the shared star mapping.
2. Register it locally in the site.
3. Add the tests.

## Boundaries

No change to Sun visuals, lighting, time controls or the public build.

## Technical Verification

Site and demo tests; configured gates at handoff.

## Technical Evidence

Extra reads (path, reason): none beyond Context Files and the builder brief, except `packages/astraeus/src/api/fixedPoints.ts`, `planTimeline.ts`, `planCamera.ts` (lookOut, `none` timeline: input shapes), `packages/astraeus-site/tools/validate/public-build-assets.mjs` and `tests/publicBuild.test.ts`, `demoAbout.test.ts`, `packageBoundaries.test.ts` (site tests that a new entry touches), T-469/T-470/T-471 evidence. Web: https://gea.esac.esa.int/archive/documentation/GDR3/Data_processing/chap_cu5pho/cu5pho_sec_photSystem/cu5pho_ssec_photRelations.html (Aldebaran colour conversion; read through a summarising tool, coefficients NOT compared with the printed table).

Design choices. Centre body: Earth alone (the scene's first body is its centre, so the sets measured "from the centre" are measured from Earth and the look-out stands exactly at the origin; no Sun, so no planet series to load; the 1 au offset would be irrelevant at 47 pc anyway). Opening: `camera.lookOut("earth", { direction: {68.97, 15.85} (median member direction), fovDeg: 40 })`. Aldebaran: its own `addFixedPoints` set (id `hyades-aldebaran`, one point), card says foreground and "NOT a cluster member", not in the 927 set. Mapping (`src/starMapping.ts`, shared by T-473): `sizePxFromG` linear 9 px at G 3 down to 2 px at G 15, clamped; `rgbFromBpRp` piecewise-linear stops from blue-white to orange; both constants exported (MAX_SIZE_PX, MIN_SIZE_PX, BRIGHTEST_G_MAG, FAINTEST_G_MAG, COLOUR_STOPS). `gaiaFromJohnson`: Gaia DR3 documentation Table 5.9 (Riello+2021): BP-RP from B-V (quintic) and G-V from BP-RP (cubic): Aldebaran BP-RP 1.895, G 0.193.

Cross-match (brief's rough positions, nearest member by angular separation, next-nearest > 4 arcmin each; magnitude and colour consistent with each star; not checked against SIMBAD or Hipparcos ids, no network lookup made):

| Star | Brief RA, Dec (deg) | Gaia DR3 id | Separation | G, BP-RP |
|---|---|---|---|---|
| γ Tau | 64.95, +15.63 | 3312052249215275904 | 0.16' | 3.40, 1.20 |
| δ¹ Tau | 65.73, +17.54 | 3314024566919613952 | 0.28' | 3.52, 1.19 |
| ε Tau | 67.15, +19.18 | 48026706558487040 | 0.27' | 3.28, 1.24 |
| θ¹ Tau | 67.14, +15.96 | 3312748824193704832 | 0.27' | 3.58, 1.16 |
| θ² Tau | 67.17, +15.87 | 3312744219988782720 | 0.23' | 3.38, 0.40 |

(Separations are from the brief's two-decimal positions, so about 0.3' of that is the rounding.) `tests/hyadesScene.test.ts` asserts each card's row has that Gaia id.

| Done When | Evidence |
|---|---|
| Scene file under `src/experiences/hyades/` uses only the front door and the experimental layer; the magnitude-to-size and colour mapping is in one place, shared | `src/experiences/hyades/hyadesScene.ts` imports only `astraeus` and package-relative files (packageBoundaries green; PUBLIC_API_DEMOS lists the package). `src/starMapping.ts` is the one mapping (test "sizes and colours every dot through the shared mapping" checks all 927 dots; "the shared star mapping" 3 tests) |
| Site registration, dev/local only, public build unchanged; driver.mjs if a step lists entries | `hyades` entry in the SYNTHETIC map of `packages/astraeus-site/src/main.tsx` (empty under `__PUBLIC_BUILD__`), so `?experience=hyades` works in dev and is left out of a public build; `hyades` added to `SYNTHETIC_KEYS` in `public-build-assets.mjs` so the public-build leak check also looks for it; `publicBuild.test.ts` key-list test regex widened to `(synthetic[\w-]*\|hyades)`; site dependency on `astraeus-demo-hyades` added (package.json, package-lock). `driver.mjs` has no experience list (grep): unchanged. Full site test folder: 47 files, 500 passed (publicBuild, packageBoundaries, demoAbout, entryChoice, allowlistGrowth included) |
| Scene builds, `scene.check` passes | test "builds and passes scene.check" |
| Rendered member count 927, Aldebaran excluded | test "draws 927 members as one set and Aldebaran as a separate one-point set" (sizes, colours, positions 927; Aldebaran set 1 point); "refuses an Aldebaran flagged as a member" |
| Opening is the Earth view | test "is centred on Earth ... opens in the Earth view": bodies `["earth"]`, no set names another centre, pose `lookOut: "earth"` at RA 68.97, Dec 15.85, fov 40; sky off (`look.skyVisible` false) |
| Timeline frozen at J2016.0 | test "freezes time at J2016.0": `timeline.openUtcMs` = 2016-01-01T12:00:00Z, `playing` false |
| Plain dots (variant A) | test "is plain dots": no picture, blending or flicker on either set |
| Cards for γ, δ¹, ε, θ¹, θ² Tau and Aldebaran | test "has a card for each of the five members ... and for Aldebaran": ids, Gaia rows, card words; Aldebaran card says foreground and NOT a cluster member |

Commands: `npm run typecheck` clean; eslint (use-typescript6) on packages/astraeus-demo-hyades/src and tests, packages/astraeus-site/src/main.tsx and packages/astraeus-site/tests: clean; `npx prettier --check` on packages/astraeus-demo-hyades, the site files and tests: clean; `npx vitest run packages/astraeus-demo-hyades packages/astraeus-site/tests`: 47 files, 500 passed. No browser run, no engine change.

Files changed: added `packages/astraeus-demo-hyades/src/starMapping.ts`, `src/experiences/hyades/hyadesScene.ts`, `tests/hyadesScene.test.ts`; edited `packages/astraeus-demo-hyades/credits/hyades.md` (mapping and Aldebaran conversion), `packages/astraeus-site/src/main.tsx`, `package.json`, `tools/validate/public-build-assets.mjs`, `tests/publicBuild.test.ts` (key regex), `tests/demoAbout.test.ts` (credits count 3 to 4), `package-lock.json` (one dependency line).

Limitations: no browser or WebGL look (the owner judges on localhost:5490 after all variants exist); the Aldebaran conversion coefficients are unverified against the printed table; the tests capture the sets at the `addFixedPoints` call (public API) rather than the built layers, so draw-side behaviour rests on T-470's tests; `setViews` cannot name a set id (T-470 limitation), no views set; the five members are matched by position and magnitude only; dot size limits (9 to 2 px, G 3 to 15) and colour stops are first values for T-473 to keep or retune once.

## Drift Notes

- Design.md `Core layers and demos`: the Hyades scene is a local-only entry (`?experience=hyades`) in the site's SYNTHETIC map and listed in `SYNTHETIC_KEYS`; `astraeus-demo-hyades` is now a site dependency; `src/starMapping.ts` is the shared V/BP-RP-to-dot mapping all variants use. Deferred to the integration Task (T-475) to account for.
- `publicBuild.test.ts`'s key-list assertion now also matches `hyades` (its assertion, not its setup); `demoAbout.test.ts`'s credits-count assertion rose from 3 to 4. Both follow from adding a credit-bearing local-only entry.
