---
id: I-242
title: "Wheel zoom stops dead when the wheel is quickly reversed"
type: defect
status: resolved
source:
  kind: check
  check: C-254
  actor: {role: checker, session: check-o117-c254-20261229}
  at: '2026-12-28T23:09:21Z'
tasks: [T-539]
checks: [C-254, C-255]
severity: low
resolution:
  disposition: verified
  check: C-255
  actor: {role: checker, session: independent-o117-c255}
  at: '2026-12-28T23:59:52Z'
  reason: 'C-255 reproduced the abrupt stop on a193fae0 and verified smooth convergence, limits and landing on d5060f12 in both camera modes.'
history:
  - at: '2026-12-28T23:09:21Z'
    actor: {role: checker, session: check-o117-c254-20261229}
    kind: observed
    note: 'Found by the Full Objective Check of O-117 on a193fae0: success condition 1 (no jump in speed when another click lands during the glide) fails for a quick partial reversal.'
    check: C-254
  - at: '2026-12-28T23:53:51Z'
    actor: {role: owner, session: check-o117-c254-20261229}
    kind: owner_decision
    note: 'Owner chose "Fix it first (Recommended)".'
  - at: '2026-12-28T23:53:51Z'
    actor: {role: executor, session: check-o117-c254-20261229}
    kind: repair_attempted
    note: 'Uncommitted on a193fae0. stepZoom lands only when close and slow, so a glide crossing its end eases back; addZoom keeps an end held at a limit from being passed. The reproduction and the sweep (2 to 10 clicks one way, 1 to 3 back, pauses 100 to 250 ms, and trackpad-like streams) show no lasting speed jump; 50 ms pauses were swept only for drift, and the test covers 60 and 70 ms pauses, orbiting and looking out. Largest drift past the end 4.5% of the distance. 600 random sequences still match the old totals. New tests in cameraAndNamesDom.test.ts: the reversal test is red on a193fae0; the closing-limit test was not run there. lint, typecheck, build, npm test 6521 passed 2 skipped, check:pack 1,877,112 raw / 540,005 gzip; browser 9 of 9, docs/evidence/browser-quick-20261228T234806Z. This session also wrote C-254, so it cannot do the re-check. Unverified: a real mouse or trackpad, Firefox, Safari, and the owner feel of the small ease back.'
  - at: '2026-12-28T23:59:52Z'
    actor: {role: checker, session: independent-o117-c255}
    kind: rechecked
    check: C-255
    note: 'Verified the original reversal and 1,512 paired notched-wheel and trackpad-like cases across 20–300 ms. Doubling the frame rate reduced every peak speed change to at most 51% of its former size. Both reversal regressions fail against the pre-repair source and pass on HEAD.'
---

# I-242: Wheel zoom stops dead when the wheel is quickly reversed

## Summary

Violates O-117 success condition 1, "no jump in position or speed, also when another click lands during the glide". When clicks the other way cancel most, but not all, of a fast running glide, the glide reaches its end while still moving fast and is stopped in one frame.

## Evidence

`packages/astraeus/src/app/zoomGlide.ts:36`: `after * before < 0 ? 0 : after` lands the glide as soon as it crosses its end, and `CameraController.tsx:248` then drops it with its speed. The crossing happens when a reversal leaves `0 < 14 * remaining < speed`. Clicks in one direction never meet that condition.

Smallest reproduction, through `attachOrbitGestures` and `resolveCamera`: distance 50, limits 2 to 1000; wheel `deltaY` 120 at 0, 30 and 60 ms, then -120 at 180 ms.

- Expected: the zoom speed (log units per second) changes gradually, as in one click, where the largest change at 2000 steps per second is 0.014.
- Actual: it drops by 0.92 in one step at 2000 steps per second. One whole click peaks at 0.74. At 60 fps the speed goes from 1.27 to 0.18 in one frame.

How often, over simulated sequences (a jump is a change above 0.1 at 2000 steps per second):

| Pause before reversing | Notched wheel | Trackpad-like stream |
|---|---|---|
| 100 ms | 30 of 63 | 3 of 27 |
| 120 ms | 22 of 63 | 4 of 27 |
| 150 ms | 11 of 63 | 7 of 27 |
| 180 ms | 0 of 63 | 2 of 27 |
| 200 ms | 0 of 63 | 8 of 27 |
| 250 ms | 0 of 63 | 1 of 27 |

Looking out shares the same code. The end position is right in every case; only the stop is abrupt. Not tried with a real mouse.

Missing test: `cameraAndNamesDom.test.ts` "a wheel click glides ..." covers a second click the same way only.

## Proof Needed

The reproduction above, and a sweep of partial reversals (2 to 10 clicks one way, 1 to 3 back, pauses 20 to 300 ms, and a trackpad-like stream), show no speed jump that keeps its size as frames get finer, orbiting and looking out. The total zoom, the limits, frame-rate independence, reduced motion and landing still hold. A regression test is red on a193fae0.
