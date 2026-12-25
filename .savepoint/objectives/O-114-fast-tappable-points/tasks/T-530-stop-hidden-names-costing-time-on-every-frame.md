---
id: T-530
title: Stop hidden names costing time on every frame
objective: O-114
status: done
check_waiver: {task: T-530, reason: 'Owner said "Close and save it (Recommended)" (2026-12-25), told that this skips the optional separate review of each part; C-249 Full Objective re-check is CLEAR.', actor: {role: owner, session: plan-g038-20261225}, recorded_at: '2026-12-25T06:33:59Z'}
depends_on: []
owner_validation: {required: false}
planned_by: {role: planner, session: plan-g038-20261225}
---

# Stop hidden names costing time on every frame

## Outcome

O-114 outcomes 1 and 2.

## User Check

None needed: nothing looks different. The speed figures are in the evidence.

## Done When

- O-114 success conditions 1, 2 and 4 met.
- Existing label, hiding and span tests pass unedited.

## Context Files

`packages/astraeus/src/app/SceneLabels.ts`, `packages/astraeus/src/app/viewHiding.ts`, `packages/astraeus/src/app/sceneFrame.ts` (`hiddenOf`, `shownUnderView`), `packages/astraeus/src/app/AstraeusScene.tsx` (`SceneControls`), `packages/astraeus/src/app/DeveloperSettings.tsx` (`LabelSettings`), `packages/astraeus/CHANGELOG.md` (top), `/home/user/code/visible/docs/engine-fixes/tappable-stars.md` and `.patch`.

## Design References

`.savepoint/Design.md` under "Viewer interface".

## Guardrails

ARCH-02, ARCH-03, TEST-01..04, STYLE-05, STYLE-07, STYLE-10, CODE-01, CODE-02.

## Implementation Plan

1. Make a label's element on first use when it starts off; write `hidden` only on a change; show an overlapped label only to measure it once.
2. Keep each hidden set and list until an input changes, through one shared helper; cover spans and look-out.
3. Type the hidden set read-only and make the Developer drawer build a new one.
4. Tests, then measure with every star selectable.

## Boundaries

No change to which labels show or where. No tap-finding change.

## Technical Verification

Focused tests red on 0.15.1 and green after; `quality_gates`; `check:pack`.

## Technical Evidence

Executor session plan-g038-20261225, 2026-12-25, branch o114-tappable-stars, uncommitted.

| Criterion | Evidence |
|---|---|
| O-114 condition 1 | `tests/hiddenLabelCost.test.ts`: "a name that starts off" (3 cases), "a steady frame writes `hidden` on no label" (3 cases). |
| O-114 condition 2 | Same file, "a steady frame gets the same hidden sets and lists back" (3 cases); `tests/displaySwitches.test.ts` "looks through the names once for each hidden set". |
| Red on 0.15.1 | hiddenLabelCost.test.ts against ed441d28 source: 6 failed, 3 passed. The 3 that pass guard behaviour kept (colour, I-108, an overlapped name winning). |
| O-114 condition 4 | Table below. |
| Existing tests unedited | No existing label, hiding or span case changed; `displaySwitches` and `cameraChoices` fixtures gained the new `unnamed: []` field (T-531). |

Speed: visible app copy, distance slider moved for 5 s, 800x500, headless Chromium 1217, no graphics card (script `docs/evidence/o114-tappable-points/fps.mjs.txt`). Frames a second:

| Build | Full speed | Processor slowed 4x |
|---|---|---|
| 0.15.1, 389 tappable | not run | 28, 28 |
| 0.15.1, 8,714 tappable | 9 | 2 |
| This change, 8,714 tappable | 58 | 53, 54 |
| This change, 8,714 tappable, Labels on | not run | 54 |

A first version that listed the label ids on every render ran at 20 slowed; the profile named `unnamedPointIds`, `labelIdsOf` and `labelsOn`, so App lists the ids once per scene and `labelsOn` keeps its answer.

Differences from the supplied patch: one helper (`app/keepLast.ts`) in place of six hand-written caches; span scenes keep their sets; overlapped labels write nothing on a steady frame; `SceneControls.hiddenLabels` is a `ReadonlySet`, so an edit in place no longer compiles.

Gates: lint, typecheck, build, check:pack pass (1,868,228 B raw, 537,221 B gzip; limit raised by the owner to 1,868,600 / 537,700, "Raise to 1,868,600 / 537,700 (Recommended)", 2026-12-25). build and check:pack ran in a scratch clone with the same source. npm test: run 1 failed only releaseBreaks (missing Breaking changes list, since written); run 2 failed only `lifecycle.test.ts` "shelf parts" (a panel had not swapped within the wait), which then passed 11 file repeats with the change and 6 on ed441d28, so it is taken as a load-timing flake (compare I-204), not proven.

Extra reads: `api/fixedPoints.ts`, `app/aidStage.ts` (who keeps or edits the hidden set), `tests/sceneAids.test.ts`, `tests/shownDuring.test.ts`.

Limits: no real phone; the browser checks are left to the Full Objective Check. A late label's element comes after the others in page order.

## Drift Notes

Reflected in Design.md "Viewer interface" and `docs/architecture/viewer-interface.md` section 4 (O-114).
