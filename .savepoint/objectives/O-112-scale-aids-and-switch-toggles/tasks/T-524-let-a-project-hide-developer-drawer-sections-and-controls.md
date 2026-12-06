---
id: T-524
title: Let a project hide Developer drawer sections and controls
objective: O-112
status: planned
check_waiver: {task: T-524, reason: 'Owner: "In 0.15.0 (Recommended)" (2026-12-06): standing orchestration rules waive the optional step check; the Full Objective re-check covers the whole diff.', actor: {role: owner, session: plan-g036-20261206}, recorded_at: '2026-12-06T09:26:23Z'}
depends_on: [{task: T-523, requires: clear}]
owner_validation: {required: false}
planned_by: {role: planner, session: plan-g036-20261206}
---

# Let a project hide Developer drawer sections and controls

## Outcome

Owner, 2026-12-06: "uesrs should be able to hide/remove individual controls/sections dependeing on whatthey are building" -> "In 0.15.0 (Recommended)". `MountOptions.developerTools` and `AstraeusSceneProps.developerTools` accept `true` (today: everything) or `{ hide?: readonly string[] }`, where each entry is either a drawer section name (a fixed, documented, exported list, e.g. `"sky"`, `"sunGlow"`, `"points"`, `"scaleAids"`, `"lighting"`, `"timelineGlow"`, `"storyPanels"`, `"skyLineColours"`, `"moonOrbits"`, `"smallMoons"`, `"switches"`, `"copyViewLink"` — derive the real list from the drawer's folds/groups and name them in camelCase consistent with the public API) or a single control named by its setting (the `setLook` look name such as `"sunGlow.scale"`, `"milkyWayBrightness"`, `"pointMaxPx"`, or a display switch id such as `"milkyWay"`). Hidden sections and controls are not drawn; a section whose controls are all hidden is not drawn. Unknown names are refused at mount with an existing error code (e.g. `bad-look`/`bad-switch`, or the code `mount` uses for bad options — follow API-05) naming the entry and listing the valid names. `developerTools: false`/absent: no cog, as today.

## User Check

The owner looks at the review page (drawer with some sections hidden) before publishing.

## Done When

- One table of drawer section names (single source) used by the drawer to render and by the option check; a test asserts every drawer fold/group has a name in the table (so a new section can't be forgotten — strategic-fix rule).
- DOM tests (red first): hiding a section removes it; hiding single controls removes just them (a look slider, a switch toggle); hiding all of a section's controls removes the section heading too; `true` shows everything (existing drawer tests unchanged); unknown name refused with a named error listing valid names; works for `mount` and `<AstraeusScene>`.
- The drawer's code stays lazy (first-open bytes unchanged or tiny: record `npm run measure:example`); limits respected (stop and report numbers if exceeded).
- README: the `developerTools` row/paragraph documents `{ hide }` with the section list and an example; CHANGELOG `## 0.15.0` Added line; API lock additions only (the widened option type and the exported section-name type/list); unit lint clean.
- Full `npm test` green.

## Context Files

`packages/astraeus/src/app/DeveloperDrawer.tsx`, `packages/astraeus/src/app/DeveloperSettings.tsx`, `packages/astraeus/src/app/App.tsx` (developerTools prop path only), `packages/astraeus/src/api/mount.ts`, `packages/astraeus/src/api/AstraeusScene.tsx`, `packages/astraeus/src/app/look.ts` (`LOOK_FIELDS`, `lookName`), `packages/astraeus/src/app/displaySwitches.ts` (`DISPLAY_SWITCH_IDS`), existing drawer tests (`grep -rln "developerTools\|DeveloperDrawer" packages/astraeus/tests`), `packages/astraeus/README.md` (developerTools text only), `packages/astraeus/CHANGELOG.md` (top only).

## Design References

`.savepoint/Design.md` under "Headless use and looks as settings".

## Guardrails

API-01..07, ARCH-02, TEST-01..04, STYLE-07, STYLE-10.

## Implementation Plan

Name every section once; thread `{ hide }` to the drawer; gate sections and controls by name; check names at mount.

## Boundaries

No reordering or adding host controls to the drawer; no change for `developerTools: true`.

## Technical Verification

Focused gates (typecheck, eslint via the use-typescript6 shim, prettier, vitest from the repo root on touched and covering tests + packages/astraeus-site/tests), full `npm test` once, check:pack. No browser run (the Full re-check and the owner's look follow).

## Technical Evidence

Pending execution.

## Drift Notes

Design.md "Headless use and looks as settings" gains the drawer configuration.
