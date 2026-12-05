---
id: T-486
title: Point size sliders and a brightness setting for star-only scenes
objective: O-106
status: done
check_waiver: {task: T-486, reason: 'Owner said "Orchestrate 0106" (2026-12-05): standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: orchestrate-o106-20261205}, recorded_at: '2026-12-05T08:36:16Z'}
depends_on: []
lane: looks
owner_validation: {required: false}
planned_by: {role: planner, session: plan-g030-20261205}
---

# Point size sliders and a brightness setting for star-only scenes

## Outcome

The Developer drawer shows "Largest point (px)" and "Smallest point (px)" whenever the scene holds at least one fixed-point set, whatever else it holds, and a new "Point brightness" slider beside them. The new public look `pointBrightness` (0 to 2, default 1) scales every fixed-point set's brightness live, glow layers included, through `setLook`, `look` and the page address key `pointbrightness`.

## User Check

None (the owner sees the sliders at the Hyades look in the next Task).

## Done When

- A synthetic scene of the Sun plus fixed-point sets with `skyVisible: false` shows the two size sliders and the brightness slider in the drawer; a scene with no fixed-point sets and none of today's conditions still hides the size group (one table test across scene kinds, existing fixtures unchanged).
- `setLook({ pointBrightness })` changes the drawn brightness of normal and additive sets without a rebuild; 0, 1, 2 accepted; below 0, above 2, NaN and text throw the look's existing `SceneError` code (API-04, API-05).
- `?pointbrightness=` overrides the look (API-06 mapping test covers it); default 1 draws exactly as 0.14.0.
- Docs: README Looks table row, CHANGELOG 0.14.1 entry naming the drawer fix (correcting the 0.14.0 claim) and `pointBrightness`, surface lock, API reference.

## Context Files

`packages/astraeus/src/app/App.tsx` (function `showsDisplayControls` and its call), `packages/astraeus/src/app/DeveloperDrawer.tsx`, `packages/astraeus/src/app/look.ts`, `packages/astraeus/src/api/look.ts`, `packages/astraeus/src/app/FixedPointsView.ts`, `packages/astraeus/src/app/sceneFrame.ts` (function `placeFixedPoints`), `packages/astraeus/README.md` (Looks heading), `packages/astraeus/CHANGELOG.md` (top section only).

## Design References

`.savepoint/Design.md` under Interfaces and Data Flow (looks and fixed points only).

## Guardrails

ARCH-02, ARCH-03, API-01, API-04, API-05, API-06, CODE-02, TEST-01..04, STYLE-07.

## Implementation Plan

1. Add a non-empty fixed-point list as a condition that shows the size controls (or move the size sliders to their own group shown with fixed points); keep every other drawer rule as is.
2. Add `pointBrightness` to the public look type, defaults, check and address mapping, next to `pointMaxPx`/`pointMinPx`.
3. Feed it to every `FixedPointsView` as a shader uniform (or material colour factor) updated in the existing placement stage; no per-frame allocation.
4. Add the drawer slider beside the size sliders.
5. Tests and docs as in Done When.

## Boundaries

No per-set look call, no change to the sky's `starBrightness`, no changed defaults.

## Technical Verification

Focused gates during the build: typecheck, eslint and prettier on changed files, vitest on added/changed and covering tests, plus any `grep -rl "<changed module>" packages/*/tests` hits, `packages/astraeus/tests/apiImports.test.ts` and `packages/astraeus-site/tests/packageBoundaries.test.ts`. The full gate runs once per wave and at the Full Objective Check (`docs/agents/verification.md`); evaluated under `agent-skills/references/check-method.md`.

## Technical Evidence

Built 2026-12-05 by the T-486 builder. Per criterion:

- Size sliders and brightness slider for a star-only scene: the three sliders moved out of the "Camera and view" fold into a new "Points" fold (`id: points`), shown whenever `runtime.fixedPoints` is non-empty, independent of `showsDisplayControls` (so no timeline or phone-layout fold appears for a star-only scene; every other drawer rule is unchanged). Test `tests/pointsFold.test.ts` (table over: Sun plus two sets with `skyVisible: false`; Earth plus a set; Earth alone) passes: the first two show `point-max-value`, `point-min-value`, `point-brightness-value` and the slider writes `controls.pointBrightness`; Earth alone has no fold.
- `setLook({ pointBrightness })`: `tests/pointBrightness.test.ts` passes. Cases: default 1 and replacement through `applyLook`/`lookReadOf`; table 0, 1, 2 accepted and -0.1, 2.1, NaN, "bright" throw `SceneError` code `bad-look` (the look's existing code); frame-stage case with one normal and one additive set: uniform `uBright` is 1 by default, becomes 0, 2, 0.5 live on both, each change asks for exactly one frame per set, no change asks for none.
- `?pointbrightness=`: `tests/look.test.ts` CASES row `pointBrightness` (default, scene look, address over it, unusable address) passes; the "covers every look" mapping test passes; `packages/astraeus-site/tests/apiSettings.allowlist.json` maps `pointbrightness` to `LookInput.pointBrightness`. Default 1: the shader multiplies by `uBright` = 1.0 (`vColor *= uBright * (1.0 + flicker)`), exact in float.
- Docs: README Looks/address table row, CHANGELOG `## 0.14.1` (Added `pointBrightness`, Fixed the drawer claim of 0.14.0, `### Breaking changes in 0.14.1` naming `LookRead` and `LookInput`), `api-surface.lock.json` regenerated (`npm run api:lock`).

Files changed: packages/astraeus/src/api/look.ts, src/app/{App.tsx, AstraeusScene.tsx, DeveloperDrawer.tsx, FixedPointsView.ts, liveLook.ts, look.ts}, tests/helpers/viewerPresentation.ts (`pointBrightness: 1` in the stand-in `LookRead`, type-required), tests/look.test.ts (new CASES row), new tests/pointBrightness.test.ts and tests/pointsFold.test.ts, README.md, CHANGELOG.md, api-surface.lock.json, packages/astraeus-site/tests/apiSettings.allowlist.json, packages/astraeus-site/tests/apiTypeLint.allowlist.json. No extra reads beyond Context Files except packages/astraeus-site tests (apiRules, releaseBreaks, allowlistGrowth, found by running them).

Commands: `npm run typecheck` pass; prettier --check on changed files pass; eslint (via tools/lint/use-typescript6.cjs) on changed ts/tsx pass; vitest (run from the repo root, which the shared setup needs) on the new and covering tests (look, fixedPoints*, developerDrawerFolds, addressDom, viewerIds, firstOpenGraph, appScreenDom, presentationLayer, sceneFrame, apiImports, skyLooks, sunLook, packageBoundaries, apiRules, releaseBreaks, allowlistGrowth): 298 pass, 1 fail.

Limitations: the one failure, `allowlistGrowth` "apiTypeLint.allowlist.json gains no permanent entry without an owner approval", is because `pointBrightness` (a unitless number) needs a `unitless` entry in apiTypeLint.allowlist.json, which counts as growth without `approved: {by: "owner", at, reason}`. I added the entry unapproved and did not invent an approval; the owner must approve it (or the name or rule changes). No browser run; draw appearance not seen.

## Drift Notes

- Drawer: the point sliders now live in a new "Points" fold, not in "Camera and view" (Design Interfaces text on the Developer drawer folds, if it lists them, needs the fold added). `DeveloperDrawerProps.camera.pointPx` now also carries `pointBrightness`.
- New `pointBrightnessOf` helper in app/look.ts beside `pointPxOf`; `FixedPointsView` has a `uBright` uniform scaled into the vertex colour, so glow layers follow the look.

Coordinator, 2026-12-05: full gate passed on the branch (lint 0, typecheck 0, npm test 383 files / 5,964 tests pass). Owner approved the unitless `pointBrightness` allowlist entry ("Yes, approve it (Recommended)"). Marked done under the standing orchestration rule (owner: "Orchestrate 0106").
