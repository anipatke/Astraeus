---
id: C-245
scope: {kind: objective, id: O-112}
result: CLEAR
checked_by: {role: checker, session: check-o112-r2-20261206}
executed_session: orchestrate-o112-20261206
checked_at: '2026-12-06T10:27:30Z'
health_snapshot: 'sha256:61a5227da693ba6051265e1ea9797e400287ff2e021c1f1e5968c9429583649e'
reviewed:
  base_commit: 32fe6fd2
  head_commit: 070d1d59
  files: [packages/astraeus/src/app/App.tsx, packages/astraeus/src/app/DeveloperDrawer.tsx, packages/astraeus/src/app/DeveloperSettings.tsx, packages/astraeus/src/app/SettingControls.tsx, packages/astraeus/src/app/developerSections.ts, packages/astraeus/src/app/drawerHide.ts, packages/astraeus/src/app/aidContract.ts, packages/astraeus/src/app/aidStage.ts, packages/astraeus/src/app/displaySwitches.ts, packages/astraeus/src/app/look.ts, packages/astraeus/src/app/liveLook.ts, packages/astraeus/src/app/openClock.ts, packages/astraeus/src/app/sceneFrame.ts, packages/astraeus/src/app/sceneHooks.ts, packages/astraeus/src/api/developerTools.ts, packages/astraeus/src/api/mount.ts, packages/astraeus/src/api/AstraeusScene.tsx, packages/astraeus/src/api/assembleScene.ts, packages/astraeus/src/api/planParts.ts, packages/astraeus/src/api/index.ts, packages/astraeus/src/shelf/aid.ts, packages/astraeus/src/shelf/aidPart.ts, packages/astraeus/src/shelf/boundarySphere/, packages/astraeus/src/shelf/distanceLine/, packages/astraeus/src/shelf/panel/factory.ts, packages/astraeus/src/shell/bar/fitBar.ts, packages/astraeus/src/shell/bar/barItems.ts, packages/astraeus/src/shell/Collapsible.tsx, packages/astraeus/README.md, packages/astraeus/CHANGELOG.md, packages/astraeus/api-surface.lock.json, packages/astraeus-site/tools/validate/engine-budget.mjs, packages/astraeus-site/tools/validate/load-budget.mjs, tools/check-packs.mjs, .savepoint/Design.md, docs/architecture/scale-aids.md, docs/architecture/viewer-interface.md]
  dependencies: []
issues: []
supersedes: C-244
---

# C-245: O-112 Full Objective re-check (scale aids, 0.15.0)

This session (check-o112-r2-20261206) is fresh: it did not plan, build, repair or coordinate any O-112 work, and it is not the C-244 session. Scope: `git diff main..HEAD` (main 32fe6fd2, HEAD 070d1d59), every Task T-511..T-524 (T-518 judged only for its size evidence and Design reconciliation; its release steps follow this Check).

**Result: CLEAR.** I-228 is repaired and proven in a real browser through the Display panel row, the bar button, the Developer drawer's "Scale aids" fold, `handle.setSwitch` and `setLook`. Every shipped part works at 1280x720 and 375x667. The four dropped parts are gone from the code, exports, API lock, docs and catalogue. Every gate passes. The size margins are very thin for the publish runner (numbers below; an owner decision before publishing, not a failing gate).

## Closure map of prior Issues

