---
id: T-504
title: Keep the camera still when the framed body is tapped
objective: O-110
status: planned
check_waiver: {task: T-504, reason: 'Owner brief 2026-12-06 "Please plan and release an Astraeus 0.14.5 patch" with the three item choices, running O-110 like O-109: standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: plan-g034-20261206}, recorded_at: '2026-12-06T01:17:01Z'}
depends_on: []
owner_validation: {required: false}
planned_by: {role: planner, session: plan-g034-20261206}
---

# Keep the camera still when the framed body is tapped

## Outcome

Outcome 2 of O-110: a scene or name-label tap on the body the camera currently focuses or follows selects it (card per `pickOpensInfo`) with no camera request; a tap on any other body still flies to it. Owner: "Already-framed body: select only (Recommended)". Root cause (browser diagnosis 2026-12-06): `pickObject` in shell/AstraeusShell.tsx ~647-656 always calls `activatePreset(focusPresetFor(experience, object))` (shell/objectModel.ts ~38-48), a default close framing, so the host's `setCamera({ focus: "sun", distance })` at 65 pc dives into the Sun.

## User Check

None.

## Done When

- Shell unit test (fails on 0.14.4): camera focused on X (by a host `setCamera` with a distance, and by a follow), a tap on X selects X and makes no camera request; a tap on Y requests focus on Y; the object menu's Focus on X still re-frames (unchanged).
- With `openCardOnTap` on a phone, the tap on X opens its card; without it, selects only (existing rule).
- The live camera target reaches the shell from one source (pattern `hostCameraSet`, App.tsx ~791); no second copy of camera state in the shell.
- Look-out taps and sky figures unchanged (state in evidence).
- README (where tap-to-fly is described; grep "tap" in README) and CHANGELOG `## 0.14.5` Fixed line.

## Context Files

`packages/astraeus/src/shell/AstraeusShell.tsx` (`pickObject`, `activatePreset`, props), `packages/astraeus/src/shell/objectModel.ts` (`focusPresetFor`), `packages/astraeus/src/app/App.tsx` (where `hostCameraSet` and the camera readout are passed to the shell only), existing tap/pick shell tests (`grep -rln "pickObject\|pickRequest" packages/astraeus/tests`), `packages/astraeus/README.md` (tap paragraph only), `packages/astraeus/CHANGELOG.md` (top only).

## Design References

`.savepoint/Design.md` under "Viewer interface".

## Guardrails

API-03, API-07, ARCH-02, TEST-01..04, STYLE-07, STYLE-10.

## Implementation Plan

1. Pass the live camera target (focus or follow id) into the shell.
2. In `pickObject`, when the tapped body is that target, `selection.choose(id, "visitor")` (plus card rule) and skip `activatePreset`.
3. Tests, README, CHANGELOG.

## Boundaries

No new option; other bodies, menu Focus, look-out and sky figures unchanged.

## Technical Verification

Focused gates during the build: typecheck, eslint (via `node --require ./tools/lint/use-typescript6.cjs node_modules/eslint/bin/eslint.js`) and prettier on changed files, vitest on added/changed and covering tests plus `grep -rl "<changed module>" packages/*/tests` hits, `apiImports.test.ts`, `lookDrift.test.ts`, the API lock test and `packages/astraeus-site/tests`. No browser runs. Full gate at the Full Objective Check (`docs/agents/verification.md`; `agent-skills/references/check-method.md`).

## Technical Evidence

Pending execution.

## Drift Notes

Record for reconciliation before the Full Check.
