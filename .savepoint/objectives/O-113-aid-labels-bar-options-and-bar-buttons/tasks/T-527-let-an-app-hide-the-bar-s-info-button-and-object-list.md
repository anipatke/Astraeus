---
id: T-527
title: Let an app hide the bar's Info button and object list
objective: O-113
status: planned
check_waiver: {task: T-527, reason: 'Owner said "Approve and orchestrate (Recommended)" (2026-12-07): standing orchestration rules waive the optional step check; the Full Objective Check covers the whole diff.', actor: {role: owner, session: plan-g037-20261207}, recorded_at: '2026-12-07T08:52:35Z'}
depends_on: [{task: T-526, requires: clear}]
owner_validation: {required: false}
planned_by: {role: planner, session: plan-g037-20261207}
---

# Let an app hide the bar's Info button and object list

## Outcome

`mount(el, scene, { bar: { hide: ["info", "picker"] } })` and the same `bar` prop on `AstraeusScene` hide the bar's Info button and/or "Select object" picker. Unknown names are refused with a named error listing the known names (as `developerTools.hide`). Absent or `[]`: today. Also exports `KM_PER_LY` (beside `KM_PER_PC`) and `formatDistance(km, units)` from the engine entry.

## User Check

None beyond the Full Check; the owner sees it in the 0.15.1 notes.

## Done When

- Tests (red first): one table test over `[]`, `["info"]`, `["picker"]`, both, and an unknown name, on the mount and React drivers; hidden items absent from bar and Menu at 375x667 and 1280x720; the fit rule does not reserve space for them.
- `formatDistance` test: equals the text a boundarySphere shows for the same radius; `KM_PER_LY` value pinned.
- API lock additions only; README rows (mount options, constants); CHANGELOG `## 0.15.1` Added lines.

## Context Files

`packages/astraeus/src/api/mount.ts`, `packages/astraeus/src/api/developerTools.ts`, `packages/astraeus/src/api/index.ts`, `packages/astraeus/src/shell/ObjectControls.tsx`, `packages/astraeus/src/shell/bar/barEntries.tsx`, `packages/astraeus/src/shell/AstraeusShell.tsx` (props and bar input only), the React scene component's props (`grep -rn "developerTools" packages/astraeus/src/react`), `packages/astraeus/src/shelf/aidPart.ts`, `packages/astraeus/src/core/constants.ts`, `packages/astraeus/README.md` (mount options and constants rows only), `packages/astraeus/CHANGELOG.md` (top only).

## Design References

`.savepoint/Design.md` under "Viewer interface" and "Interfaces and Data Flow" (public API).

## Guardrails

API-01..07, ARCH-02, TEST-01..04, STYLE-07, STYLE-10.

## Implementation Plan

Follow the `developerTools` path for the option and its check; filter parts in `objectControlParts`/`barEntries`; export the two helpers; tests; docs.

## Boundaries

No hiding of other bar items (camera buttons, scale, display) in this step; no label-text read.

## Technical Verification

Focused gates; check:pack; api:lock.

## Technical Evidence

Pending execution.

## Drift Notes

Design "Viewer interface" gains `bar.hide`.
