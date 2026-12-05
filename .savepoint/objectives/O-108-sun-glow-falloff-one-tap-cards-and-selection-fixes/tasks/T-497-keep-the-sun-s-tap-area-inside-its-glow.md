---
id: T-497
title: Keep the Sun's tap area inside its glow
objective: O-108
status: planned
check_waiver: {task: T-497, reason: 'Owner said "Yes, build and publish it (Recommended)" (2026-12-06), running O-108 like O-107: standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: plan-g032-20261206}, recorded_at: '2026-12-05T20:34:51Z'}
depends_on: [{task: T-496, requires: clear}]
owner_validation: {required: false}
planned_by: {role: planner, session: plan-g032-20261206}
---

# Keep the Sun's tap area inside its glow

## Outcome

A body whose halo is drawn can be tapped only within `max(disc radius, min(pointer tolerance, drawn halo radius))`, so a tap on visible empty sky beside a small Sun glow selects nothing. Owner: "Never larger than its glow (Recommended)".

## User Check

None.

## Done When

- Picking test: Sun glow drawn 12 px wide (radius 6): a touch 10 px from the centre selects nothing, 4 px selects the Sun; with the default 72 px halo a touch 20 px away still selects it (as today); with `"distance"` falloff at the floor the same cap applies; a planet without a halo keeps the 22 px touch / 10 px mouse tolerance; a tap on the Sun's shown name still selects it. Fails on 0.14.2 code for the 12 px case.
- Halo hidden (brightness 0 or size 0): tap area is as today (disc + tolerance) — state in the evidence whether that is kept; do not invent new behaviour.
- The halo radius used for picking is the number the draw uses (same function, STYLE-07).
- CHANGELOG `## 0.14.3` Fixed line.

## Context Files

`packages/astraeus/src/app/scenePicking.ts`, `packages/astraeus/src/app/sceneBodies.ts` (`bodyScreenReadouts`), `packages/astraeus/src/app/sceneFrame.ts` (`pickCandidatesOf` wiring), `packages/astraeus/src/app/bodyDraw.ts` (`glowSizePx`), the existing picking tests (`grep -rl pickTarget packages/astraeus/tests`), `packages/astraeus/CHANGELOG.md` (top only).

## Design References

`.savepoint/Design.md` heading covering picking/selection (narrowest).

## Guardrails

ARCH-02, TEST-01..04, STYLE-07, STYLE-10.

## Implementation Plan

1. Give the pick candidate an optional halo radius from `bodyScreenReadouts`' glow px.
2. In `pickTarget`, cap the tolerance by it when present.
3. Tests; CHANGELOG.

## Boundaries

No public API change; fixed points, labels and sky figures unchanged.

## Technical Verification

Focused gates during the build: typecheck, eslint (via `node --require ./tools/lint/use-typescript6.cjs node_modules/eslint/bin/eslint.js`) and prettier on changed files, vitest from the repo root on added/changed and covering tests, plus `grep -rl "<changed module>" packages/*/tests` hits, `packages/astraeus/tests/apiImports.test.ts`, `lookDrift.test.ts`, the API lock test and `packages/astraeus-site/tests`. No browser runs. The full gate runs at the Full Objective Check (`docs/agents/verification.md`); evaluated under `agent-skills/references/check-method.md`.

## Technical Evidence

Pending execution.

## Drift Notes

Record for reconciliation before the Full Check (T-check-land step reconciles them).
