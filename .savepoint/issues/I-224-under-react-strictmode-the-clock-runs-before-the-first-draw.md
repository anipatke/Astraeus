---
id: I-224
title: Under React StrictMode (development) the scene drops its first-draw hold, so the clock runs before the first frame as in 0.14.5
type: defect
status: resolved
source:
  kind: check
  check: C-241
  actor: {role: checker, session: check-o111-t510-20261206}
  at: '2026-12-06T04:39:41Z'
tasks: [T-510]
checks: [C-241, C-242, C-243]
guardrail_ids: [API-07, TEST-01]
severity: low
resolution:
  disposition: verified
  check: C-243
  actor: {role: checker, session: recheck-o111-i225-20261206}
  at: '2026-12-06T05:09:06Z'
  reason: 'C-243 CLEAR: Proof Needed met in C-242 (red-first 3 failed at 13f6c13f, 8/8 at HEAD; StrictMode probe onFirstDraw 00:00:00.360Z); sceneFrame.ts, AstraeusScene.tsx and clock-hold tests unchanged since (only two docs size lines changed).'
history:
  - at: '2026-12-06T04:39:41Z'
    actor: {role: checker, session: check-o111-t510-20261206}
    kind: observed
    note: 'C-241 browser probe of the T-510 clock hold (commit 13f6c13f): <AstraeusScene> wrapped in <StrictMode> on a Vite dev server (development React), rate 600, setTime 2026-01-01T00:00:00Z, Earth picture delayed 2 s: onFirstDraw read 2026-01-01T00:23:01.980Z. The same page without StrictMode read 00:00:00.060Z, and mount() read 00:00:00.180Z.'
    check: C-241
  - at: '2026-12-06T04:48:05Z'
    actor: {role: executor, session: repair-i224-20261206}
    kind: repair_attempted
    note: 'General fix, not a StrictMode case: holdForFirstDraw (packages/astraeus/src/app/sceneFrame.ts) now holds the clock whenever the frame state has drawn no frame (state.framesDrawn === 0, the same state and count the first-draw tell reads) instead of only while App''s opening hold is on (clock.held). One rule for a first mount, a StrictMode effect replay after its cleanup, a remount or a rebuild before the first draw; once framesDrawn > 0 nothing holds (a rebuild keeps the scene''s frame state, so it plays at once). App''s opening hold and its release are unchanged, so a viewer whose scene never mounts (pacingDom stubs AstraeusScene) plays as before. Comment updated in AstraeusScene.tsx. Tests: new tests/clockHoldStrictMode.test.ts mounts <AstraeusScene> under <StrictMode> (real App and scene, Canvas stubbed as in firstDraw.test.ts) and shows timeUtcMs unchanged over 300 ms real at rate 600 until frameDrawn, then advancing; clockHold.test.ts gains "an effect replayed after its cleanup (React StrictMode) holds again" and "once its frame state has drawn, a remounted or rebuilt scene does not hold". Red-first: with the source at 13f6c13f (git stash of src) 3 of 8 fail (the StrictMode mount, the replay case, and the restated case below); with the fix 8/8 pass. Restated intent (setup untouched, name and assertions only): "a scene mounted after the opening hold is gone does not hold the clock" asserted the exact state StrictMode leaves for its replayed effect (opening hold gone, frame state with no drawn frame), so it now asserts the scene still holds until its first drawn frame (held true, time stays at START); its unmount-before-draw half is unchanged; the old "after the opening hold" no-hold intent moved to the new "once its frame state has drawn" case. Gates (repo root): typecheck pass; eslint (use-typescript6) and prettier clean on the 4 files; vitest clockHold, clockHoldStrictMode, pacing, pacingDom, lifecycle, firstDraw, openingPictures, sceneFrame, twoViewers, apiImports and packages/astraeus-site/tests: 57 files, 750 passed. check:browser --step hello-scene/hello-react/hello-planets/hello-sky exit 0 (docs/evidence/browser-steps-20261206T044616Z). Proof Needed probe (C-241 page and runner, Vite dev server on the repacked hello-scene tarball, development React, rate 600, setTime 2026-01-01T00:00:00Z, Earth picture delayed 2 s): StrictMode onFirstDraw 00:00:00.360Z (ready 00:00:00.300Z; was 00:23:01.980Z); without StrictMode 00:00:00.000Z; mount() 00:00:00.060Z; 0 page errors. Not run: full browser tier and the full test suite (left to the recheck).'
  - at: '2026-12-06T05:06:19Z'
    actor: {role: checker, session: recheck-o111-i224-20261206}
    kind: observed
    note: 'C-242 recheck of 0f7eb5a0: Proof Needed met. clockHold + clockHoldStrictMode 3 failed / 5 passed with sceneFrame.ts at 13f6c13f, 8/8 at HEAD. The fix is general (framesDrawn guard). The restated case was written in 13f6c13f and its old assertion encoded the StrictMode state; the no-hold intent is kept and mutation-guarded. Browser probe (Vite dev, development React, rate 600, setTime 00:00Z, Earth picture +2 s): StrictMode onFirstDraw 2026-01-01T00:00:00.360Z (was 00:23:01.980Z); without StrictMode 00:00:00.060Z; mount() 00:00:00.060Z; 0 errors. Not closed: C-242 is NEEDS WORK on I-225 (stale size lines), and verified needs a CLEAR Check; the next CLEAR recheck closes this Issue.'
    check: C-242
  - at: '2026-12-06T05:09:06Z'
    actor: {role: checker, session: recheck-o111-i225-20261206}
    kind: rechecked
    note: 'C-243 CLEAR: Proof Needed met in C-242 (red-first 3 failed at 13f6c13f, 8/8 at HEAD; StrictMode probe onFirstDraw 00:00:00.360Z); sceneFrame.ts, AstraeusScene.tsx and clock-hold tests unchanged since (only two docs size lines changed).'
    check: C-243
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
