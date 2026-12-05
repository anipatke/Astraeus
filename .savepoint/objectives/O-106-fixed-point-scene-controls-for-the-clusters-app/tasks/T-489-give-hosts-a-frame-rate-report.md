---
id: T-489
title: Give hosts a frame-rate report
objective: O-106
status: planned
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

Pending execution.

## Drift Notes

Record architecture deltas for reconciliation before the Full Check.
