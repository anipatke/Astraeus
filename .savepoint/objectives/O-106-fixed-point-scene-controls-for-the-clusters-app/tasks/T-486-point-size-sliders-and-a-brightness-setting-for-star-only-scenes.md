---
id: T-486
title: Point size sliders and a brightness setting for star-only scenes
objective: O-106
status: planned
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

Pending execution.

## Drift Notes

Record architecture deltas for the T-step that reconciles Design before the Full Check.
