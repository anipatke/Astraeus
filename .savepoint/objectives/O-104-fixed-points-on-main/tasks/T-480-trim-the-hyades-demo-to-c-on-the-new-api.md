---
id: T-480
objective: O-104
title: Trim the Hyades demo to C on the new API
status: done
check_waiver: {task: T-480, reason: 'Owner said "orchestrate 104" (G-029, 2026-12-05): standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: orchestrate-o104-20261205}, recorded_at: '2026-12-04T20:55:09Z'}
depends_on: [{task: T-479, requires: clear}]
owner_validation: {required: true, accepted_check: C-230, accepted_by: {role: owner, session: orchestrate-o104-20261205}}
planned_by: {role: planner, session: plan-o104-20261205}
---

# Trim the Hyades demo to C on the new API

## Outcome

The Hyades demo (local-only, `?experience=hyades`) uses the lean `addFixedPoints` and the size look settings. Its C look is unchanged, and the defaults are 6 px / 1 px. The bar keeps Main/All, Fly to core, Fly to Earth, Sizes and Moon, and the Earth marker and the six cards stay. Removed: the A/B variants and `&variant`, the bench page and `&bench` / `&cells` / `&pose`, the scale view and `&scale`, and their tests and `tools/capture-bench.mjs`. `docs/evidence` keeps their outputs, and `BENCH.md` is removed or reduced to a note naming the commit that had the bench. `owner-preview --lan` stays.

## User Check

The owner opens `http://localhost:5490/app.html?experience=hyades` on desktop and phone. It should look as approved in O-103, with live size sliders and twinkle. The owner judges the look.

## Done When

- Code: `grep` finds no variant, bench or scale code left. Demo and site tests are green, with tests removed alongside the features. publicBuild, packageBoundaries and demoAbout stay green.
- Sizes: the demo's own slider block is replaced by the engine look settings, so the Sizes button opens the engine's controls or the demo maps onto them (state which).
- Owner validation is recorded after the look.

## Context Files

`packages/astraeus-demo-hyades/src/experiences/hyades/hyadesScene.ts`, `hyadesBar.ts`, `sizeControls.ts`, `variantSwitch.ts`, `benchPage.ts`, `scaleCheck.ts`, `moonToggle.ts` and `packages/astraeus-demo-hyades/src/starGlow.ts`, `src/bench.ts`, `src/starMapping.ts`; `packages/astraeus-site/src/main.tsx` (the hyades entry); the T-473 and T-476 evidence in `.savepoint/objectives/O-103-hyades-renderer-comparison-to-a-review/tasks/`.

## Design References

`.savepoint/Design.md` under `Core layers and demos`.

## Guardrails

ARCH-01, API-01, TEST-01..03, STYLE-10.

## Implementation Plan

1. Move the scene to the lean API and the look settings.
2. Remove the variant, bench and scale code and their tests.
3. Hold the owner look.

## Boundaries

No engine change. If one is needed, return REPLAN REQUIRED. The public build stays unchanged.

## Technical Verification

Demo and site tests. A check:browser step only if a browser driver step lists the removed addresses (lesson O-079).

## Technical Evidence

Extra reads (beyond Context Files): `packages/astraeus-site/src/main.tsx` hyades entry and bench block (named by the Task brief); the five demo tests (to adapt them); `packages/astraeus/src/api/viewerHandle.ts` (grep only, `setLook`/`look` exist on the handle).

Done When -> evidence:

| Done When | Evidence |
|-----------|----------|
| Code: no variant, bench or scale code left; demo and site tests green; publicBuild, packageBoundaries, demoAbout green | `grep -rn -i "variant\|bench\|scaleCheck" packages/astraeus-demo-hyades packages/astraeus-site/src` leaves only: BENCH.md (the short note naming 18089aef), and `font-variant-numeric` in sizeControls.ts CSS (not a renderer variant). vitest: 12 files, 108 tests pass (all demo-hyades tests, site addressNavigation/demoAbout/packageBoundaries/publicBuild, astraeus apiImports). Removed: variantSwitch.ts, benchPage.ts, scaleCheck.ts, bench.ts, tools/capture-bench.mjs, tests hyadesBench/hyadesScale; hyadesVariants.test.ts renamed hyadesGlow.test.ts and cut to the C glow, the toggle and the carried camera. |
| Sizes: demo's own slider block replaced by the engine look settings | The demo MAPS onto the look settings (the engine API cannot open its Developer drawer from a host button): the Sizes panel keeps one `customBlock` with two sliders, which call `handle.setLook({...handle.look, pointMaxPx, pointMinPx})` live on every input (no reopen, no `&maxPx/&minPx`; the engine's `pointmax`/`pointmin` address keys carry the same looks). All star sets use `sizeWeights`; halo `sizeScale: 5`, spikes `sizeScale: 5 * 1.8` (HALO_TO_CORE_SIZE, SPIKES_TO_HALO_SIZE in starGlow.ts), so the look is identical at 6/1. Tests: hyadesSizesAndEarth.test.ts "are weights, not pixels", "fill the viewer's block ... set both looks live". Not shown in a browser. |
| Owner validation recorded after the look | Pending: owner looks at `?experience=hyades` (no browser run by the builder). |

