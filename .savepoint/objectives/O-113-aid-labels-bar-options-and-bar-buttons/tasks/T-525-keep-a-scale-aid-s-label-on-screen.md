---
id: T-525
title: Keep a scale aid's label on screen
objective: O-113
status: done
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

Extra reads: none beyond Context Files (also read `src/api/planLabels.ts` `resolvedLabel`, `src/api/assembleScene.ts` aid-label merge, `src/app/sceneFrame.ts` label call and `src/shelf/distanceLine/factory.ts` label: needed to carry the ring to the layer and to answer the distanceLine question).

Approach: an internal `LabelRing` (centre, radius, plane axes u/v, EQJ) rides on `ExperienceLabel.ring` / `AidLabel` (a `LabelInput` plus `ring`, internal; public `LabelInput` and anchor kinds unchanged). `ringLabelAnchor` (`shelf/aidPart.ts`) builds the anchor (ring point at angle 0) and ring for any aid label on a ring; `HostLabelPlacer.ringOf` gives the per-angle render point; `SceneLabelLayer.update` takes an optional last `ringFor` and, for a ring label whose own point does not leave its whole box in the view, picks the on-screen ring point nearest the view centre (72 samples, `app/ringAnchor.ts` `nearestFittingAngle`), else hides. A ring label's box placement (right, left, above) is also kept inside the view.

| Done When | Evidence |
|---|---|
| Table over poses at 375x667 and 1280x720: own point kept; off-screen-box moves, box inside view; ring off screen hides | `tests/ringLabelAnchor.test.ts` table (5 rows: desktop stays, phone box-off-right moves, phone clear stays, phone point off screen moves, whole ring off hides) plus `nearestFittingAngle` case. Red first: with `ringFor` withheld, 2 rows fail (the two "moves" rows); green with it. |
| Existing label and aid tests green, setups unchanged | vitest on 16 files, 232 tests pass (list below); no existing test edited. |
| One general ring anchor, not boundarySphere-only | `ringLabelAnchor` in `shelf/aidPart.ts` + `LabelRing`/`ringOf`/`ringFor`; boundarySphere only calls it. distanceLine label is at the line's midpoint, not on a ring, so it is unchanged (the rule does not apply). |
| README row + CHANGELOG `## 0.15.1` Fixed line | `packages/astraeus/README.md` boundarySphere paragraph; `packages/astraeus/CHANGELOG.md` new `## 0.15.1 (unreleased)` section (none existed). |

Commands: `npm run typecheck` clean; eslint (use-typescript6 shim) on the 10 changed src/test files clean; prettier --check on those plus README and CHANGELOG clean; `npx vitest run packages/astraeus/tests/{ringLabelAnchor,boundarySphere,hostLabels,hostLabelsTap,sceneLabelsLayout,sceneLabelsHysteresis,sceneAids,readmeScaleAids,scaleAidsFold,aidSwitchesMounted,groupSetSelection,labelInput,publicApiPathLabels,skyFigures,overlayLayers,groupLookRender}.test.ts`: 16 files, 232 tests pass.

Files changed: src/app/{SceneLabels,hostLabels,ringAnchor (new),aidContract,experienceDefinition,sceneFrame}.ts, src/shelf/aidPart.ts, src/shelf/boundarySphere/factory.ts, src/api/assembleScene.ts, tests/ringLabelAnchor.test.ts (new), README.md, CHANGELOG.md.

Limitations: no browser run (not requested); the on-preview look at phone size is the owner's User Check. Box fit uses the label's cached/measured size (a never-measured hidden label reads 0 wide on its first frame, as the existing layout does). The nearest point is sampled at 5 degrees, not solved exactly. Full `npm test` and check:pack left to the coordinator.

## Drift Notes

Internal ring anchor for Design reconciliation: `ExperienceLabel.ring` (`LabelRing`), `AidLabel` in aidContract, `ringLabelAnchor` in aidPart, `HostLabelPlacer.ringOf`, `SceneLabelLayer.update(..., ringFor)`, `app/ringAnchor.ts`. Architecture note for the scale-aids note / Viewer interface labels: an aid label on a ring slides along the ring to stay in view. Not public API.

Coordinator, 2026-12-07: full `npm test` 409 files, 6297 passed after adding the open section's "### Breaking changes in 0.15.1 / - None" (releaseBreaks rule); status set to done under the owner's "Approve and orchestrate (Recommended)" (coordinator marks steps done as their gates pass).
