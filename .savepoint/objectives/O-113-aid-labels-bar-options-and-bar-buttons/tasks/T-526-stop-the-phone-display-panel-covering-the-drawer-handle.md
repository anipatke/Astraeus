---
id: T-526
title: Stop the phone Display panel covering the drawer handle
objective: O-113
status: planned
check_waiver: {task: T-526, reason: 'Owner said "Approve and orchestrate (Recommended)" (2026-12-07): standing orchestration rules waive the optional step check; the Full Objective Check covers the whole diff.', actor: {role: owner, session: plan-g037-20261207}, recorded_at: '2026-12-07T08:52:35Z'}
depends_on: []
owner_validation: {required: true}
planned_by: {role: planner, session: plan-g037-20261207}
---

# Stop the phone Display panel covering the drawer handle

## Outcome

At 375x667, opening Display inside the Menu lays its switch panel out without covering the drawer's "Hide controls" handle; the handle stays visible and tappable (clusters report: panel 20,344-354,450 over handle 124,342-252,386).

## User Check

On the preview at phone size, open the Menu, then Display: the "Hide controls" handle is still visible and closes the drawer.

## Done When

- Reproduce first: a test (DOM layout or the browser quick-tier phone step) that fails on 0.15.0 with the panel over the handle.
- Fix by layout rule (panel in the drawer's flow above the handle, or handle below the open panel), in CSS/areas, not per-app.
- No overlap at 375x667 and 1280x720 (memory rule: panels no collisions, phone first); existing bar/drawer tests green with unchanged setups.
- Browser driver (`packages/astraeus-site/tools/validate/driver.mjs`) updated in this step if its Menu/drawer helpers depend on the old layout; run the relevant quick-tier step once.
- CHANGELOG `## 0.15.1` Fixed line.

## Context Files

`packages/astraeus/src/shell/DisplaySwitches.tsx`, `packages/astraeus/src/shell/bar/Bar.tsx`, `packages/astraeus/src/shell/bar/bar.css`, the drawer handle's component and CSS (`grep -rln "Hide controls" packages/astraeus/src`), `packages/astraeus-site/tools/validate/driver.mjs` (Menu/drawer helpers only), `docs/agents/browser-policy.md`, `docs/architecture/viewer-interface.md` (bar and drawer sections only), `packages/astraeus/CHANGELOG.md` (top only).

## Design References

`.savepoint/Design.md` under "Viewer interface".

## Guardrails

API-01..07, ARCH-02, TEST-01..04, STYLE-07, STYLE-10.

## Implementation Plan

Reproduce, fix the layout rule, test, run one browser step.

## Boundaries

No change to what the Menu holds; no new options.

## Technical Verification

Focused gates; one quick-tier browser step for the phone Menu.

## Technical Evidence

Pending execution.

## Drift Notes

Record any layout rule change for viewer-interface.md.
