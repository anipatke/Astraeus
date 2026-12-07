---
id: T-528
title: Add a bar button the app labels and handles
objective: O-113
status: planned
check_waiver: {task: T-528, reason: 'Owner said "Approve and orchestrate (Recommended)" (2026-12-07): standing orchestration rules waive the optional step check; the Full Objective Check covers the whole diff.', actor: {role: owner, session: plan-g037-20261207}, recorded_at: '2026-12-07T08:52:35Z'}
depends_on: [{task: T-527, requires: clear}]
owner_validation: {required: true}
planned_by: {role: planner, session: plan-g037-20261207}
---

# Add a bar button the app labels and handles

## Outcome

New shelf part `barButton({ id, label, shortLabel?, place?: "bar" | "menu" })`: a button in the bar (or Menu) that opens nothing. `handle.part(button)` gives `onPress(listener)` (returns the stop function) and `setLabel(label, shortLabel?)` (live relabel, same checks as the factory). The host decides what a press does and what the label says (owner: "A plain bar button app controls (Recommended)").

## User Check

On the preview, a review scene has one button that flies to a cluster's core and relabels itself "Back to Sun", and back; it also relabels when the host decides (e.g. after a manual camera move).

## Done When

- Tests (red first): the button in the bar and in the Menu at 375x667 and 1280x720; a press heard once per press on mount and React drivers; `setLabel` changes the shown and screen-reader labels and the fit rule remeasures (short label used when tight); bad id/label/place and bad `setLabel` input refused with `bad-part`; two buttons independent; stopping a listener stops it.
- Reuses the story-button path (`StoryButton`, `storyItem`, `menuOnly`), not a new bar area.
- README shelf row with the "Go to core / Back to Sun" example (host calls `setCamera` and `setLabel`); CHANGELOG `## 0.15.1` Added line; API lock additions only.
- Engine size within limits (1,865,500 / 536,300); if not, stop and report measured numbers.

## Context Files

`packages/astraeus/src/shelf/panel/factory.ts`, `packages/astraeus/src/shelf/actions/factory.ts`, `packages/astraeus/src/shelf/part.ts`, `packages/astraeus/src/shell/StoryButton.tsx`, `packages/astraeus/src/shell/useShelfPanels.tsx`, `packages/astraeus/src/app/shelfContract.ts`, `packages/astraeus/src/shell/bar/barItems.ts`, `packages/astraeus/src/shell/bar/barEntries.tsx`, `packages/astraeus/src/api/index.ts`, `packages/astraeus/tests/panelMenuPlace.test.ts`, `packages/astraeus/README.md` (shelf parts rows only), `packages/astraeus/CHANGELOG.md` (top only).

## Design References

`.savepoint/Design.md` under "Viewer interface" (bar, shelf parts).

## Guardrails

API-01..07, ARCH-02, TEST-01..04, STYLE-07, STYLE-10.

## Implementation Plan

Factory and descriptor; control with onPress/setLabel; feed the story-button path with a live label; tests; docs; measure.

## Boundaries

No camera behaviour inside the part; no states list; panel buttons unchanged.

## Technical Verification

Focused gates; check:pack; api:lock; catalogue browser step only if the catalogue example uses the part.

## Technical Evidence

Pending execution.

## Drift Notes

Design "Viewer interface" gains the bar button part.
