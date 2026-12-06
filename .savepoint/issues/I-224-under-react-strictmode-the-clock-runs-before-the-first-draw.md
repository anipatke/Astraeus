---
id: I-224
title: Under React StrictMode (development) the scene drops its first-draw hold, so the clock runs before the first frame as in 0.14.5
type: defect
status: open
source:
  kind: check
  check: C-241
  actor: {role: checker, session: check-o111-t510-20261206}
  at: '2026-12-06T04:39:41Z'
tasks: [T-510]
checks: [C-241]
guardrail_ids: [API-07, TEST-01]
severity: low
history:
  - at: '2026-12-06T04:39:41Z'
    actor: {role: checker, session: check-o111-t510-20261206}
    kind: observed
    note: 'C-241 browser probe of the T-510 clock hold (commit 13f6c13f): <AstraeusScene> wrapped in <StrictMode> on a Vite dev server (development React), rate 600, setTime 2026-01-01T00:00:00Z, Earth picture delayed 2 s: onFirstDraw read 2026-01-01T00:23:01.980Z. The same page without StrictMode read 00:00:00.060Z, and mount() read 00:00:00.180Z.'
    check: C-241
---

# I-224: Under React StrictMode (development) the scene drops its first-draw hold, so the clock runs before the first frame as in 0.14.5

## Summary

T-510 (commit 13f6c13f) keeps the viewer's clock at the opening time until the first frame is drawn, and the 0.14.6 CHANGELOG says so for every viewer. Under React StrictMode in development the hold is lost and the clock runs on real time from mount, so a fast scene's first frame opens minutes past `setTime`. That is the bug T-510 fixes. This is not a regression: 0.14.5 behaved the same way. It also does not affect production builds or the publish workflow's checks, which use production React.

## Cause

`holdForFirstDraw` (`packages/astraeus/src/app/sceneFrame.ts:201`) takes the scene's hold only `if (clock.held)`, meaning only while App's opening hold is still on. StrictMode runs the effects, cleans them up and runs them again:

1. Mount: the scene's layout effect (`AstraeusScene.tsx:235`) holds (2 holds). App's passive effect (`App.tsx:399`) lets go of the opening hold (1 hold).
2. StrictMode cleanup: the layout cleanup lets go of the scene's hold (0 holds). The App effect has no cleanup.
3. StrictMode re-run: `holdForFirstDraw` sees `clock.held === false` and takes no hold. `releaseOpening` runs again and does nothing.

The clock is no longer held. The package supports StrictMode explicitly (`link.reopen()` in `api/AstraeusScene.tsx`, and T-507 fixed a StrictMode sky-figure bug in this same Objective).

## Reproduction

A page on a Vite dev server renders `createRoot(el).render(<StrictMode><AstraeusScene scene={scene} onFirstDraw={...} onReady={...}/></StrictMode>)`. The scene is Earth, the Moon and a probe, with `setTimeline({ start, end: start + 6 h, rates: [60, 600, 3600], rate: 600 })` and `setTime("2026-01-01T00:00:00Z")`. Playwright delays `earth-bmng*.jpg` by 2 s, and the page reads `handle.timeUtcMs` at `onFirstDraw`.

- Expected: about 2026-01-01T00:00:00Z, as without StrictMode (00:00:00.060Z).
- Actual: 2026-01-01T00:23:01.980Z. `onReady` already read 00:00:05.040Z.

## Proof Needed

- A test that mounts the viewer under `<StrictMode>`, or replays the scene's layout effect after its cleanup, and shows the clock still held until the first drawn frame. That test must fail at 13f6c13f.
- A general fix rather than a StrictMode special case. For example, the scene could hold whenever its frame state has drawn no frame yet, instead of only while the opening hold is on. The existing `tests/clockHold.test.ts` cases must stay green, including "a scene mounted after the opening hold is gone does not hold the clock", or its intent must be restated.
- The browser probe above reads about `setTime` at `onFirstDraw` under StrictMode.
