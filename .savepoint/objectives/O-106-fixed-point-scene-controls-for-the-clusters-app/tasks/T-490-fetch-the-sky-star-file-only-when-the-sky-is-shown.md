---
id: T-490
title: Fetch the sky star file only when the sky is shown
objective: O-106
status: planned
check_waiver: {task: T-490, reason: 'Owner said "Orchestrate 0106" (2026-12-05): standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: orchestrate-o106-20261205}, recorded_at: '2026-12-05T08:36:16Z'}
depends_on: []
lane: engine
owner_validation: {required: false}
planned_by: {role: planner, session: plan-g030-20261205}
---

# Fetch the sky star file only when the sky is shown

## Outcome

`hyg-v42-naked-eye.json` (about 141 kB gzip) is fetched the first time the sky is shown, not when the sky view is built. A scene that opens with `skyVisible: false` and never shows its sky never fetches it; showing the sky later (setLook or the drawer) fetches it once and the stars appear.

## User Check

None.

## Done When

- Test: a scene built with the sky hidden makes no request for the star file; `setLook({ skyVisible: true })` makes exactly one, and `canvas.dataset.skyStars` reports the count afterwards.
- A scene that opens with the sky shown behaves as in 0.14.0 (existing sky tests unchanged).
- Two viewers keep their own state (API-03); the module-level request cache still dedupes the fetch.
- CHANGELOG line (behaviour only, no new name).

## Context Files

`packages/astraeus/src/assets/sky.ts` (`loadStarCatalogue`), `packages/astraeus/src/app/sceneHooks.ts` (`useSkyStars`, the `skyView` memo), `packages/astraeus/src/app/sceneFrame.ts` (sky visibility lines), `packages/astraeus/CHANGELOG.md` (top section only).

## Design References

`.savepoint/Design.md` under Interfaces and Data Flow (sky only).

## Guardrails

API-03, ARCH-02, TEST-01..04, STYLE-10.

## Implementation Plan

1. Pass the live sky visibility to the star loading hook and start the load only on the first visible frame or control change.
2. Tests and CHANGELOG.

## Boundaries

No change to the star file, its parse, or the Milky Way picture loading.

## Technical Verification

Focused gates during the build: typecheck, eslint and prettier on changed files, vitest on added/changed and covering tests, plus any `grep -rl "<changed module>" packages/*/tests` hits, `packages/astraeus/tests/apiImports.test.ts` and `packages/astraeus-site/tests/packageBoundaries.test.ts`. The full gate runs once per wave and at the Full Objective Check (`docs/agents/verification.md`); evaluated under `agent-skills/references/check-method.md`.

## Technical Evidence

Pending execution.

## Drift Notes

Record architecture deltas for reconciliation before the Full Check.
