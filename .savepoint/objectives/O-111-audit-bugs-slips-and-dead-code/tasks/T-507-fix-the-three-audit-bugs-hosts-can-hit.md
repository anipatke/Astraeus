---
id: T-507
title: Fix the three audit bugs hosts can hit
objective: O-111
status: done
check_waiver: {task: T-507, reason: 'Owner said "Also fix minor bugs and remove dead code as part of 0.14.6" (2026-12-06), running O-111 like O-110: standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: plan-g035-20261206}, recorded_at: '2026-12-06T02:38:19Z'}
depends_on: []
owner_validation: {required: false}
planned_by: {role: planner, session: plan-g035-20261206}
---

# Fix the three audit bugs hosts can hit

## Outcome

O-111 Outcome 1: audit rows 1.3, 1.5a, 1.5b, 1.1.

## User Check

None.

## Done When

- 1.3: a scene with a fixed-point set and a panel/view naming a fixed-point id: `scene.panels` and `scene.views` read without throwing (test fails on 0.14.5). The id list comes from one collector shared with `api/assembleScene.ts` (~203-209), not a second hand-kept list in `api/scene.ts` (~381-394).
- 1.5b: `addBodyFromElements` accepts a date-only (`"2026-12-06"`) and an offset (`"2026-12-06T10:00:00+11:00"`) epoch as `TimeInput` allows, and 1e16 gives the element error code with a named message (no raw RangeError); `core/elementsBody.ts` (~97-112) reads time through `core/timeInput.ts`.
- 1.5a: `timeInputMs` (core/timeInput.ts ~16-20) refuses a Symbol/object with its named error; extend `packages/astraeus/tests/publicErrorContract.test.ts` (or the file of that name) with a Symbol and 1e16 on time inputs.
- 1.1: `SkyFiguresView.dispose()` (app/SkyFiguresView.ts ~400-407) frees GPU resources but keeps its group children, as `disposeOwned` does elsewhere; `tests/viewDisposal.test.ts` gains a check that every view listed there keeps its group children after dispose and redraws after reuse (the StrictMode replay path).
- CHANGELOG: create `## 0.14.6` at the top (above `## 0.14.5 (2026-12-06)`) with Fixed lines and `### Breaking changes in 0.14.6` / `- None`.

## Context Files

`packages/astraeus/src/api/scene.ts` (panels/views getters), `packages/astraeus/src/api/assembleScene.ts`, `packages/astraeus/src/core/elementsBody.ts`, `packages/astraeus/src/core/timeInput.ts`, `packages/astraeus/src/api/planBodies.ts` (~98-103), `packages/astraeus/src/app/SkyFiguresView.ts`, `packages/astraeus/src/app/sceneHooks.ts` (~119-120), `packages/astraeus/tests/viewDisposal.test.ts`, the public error contract test. The verified audit rows (evidence with file:line) are in the audit page https://claude.ai/artifact/FFvLbNcDn1GPUuHidDcJ8H ("Every finding" table); a copy of the verification notes is at `/tmp/claude-1000/-home-user-code-Astraeus/c99413ae-0498-4fec-94dc-3e845206ec36/scratchpad/drafts111/verified.md` (read only the rows named here). `packages/astraeus/CHANGELOG.md` (top only).

## Design References

None beyond the files named.

## Guardrails

API-03, API-05, ARCH-02, TEST-01..04, STYLE-07, STYLE-10.

## Implementation Plan

1. Shared id collector; tests.
2. Time reader in elementsBody; guard in timeInputMs; tests.
3. Keep-graph dispose; generic disposal test row; CHANGELOG.

## Boundaries

Only the items named; no public API change; never change an existing test's setup (new cases fine).

## Technical Verification

Focused gates during the build: typecheck, eslint (via `node --require ./tools/lint/use-typescript6.cjs node_modules/eslint/bin/eslint.js`) and prettier on changed files, vitest from the REPO ROOT on added/changed and covering tests plus `grep -rl "<changed module>" packages/*/tests` hits, `apiImports.test.ts`, `lookDrift.test.ts`, the API lock test and `packages/astraeus-site/tests`. No browser runs. Full gate at the Full Objective Check (`docs/agents/verification.md`; `agent-skills/references/check-method.md`).

## Technical Evidence

Done When -> evidence (focused tests run from the repo root; red-first shown by restoring HEAD's scene.ts, elementsBody.ts, timeInput.ts and SkyFiguresView.ts aside via `git show HEAD:`, then putting the new files back):

| Done When | Evidence |
|---|---|
| 1.3 panels/views with a fixed-point id | new `packages/astraeus/tests/sceneReadsFixedPoints.test.ts` (failed at HEAD, passes); one collector `sceneObjectIds` exported from `api/assembleScene.ts`, used by `assembleScene` and `Scene.panels` |
| 1.5b elements moments | `publicErrorContract.test.ts` new rows: date-only and offset accepted, 1e16 gives `bad-element` naming `valid.start` (3 failed at HEAD, pass); `core/elementsBody.ts` `moment()` reads through `timeInputMs` + `isUtcUnixMs`; Z text with seconds still kept as written; `packages/astraeus-demo-showers/tests/elementsBody.test.ts` message pin kept ("must be an ISO-8601 UTC time") |
| 1.5a Symbol | `publicErrorContract.test.ts` `setTime(a Symbol) -> bad-time` (failed at HEAD, passes); `timeInputMs` returns NaN for non-string/number/Date; 1e16 row passed at HEAD already (toUtcMs range check) |
| 1.1 SkyFiguresView dispose | `viewDisposal.test.ts`: new row test "group keeps its children after dispose" for every row except SkyView (see drift), and "SkyFiguresView draws its lines again when placed after dispose" (SkyFiguresView ones failed at HEAD, pass); `dispose()` now `disposeOwned(this.group)` |
| CHANGELOG | `packages/astraeus/CHANGELOG.md` `## 0.14.6` above 0.14.5, with `### Breaking changes in 0.14.6` / `- None.` |

Commands: `npm run typecheck` clean; eslint (TS6 shim) and prettier --check clean on the changed files; vitest (root) on sceneReadsFixedPoints, publicErrorContract, viewDisposal, elementsEpoch, skyFigureSelect, skyTrace, sceneFrame, openPausedAndEdgeStop, apiImports, lookDrift, fixedPointsViews, hostCallOrder, all of packages/astraeus-demo-showers/tests and packages/astraeus-site/tests (api-surface lock tests included, lock unchanged): 1090 passed, 1 FAILED (below), rest green.

FAILING, not fixed (rule 5): existing `packages/astraeus/tests/skyFigures.test.ts` line 321 ("has nothing to draw ... and disposes cleanly") asserts `view.group.children` has length 0 after `dispose()`; that contradicts Done When 1.1 (keep children). Needs the owner/coordinator to allow changing that one assertion (to keep the child, or drop it); no setup changes needed.

Files changed: src/api/assembleScene.ts, src/api/scene.ts, src/core/elementsBody.ts, src/core/timeInput.ts, src/app/SkyFiguresView.ts, tests/publicErrorContract.test.ts, tests/viewDisposal.test.ts, new tests/sceneReadsFixedPoints.test.ts, packages/astraeus/CHANGELOG.md. No public types changed. Extra reads: src/app/disposeOwned.ts and tests/skyFigureSelect.test.ts (~205-215) to reuse helper and place() usage; api/planViews.ts read() to see views only call this.panels.


Repair (I-223, from C-239), 2026-12-06: `moment()` in `core/elementsBody.ts` also refuses a moment outside years 0000-9999 UTC (for example `8.64e15`, `-8.64e15`, or offset text landing in year 10000) with `bad-element` naming `addBodyFromElements.accuracy.valid.*`, so the second parse in `buildElementsBody` always reads what the first returned. New table test in `publicErrorContract.test.ts` (5 rows failed at HEAD, all 9 pass; year edges accepted). Gates: typecheck clean, eslint/prettier clean on touched files, vitest 77 files / 1,447 passed (elements/addBodyFromElements tests, apiImports, astraeus-site, astraeus-demo-showers). CHANGELOG 0.14.6 gains one I-223 Fixed line.

## Drift Notes

SkyView.dispose() also empties its group by design (it rebuilds stars and picture on the next request), so the group-keeps-children test excludes it by class; non-architectural. Otherwise none: no Design.md note.

Coordinator, 2026-12-06: full gate lint 0, typecheck 0, npm test 397 files / 6,137 tests. Marked done under the standing orchestration rule (owner: "Also fix minor bugs and remove dead code as part of 0.14.6").
