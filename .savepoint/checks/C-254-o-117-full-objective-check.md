---
id: C-254
scope: {kind: objective, id: O-117}
result: NEEDS WORK
checked_by: {role: checker, session: check-o117-c254-20261229}
executed_session: wheel-zoom-20261229
checked_at: '2026-12-28T23:09:21Z'
health_snapshot: 'sha256:3a70e0a203db3299061d25c12a28a2c2a989e779e5cb86643acb4535a97e4868'
reviewed:
  base_commit: 5e528a32dbdb659f8cda17b219d18b67da302221
  head_commit: a193fae0ed985faa9dedae91d9975d30f8193e46
  files: [".savepoint/Design.md", ".savepoint/objectives/O-117-smooth-wheel-zoom/Objective.md", ".savepoint/objectives/O-117-smooth-wheel-zoom/tasks/T-539-make-the-mouse-wheel-zoom-glide.md", "packages/astraeus-site/tests/publicBuild.test.ts", "packages/astraeus-site/tools/validate/driver.mjs", "packages/astraeus-site/tools/validate/engine-budget.mjs", "packages/astraeus/CHANGELOG.md", "packages/astraeus/src/app/CameraController.tsx", "packages/astraeus/src/app/sceneCamera.ts", "packages/astraeus/src/app/sceneFrame.ts", "packages/astraeus/src/app/zoomGlide.ts", "packages/astraeus/tests/cameraAndNamesDom.test.ts", "packages/astraeus/tests/sceneCamera.test.ts", "packages/astraeus/tests/sceneFrame.test.ts", "packages/astraeus/tests/sceneHooksDom.test.ts", "packages/astraeus/tests/slideGestures.test.ts"]
  dependencies: [packages/astraeus/src/app/lookOut.ts, packages/astraeus/src/app/cameraSlide.ts, packages/astraeus/src/shell/useZoomThrough.ts]
issues: [I-242]
unmet: [O-117-SC1]
supersedes: null
---

# C-254: O-117 Full Objective Check

Fresh session; did not plan or build this work. Reviewed `5e528a32..a193fae0` on branch `smooth-wheel-zoom`.

**NEEDS WORK.** One Issue: a quick partial reversal of the wheel stops the glide dead (I-242, condition 1). Conditions 2 to 7 are proven and every gate run passed.

## Scope Lock

1. Requirements: O-117 conditions 1 to 8; T-539 Done When; ARCH-02, ARCH-03, API-01, API-02, TEST-01 to TEST-04; the configured gates, `check:pack` and the diff-selected browser steps.
2. Entry points: a wheel event on the canvas (mouse, trackpad, or forwarded by `useZoomThrough`), touch pinch, camera requests, frame stepping. No public API change.
3. Relied on: `resolveCamera`, `stepCameraTarget`, `cameraSettled` and the draw rule.
4. Axes: the matrix below. Not applicable: serialization, text classes and output sinks (none in scope); external boundaries beyond the browser runner; persistence and multi-step side effects (camera state in memory only).
5. An Issue needs input a mouse or trackpad can produce and a visible effect.

## Coverage Matrix

Probes drove the real gesture handler and camera step, bundled from source outside the repo.

| Condition | Cells and result |
|---|---|
| 1 Glide | One click 90.6% done at 0.283 s; no event moved the camera; same-direction clicks at 30, 40 and 100 ms smooth. **Quick partial reversal: Issue I-242**, orbiting and looking out. |
| 2 Total and limits | Proven. 600 random sequences, orbit and look-out, at 30, 60 and 144 fps, equal an independent copy of the old clamp-per-event rule within 1e-9 and stay in range. deltaY 0, 1e-9 and plus or minus Infinity land in range. |
| 3 Frame rate, reduced motion | Proven. The path is equal at 30, 60, 120 and 240 fps; reduced motion lands in one frame; a 5 s frame and zero-length frames are finite. |
| 4 What keeps or ends it | Proven. Turn, slide, hold, recentre and follow keep it, as do turn and hold while looking out. Focus, overview, pose, and entering or leaving look-out end it; the first three land where they do without a wheel turn. Pinch is direct and ends it in both modes. A change of scale mid-glide keeps the factor. A wheel turn during a flight takes over. |
| 5 Paused scene | Proven by `sceneFrame.test.ts` "paused, a wheel zoom draws until it lands ...", red on base, and by reading `cameraSettled`. |
| 6 Public API | Proven. Lock file unchanged, surface test green, CHANGELOG has 0.15.4. |
| 7 Size | Proven. `check:pack` measured 1,877,012 raw / 539,968 gzip, under the owner-raised 1,877,500 / 540,500. |
| 8 Owner feel, CLEAR | T-539 records the owner's words "tried it, zoom feels smooth, commit this". Not CLEAR while I-242 is open. |

