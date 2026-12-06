---
id: T-509
title: Remove the dead code the audit confirmed
objective: O-111
status: planned
check_waiver: {task: T-509, reason: 'Owner said "Also fix minor bugs and remove dead code as part of 0.14.6" (2026-12-06), running O-111 like O-110: standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: plan-g035-20261206}, recorded_at: '2026-12-06T02:38:19Z'}
depends_on: []
owner_validation: {required: false}
planned_by: {role: planner, session: plan-g035-20261206}
---

# Remove the dead code the audit confirmed

## Outcome

O-111 Outcome 3: audit rows 1.11a-1.11e.

## User Check

None.

## Done When

- Removed: the five `*MoonsSystem` compositions (`assets/compositions.ts` ~106-142), `spacecraftDiscrepancyMetric` (`app/trackedMetrics.ts` ~132), `discrepancyAt` and the never-set `TrackedBody.positionDiscrepancies` (`app/mission.ts` ~49), `installJupiterMoonEphemeris` (`core/bodies/jupiterMoons.ts` ~42) — each confirmed by `grep -r` over packages/*/src, packages/*/tests, packages/astraeus-site and tools before deleting (record the greps).
- `satelliteMeanElements` moves into tests (used only by `tests/moonOrbits.test.ts`), so it no longer ships.
- `initialObjectIdOf` (`app/experienceDefinition.ts` ~408): read its tests; if they pin a rule the shell no longer uses (the shell uses time-aware `initialObjectId`, `shell/AstraeusShell.tsx` ~70), retarget them at `initialObjectId` or delete helper and tests together — record the decision and why. Do not change an existing test's setup otherwise; deleting a test of deleted code is allowed and must be listed.
- Full focused gates green; `packages/astraeus-site/tests/packageBoundaries.test.ts` counts only go down; CHANGELOG `## 0.14.6` one line ("internal dead code removed; no public change").

## Context Files

`packages/astraeus/src/assets/compositions.ts`, `packages/astraeus/src/app/trackedMetrics.ts`, `packages/astraeus/src/app/mission.ts`, `packages/astraeus/src/core/bodies/jupiterMoons.ts`, `packages/astraeus/src/core/satelliteMeanElements.ts` (or wherever it lives), `packages/astraeus/tests/moonOrbits.test.ts`, `packages/astraeus/src/app/experienceDefinition.ts` (`initialObjectIdOf` only), its tests. The verified audit rows (evidence with file:line) are in the audit page https://claude.ai/artifact/FFvLbNcDn1GPUuHidDcJ8H ("Every finding" table); a copy of the verification notes is at `/tmp/claude-1000/-home-user-code-Astraeus/c99413ae-0498-4fec-94dc-3e845206ec36/scratchpad/drafts111/verified.md` (read only the rows named here). `packages/astraeus/CHANGELOG.md` (top only).

## Design References

None beyond the files named.

## Guardrails

API-03, API-05, ARCH-02, TEST-01..04, STYLE-07, STYLE-10.

## Implementation Plan

1. Grep, delete, move.
2. initialObjectIdOf decision.
3. Gates; CHANGELOG.

## Boundaries

Only the items named; no public API change; never change an existing test's setup (new cases fine).

## Technical Verification

Focused gates during the build: typecheck, eslint (via `node --require ./tools/lint/use-typescript6.cjs node_modules/eslint/bin/eslint.js`) and prettier on changed files, vitest from the REPO ROOT on added/changed and covering tests plus `grep -rl "<changed module>" packages/*/tests` hits, `apiImports.test.ts`, `lookDrift.test.ts`, the API lock test and `packages/astraeus-site/tests`. No browser runs. Full gate at the Full Objective Check (`docs/agents/verification.md`; `agent-skills/references/check-method.md`).

## Technical Evidence

Pending execution.

## Drift Notes

Record for reconciliation before the Full Check.
