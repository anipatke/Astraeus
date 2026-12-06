---
id: T-523
title: Add a Scale aids section to the Developer drawer
objective: O-112
status: planned
check_waiver: {task: T-523, reason: 'Owner: "under its own heading is best" (2026-12-06): standing orchestration rules waive the optional step check; the Full Objective re-check covers the whole diff.', actor: {role: owner, session: plan-g036-20261206}, recorded_at: '2026-12-06T09:23:25Z'}
depends_on: [{task: T-522, requires: clear}]
owner_validation: {required: false}
planned_by: {role: planner, session: plan-g036-20261206}
---

# Add a Scale aids section to the Developer drawer

## Outcome

Owner, 2026-12-06, on the review page with the Developer drawer open: "YES, this needs to go into the developer drawe", "under its own heading is best". The Developer drawer gains a "Scale aids" fold, shown only when the scene holds at least one aid (as the "Points" fold shows only with a fixed-point set). For each aid kind present it holds that aid's on/off and its strength slider: "Distance line" (`distanceLines.on`, `distanceLines.opacity`) and "Tidal sphere"/"Boundary spheres" (`boundarySpheres.on`, `boundarySpheres.opacity`). The controls are the same live looks/switches as `setLook`, `handle.setSwitch` and the address (one source; moving one moves the others), like the drawer's existing Sun glow and Points controls.

## User Check

The owner looks at the review page (drawer open) before publishing.

## Done When

- A DOM test (red first): with a distanceLine and a boundarySphere in the scene and `developerTools: true`, the drawer shows a "Scale aids" fold with two on/off controls and two sliders; toggling one sets the switch (handle.switches) and hides the aid; `handle.setSwitch` / `setLook` move the drawer controls; with no aids the fold is absent; with only one kind, only its controls show.
- Follows the drawer's existing fold pattern (find the "Points" fold, O-106 T-487) — no new CSS file; slider steps from the shared step table.
- README (Developer drawer / scale aids lines) and CHANGELOG `## 0.15.0` Added line; sizes within limits (the drawer's code is lazy: check `npm run measure:example` first-open is unchanged or tiny; record); full `npm test` green; `npm run check:browser -- --tier quick --step catalogue` once if the drawer journey covers folds, else record why not.

## Context Files

`packages/astraeus/src/app/DeveloperDrawer.tsx` (the Points fold and Sun glow controls), `packages/astraeus/src/app/DeveloperSettings.tsx`, `packages/astraeus/src/app/displaySwitches.ts`, `packages/astraeus/src/app/look.ts` (aid look rows), `packages/astraeus/src/app/liveLook.ts`, existing drawer tests (`grep -rln "DeveloperDrawer\|developerSettingsDom" packages/astraeus/tests`), `packages/astraeus/README.md` (Developer drawer and "Scale aids" lines only), `packages/astraeus/CHANGELOG.md` (top only).

## Design References

`.savepoint/Design.md` under "Headless use and looks as settings".

## Guardrails

API-02, ARCH-02, TEST-01..04, STYLE-07, STYLE-10.

## Implementation Plan

Copy the Points fold pattern; one fold; controls bound to the existing live looks and switches.

## Boundaries

No public API change; no change to other folds.

## Technical Verification

Focused gates (typecheck, eslint via the use-typescript6 shim, prettier, vitest from the repo root on touched and covering tests + packages/astraeus-site/tests), full `npm test` once, check:pack.

## Technical Evidence

Pending execution.

## Drift Notes

Design.md "Headless use and looks as settings" gains the Scale aids fold.