## Gates

Run fresh on a193fae0, all exit 0: `npm run lint` (17 s, over its 15 s advisory limit), `typecheck`, `build`, `npm test` (418 files, 6518 passed, 2 skipped), `check:pack`, `check:public-build`, `git diff --check 5e528a32 HEAD`.

Browser: quick tier plus look-out, views, slide, meteor-shower, synthetic-journey and orbit-lines, `--skip-examples`; 9 of 9 steps, 338 s, `docs/evidence/browser-quick-20261228T230253Z`. The executor's run had left out `views`, which the browser policy names for `CameraController.tsx`; it passes here.

The changed tests against 5e528a32 source: 6 failed, 126 passed, so the regression tests are red on base. The two frame-rate/limits and slide tests that also pass there are not regression proof by themselves.

Code Health: does not block clearance. Coverage and tests are reported stale (optional); the test result above is from the direct run.

## Guardrails

ARCH-02: only camera state changes. ARCH-03: synthetic scenes pass in the browser. API-01 and API-02: no surface change; both embedding paths share this camera. TEST-01 to TEST-03: met except the reversal case in I-242. TEST-04: T-539 has no Task Check and no recorded waiver; needed before the owner closes it. CODE-01: lint passes. Design "Wheel zoom (O-117)" matches the code.

## Materiality

| Issue | Likelihood | Impact | Materiality | Recommendation |
|---|---|---|---|---|
| I-242 | Medium: needs several fast clicks, then a reversal within about 0.15 s (up to 0.25 s for a trackpad-like stream) | Low: one abrupt stop; the end position is right | Low to medium: smoothness on video is the purpose of O-117 | Fix now, or an explicit owner exception for O-117-SC1 |

## Code Style Review

- [x] STYLE-01 **One job per file**
- [x] STYLE-02 **One job per function**
- [ ] STYLE-03 **Test branches**: the crossing branch at `zoomGlide.ts:36` has no test (I-242).
- [x] STYLE-04 **Types document intent**
- [x] STYLE-05 **Build only what is needed**
- [x] STYLE-06 **Handle errors at boundaries**
- [x] STYLE-07 **One source of truth**
- [x] STYLE-08 **Comments explain why**
- [x] STYLE-09 **Content lives in data**
- [x] STYLE-10 **Small diffs**

## Full Check Progress Checklist

- [x] Establish Scope
- [x] Freeze The Check Scope
- [x] Turn Acceptance Into Invariants
- [x] Build The Mandatory Coverage Matrix
- [x] Finite External-Boundary Matrix (browser runner only: started, all steps exit 0)
- [x] Workflow And Side-Effect Check Lock (not applicable: camera state in memory)
- [x] Matrix Completion Lock
- [x] Parallel Planning Advice (not an acceptance requirement)
- [x] Perform The Adversarial Pass
- [x] Re-check After Remediation (not applicable: first Check)
- [x] Verify File Reality
- [x] Verify Evidence And Gates
- [x] Collect Code Health Evidence
- [x] Complete The Issues Pass
- [x] Summarize Materiality
- [x] Review Code Style

## Limits

Headless Chromium only. No real mouse, trackpad, phone, Firefox or Safari was used. T-539 is still in progress; its closure is the owner's.