| Issue | State | Evidence |
|---|---|---|
| I-228 (aid switches never apply in a mounted viewer) | **closed, verified** | App binds `aids.present` from `definition.aidSwitches` (App.tsx, both the switch bindings and the drawer `aids` prop); `tests/aidSwitchesMounted.test.ts` (8 cases over both remaining kinds, placed panel / panel `on:false` / developer / top-bar) passes in test:full; real-browser probes rows 1-5 and 9-12 below. The Proof Needed items that named the dropped `switchToggles`, `distanceShells`, `floorGrid` and `distanceReadout` no longer apply (owner scope change, Objective Decisions; T-519, T-522); their general rule (an aid's switch applies through every placement) is proven for both shipped kinds. |

## Full Check Progress Checklist

- [x] Establish Scope
- [x] Freeze The Check Scope
- [x] Turn Acceptance Into Invariants
- [x] Build The Mandatory Coverage Matrix
- [x] Finite External-Boundary Matrix
- [x] Workflow And Side-Effect Check Lock
- [x] Matrix Completion Lock
- [x] Parallel Planning Advice (not a feature of this scope; nothing to evaluate)
- [x] Perform The Adversarial Pass
- [x] Re-check After Remediation
- [x] Verify File Reality
- [x] Verify Evidence And Gates
- [x] Collect Code Health Evidence
- [x] Complete The Issues Pass
- [x] Summarize Materiality
- [x] Review Code Style

## Scope Lock

C-244's lock is kept for its surviving cells (aid switch path, aid hide with switch and view, address, lazy loading, existing scenes unchanged, clock fix). The owner reshaped the Objective after C-244 (Objective Decisions; T-519..T-524), so those cells for the dropped parts are retired, and the parts added after C-244 (T-520 `distanceLine`, T-521 `button.place`, T-523 drawer fold, T-524 `developerTools: { hide }`) enter as initial-check cells. This is a recorded amendment, not a widened re-check: their acceptance is their own Task's Done When.

1. Criteria: O-112 Success Conditions 1-5 read against the shipped scope in the Decisions (SC5 only for the API lock, CHANGELOG and this Check; publishing is T-518's later step); Done When of T-519..T-524; I-228 Proof Needed; Guardrails API-01..07, ARCH-02, ARCH-04, TEST-01..04, STYLE.
2. Entry points: `boundarySphere`, `distanceLine`, `AidEnd`, `DistanceLineInput`, `BoundarySphereInput`, `ScenePart`, `AidPlane`, `KM_PER_PC`, `AidLookInput`, `BoundarySpheresLook`, `DistanceLinesLook`, `DeveloperToolsOptions`, `DEVELOPER_SECTIONS`, `DeveloperSection`, `Scene.addParts`, `setSwitches`, `panel({ button: { place } })`, `mount`/`<AstraeusScene>` `developerTools`, handle `switches`/`setSwitch`/`look`/`setLook`/`setView`, address params `boundary`, `boundaryopacity`, `lines`, `linesopacity`, `lookSliders` with the aid looks.
3. Relied-on runtime: lazy `import()` of the aid stage and views and of the drawer for the `hide` check; `placeAids` per frame; label merge; view visibility; bar fit; drawer folds.
4. Matrix below; N/A cells give their reason.
5. Admission: reproducible through the public API in a real browser or a test, violating a named criterion or guardrail inside this lock.

## Coverage Matrix (real browser)

Probe app (scratch, engine source by alias, Vite on port 5651, Chromium with the project's software-GL flags): Sun plus a 120-point fixed set about 47 pc away (153 ly), true scale; views "withset" (sun, cluster) and "noset" (sun); `boundarySphere` (radius 10 pc, label "Tidal radius", `centerKm`) and `distanceLine` (to the set's `centerKm`); both switches placed by a query parameter (`panel`, `top-bar`, `developer`); a `panel` with `button.place: "menu"` holding `lookSliders` for both opacities; `developerTools` from a query parameter. Aid visibility read from the three.js groups `aid-boundary-sphere` / `aid-distance-line` (effective visibility through parents, and their materials' opacity). Scripts p2-p6 (deleted after the run).

| # | Probe | 1280x720 | 375x667 |
|---|---|---|---|
| 0 | Opens with both aids drawn; switches listed; labels | pass: `switches` {labels, boundarySpheres, distanceLines all true}; both groups shown; labels "Tidal radius · 33 light-years", "153 light-years" (10 pc = 32.6 ly; 47 pc = 153.3 ly, independent arithmetic) | pass (same) |
| 1 | Display panel rows show with the host labels | pass: "Sphere", "Line", aria-pressed true | pass |
| 2 | Row press sets the switch, the look and the drawing; label goes | pass: boundarySpheres false, look on false, group hidden, line untouched, sphere label gone | pass |
| 3 | `setSwitch` moves the row and the drawing | pass | pass |
| 4 | `setLook({distanceLines:{on:false}})` moves the row, switch and drawing | pass | pass |
| 5 | Row press turns it back on | pass | pass |
| 6 | View hiding the followed set hides both aids and their labels | pass ("noset": both hidden, only "Sun" labelled) | pass |
| 7 | View showing the set again | pass | pass |
| 8 | Drawer "Scale aids" fold: one group, switch and slider per kind | pass: groups aid-boundarySpheres, aid-distanceLines; sliders 0.25 / 0.6; fold in the scrolling drawer, buttons inside the window | pass |
| 9 | Fold press sets switch, look and drawing | pass | pass |
| 10 | `setSwitch` moves the fold button | pass | pass |
| 11 | `setLook` (switch and opacity) moves the fold; material opacity follows (0.5) | pass | pass |
| 12 | Fold slider and press set the look (line opacity 0.2) and the drawing | pass | pass |
| 13 | `button.place: "menu"`: "Sizes" only in the Menu (hidden while closed), opens its panel; its `lookSliders` drive the sphere (0.7 in look and material) | pass: item in `.bar-menu-story`, panel 12,70-372,270 | pass: item off-screen while closed, at 20,53 when open; panel 8,280-367,498 |
| 14 | Placed `"top-bar"` (sphere `on:false`): bar buttons for both; a press sets it and draws the sphere | pass | pass (buttons present; the press path proven at 1280 and in `aidSwitchesMounted`) |
| 15 | Placed `"developer"`: listed, no bar button, `on:false` respected | pass | pass |
| 16 | Labels switch off hides the aid labels; on brings them back | pass | pass |
| 17 | Address with `address: true`: `boundary=off&boundaryopacity=0.8&lines=on&linesopacity=0.3` read into switches, looks, rows and drawing; same after a reload; "Copy view link" keeps them in the address | pass | pass |
| 18 | Same params without `address: true` are ignored | pass | pass |
| 19 | `developerTools: { hide: ["camera","timeline","sunGlow.minPx"] }`: those sections (and timeline's inner timelineGlow) gone, only the "Smallest Sun" slider gone from Sun glow | pass | pass |
| 20 | `hide: ["boundarySpheres.opacity"]`: only that slider gone | pass | pass |
| 21 | `hide: ["scaleAids"]`: the fold and both groups gone | pass | pass |
| 22 | `hide: ["boundarySpheres.on","boundarySpheres.opacity"]`: the group goes with its last control | pass | pass |
| 23 | `hide: ["milkyWay"]` (a switch id): only "Milky Way picture" gone | pass | pass |
| 24 | Unknown name (`["nope"]`, `["camera","nope"]`): `ready` rejects `bad-look` naming it and listing the known names; nothing drawn (no shell, no canvas) | pass (lazy report accepted by the owner, T-518 notes) | pass |
| 25 | `hide` not an array (`"camera"`): `bad-look` | pass, but the message reads `"camera" is not a Developer drawer section` (observation) | same |
| 26 | `developerTools` absent / `null` | no cog | no cog |
| 27 | `developerTools` a string, a number or `[]` (plain JS) | **cog and drawer shown** (known limitation; judged below) | same |
| 28 | Console and page errors over every probe | none | none |

Input-shape and build axes proven by the suite (read, and run in test:full): `distanceLine.test.ts` (bad input table at the call, unknown body or set and body-for-set at build, ends about different bodies, label text and host label, hides with either set, hides with its switch, drawing at the look opacity, nothing before its set), `boundarySphere.test.ts` (same axes plus text rows and plane), `panelMenuPlace.test.ts` (Menu at both sizes, Menu button shown when all fits, bad `place` values `"side"`, `""`, `1`, `null` refused `bad-part`), `fitBar.test.ts`, `developerToolsHide.test.ts` (21 cases, `describe.each(["mount","AstraeusScene"])`, every fold and group named in `DEVELOPER_SECTIONS`), `scaleAidsFold.test.ts`, `aidSwitchesMounted.test.ts`, `sceneAids.test.ts`, `addressDom.test.ts`, `look.test.ts`, `readmeScaleAids.test.ts` (the README example compiled and built). The `<AstraeusScene>` path for `hide` is proven by `developerToolsHide.test.ts`, not in the browser (same App and drawer code as `mount`). Text classes: N/A (aid labels are host text through the existing label layer). Environment/no-colour sinks: N/A (no CLI output).

Dropped parts really gone: `grep -rnI "distanceShells|floorGrid|distanceReadout|switchToggles|switch-toggles"` over packages, tools, docs/architecture and examples (excluding node_modules, dist, evidence) finds only drop notes (two test header comments, two allowlist reasons quoting history, scale-aids.md drop sections, viewer-interface.md "Dropped", three limit comments). No README or CHANGELOG hit. API lock versus main: additions only (`boundarySphere`, `BoundarySphereInput`, `distanceLine`, `AidEnd`, `DistanceLineInput`, `ScenePart`, `AidPlane`, `KM_PER_PC`, `AidLookInput`, `BoundarySpheresLook`, `DistanceLinesLook`, `DeveloperToolsOptions`, `DEVELOPER_SECTIONS`, `DeveloperSection`) and widened members of `Scene`, `PanelInput`, `LookInput`, `LookRead`, `MountOptions`, `AstraeusSceneProps`, each in the CHANGELOG `## 0.15.0` Added or Breaking list. Catalogue JSON and its test are back to main.

External boundary: the dynamic `import()` of the aid code and of the drawer for the `hide` check (configured target = engine chunks; reached before the viewer draws; a refused import rejects `ready` like any other load). Redirect, timeout, secrets: N/A, no network calls added.

Workflow lock: `mount` → `loaded` → `checkDeveloperTools` (imports the drawer only for an object; a fault throws `bad-look` before anything is rendered, so there is no partial side effect: probe 24 shows no shell and no canvas) → render → `prepare` → `loadAids` (reference checks, then `Promise.all(load)`; a failed check throws before any load) → per-viewer views → `placeAids` each frame. The `<AstraeusScene>` path awaits the same check alongside `prepared.ready` and reports to `onError`.

## Adversarial Pass

- Bypass of the switch rule: every path (row, bar button, drawer button, `setSwitch`, `setLook`, address) reaches the one `controls.aidLook` through `setAid`; the drawer and the switch bindings read the same `present` set. No path left stale in the probes.
- An aid whose switch is never placed: its drawer controls still work (`scaleAidsFold.test.ts` case), so `present` does not depend on `setSwitches`.
- `developerTools` representation: `true`, `{ hide: [] }`, absent and `null` behave as documented. A non-boolean, non-object value (`"no"`, `1`, `[]`) turns the drawer on where 0.14.6 treated it as off; neither version throws. See Observations.
- `hide` given as a string: refused (`bad-look`), but the message blames a valid section name.
- Opacity of a hidden aid: the view is not framed while hidden, so its material keeps the last value until shown again; it is re-applied on the first shown frame (probe 11/17). Not observable on screen.

## Verify File Reality

Every file named in T-519..T-524 evidence exists or is recorded as removed (`shelf/switchToggles/`, `shelf/distanceShells/`, `shelf/floorGrid/`, `shelf/distanceReadout/`, `tests/switchToggles.test.ts`, the catalogue example: absent on disk, recorded as deleted in T-519/T-522). No phantom files.

## Gates (fresh, this session, sequential, nothing else running)

| Gate | Time (UTC) | Result |
|---|---|---|
| lint | 10:12:08-10:12:26 | pass |
| typecheck | 10:12:26-10:12:35 | pass |
| build | 10:12:35-10:12:39 | pass |
| test:full (replaces `npm test`; writes junit and coverage) | 10:12:39-10:13:55 | pass, 408 files, 6291 passed / 2 skipped; coverage 94.04 / 90.84 / 95.09 / 95.26 |
| check:engine-alone | 10:13:55-10:14:45 | pass (49.3 s) |
| check:pack | 10:14:45-10:15:05 | pass |
| check:node-consumer | 10:15:05-10:15:15 | pass |
| check:public-build | 10:15:15-10:15:20 | pass (evidence `docs/evidence/public-build-20261206T101515Z`) |
| measure:example | 10:15:20-10:15:24 | first-open 1,864,959 raw / 535,691 gzip |
| check:shelf-split (default; `--import boundarySphere`; `--import distanceLine`) | 10:15:24-10:15:30 | all ok |
| `git diff --check main..HEAD` | 10:15:30 | clean |
| `savepoint health check O-112` | 10:15:53 | snapshot created; does not block clearance |
| `npm run check:browser -- --tier quick --step look-out --step synthetic-journey --step two-viewers --step catalogue --step group-labels --step meteor-shower` (examples included: public API and `tools/check-packs.mjs` changed) | 10:19:18-10:24:10 | all 13 steps pass, 292 s of 472 s; evidence `docs/evidence/browser-quick-20261206T101918Z` |

Steps chosen from the diff per the browser policy: Layout (`shell/`) and Shaders (`boundarySphere/View.ts` GLSL) → look-out; `shell/bar/`, `Collapsible.tsx` → synthetic-journey; `app/AstraeusScene.tsx`, `sceneHooks.ts`, `sceneContentsHooks.ts`, `api/mount.ts` → two-viewers; `src/shelf/` → catalogue; `api/planLabels.ts` → group-labels; `shell/StoryButton.tsx`, `useShelfPanels.tsx` (story buttons; unsure) → meteor-shower. Views and orbit-lines paths untouched.

## Sizes and headroom (measured this session)

| Item | Measured | Limit | Headroom |
|---|---|---|---|
| Engine first-open raw | 1,864,959 B | 1,865,000 B | **41 B** |
| Engine first-open gzip | 535,691 B | 535,900 B | **209 B** |
| api/index.html raw | 226,690 B | 230,000 B | 3,310 B |
| api/index.html gzip | 49,868 B | 49,900 B | **32 B** |
| api/shelf.html raw | 39,390 B | 40,200 B | 810 B |
| api/shelf.html gzip | 8,096 B | 8,300 B | 204 B |
| astraeus unpacked | 9,521,486 B | 9,600,000 B | 78,514 B |
| astraeus packed | 7,296,686 B | 8,000,000 B | 703,314 B |

All local gates pass. With the publish runner's usual +190 raw / +210 gzip on the engine bundle (T-518 notes), the engine would be about 149 B over its raw limit and about 1 B over its gzip limit on the runner, so a release as it stands is expected to fail the publish workflow's size check. The T-518 rule of ≥300 B gzip runner headroom is not met (209 B). This is the owner's call before publishing (raise with these numbers or trim); it is not a failing gate here.

## Acceptance Classification (shipped scope)

- SC1 (input checks, behaviour tests, README example): Proven (suite above; `readmeScaleAids` builds the README example).
- SC2 (switch control in a host panel, both ways; unplaced switch refused): Proven via the Display panel, bar and drawer (I-228 closed). The `switchToggles` wording is retired by the owner (T-522).
- SC3 (each aid hides with its switch and with its set's view; reads at both sizes): Proven (rows 2-7, 9-16). Shell- and readout-specific clauses retired (T-519).
- SC4 (first-open bytes measured; lazy aids; shelf-split): Proven; numbers above; cap changes carry the owner's quotes in the limit comments.
- SC5 (API lock additions only, CHANGELOG `## 0.15.0`): Proven for this stage. Data-peer move, release and npm verification are T-518's later steps.
- T-519, T-522 (removal): Proven. T-520 (`distanceLine`): Proven. T-521 (`place: "menu"`): Proven. T-523 (fold): Proven. T-524 (`hide`): Proven, with the lazy unknown-name report as the owner accepted.
- Design reconciliation: Design.md "Viewer interface" (O-112, T-521) and "Headless use and looks as settings" (T-523 fold, T-524 `hide`) reflect every drift note; scale-aids.md and viewer-interface.md §11 record the drops.

## Issues And Materiality

No Issues; no materiality actions are required.

## Observations (non-blocking, for the owner)

1. **Publish size headroom** (above): engine raw 41 B and gzip 209 B against a runner that adds about 190 / 210 B; api/index.html gzip 32 B. Decide a raise (with these numbers) or a trim before publishing.
2. **`developerTools` given a string, a number or an array turns the drawer on** (T-524 changed `=== true` to truthiness; 0.14.6 treated such values as off; neither throws). Judged an observation, not an Issue: TypeScript callers cannot pass it, no Done When covers non-boolean values, the boolean siblings (`address`, `openCardOnTap`) are also unchecked, and the consequence is a visible developer cog, not data or security harm. Strategic fix if wanted: one rule for the boolean mount options (on only for `true` or a plain object, or `bad-look`/a mount-option error for anything else), with a table test.
3. `hide` given as a string (not a list) is refused, but the message names the string as an unknown section (`"camera" is not a Developer drawer section`) instead of saying `hide` must be a list.
4. The `catalogue` browser step took 16 s of its 16 s limit (at its limit; under it by rounding).
5. The Objective's Outcome and Success Conditions text still describes the four-aid and `switchToggles` design; the reshaped scope lives only in Decisions and T-518's notes.
6. scale-aids.md "Cost" says T-519 set the current limits; T-522 lowered them again (the limit comments are current).
7. Health: the tests and coverage instances report "stale" although this session's test:full wrote junit and coverage at 10:13:55Z; collection freshness, not a test failure.

## Prior owner decisions (Closure Rules)

No structured owner acceptance or exception (`owner_validation.accepted_check` or `exception:`) exists on O-112, its Tasks, I-228 or C-244, so there are no `carried_forward` entries to write. The owner's recorded choices this Check relied on are unchanged since they were made and still apply: the scope reshape (Objective Decisions), the cap raises and lowerings (limit comments), "Keep from/to, record exception" for `DistanceLineInput.from`/`to` (`apiTypeLint.allowlist.json`), and "Keep the slight delay" for the lazy `hide` name check (T-518 notes). The Task-check waivers (T-511..T-524) are recorded; this Check covers every waived Task.

## Owner Validation Still Needed

- T-518 (`owner_validation.required: true`): the owner's look on the review page (port 5641) at the shipped parts, the size decision above, and the explicit go before merge, release and publish. Headless probes do not replace the owner's visual judgement of how the sphere and line look.
- Closure: O-112 closes only after T-518 is done (release and npm verification) with this Check current. No Task status is changed by this Check.

## Code Style Review

- [x] STYLE-01 **One job per file**
- [x] STYLE-02 **One job per function**
- [ ] STYLE-03 **Test branches**: no test pins what a non-boolean, non-object `developerTools` does (`App.tsx` `drawerWhen` truthiness).
- [x] STYLE-04 **Types document intent**
- [x] STYLE-05 **Build only what is needed** (the T-511 placeholder from C-244 is gone)
- [ ] STYLE-06 **Handle errors at boundaries**: `developerTools` is checked only when it is an object (`api/developerTools.ts` `typeof tools !== "object"` returns early).
- [x] STYLE-07 **One source of truth** (`DEVELOPER_SECTIONS`, `AID_IDS`, one `setAid`)
- [x] STYLE-08 **Comments explain why**
- [x] STYLE-09 **Content lives in data**
- [ ] STYLE-10 **Small diffs**: 73 source files, +3,509 / -180 versus main (smaller than at C-244 after the drops, still large).

## Code Health

`savepoint health check O-112` (10:15:53Z, after the full gate): snapshot `sha256:61a5227da693ba6051265e1ea9797e400287ff2e021c1f1e5968c9429583649e` (created). "Code Health does not block clearance." Complexity, duplication and dependency vulnerabilities: no finding. Tests and coverage: "stale" (observation 7). Neither grants nor withholds CLEAR.
