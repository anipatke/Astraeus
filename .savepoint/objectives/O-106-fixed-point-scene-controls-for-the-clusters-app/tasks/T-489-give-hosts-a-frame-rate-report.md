---
id: T-489
title: Give hosts a frame-rate report
objective: O-106
status: done
check_waiver: {task: T-489, reason: 'Owner said "Orchestrate 0106" (2026-12-05): standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: orchestrate-o106-20261205}, recorded_at: '2026-12-05T08:36:16Z'}
depends_on: []
lane: engine
owner_validation: {required: false}
planned_by: {role: planner, session: plan-g030-20261205}
---

# Give hosts a frame-rate report

## Outcome

`ViewerHandle.onFrameStats(fn)` returns a stop function and, about once a second, calls `fn` with `FrameStatsReading { fps, frameMs, drawnFrames, skippedFrames }`: frames per second, mean frame time in ms over the last second, frames drawn and frames the on-demand loop skipped since the previous reading. The React component takes the same as an `onFrameStats` prop. The figure comes from the same counter as the Developer drawer's frame section.

## User Check

None.

## Done When

- Both embedding paths (mount and React) deliver readings through one lifecycle test (API-02); a stop function or unmount stops them; two viewers on a page report separately (API-03 two-viewer test).
- With no listener and the drawer closed, no counting runs (test that the frame stage does no work).
- Readings use fake timers in tests: about one per second, values from a fed tick sequence.
- Docs: README handle table, CHANGELOG, surface lock, API reference.

## Context Files

`packages/astraeus/src/app/frameStats.ts`, `packages/astraeus/src/app/sceneDebug.ts` (`recordFrameStats`), `packages/astraeus/src/app/DeveloperDrawer.tsx` (frame stats setup), `packages/astraeus/src/app/AstraeusScene.tsx` (controls `frameStats`), `packages/astraeus/src/api/viewerHandle.ts`, `packages/astraeus/src/api/mount.ts`, `packages/astraeus/src/api/AstraeusScene.tsx`, `packages/astraeus/src/api/viewerFirstDraw.ts` (pattern for a handle callback), `packages/astraeus/tests/lifecycle.test.ts`, `packages/astraeus/tests/twoViewers.test.ts`, `packages/astraeus/README.md` (handle heading), `packages/astraeus/CHANGELOG.md` (top section only).

## Design References

`.savepoint/Design.md` under Interfaces and Data Flow (handle only).

## Guardrails

ARCH-02, API-01, API-02, API-03, API-04, CODE-02, TEST-01..04, STYLE-07.

## Implementation Plan

1. Extend `FrameStats` (or a small companion) to count drawn and skipped frames and mean frame time; keep one counter shared with the drawer.
2. Start counting when the first listener or the drawer section attaches; stop when the last leaves.
3. Emit about once a second from a named stage or timer; never per frame to the host.
4. Wire the handle method and React prop; tests and docs.

## Boundaries

No GPU timing, nothing drawn, no change to the drawer's display.

## Technical Verification

Focused gates during the build: typecheck, eslint and prettier on changed files, vitest on added/changed and covering tests, plus any `grep -rl "<changed module>" packages/*/tests` hits, `packages/astraeus/tests/apiImports.test.ts` and `packages/astraeus-site/tests/packageBoundaries.test.ts`. The full gate runs once per wave and at the Full Objective Check (`docs/agents/verification.md`); evaluated under `agent-skills/references/check-method.md`.

## Technical Evidence

Owner approved the three API-04 names ("Yes, approve all three (Recommended)", 2026-12-05); `fps`, `drawnFrames`, `skippedFrames` added to `apiTypeLint.allowlist.json` `unitless` with `approved` blocks.

Built: `FrameStats.countDraw/report` and `holdFrameStats` (one shared, ref-counted counter; the drawer now holds it too); stage `countDrawnFrame` at the end of `runFrame` (sceneFrame.ts, no work when `controls.frameStats` is null); `ViewerFrameStats` + `ViewerLink` methods + `ViewerPort` members; `useFrameReport` (App) holds the counter and publishes every 1000 ms only while a listener exists; `ViewerHandle.onFrameStats`, `FrameStatsReading` export, React prop `onFrameStats` (listener added only when the prop is given).

Extra reads (beyond Context Files): tools/api-rules.mjs (UNIT_SUFFIX, lint rules), apiTypeLint.allowlist.json (names), src/api/viewerLink.ts, viewerPort.ts, viewerPicker.ts, listeners.ts, api/index.ts, app/App.tsx (host hooks), tests/firstDraw.test.ts (pattern); reason: wire the handle/prop like onFirstDraw.

Done When: (1) lifecycle.test.ts "onFrameStats lifecycle" runs on mount and React drivers (readings, stop, unmount) plus the prop case; twoViewers.test.ts API-03 case: A reports, B counts nothing until B listens. (2) frameReport.test.ts: `countDrawnFrame` does nothing with no counter; `holdFrameStats` ref-count. (3) Fake timers: no reading before 1000 ms, then {fps 50, frameMs 20, drawn 3, skipped 1}. (4) README handle table + props, CHANGELOG 0.14.1 (Added + breaking-changes line naming ViewerHandle and AstraeusScene), api-surface.lock via `npm run api:lock`.

Gates run: `npm run typecheck` (clean); prettier --check on changed files (clean); eslint (use-typescript6) on changed ts/tsx (clean); vitest on the 55 test files that mention frameStats/viewerPort/viewerLink/sceneFrame/DeveloperDrawer, lookDrift, lifecycle, twoViewers, frameReport, apiImports, frameStats and all of packages/astraeus-site/tests: all pass EXCEPT one.

NOT passing: `packages/astraeus-site/tests/apiReference.test.ts` "keeps the generated page within the api/index.html raw and gzip limits" (I-142): the generated API page is now 48,586 bytes gzip against a 48,500 limit (86 over) after trimming my doc comments to one line each. Limit not raised; needs an owner decision (raise the limit in load-budget.mjs, or trim other API prose).

Not verified: no browser run; the real `useFrame` loop was not run (the counter is fed in tests), so the live drawn/skipped numbers are unconfirmed in a real scene.

## Drift Notes

Record architecture deltas for reconciliation before the Full Check.

- The drawer's frame counter is now created and removed by `holdFrameStats` (ref-counted) instead of inline in `DeveloperDrawer`; Design.md's note on the Developer frame counter (if any) should say the host report shares it. "Skipped" means loop frames where `runFrame` ran but the draw rule said no; frames the on-demand loop never ran at all are not counted.

Coordinator, 2026-12-05: owner approved the three unitless entries ("Yes, approve all three (Recommended)") and the api/index.html gzip limit 48,500 -> 48,800 ("Raise to 48,800 (Recommended)"; measured 48,586 B). Full gate passed (lint 0, typecheck 0, npm test 387 files / 6,014 tests). Marked done under the standing orchestration rule (owner: "Orchestrate 0106").
