---
id: T-533
title: Leave unnamed stars out of the drawer list
objective: O-115
status: done
check_waiver: {task: T-533, reason: 'Owner said "Close and save them (Recommended)" (2026-12-25), told that this closes both on the full review alone; C-250 Full Objective Check is CLEAR.', actor: {role: owner, session: plan-g038-20261225}, recorded_at: '2026-12-25T06:59:23Z'}
depends_on: []
owner_validation: {required: false}
planned_by: {role: planner, session: plan-g038-20261225}
---

# Leave unnamed stars out of the drawer list

## Outcome

O-115 outcome 2.

## User Check

Open Developer, Labels, in a scene with tappable points: only names the scene offers are listed.

## Done When

- O-115 success condition 3 met.

## Context Files

`packages/astraeus/src/app/App.tsx` (`unnamedPointIds`, `labelToggles`), `packages/astraeus/tests/appScreenDom.test.ts`, `packages/astraeus/CHANGELOG.md` (top).

## Design References

`.savepoint/Design.md` under "Viewer interface".

## Guardrails

ARCH-03, TEST-01..04, STYLE-07, STYLE-10.

## Implementation Plan

1. Share the unnamed-point rule with `labelToggles`.
2. Test in the mounted drawer.

## Boundaries

As O-115.

## Technical Verification

Focused tests red on 34e6deef and green after; `quality_gates`; `check:pack`.

## Technical Evidence

Executor session plan-g038-20261225, 2026-12-25, branch o114-tappable-stars, uncommitted on 34e6deef.

- `tests/appScreenDom.test.ts` "the drawer's Labels section lists ...": a body with `showLabel: false` and a named point are listed, an unnamed point is not; green, red on 34e6deef source. `?labels=star:on` is still covered by the "with the Labels switch starting" rows.
- Visible app copy, slowed 4x: the section opens in 29 to 33 ms with 5 buttons (737 ms and 8,719 before).

## Drift Notes

Reflected in `docs/architecture/viewer-interface.md` section 4 (O-114 paragraph).
