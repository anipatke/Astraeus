---
id: T-494
title: Load the star file only when the sky needs it
objective: O-107
status: planned
check_waiver: {task: T-494, reason: 'Owner said "Yes, plan and run it (Recommended)" (2026-12-05), running O-107 like O-106: standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: orchestrate-o107-20261205}, recorded_at: '2026-12-05T12:21:39Z'}
depends_on: []
owner_validation: {required: false}
planned_by: {role: planner, session: plan-g031-20261205}
---

# Load the star file only when the sky needs it

## Outcome

The viewer's star status (`App.tsx` `starStatus` effect, read by `withSkyObject` in `app/skyModel.ts`) calls `loadStarCatalogue()` only when needed: the sky shown, a sky figure that names a star, or the place that reports the status opened. A scene that opens with `skyVisible: false` and never shows its sky makes no request for `hyg-v42-naked-eye.json`, through the whole viewer.

## User Check

None.

## Done When

- A whole-viewer (mount, and the React path if the lifecycle suite runs both) test with the fetch observed: sky hidden and never shown → zero requests for the star file; `setLook({ skyVisible: true })` later → exactly one, and the status then reports the count; sky shown at open → status as in 0.14.1.
- A sky figure that names a star still gets its stars (existing sky figure tests green, plus one case if none covers a hidden sky with a figure).
- Existing tests unchanged. CHANGELOG `## 0.14.2` (top only) Fixed line naming clusters entry 3 and correcting the 0.14.1 claim.

## Context Files

`packages/astraeus/src/app/App.tsx` (`starStatus` effect and `withSkyObject` use), `packages/astraeus/src/app/skyModel.ts`, `packages/astraeus/src/assets/sky.ts` (`loadStarCatalogue`), `packages/astraeus/src/app/sceneHooks.ts` (`useSkyStars`), `packages/astraeus/tests/sky.test.ts`, `packages/astraeus/tests/lifecycle.test.ts`, `/home/user/code/clusters/docs/astraeus-improvements.md` (entry 3), `packages/astraeus/CHANGELOG.md` (top only).

## Design References

`.savepoint/Design.md` under The sky view.

## Guardrails

ARCH-02, API-03, TEST-01..04, STYLE-10.

## Implementation Plan

1. Gate the star-status load on need (sky shown, a starred sky figure, the status place opened); keep `loadStarCatalogue` the one loader.
2. Whole-viewer regression test as in Done When.
3. CHANGELOG line.

## Boundaries

No public API change.

## Technical Verification

Focused gates during the build: typecheck, eslint (via `node --require ./tools/lint/use-typescript6.cjs node_modules/eslint/bin/eslint.js`) and prettier on changed files, vitest from the repo root on added/changed and covering tests, plus `grep -rl "<changed module>" packages/*/tests` hits, `packages/astraeus/tests/apiImports.test.ts`, `lookDrift.test.ts` and `packages/astraeus-site/tests`. The full gate runs at the Full Objective Check (`docs/agents/verification.md`); evaluated under `agent-skills/references/check-method.md`.

## Technical Evidence

Pending execution.

## Drift Notes

Record for reconciliation before the Full Check.
