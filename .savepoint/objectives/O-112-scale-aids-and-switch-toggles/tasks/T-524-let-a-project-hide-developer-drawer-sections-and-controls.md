---
id: T-524
title: Let a project hide Developer drawer sections and controls
objective: O-112
status: done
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

Extra reads (beyond Context Files): `packages/astraeus/src/app/SettingControls.tsx` and `src/shell/Collapsible.tsx` (the group/fold components the hide hooks into), `src/api/errors.ts` (error codes, API-05), `src/api/index.ts` (exports), `tests/helpers/developerDrawer.ts`, `tests/apiImports.test.ts` (failed on the new imports), `packages/astraeus-site/tests/loadingCoverChain.test.ts` + `apiReference.test.ts` (failed typecheck / size), `tools/measure-example.mjs`, `tools/api-rules.mjs` (README error-table writer), `.savepoint/Design.md` "Headless use and looks as settings".

Final section names (`DEVELOPER_SECTIONS`, `app/developerSections.ts`): camera, copyViewLink, points, scaleAids, boundarySpheres, distanceLines, timeline, timelineGlow, storyPanels, orbitLines, orbitFineTune, moonsAndRings, smallMoons, moonOrbits, rings, skyAndSun, lighting, sky, sunGlow, labels, skyLineColours, phoneLayout, underTheHood. Single controls: any look name (`LOOK_FIELDS`, e.g. `sunGlow.scale`, `pointMaxPx`, `boundarySpheres.on`) or display switch id (`milkyWay`); drawer controls with a look/switch behind them carry it (`setting=`), others (Loop playback, orbit-ring buttons, hover brightness, ...) go only with their section.

Deviation (size limit): a synchronous throw in `mount` put the names + check in the first-open code and measured 1,865,229 raw (limit 1,865,000). So the names live with the lazy drawer: `checkDeveloperTools` (`api/developerTools.ts`) dynamic-imports `app/DeveloperDrawer` (which re-exports `developerToolsFault`) only when `hide` is given; an unknown name rejects `ready` with `bad-look` (mount) or goes to `onError` (component), nothing drawn. Precedent: `unknown-star` is also found at build. `bad-look` doc text in errors.ts left unchanged (changing it re-signed `SceneErrorCode` in the lock and pushed api/index.html over its gzip limit); README/CHANGELOG/type docs say it.

T-523 follow-up (aid present, switch never placed with `setSwitches`): checked, no defect — the drawer's `aids.present` comes from the scene's parts (`definition.aidSwitches`), not `setSwitches`. Test row added (`scaleAidsFold.test.ts` "an aid whose switch the scene never places: its drawer button and slider still work"), green.

