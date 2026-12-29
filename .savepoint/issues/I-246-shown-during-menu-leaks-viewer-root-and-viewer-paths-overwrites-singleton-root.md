---
id: I-246
title: "shownDuringMenu omits closeRoot() in afterEach and viewerPaths tracks only one module-level root"
type: defect
status: resolved
source:
  kind: check
  check: C-261
  actor: {role: checker, session: check-o121-c261-20261229}
  at: '2026-12-29T06:39:00Z'
tasks: [T-546]
checks: [C-261, C-262]
severity: low
resolution:
  disposition: verified
  check: C-262
  actor: {role: checker, session: check-o121-c262-20261229}
  at: '2026-12-29T07:03:00Z'
  reason: 'C-262 is CLEAR: both reproductions failed on f132f983 and passed on 27aed4ac (hostChildren=0 and baseline document listeners across all 21 shownDuringMenu tests on mid-test failures in both halves; two viewers stop cleanly in either order and under repeated stops/closeRoots; planted faults and 85/85 test names match main).'
history:
  - at: '2026-12-29T06:39:00Z'
    actor: {role: checker, session: check-o121-c261-20261229}
    kind: observed
    check: C-261
    note: 'Found by Full Objective Check C-261 of O-121 on f132f983: shownDuringMenu.test.ts switched to VIEWER_PATHS without calling closeRoot() in afterEach, regressing teardown vs main (leaking a mounted React root and 2 document listeners across all remaining tests on a mid-test failure), and viewerPaths.ts stores a single module-level root slot with stop: closeRoot so starting two AstraeusScene viewers unmounts the second and permanently leaks the first.'
  - at: '2026-12-29T06:48:19Z'
    actor: {role: owner, session: check-o117-c254-20261229}
    kind: owner_decision
    note: 'Owner: "yes, fix both and have gemini re-check".'
  - at: '2026-12-29T06:48:19Z'
    actor: {role: executor, session: check-o117-c254-20261229}
    kind: repair_attempted
    note: 'viewerPaths.ts keeps every open React root; each stop() closes its own and closeRoots() (was closeRoot) closes the rest. shownDuringMenu.test.ts calls it in afterEach, and its second half starts viewers with the helper instead of its own copy, so it tracks no root itself. Two leftover steps that never ran, on main either, are gone. New viewerPaths.test.ts: 2 cases, both failing on f132f983. The mid-test failure after pick("pa") now leaves 0 children after each of the 21 tests; document listeners were not counted. lint, typecheck, build, check:engine-alone pass; npm test 421 files, 6540 passed, 2 skipped. A viewer started with mount and left open by a failed test is still not closed, as on main.'
  - at: '2026-12-29T07:03:00Z'
    actor: {role: checker, session: check-o121-c262-20261229}
    kind: rechecked
    check: C-262
    note: 'C-262 (CLEAR) at 27aed4ac: reproduced both failures on f132f983 and verified both repairs on HEAD. Mid-test failure after pick("pa") in shownDuringMenu.test.ts leaked hostChildren=1 and liveDocListeners=3 (keydown:1, pointerdown:1, selectionchange:1) through all 15 remaining tests on f132f983, and left hostChildren=0 and baseline liveDocListeners=1 across all 21 tests on main and HEAD (same for a second-half mid-test failure after aimAt). Two-viewer probe on viewerPaths.ts failed 5/5 on f132f983 (leaking host1 and accumulating +2 document listeners per test) and passed 5/5 on HEAD (first-then-second, second-then-first, repeated stop(), closeRoots() on both open roots, repeated closeRoots() + late stop(), and mount path in both orders). Replaying viewerPaths.test.ts on f132f983 failed 2/2. All 85 expanded test names across the 4 viewerPaths callers match main and f132f983; 2x shuffle runs passed 87/87 each; planted faults F18, F19, F19b (second half I-175), and F12-owner failed identical cases on main, f132f983, and HEAD. Resolved as verified.'
---

# I-246: shownDuringMenu omits closeRoot() in afterEach and viewerPaths tracks only one module-level root

## Summary

