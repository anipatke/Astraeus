---
id: T-520
title: Draw a labelled line from the Sun to a cluster
objective: O-112
status: planned
check_waiver: {task: T-520, reason: 'Owner said "Yes, add it to 0.15.0 (Recommended)" (2026-12-06): standing orchestration rules waive the optional step check; the Full Objective re-check covers the whole diff.', actor: {role: owner, session: plan-g036-20261206}, recorded_at: '2026-12-06T08:40:00Z'}
depends_on: [{task: T-519, requires: clear}]
owner_validation: {required: false}
planned_by: {role: planner, session: plan-g036-20261206}
---

# Draw a labelled line from the Sun to a cluster

## Outcome

A new scene aid `distanceLine` (owner, 2026-12-06: "the ability to draw a line between the sun and the centre of the cluster with disance in LY"): a faint straight line between two places with the distance at its middle, in light-years by default, on the shared aid stage, with its own display switch toggled from a host panel.

```ts
type AidEnd = BodyId | { readonly set: string; readonly centerKm?: readonly [number, number, number] };
export interface DistanceLineInput {
  readonly id: string;
  readonly from?: AidEnd;            // default: the scene's centre body
  readonly to: AidEnd;               // e.g. { set: "members", centerKm } — the cluster's catalogued centre
  readonly label?: string;           // default: the distance, e.g. "153 light-years"
  readonly units?: "ly" | "pc";      // default "ly"
  readonly color?: string;
}
export function distanceLine(input: DistanceLineInput): ScenePart<"distanceLines">;
```

Switch `distanceLines` (label "Distance line"), looks `distanceLines.on` (param `lines`) and `distanceLines.opacity` 0–1 (default 0.6, param `linesopacity`), drivable by `lookSliders`.

## User Check

The owner looks on the preview (with the trimmed release) before publishing.

## Done When

- Distance is the true separation of the two ends in km (independent of the scale policy), shown as "153 light-years" (whole light-years at or above 10, one decimal below 10, "1 light-year" singular) or "47 parsecs" with `units: "pc"`; a host `label` replaces it. Formatting table test.
- The line is drawn between the ends' drawn positions (Float64 rebasing, clip clamp, as the sphere's lines), the label sits at the midpoint as a host label (hidden with the aid and by the Labels switch, like the sphere's).
- Hidden when its switch is off, and when either end's set is hidden by the view (the stage's `follows` for both ends). An unknown body or set, or a set that is not a fixed-point set, is `bad-part` at prepare; bad input at the call is `bad-part`.
- The mounted switch table test (`aidSwitchesMounted`) gains `distanceLines` (toggle row, press sets the switch, `setSwitch` moves the row).
- Off the first-open path (a scene that does not import it pays ~0; record `npm run measure:example`); `node tools/check-shelf-split.mjs --import distanceLine` passes; README "Scale aids" gains it (the one-panel example: switchToggles with the sphere and line toggles + lookSliders with both strengths); CHANGELOG `## 0.15.0` Added line; API lock additions only; unit lint (no new number field except `opacity`, already unitless).
- If the T-519 lowered limits are exceeded, stop and report the numbers (the coordinator asks the owner).

## Context Files

`docs/architecture/scale-aids.md` (as built), `packages/astraeus/src/shelf/boundarySphere/factory.ts` and `View.ts` (the pattern), `packages/astraeus/src/shelf/aidPart.ts`, `packages/astraeus/src/shelf/aid.ts`, `packages/astraeus/src/app/aidContract.ts`, `packages/astraeus/src/app/aidStage.ts`, `packages/astraeus/src/app/look.ts` (aid look rows), `packages/astraeus/src/app/displaySwitches.ts`, `packages/astraeus/src/core/constants.ts`, `packages/astraeus/tests/aidSwitchesMounted.test.ts`, `packages/astraeus/tests/boundarySphere.test.ts`, `tools/check-shelf-split.mjs`, `packages/astraeus/README.md` ("Scale aids" and "Page address" sections only), `packages/astraeus/CHANGELOG.md` (top only).

## Design References

`.savepoint/Design.md` under "Viewer interface" (O-112 paragraph).

## Guardrails

API-01..07, ARCH-02, TEST-01..04, STYLE-07, STYLE-10.

## Implementation Plan

Mirror boundarySphere: factory + checks, lazy view, switch/look rows, tests, docs.

## Boundaries

No ticks along the line, no live camera distance, no change to boundarySphere or switchToggles behaviour.

## Technical Verification

Focused gates (typecheck, eslint via the use-typescript6 shim, prettier, vitest from the repo root on touched and covering tests + packages/astraeus-site/tests), full `npm test` once at the end, check:pack, check-shelf-split. No browser run (the Full re-check and the owner's look follow).

## Technical Evidence

Pending execution.

## Drift Notes

Design.md O-112 paragraph and docs/architecture/scale-aids.md gain distanceLine.