| Done When | Evidence |
|---|---|
| One section table used by drawer and option check; test that every fold/group is named | `DEVELOPER_SECTIONS` typed `DeveloperSection`: fold objects and `SettingGroup` require `section: DeveloperSection` and render `data-section`; `developerToolsFault` checks against it. `tests/developerToolsHide.test.ts` "names every fold and group the drawer draws, and every name is drawn by some scene" (3 scenes: Sun+cluster+aids+story+address, Earth/Moon orbit+body set, Saturn). |
| DOM tests red first: hide section / single controls (look slider, switch toggle) / all controls removes section / `true` unchanged / unknown refused / mount + AstraeusScene | `developerToolsHide.test.ts`, `describe.each(["mount","AstraeusScene"])`: rows a fold (points), a group (sunGlow), copyViewLink, one look slider (sunGlow.scale), one switch toggle (milkyWay), an aid's switch (distanceLines.on), all of a group's controls (sky), all of a fold's controls (scaleAids + points); "true draws every section" (`{hide: []}` equals `true`); unknown name -> `SceneError` `bad-look` naming "nope" and listing known names, nothing drawn. 21 tests. Red: file cannot import `DEVELOPER_SECTIONS` at HEAD; mutation (`goneOf` ignoring `hidden`) -> 16 of 21 fail. Existing drawer tests unchanged and green (`developerDrawerFolds`, `developerToolsOption`, `pointsFold`, `scaleAidsFold`). |
| Drawer stays lazy; measure:example; limits | `npm run measure:example`: first-open 1,864,959 raw / 535,691 gzip (limits 1,865,000 / 535,900; before 1,864,611 / 535,545); DeveloperDrawer chunk 25,858 -> 28,559 raw (on demand). api/index.html (apiReference test) gzip 49,868 (limit 49,900). `npm run check:pack`: pass (engine budget line as above). |
| README `{ hide }` with section list + example; CHANGELOG 0.15.0 Added; API lock additions only; unit lint | README "Drawing it": mount row + a paragraph listing the sections with an example; CHANGELOG `## 0.15.0` Added (T-524) + Breaking-changes widening line. `npm run api:lock`: adds `DeveloperToolsOptions`, `DEVELOPER_SECTIONS`, `DeveloperSection`; the only changed entries are the two `developerTools` signatures `boolean` -> `boolean \| DeveloperToolsOptions` (the widening the Task asks for). `node tools/api-rules.mjs types`: nothing for the new names. |
| Full `npm test` green | 408 files, 6291 passed, 2 skipped. |

Commands: `npm run typecheck` clean; eslint (use-typescript6 shim) clean and prettier clean on every changed .ts/.tsx (README/CHANGELOG fail prettier at HEAD too, tables; not a gate); `npx vitest run` (repo root) on developerToolsHide, scaleAidsFold, developerDrawerFolds, developerToolsOption, pointsFold, firstOpenGraph, apiImports, publicApi, twoViewers, viewerIds, computedLook, domShell, panelPlacementDom, astraeus-site loadingCoverChain: green after the fixes below; full `npm test` twice (first run: lock + api/index.html size failed, fixed by reverting the errors.ts doc change and trimming the new doc comments; second run green).

Files changed: `src/api/developerTools.ts` (new: `DeveloperToolsOptions`, `checkDeveloperTools`), `src/app/developerSections.ts` (new: table, type, `developerToolsFault`), `src/app/drawerHide.ts` (new: `SECTION_PARTS`, `goneOf`, `DrawerHide` context, `useDrawerShown`), `src/api/mount.ts`, `src/api/AstraeusScene.tsx`, `src/api/index.ts`, `src/app/App.tsx` (prop type, `drawerWhen` truthy, `tools` prop), `src/app/DeveloperDrawer.tsx`, `src/app/DeveloperSettings.tsx`, `src/app/SettingControls.tsx` (`section` on SettingGroup, `setting` on slider/colour), `src/shell/Collapsible.tsx` (optional `section` -> `data-section`), `api-surface.lock.json`, `README.md` (also fixed "others.Its" typo from T-523), `CHANGELOG.md`, `.savepoint/Design.md`, tests `developerToolsHide.test.ts` (new), `scaleAidsFold.test.ts` (new case).

Existing-test touches (for review): `tests/apiImports.test.ts` ALLOWED gains `app/developerSections` and `app/DeveloperDrawer` with reasons (the test asks new api->app imports to be added there); `astraeus-site/tests/loadingCoverChain.test.ts` recorder type `developerTools?: boolean` -> `boolean | object` (type annotation only, so it compiles with the widened `MountOptions`; no setup or input change).

Limitations: not browser-checked (owner looks on the review page). A non-boolean, non-object `developerTools` (JS caller, e.g. a string) now shows the drawer (truthy) where it was off before. `hide` entries that are valid look names with no drawer control (e.g. `interface.panel`) are accepted and do nothing.

## Drift Notes

Reflected in Design.md "Headless use and looks as settings" (Scale aids fold from T-523, and the drawer configuration: section table, `drawerHide` context, the lazy name check). None outstanding.