Violates O-121 SC1 ("by sharing code ... If that would make tests worse, stop") and SC2 ("Shared test helpers keep each test readable on its own; no assertion is lost") by regressing test teardown isolation in `packages/astraeus/tests/shownDuringMenu.test.ts` and introducing a single-slot module-state root trap in `packages/astraeus/tests/helpers/viewerPaths.ts`.

## Evidence

1. **Missing `closeRoot()` in `packages/astraeus/tests/shownDuringMenu.test.ts:50-58,71-171`:**
   - On `main` (`5d05b397`), `shownDuringMenu.test.ts` stored the React `Root` created by `PATHS` in its file-local `let root`, and `afterEach` unmounted it (`if (root) act(() => root!.unmount()); root = undefined;`).
   - On `HEAD` (`f132f983`), `describe.each(VIEWER_PATHS)("%s: an object's shown time")` creates its React `Root` inside `viewerPaths.ts`'s private module-level `let root`. Unlike the other three `VIEWER_PATHS` callers (`openPausedAndEdgeStop.test.ts`, `selectionCauseDom.test.ts`, `selectionOwner.test.ts`), `shownDuringMenu.test.ts` does not import or call `closeRoot()` in `afterEach`, leaving only the cleanup for its file-local `root` (used by the later `describe.each` at line 255).
   - **Smallest reproduction:** Force an error right after `pick("pa")` (which opens the info panel, registering `document` `keydown` and `pointerdown` listeners in `packages/astraeus/src/shell/panels/usePanels.ts:76-77`) in `AstraeusScene: an object's shown time > drops a selection that leaves its span` and count `host.childElementCount` and active `document` listeners in `afterEach`:
     - Expected (and actual on `main` `5d05b397`): `afterEach` unmounts the React root — `hostChildren: 0`, `liveDocListeners: 1` (baseline) across all 21 tests.
     - Actual on `HEAD` (`f132f983`): after the failed test, `hostChildren: 1` (mounted React root left on the detached `host`) and `liveDocListeners: 3` (+2 leaked `document` listeners) persisting through all 15 remaining tests in the file.

2. **Single-slot module state in `packages/astraeus/tests/helpers/viewerPaths.ts:16-36`:**
   - `viewerPaths.ts` keeps a single `let root: Root | undefined;`, assigns `root = createRoot(host)` inside `rendered()`, and returns `stop: closeRoot` instead of closing that call's own root.
   - **Smallest reproduction:** Call `rendered(host1, scene)` then `rendered(host2, scene)` via `VIEWER_PATHS[1][1]`, then call `a.stop()`, `b.stop()`, and `closeRoot()`:
     - Expected: `a.stop()` unmounts `host1` (`host1Children: 0`, `host2Children: 1`), and `b.stop()` unmounts `host2` (`host1Children: 0`, `host2Children: 0`).
     - Actual on `HEAD` (`f132f983`): `a.stop()` unmounts `host2` instead (`host1Children: 1`, `host2Children: 0`), and `host1` stays mounted (`host1Children: 1`) even after `b.stop()` and `closeRoot()`.

3. **Missing test evidence:** No test verifies that `viewerPaths.ts` tracks and unmounts each started root independently or that `shownDuringMenu.test.ts` cleans up `VIEWER_PATHS` roots on mid-test failure.

## Proof Needed

- `packages/astraeus/tests/helpers/viewerPaths.ts` tracks every created React root (for example in a `Set<Root>`), each `Started.stop()` unmounts its own root and removes it from the set, and `closeRoot()` unmounts every root still open.
- `packages/astraeus/tests/shownDuringMenu.test.ts` calls `closeRoot()` in `afterEach` (and optionally uses `start` in the second `describe.each` so it has no duplicate local `root`).
- Verified by both reproductions above: a mid-test failure after `pick("pa")` in `shownDuringMenu.test.ts` leaves `hostChildren: 0` and baseline `liveDocListeners` for all remaining tests, and starting two `<AstraeusScene>` viewers through `VIEWER_PATHS` lets `a.stop()` unmount only `host1` and `closeRoot()` unmount any remaining open roots.
