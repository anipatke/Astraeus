---
id: C-255
scope: {kind: objective, id: O-117}
result: CLEAR
checked_by: {role: checker, session: independent-o117-c255}
executed_session: wheel-zoom-20261229
checked_at: '2026-12-28T23:59:52Z'
health_snapshot: 'sha256:25ddc8b4751cffb03142ac0abbd73a98e72bb92c7af2004268bc7de9c5bd502c'
reviewed:
  base_commit: 5e528a32dbdb659f8cda17b219d18b67da302221
  head_commit: d5060f126887888a4f3f7206c6385b948f5764e4
  files: [".savepoint/Design.md", ".savepoint/objectives/O-117-smooth-wheel-zoom/Objective.md", ".savepoint/objectives/O-117-smooth-wheel-zoom/tasks/T-539-make-the-mouse-wheel-zoom-glide.md", "packages/astraeus-site/tests/publicBuild.test.ts", "packages/astraeus-site/tools/validate/driver.mjs", "packages/astraeus-site/tools/validate/engine-budget.mjs", "packages/astraeus/CHANGELOG.md", "packages/astraeus/src/app/CameraController.tsx", "packages/astraeus/src/app/sceneCamera.ts", "packages/astraeus/src/app/sceneFrame.ts", "packages/astraeus/src/app/zoomGlide.ts", "packages/astraeus/tests/cameraAndNamesDom.test.ts", "packages/astraeus/tests/sceneCamera.test.ts", "packages/astraeus/tests/sceneFrame.test.ts", "packages/astraeus/tests/sceneHooksDom.test.ts", "packages/astraeus/tests/slideGestures.test.ts"]
  dependencies: [packages/astraeus/src/app/lookOut.ts, packages/astraeus/src/app/cameraSlide.ts, packages/astraeus/src/shell/useZoomThrough.ts]
issues: []
supersedes: C-254
---

# O-117 Full Objective re-check

**I-242 — resolved, verified.** The original quick reversal stopped abruptly on a193fae0 in orbit and look-out. The same gesture eased to rest on d5060f12. I-241 was previously resolved by escalation to O-117. No new Issues or materiality actions.

**CLEAR.** Independent session on `smooth-wheel-zoom`. Reviewed the Objective and its sole Task, the entire change from 5e528a32 and the repair from a193fae0. The planner and original executor were session wheel-zoom-20261229. The repair executor was check-o117-c254-20261229.

## Scope and admission ledger

The numbered scope lock and exact coverage cells in C-254 govern this re-check. This ledger was established in scratch before probes. The following rows map claims to those cells. A repeatable, visible supported-input violation of the named condition could block. Missing required evidence would be unverified.

| Prior claim | Frozen cell and expected result | Independent result |
|---|---|---|
| T-539 SC1 and I-242 | Canvas wheel or forwarded wheel, both modes. Event moves nothing, soft single click, consecutive clicks at 30/40/100 ms and partial reversals. | Proven. At 17/60 s the log zoom was 90.595% complete. No position change in the event. Same-direction and reversal measurements below. The phone sheet dispatches the same canvas wheel event, covered by the forwarding tests in domStory.test.ts. |
| I-242 and SC2 | Match 0.15.3 per-event total, orbit and field-of-view limits including tightened limits. | Proven. 600 seeded sequences, 28 events each, across both modes at 30/60/144 fps. Every frame within limits to 1e-9 and each endpoint within 1e-9 relative to an independent running product clamped after each event. Zero, 1e-9 and both infinities landed. The moving upper and lower limit test passed. |
| T-539 SC3 | Time-based path, reduced motion, zero and long frames. | Proven. Same zoom at 0.2 s at 30/60/120/240 fps within 1e-9. Reduced motion landed on the next frame. Zero and 5 s steps produced finite endpoints. |
| T-539 SC4 | Turn, slide, hold, follow, recentre, turn/hold looking out, framing, pinch, scale and flight takeover. | Proven. Gesture and camera-request probes retained pending zoom for the listed preserving transitions. Focus, overview and pose landed at the same value with and without a pending zoom. Entering and leaving look-out cleared the glide. Actual two-pointer spread changed zoom in the event and ended it in both modes. A new wheel input took over mid-flight. sceneCamera.test.ts also proved the opening pose and the factor across a scale change. |
| T-539 SC5 | Paused draw through landing, then idle. | Proven. sceneFrame.test.ts, “paused, a wheel zoom draws until it lands, then the scene rests”, failed on base and passed on HEAD. cameraSettled requires an empty glide. |
| T-539 SC6 | Same public API, unreleased changelog. | Proven. Surface lock unchanged from base, 10 surface tests passed. The 0.15.4 entry describes timing, endpoint, direct pinch and reduced motion. |
| T-539 SC7 | Fresh packed-example size within the owner-approved budget. | Proven. 1,877,112 raw and 540,005 gzip, with 388 and 495 bytes of headroom respectively. |
| T-539 and O-117 SC8 | Owner feel and independent Objective clearance. | Repaired feel accepted in the Task log and technical clearance established here. Device and browser unspecified. Task closure requirements below. |

