---
id: T-531
title: Keep unnamed stars out of the Labels switch
objective: O-114
status: done
check_waiver: {task: T-531, reason: 'Owner said "Close and save it (Recommended)" (2026-12-25), told that this skips the optional separate review of each part; C-249 Full Objective re-check is CLEAR.', actor: {role: owner, session: plan-g038-20261225}, recorded_at: '2026-12-25T06:33:59Z'}
depends_on: []
owner_validation: {required: false}
planned_by: {role: planner, session: plan-g038-20261225}
---

# Keep unnamed stars out of the Labels switch

## Outcome

O-114 outcome 3.

## User Check

Turn Labels on in a scene with tappable points: planets and groups gain names, unnamed points do not.

## Done When

- O-114 success condition 3 met; README, API comment and CHANGELOG say so.

## Context Files

`packages/astraeus/src/app/displaySwitches.ts`, `packages/astraeus/src/app/App.tsx` (`labelIdsOf`, starting `hiddenLabels`, the `labels` binding), `packages/astraeus/src/api/fixedPoints.ts` (`FixedPointInput.showLabel`), `packages/astraeus/README.md` (the `addFixedPoints` row), `packages/astraeus/CHANGELOG.md` (top).

## Design References

`.savepoint/Design.md` under "Viewer interface".

## Guardrails

API-01, API-07, ARCH-03, TEST-01..04, STYLE-10.

## Implementation Plan

1. One rule for an unnamed point: a member of a fixed-point set with `showLabel` false.
2. Switch on hides only those; switch off hides everything; the starting state follows the same rule.
3. Tests and wording.

## Boundaries

Bodies and groups keep today's behaviour. `?labels=<id>:on` and the Developer drawer still name one point.

## Technical Verification

Focused tests; `quality_gates`; `check:pack`.

## Technical Evidence

Executor session plan-g038-20261225, 2026-12-25, branch o114-tappable-stars, uncommitted.

| Criterion | Evidence |
|---|---|
| On keeps unnamed points hidden; off hides all, a hand-named point included | `tests/displaySwitches.test.ts` "names no selectable point that asked for no name, and still turns one named by hand off". |
| Bodies and groups that start off still switch on | Same file, "counts as unnamed only a fixed-point set's member with showLabel false". |
| Starting state | `tests/appScreenDom.test.ts` "with the Labels switch starting ..." (4 rows, mounted App: absent, on, on with `?labels=star:on`, off). |
| Mounted app | visible app copy, 8,714 points, `setSwitch("labels", true)`: 27 label elements, 3 shown, 54 frames a second slowed 4x. |
| Wording | README `addFixedPoints` row, `FixedPointInput.showLabel` comment, CHANGELOG 0.15.2 with its Breaking changes list. |

Gates: as T-530.

## Drift Notes

Reflected in Design.md "Viewer interface" and `docs/architecture/viewer-interface.md` section 4 (O-114).
