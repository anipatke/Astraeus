---
id: T-525
title: Keep a scale aid's label on screen
objective: O-113
status: planned
check_waiver: {task: T-525, reason: 'Owner said "Approve and orchestrate (Recommended)" (2026-12-07): standing orchestration rules waive the optional step check; the Full Objective Check covers the whole diff.', actor: {role: owner, session: plan-g037-20261207}, recorded_at: '2026-12-07T08:52:35Z'}
depends_on: []
owner_validation: {required: true}
planned_by: {role: planner, session: plan-g037-20261207}
---

# Keep a scale aid's label on screen

## Outcome

An aid's ring label stands at its fixed ring point while that keeps it on screen (today), and otherwise moves to the on-screen point of the ring nearest the screen centre, so "Tidal radius · N light-years" never runs off a 375x667 view. Always on, no new option (owner: "Slide along the ring, always on (Recommended)").

## User Check

On the preview (localhost:5490) at phone size, open a cluster scene with a boundary sphere: the label stays inside the view as the camera turns; at desktop size it sits where it did in 0.15.0.

## Done When

- Tests (red first): table over camera poses at 375x667 and 1280x720 — fixed point on screen keeps today's place; fixed point that would put the label off screen moves to the nearest on-screen ring point and the label box is inside the view; ring wholly off screen hides the label as today.
- Existing label and aid tests green with unchanged setups (desktop unchanged).
- The rule is one general ring anchor used by every aid label placed on a ring, not a boundarySphere special case.
- README boundarySphere row notes the behaviour; CHANGELOG `## 0.15.1` Fixed line.

## Context Files

`packages/astraeus/src/shelf/boundarySphere/factory.ts`, `packages/astraeus/src/shelf/aidPart.ts`, `packages/astraeus/src/app/hostLabels.ts`, `packages/astraeus/src/app/SceneLabels.ts`, `packages/astraeus/src/app/AnchorLabels.ts`, `packages/astraeus/src/app/experienceDefinition.ts` (label types only), existing boundarySphere/label tests (`grep -rln "boundarySphere\|hostLabels" packages/astraeus/tests`), `packages/astraeus/README.md` (boundarySphere row only), `packages/astraeus/CHANGELOG.md` (top only).

## Design References

`.savepoint/Design.md` under "Viewer interface" (labels) and the scale-aids note.

## Guardrails

API-01..07, ARCH-02, TEST-01..04, STYLE-07, STYLE-10.

## Implementation Plan

1. Read how a host label's place is computed per frame.
2. Add a ring anchor (centre, radius, basis, preferred angle) internal to the label layer; boundarySphere uses it.
3. Pick the fixed point when on screen, else the on-screen ring point nearest the centre; keep the label box inside the view.
4. Tests, README, CHANGELOG.

## Boundaries

No public anchor kind unless needed (if one is, stop and report); no change to body or group labels.

## Technical Verification

Focused gates (typecheck, eslint via the use-typescript6 shim, prettier, vitest on touched and covering tests); full `npm test` at the coordinator's wave run; check:pack.

## Technical Evidence

Pending execution.

## Drift Notes

Record the ring anchor for Design reconciliation (T-check step).
