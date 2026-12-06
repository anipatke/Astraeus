---
id: T-508
title: Tidy the small slips from the audit
objective: O-111
status: planned
check_waiver: {task: T-508, reason: 'Owner said "Also fix minor bugs and remove dead code as part of 0.14.6" (2026-12-06), running O-111 like O-110: standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: plan-g035-20261206}, recorded_at: '2026-12-06T02:38:19Z'}
depends_on: []
owner_validation: {required: false}
planned_by: {role: planner, session: plan-g035-20261206}
---

# Tidy the small slips from the audit

## Outcome

O-111 Outcome 2: audit rows 1.10c, 1.7c, 1.4, 3.3b.

## User Check

None.

## Done When

- 1.10c: every object-valued part of `scene.look` is frozen by a generic rule (not a list), `interface` included; `tests/sceneLookReads.test.ts` gets a new case that walks every object-valued part (do not change its existing list case).
- 1.7c: in `api/AstraeusScene.tsx` (~188-193) a throw inside the host's `onReady` goes to `onError` (or `console.error` when none), not an unhandled rejection; test.
- 1.4: `core/chebyshevEphemeris.ts` `loadedFromUtcMs` (~325-332) returns null past the coverage end; test.
- 3.3b: `tools/check-shelf-split.mjs` covers `lookSliders` (marker `shelf-look-slider`, `src/shelf/lookSliders/View.tsx`), ideally deriving its list from the folders in `src/shelf/` so a new part cannot be missed; run it by hand for lookSliders and record the result (it builds; no browser).
- CHANGELOG `## 0.14.6` Fixed lines (section exists).

## Context Files

`packages/astraeus/src/api/scene.ts` (look read ~432-434), `packages/astraeus/src/api/AstraeusScene.tsx`, `packages/astraeus/src/core/chebyshevEphemeris.ts`, `tools/check-shelf-split.mjs`, `packages/astraeus/tests/sceneLookReads.test.ts`, the AstraeusScene/onReady tests (`grep -rln onReady packages/astraeus/tests`), chebyshev tests. The verified audit rows (evidence with file:line) are in the audit page https://claude.ai/artifact/FFvLbNcDn1GPUuHidDcJ8H ("Every finding" table); a copy of the verification notes is at `/tmp/claude-1000/-home-user-code-Astraeus/c99413ae-0498-4fec-94dc-3e845206ec36/scratchpad/drafts111/verified.md` (read only the rows named here). `packages/astraeus/CHANGELOG.md` (top only).

## Design References

None beyond the files named.

## Guardrails

API-03, API-05, ARCH-02, TEST-01..04, STYLE-07, STYLE-10.

## Implementation Plan

1. Generic freeze; onReady routing; past-end null.
2. Shelf-split coverage; tests; CHANGELOG.

## Boundaries

Only the items named; no public API change; never change an existing test's setup (new cases fine).

## Technical Verification

Focused gates during the build: typecheck, eslint (via `node --require ./tools/lint/use-typescript6.cjs node_modules/eslint/bin/eslint.js`) and prettier on changed files, vitest from the REPO ROOT on added/changed and covering tests plus `grep -rl "<changed module>" packages/*/tests` hits, `apiImports.test.ts`, `lookDrift.test.ts`, the API lock test and `packages/astraeus-site/tests`. No browser runs. Full gate at the Full Objective Check (`docs/agents/verification.md`; `agent-skills/references/check-method.md`).

## Technical Evidence

Pending execution.

## Drift Notes

Record for reconciliation before the Full Check.
