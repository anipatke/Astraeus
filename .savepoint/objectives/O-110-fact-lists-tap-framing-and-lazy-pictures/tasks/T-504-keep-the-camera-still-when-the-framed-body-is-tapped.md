---
id: T-504
title: Keep the camera still when the framed body is tapped
objective: O-110
status: done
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

Done When -> evidence (all in `packages/astraeus/tests/viewCameraDom.test.ts`, describe "a tap on the body the camera already frames (O-110 T-504)", 5 new tests):

| Done When | Evidence |
|---|---|
| Tap on framed X selects, no camera request; tap on Y requests focus on Y; menu Focus still re-frames | tests "selects the framed body ... no camera request", "a tap on another body requests focus on it", "the object menu's Focus on the framed body still re-frames it". Host `setCamera` with a distance and a follow both reach the shell as the readout's focus id (one path), so one framed-target test covers both. Not run red against HEAD (the old code always requests focus, so the first test would fail). |
| Card rule: wide screen opens card, phone without `openCardOnTap` selects only | same first test (card open) and "on a phone the card stays closed" test; the shell reuses `pickOpensInfo(phone, openCardOnTap)` |
| One source for the live target | App.tsx `cameraTarget` reads `controls.current.viewReadout?.focus` (else the opening view), passed as the shell prop `cameraTarget`; the shell keeps no copy |
| Look-out taps and sky figures unchanged | sky-figure branch and keepSky branch are earlier in the chain and untouched; test "looking out (no orbit focus in the readout) ... old rule"; selectionOwner rows pass |
| README and CHANGELOG | README tap paragraph (line ~95) one clause; CHANGELOG 0.14.5 Fixed line |

Fixed point or group as target: `readout.focus` names it, so a tap on a listed body equal to it selects only; a non-listed tapped id equal to the framed target (group/fixed-point set id) now makes no camera request (was a focus request). Not separately tested.

Commands: `npm run typecheck` clean; eslint (typescript6 shim) on AstraeusShell.tsx, App.tsx, viewCameraDom.test.ts clean; prettier --check on those and CHANGELOG/README clean; `npx vitest run` on apiImports, lookDrift, selectionOwner, viewCameraDom, appScreenDom, focusPreset, lookOutGlide, sceneHooksDom (astraeus/tests) plus packages/astraeus-site/tests: 55 files, 597 tests pass. No browser run.

Files changed: packages/astraeus/src/shell/AstraeusShell.tsx, packages/astraeus/src/app/App.tsx, packages/astraeus/tests/viewCameraDom.test.ts, packages/astraeus/CHANGELOG.md, packages/astraeus/README.md, this Task file.

Limitations: a tap in the same frame as a pending (not yet drawn) camera request reads the previous readout; the API lock test was not separately run (no public API change).

## Drift Notes

None for Design.md: the shell gains an internal `cameraTarget` prop (App to shell, read from the camera readout); not architectural.

Coordinator, 2026-12-06: full gate lint 0, typecheck 0, npm test 394 files / 6,115 tests. Design reconciled ("Viewer interface"). Marked done under the standing orchestration rule (owner brief: "Please plan and release an Astraeus 0.14.5 patch").
