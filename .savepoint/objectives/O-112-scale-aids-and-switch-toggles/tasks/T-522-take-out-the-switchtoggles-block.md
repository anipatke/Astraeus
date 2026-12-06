---
id: T-522
title: Take out the switchToggles block
objective: O-112
status: planned
check_waiver: {task: T-522, reason: 'Owner: "I dont need to have it in its own panel, just in a settings panel is fine with everything else" (2026-12-06): standing orchestration rules waive the optional step check; the Full Objective re-check covers the whole diff.', actor: {role: owner, session: plan-g036-20261206}, recorded_at: '2026-12-06T09:20:28Z'}
depends_on: [{task: T-521, requires: clear}]
owner_validation: {required: false}
planned_by: {role: planner, session: plan-g036-20261206}
---

# Take out the switchToggles block

## Outcome

Owner, 2026-12-06: the aid toggles sit in the one Display panel with every other switch ("I dont need to have it in its own panel, just in a settings panel is fine with everything else"), which projects already configure with `setSwitches` (place `"panel"`, `on`, `label`). Remove `switchToggles` completely: factory, view, `ShelfRuntime.switches` and its App/useShelf/useShelfLook binding, `PartPlan.checkSwitches` / `ViewPlan.placedSwitches` (if only switchToggles used them), `PanelBlock`/`ControlFor` widening, the shelf catalogue entry and example, check-shelf-split marker/call, journey/driver/load-budget entries, tests of it, README/CHANGELOG/docs text. Keep `boundarySphere`, `distanceLine`, the aid switches and looks, the Menu placement (`button.place: "menu"`), the shared lazy stage, `KM_PER_PC`, and the opening-clock fix.

## User Check

The owner looks at the review page (aid toggles in the Display panel) before publishing.

## Done When

- `grep -rn "switchToggles\|switch-toggles\|ShelfRuntime.switches"` over packages, tools and docs finds only "dropped" notes (record it); API lock versus 0.14.6: additions only plus the breaking-list entries that still apply.
- The aid switches still work through every existing place: the mounted test (`aidSwitchesMounted`) checks, for `boundarySpheres` and `distanceLines`, placed `"panel"` (Display panel row: a press sets the switch, the aid's look follows, `handle.setSwitch` moves the row, `on: false` starts it off), `"top-bar"` (bar button) and `"developer"` (not in the panel; the Developer drawer section follows in T-523).
- README "Scale aids" example: the two aids, their switches placed with defaults, and their strengths as looks (the Developer drawer section lands in T-523); `readmeScaleAids` test in sync.
- Docs: scale-aids.md and viewer-interface.md §11 note switchToggles dropped (owner, 2026-12-06, reason); CHANGELOG `## 0.15.0` lists only what ships, breaking list as releaseBreaks requires.
- Sizes measured (engine, api/index.html, api/shelf.html, astraeus unpacked); limits lowered toward measured + margin where the drop allows (never below 0.14.6 values; keep ≥300 B gzip engine margin for the runner and ≥2% on doc pages); pins in sync.
- Full `npm test` green; `npm run check:browser -- --tier quick --step catalogue` once.

## Context Files

T-512 and T-517..T-521 Task files (where switchToggles was added), `docs/architecture/scale-aids.md`, `packages/astraeus/README.md` ("Scale aids" section), `packages/astraeus/CHANGELOG.md` (top only).

## Design References

`.savepoint/Design.md` under "Viewer interface" (O-112 paragraph).

## Guardrails

API-01..07, ARCH-02, TEST-01..04, STYLE-07, STYLE-10.

## Implementation Plan

Remove; retarget the mounted switch test at the Display panel; docs; sizes.

## Boundaries

No change to how the Display panel works; no new features.

## Technical Verification

Typecheck, eslint (use-typescript6 shim), prettier, full `npm test` from the repo root, check:pack, check-shelf-split default + the aid imports, the catalogue browser step.

## Technical Evidence

Pending execution.

## Drift Notes

Design.md O-112 paragraph drops switchToggles.