The only external boundary in C-254 was the browser runner. Its saved run completed all selected steps. The glide lives in camera memory. C-254 excluded persistence, multi-step external effects, serialization, output sinks and text classes. Lane advice was outside the acceptance criteria. The paths cited by T-539 and C-254 exist. The Design overview and sections on sliding and wheel zoom agree with the state ownership, spring, limit and cancellation paths.

## Independent reversal evidence

The scratch harness dispatched a cancelable wheel to the real attachOrbitGestures listener and sampled log changes of the distance or field of view after resolveCamera. The original reproduction began at 50 with +120 events at 0/30/60 ms and −120 at 180 ms. The largest adjacent-frame speed changes, in log units per second, were identical in both modes.

| Camera steps/s | Before repair | Repaired |
|---:|---:|---:|
| 1,000 | 0.9420 | 0.0395 |
| 2,000 | 0.9205 | 0.0201 |
| 4,000 | 0.8876 | 0.0101 |

The paired sweep began at 16, in each mode, with 2–10 forward events, 1–3 back and pauses of 20, 30, 40, 50, 60, 70, 80, 100, 120, 150, 180, 200, 250 and 300 ms. Notched events were 120 units at 30 ms spacing and trackpad-like events 18 units at 8 ms. Across 1,512 cases the worst change fell from 0.06256 at 1,000 steps/s to 0.03163 or less at 2,000. No case retained over 51% of its coarser jump. Every glide landed at the expected total. The old crossing branch discarded speed. The repair preserves it through crossing and limits outward speed at a clamped target.

## Commands and evidence

- `npm run lint`, `npm run typecheck`, `npm run build` and `npm test -- --reporter=default --reporter=junit --outputFile.junit=junit.xml` ran concurrently and passed. Vitest ran 418 files, 6,521 passed, two skipped.
- Focused Vitest runs on HEAD covered the five changed engine suites and publicBuild (157 passed), plus apiSurface (10 passed).
- Scratch Vitest config loading the three camera/frame source files from 5e528a32 against today's five changed engine suites produced nine expected failures and 126 passes. With only zoomGlide from a193fae0, both reversal regressions failed at 0.9420 against a 0.2 upper bound. The tightened-limit test passed on that revision as well. It protects the boundary during repair but does not distinguish those revisions.
- `node /tmp/o117-review.1QOlgB/probe.mjs old` and `node /tmp/o117-review.1QOlgB/probe.mjs` drove bundles from repository source. Original reproduction, sweep, total, frame and transition results are above.
- `npm run check:pack` initially stopped at npm pack with EROFS in the default npm cache. The escalation request failed. Re-running with `npm_config_cache=/tmp/o117-review.1QOlgB/npm-cache` passed the complete gate, including both planted errors and the fresh packed example.
- `npm run check:public-build` passed both checks in docs/evidence/public-build-20261228T235601Z. Its 14.5 s elapsed time exceeded the advisory 10 s limit. `npm run check:engine-alone` passed isolated typecheck, lint and 5,260 tests (one skipped).
- `git diff --check 5e528a32 HEAD` and the working-tree whitespace check passed. `git diff --exit-code 5e528a32 HEAD -- packages/astraeus/api-surface.lock.json` confirmed identical public surface data.
- Browser policy reuses the repaired change's run. Command of record: `npm run check:browser -- --tier quick --step look-out --step views --step slide --step meteor-shower --step synthetic-journey --step orbit-lines --skip-examples` (equivalent step selection). Verified nine exit-zero summary rows and nine successful JSON results, 333 s, docs/evidence/browser-quick-20261228T234806Z. CameraController calls for look-out, views and slide. The shared driver reaches the other selected journeys. Package exports and example paths stayed unchanged. The evidence and repair sources are committed together at d5060f12 and match the working tree. No duplicate browser launch or intervention on port 5490.
- `savepoint health check O-117` saved the official snapshot above and reported that health does not block clearance. Tests current, optional coverage stale (last measured 94%). Repository-wide maximum complexity 199, duplication 3.7% and two dependency findings are standing observations in the snapshot.

## Guardrails and owner closure

ARCH-02 and ARCH-03 hold through camera-only state and the synthetic configurations. API-01 and API-02 hold through the shared viewer camera and unchanged public surface. TEST-01 through TEST-03 have named positive and negative behavior evidence. CODE-01 passed lint. For TEST-04, T-539 remains in progress at audit with neither its own Check nor a recorded owner waiver. Task completion still requires the applicable Task Check or waiver and recording the required owner validation under the closure rules. O-117 can close only after T-539 is done.

The owner chose repair for I-242 and T-539 records renewed approval of its changed feel (“tried it, feels smooth, commit this”). The wheel/trackpad scope, always-on behavior, timing and measured size decision still apply. No structured accepted_check or exception exists to carry forward. Physical device, browser and individual gestures used by the owner are unspecified. The checker used simulated input and saved headless Chromium results. Real hardware, Firefox and Safari were not independently exercised.

## Code Style Review

- [x] STYLE-01 **One job per file**
- [x] STYLE-02 **One job per function**
- [x] STYLE-03 **Test branches**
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
- [x] Re-check After Remediation
- [x] Verify File Reality
- [x] Verify Evidence And Gates
- [x] Collect Code Health Evidence
- [x] Complete The Issues Pass
- [x] Summarize Materiality
- [x] Review Code Style