Public build unchanged: hyades entry is local-only (`__PUBLIC_BUILD__`); the only public-reachable file changed is `packages/astraeus-site/src/main.tsx` (hyades block and bench block removed). `npm run check:public-build` is RED (public-build-assets: load budget "imports assets/rolldown-runtime-... which the page set does not list" on components/api pages). It is not caused by this Task: the same failure shows with HEAD's main.tsx plus my demo sources, and a clean `git archive HEAD` build is also red (different page-set problems, same api chunk hash). The last green run (docs/evidence/public-build-20261204T210842Z) predates the T-479 engine commit; likely cause is T-479's engine chunk changes. Evidence: docs/evidence/public-build-20261204T214551Z.

Commands run:
- `npm run typecheck`: clean.
- eslint (TypeScript 6 loader) on packages/astraeus-demo-hyades/src, packages/astraeus-demo-hyades/tests, packages/astraeus-site/src/main.tsx: clean.
- prettier --check on the same plus BENCH.md, credits/hyades.md, tools/owner-preview.mjs: clean.
- `npx vitest run packages/astraeus-demo-hyades packages/astraeus-site/tests/{addressNavigation,demoAbout,packageBoundaries,publicBuild}.test.ts packages/astraeus/tests/apiImports.test.ts`: 12 files, 108 tests pass.
- `npm run check:public-build`: red as above.

Files changed: demo src: starGlow.ts, starMapping.ts, starGlowTextures.ts (comment), experiences/hyades/{hyadesScene,hyadesBar(comment),sizeControls,membership,moonToggle}.ts, new experiences/hyades/centre.ts (HR24_CENTRE, rowsInsideSphere, fromCentrePc, moonFigure moved out of scaleCheck); BENCH.md; credits/hyades.md (one phrase); tools/owner-preview.mjs (comment: dropped the BENCH.md pointer); site main.tsx; tests hyadesScene, hyadesBar, hyadesMoon, hyadesSizesAndEarth, hyadesGlow (renamed). Removed files listed above. The `!` assertions T-479 added stay: `sizeWeights`/`sizesPx` are optional on the public type.

Toggle fix (coordinator, after the first handoff): a Main/All press carries the visitor's `pointMaxPx`/`pointMinPx` across the reopen (`pointSizesOf(handle.look)` in main.tsx -> `carriedSizes` -> `HyadesOptions.pointSizes` -> `setLook`), and the Sizes sliders read `handle.look` so they show the carried values. Test: hyadesSizesAndEarth.test.ts "a Main/All toggle press". Gates rerun: typecheck, eslint, prettier clean; 12 files, 108 tests pass; check:public-build not rerun.

Limitations: no browser run. `src/stress.ts` and its test stay (the Task did not name them; only the removed bench and tests used it besides stress.test.ts).

Test setup changes forced by removing variant A: hyadesScene.test.ts `build()` now passes stand-in `pictures` (the scene always draws the glow); its A-specific assertions (two sets, plain dots) were rewritten for the C sets.

## Drift Notes

- `scaleCheck.ts` held the main-cluster rule and the Moon circle that the normal scene uses; they now live in `centre.ts`. Design.md's `Core layers and demos` text (if it names scaleCheck, variants or the bench) needs reconciling at T-481/Full Check.
- The demo's size control maps onto `setLook` because the public API has no way to open the Developer drawer; if the owner wants the drawer itself, that is an engine ask.
- `check:public-build` red at HEAD (rolldown-runtime chunk not in the page sets), not from this Task.

Coordinator wave gate (orchestrate-o104-20261205): `npm run typecheck && npm run lint && npm test` exit 0; 377 files, 5932 passed, 2 skipped. check:public-build red is I-217 (arrived with T-479), repaired separately. Awaiting the owner look (owner_validation required).

Owner look (orchestrate-o104-20261205): the owner opened `http://localhost:5490/app.html?experience=hyades` at 3e2cbd98 and said "love it". Acceptance is recorded against the Full Objective Check once its Check id exists.

Owner acceptance recorded against C-230 (CLEAR): the owner's look, "love it". Marked done by the coordinator under the owner's "orchestrate 104".
