---
id: O-117
title: Smooth wheel zoom
status: done
depends_on: []
release: G-040
priority: medium
rank: 1
last_check: C-255
---

# O-117: Smooth wheel zoom

## Outcome

A wheel or trackpad zoom glides to its end in about 0.3 seconds, orbiting and looking out, in every viewer, with no option.

## Why

G-040, from I-241. At 5e528a32 `onWheel` in `CameraController.tsx` sets `state.distance` (or the look-out field of view) at once, about 13% per 120-unit click.

## Success Conditions

1. A wheel event itself moves nothing; the zoom then glides with no jump in position or speed, also when another click lands during the glide. One click is about 90% done in 0.28 s.
2. Clicks add up to the same total zoom as in 0.15.3, and the nearest and farthest limits (and the field-of-view range) hold.
3. The path does not depend on the frame rate. Reduced motion lands in one frame.
4. Turning or sliding the view, hold, follow and recentre leave a zoom running. Focus, overview, a pose, entering or leaving look-out, and a touch pinch end it. A touch pinch stays direct.
5. A paused scene draws until the glide lands, then rests.
6. The public API is unchanged. CHANGELOG updated.
7. Engine download limit (1,876,600 raw / 540,200 gzip) kept, or raised only by the owner with measured numbers.
8. The owner accepts the feel on the preview with a real mouse. Full Objective Check CLEAR.

## Architectural Considerations

- **State.** `OrbitCameraState.zoomGlide`: the natural-log factor still to apply and its speed, or null. Log units feel the same at every scale and need no rescaling on a scale change. Camera state only (ARCH-02).
- **Motion.** A critically damped spring solved exactly per frame, rate 14 per second, stepped inside `resolveCamera`, where reduced motion is already honoured.
- **Tweens.** While it runs, `targetDistance` follows `distance`, so a scripted framing and the glide never pull against each other. The per-frame limits re-clamp what is left of it.
- **Drawing.** `cameraSettled` is false while a glide runs.
- **Trackpads.** A trackpad's scroll and pinch reach the page as wheel events and share this path, as do gestures `useZoomThrough` forwards from a phone sheet.
- **Browser driver.** `wheelUntilSettled` allows for the soft start.
- Guardrails: ARCH-02, ARCH-03, API-01, API-02, TEST-01..04, CODE-01, STYLE-01, STYLE-05, STYLE-07, STYLE-10.

## Decisions

Owner, 2026-12-29 (session wheel-zoom-20261229):

1. "Zoom by wheel or trackpad only (Recommended)".
2. "On everywhere, no setting (Recommended)".
3. "About 0.3 seconds (Recommended)".
4. "New goal for 0.15.4 (Recommended)".
5. Design approval: "Approve the design (Recommended)", told that a prototype exists and is 570 bytes over the raw limit, that the limit stays for now, and that the build looks for savings first.

6. After C-254 (I-242): "Fix it first (Recommended)".
7. Closure, after C-255 CLEAR: "mark objective as done first, commit with all doco changes", told that Firefox, Safari and phones remain untested.

## Boundaries

**In scope:** the outcome, tests, CHANGELOG, Design reconciliation, Full Objective Check.

**Out of scope:** drag inertia, a steady-speed recording zoom, a public option, the apps' repos, publishing.
