---
id: T-523
title: Add a Scale aids section to the Developer drawer
objective: O-112
status: done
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

Extra reads: none beyond Context Files (also read `App.tsx` aid bindings, lines ~560-570, 985-1110, to wire the drawer prop; `tests/pointsFold.test.ts` and `tests/aidSwitchesMounted.test.ts` as patterns).

Done When -> evidence:

| Done When | Evidence |
|---|---|
| Fold with two switches and two sliders when both aids present; toggle sets the switch (handle.switches) and the look; setSwitch / setLook move the drawer; no aids: fold absent; one kind: only its controls | `packages/astraeus/tests/scaleAidsFold.test.ts` (new, 5 cases: both / line only / sphere only / none, plus a press + `setSwitch` + slider + `setLook` case). Red first: with HEAD's `DeveloperDrawer.tsx` 4 of 5 failed (the "no aid" case passes trivially); green after. |
| Follows the Points fold pattern, no new CSS, steps from a shared table | Fold id `scaleAids` in `DeveloperDrawer.tsx` (next to `points`), `SettingGroup`/`SettingButtons`/`SettingSlider`; opacity step is the new `AID_OPACITY_STEP` in `look.ts`. |
| README and CHANGELOG lines | README "Scale aids" paragraph gains the fold sentence; CHANGELOG `## 0.15.0` Added (O-112 T-523) line. |
| Sizes | `npm run measure:example`: first-open 1,864,611 raw / 535,545 gzip (limits 1,865,000 / 535,900); App.tsx change is in the first-open chunk, the fold is in the lazy drawer. `npm run check:pack`: pass. |
| Full npm test | 407 files, 6269 passed, 2 skipped. |
| check:browser quick catalogue | Not run: Boundaries say no browser runs unless browser scripts change; the fold is covered by the DOM test. |

Commands: `npm run typecheck` clean; eslint (use-typescript6 shim) clean and prettier clean on App.tsx, DeveloperDrawer.tsx, look.ts, scaleAidsFold.test.ts (README/CHANGELOG prettier clean); `npx vitest run packages/astraeus/tests packages/astraeus-site/tests` 363 files, 5489 passed; full `npm test` as above.

Files changed: `packages/astraeus/src/app/DeveloperDrawer.tsx` (new `aids` prop, fold), `src/app/App.tsx` (one `setAid` helper shared by the switch binding and the drawer; `aidLookShown` added to the visitor-change effect deps so an opacity change is announced to the host), `src/app/look.ts` (`AID_OPACITY_STEP`), `tests/scaleAidsFold.test.ts`, `README.md`, `CHANGELOG.md`.

Limitations: the handle lists a switch only when the scene places it (`setSwitches`); the test places both as "developer". No public API change.

## Drift Notes

Design.md "Headless use and looks as settings" gains the Scale aids fold (fold id `scaleAids`, the drawer's `aids` prop bound to the live aid looks, `setAid` in App). Not yet reflected; for the integration Task.

Coordinator, 2026-12-06 (resumed): evidence complete and gates passed at 175058d1 but the status was left `planned`; marked done under the standing orchestration rule (owner: "I mark them as they pass").
