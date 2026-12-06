---
id: C-244
scope: {kind: objective, id: O-112}
result: NEEDS WORK
checked_by: {role: checker, session: check-o112-20261206}
executed_session: orchestrate-o112-20261206
checked_at: '2026-12-06T07:55:00Z'
health_snapshot: 'sha256:e66664094a141b25b1ee0934efa772f21a6fcde09ef1f26483af80548baeaa0e'
reviewed:
  base_commit: 32fe6fd2
  head_commit: df0dc1f8
  files: [packages/astraeus/src/app/App.tsx, packages/astraeus/src/app/displaySwitches.ts, packages/astraeus/src/app/aidContract.ts, packages/astraeus/src/app/aidStage.ts, packages/astraeus/src/app/openClock.ts, packages/astraeus/src/app/sceneFrame.ts, packages/astraeus/src/app/sceneHooks.ts, packages/astraeus/src/app/useShelfLook.ts, packages/astraeus/src/app/liveLook.ts, packages/astraeus/src/app/look.ts, packages/astraeus/src/shell/useShelfTile.tsx, packages/astraeus/src/shelf/aidPart.ts, packages/astraeus/src/shelf/aid.ts, packages/astraeus/src/shelf/switchToggles/, packages/astraeus/src/shelf/distanceShells/, packages/astraeus/src/shelf/floorGrid/, packages/astraeus/src/shelf/boundarySphere/, packages/astraeus/src/shelf/distanceReadout/, packages/astraeus/src/api/planParts.ts, packages/astraeus/src/api/assembleScene.ts, packages/astraeus/README.md, packages/astraeus/CHANGELOG.md, packages/astraeus/api-surface.lock.json, .savepoint/Design.md, docs/architecture/scale-aids.md]
  dependencies: []
issues: [I-228]
unmet: [O-112-SC2, O-112-SC3]
supersedes: null
---

# C-244: O-112 Full Objective Check (scale aids and switch toggles)

This session (check-o112-20261206) is fresh. It did not plan, build or coordinate any O-112 work. Scope: `git diff main..HEAD` (main 32fe6fd2, HEAD df0dc1f8): T-511..T-517 (done, under check waivers) and T-518 (in progress; judged only for its size evidence and the Design reconciliation).

**Result: NEEDS WORK.** Every gate and both browser runs pass, and the drawing, address, lazy-loading and view rules work in a real browser. But the four aid display switches never apply in a mounted viewer (I-228). As a result, `switchToggles` draws no aid rows, `handle.setSwitch` refuses the aid ids, and the distance readout tile does not hide with its switch. That breaks Success Conditions 2 and 3.

## Full Check Progress Checklist

- [x] Establish Scope
- [x] Freeze The Check Scope
- [x] Turn Acceptance Into Invariants
- [x] Build The Mandatory Coverage Matrix
- [x] Finite External-Boundary Matrix
- [x] Workflow And Side-Effect Check Lock
- [x] Matrix Completion Lock
- [x] Parallel Planning Advice (not a feature here; nothing to evaluate)
- [x] Perform The Adversarial Pass
- [x] Re-check After Remediation (not applicable: first run)
- [x] Verify File Reality
- [x] Verify Evidence And Gates
- [x] Collect Code Health Evidence
- [x] Complete The Issues Pass
- [x] Summarize Materiality
- [x] Review Code Style

## Scope Lock

1. Criteria: O-112 Outcome and Success Conditions 1-5 (SC5 only for the API lock, CHANGELOG and this Check; publishing is T-518's later step). The brief's owner rules: public API only; existing scenes unchanged; every aid absent unless the host adds it; each aid's on/off in the host's panel via `switchToggles`; each aid a display switch (`setSwitches`, start on/off) read from the address; numeric settings are looks `lookSliders` can drive; phone layout at 375x667. Owner caps: engine 1,866,000 / 536,200; api/index.html gzip 50,000; api/shelf.html 46,000 / 9,500; unpacked 10 MB. Guardrails API-01..07, ARCH-02, ARCH-04, TEST-01..04, STYLE.
2. Entry points: `switchToggles`, `distanceShells`, `floorGrid`, `boundarySphere`, `distanceReadout`, `KM_PER_PC`, `AidPlane`, `ScenePart`, `Scene.addParts`, `setSwitches`, `handle.switches`/`setSwitch`/`setLook`/`look`, the `mount({ address: true })` params, and `lookSliders` with the new look keys.
3. Relied-on runtime: lazy `import()` of the aid stage and views, `prepare` checks, `placeAids` in the frame loop, the label layer, view visibility, the shelf tile area, `openHeldClock`.
4. Matrix below; N/A cells give their reason.
5. Admission: reproducible through the public API in a real browser or a test, violating a named criterion.

## Coverage Matrix (real browser, scratch app `check-o112/app` on engine source; scripts p1-p5)

Scene: Sun plus a 120-point fixed set at 72-88 pc (EQJ +x), true scale, reach 400 pc. Views "withset" (sun, cluster) and "noset" (sun). All four aids added; their switches placed `"developer"`, `labels` in the `"top-bar"`. One panel holds `switchToggles` (four toggles) and `lookSliders` (Ring strength, Grid strength, Grid spacing).

| # | Probe | 1280x720 | 375x667 |
|---|---|---|---|
| 1 | Toggle turns its aid on/off; `setSwitch` moves the toggle | **Issue I-228**: `.shelf-switch-toggles` has 0 buttons; `handle.switches` = `{"labels":true}`; `setSwitch("floorGrid", false)` throws "not a switch the scene placed (labels)" | **Issue I-228** (same) |
| 1b | Aid hides via its look (`setLook({id:{on:false}})`) | pass: each of the four groups `visible:false` alone, the others unchanged | pass |
| 2 | Rings visible and labelled, inside (camera at the Sun) and outside | pass: inside sweep (24 orientations) named all four rings; at 30/60/120/300 pc, 4-12 of 16 ring labels shown | pass (inside sweep named rings 1, 2 and 4; ring 3 is named from 30 pc on; observation) |
| 3 | Boundary sphere drawn, shader compiled, no console errors; hidden in a view that hides its set | pass: ShaderMaterial compiled (1 program), scale 10 pc mapped, centred on the set mean (~80 pc); `shaderErrors` and console errors empty; `visible:false` in "noset", back in "withset" | pass |
| 4 | Readout updates as the camera moves ("pc · ly"); clear of bar and panels; hidden when its switch is off | updates: "30 pc · 98 ly", "60 pc · 196 ly", "120 pc · 391 ly", "300 pc · 978 ly from the Sun"; after six 30 ms moves it settled on the final 135 pc (not stale). Clear: tile 12,70-372,144, bar bottom 62, left panel from 152, right panel x≥908. **Hidden when off: Issue I-228** (tile stays with `distanceReadout.on:false`) | updates (same values); strip 8,447-367,491, bar bottom 66, panel sheet 74-439, timeline from 499: clear. **Hidden: Issue I-228** |
| 5 | Floor grid fades with distance; spacing slider rescales | pass: fragment fade on camera distance (0.5R-2R) and rim; `setLook({floorGrid:{spacing:2}})` sets `uScale` 2 and doubles `uRadius` with no new geometry; slider range 0.25-4, step 0.25 | pass |
| 6 | `?shells=off&grid=on&gridopacity=0.6` with `address: true` | pass: look shells `on:false` (group hidden), grid `on:true` opacity 0.6 (uniform 0.6), Grid strength slider 0.6. Without `address: true` the params are ignored | pass |
| 7 | Scene with no aids requests no aid chunk | pass (dev server): only `shelf/aidPart.ts` (the factories' light helpers, in the entry by design); no `aidStage`, `aid.ts` or view module. Built proof: check-shelf-split (below) and `firstOpenGraph.test.ts` | n/a (network is the same at either size) |
| 8 | Existing scenes unchanged | pass: a scene with `labels` and `milkyWay` switches and a lookSliders panel keeps `handle.switches` = `{labels, milkyWay}`, and `setSwitch("labels")` works. `handle.look` gains the four aid keys (additive, in the CHANGELOG). Full browser tier green | pass |
| 9 | Labels switch hides aid labels; shells off hides ring labels | pass: ring labels go with `labels` off and with `distanceShells.on:false`, and come back | pass |

Input-shape axes (bad-part/duplicate-id, ranges, 1..12 rings, cells 4..80, unknown set, body as set, three targets) are proven by `shelfInputTable.test.ts`, `distanceShellsFloorGrid.test.ts`, `boundarySphere.test.ts`, `distanceReadout.test.ts`, `switchToggles.test.ts` and `sceneAids.test.ts` (read, and run in test:full). Text classes: N/A (labels are host text, laid out by the existing label layer). Environment/no-colour sinks: N/A (no CLI output).

External boundary: the dynamic `import()` of aid code (configured target = engine chunks; reached at `prepare`; a refused import rejects `ready` as for other loads, and is not changed here). Others (redirect, timeout, secrets) are N/A: no network calls were added.

Workflow lock: `prepare` → `loadAids` (checks then `Promise.all(load)`; a failed check throws before any load, with no partial side effect) → assembly merges labels → per viewer `useAidViews` makes and disposes views (the two-viewers step is green) → `placeAids` each frame. Failure ordering was read and is correct.

## Adversarial Pass

- Bypass of the switch rule: the look path (`setLook`, address) works; the switch path (switchToggles, setSwitch, a bar button, the tile's `switch`) is dead because `App.tsx:998-999` binds `aids.present` to an empty `Set` (a T-511 placeholder, `git log -L` → a648974a). Unit tests feed `present` directly, and no mounted test holds an aid and reads its switch (TEST gap; I-228).
- Readout throttle: no staleness seen (the frame loop keeps running while the camera eases). The tile's hidden status text lags (2 s announce rule, O-098; by design).
- Units: "0 au from the Sun" at 0.005 au (whole au under 0.01 pc). Accurate, but coarse near the Sun (observation).

## Clock change (`openHeldClock`)

The clock is now held before `play()`, so construction time cannot leak. Under StrictMode the scene's replayed layout effect briefly drops every hold: the scratch copy of `clockHoldStrictMode.test.ts` measured 197-311 ms of scene time (rate 600) leaking at open. The first `check:engine-alone` in this session (07:37Z, run while a headless browser probe loaded the CPU) failed that test at 1157 ms against its 1000 ms bound. A quiet rerun (07:41:39-07:42:26Z) passed, and five isolated runs passed. This is an improvement on main, not a regression, but the I-224 test is load-sensitive (observation; follow-up advised).

## Gates (fresh, this session)

| Gate | Time (UTC) | Result |
|---|---|---|
| lint | 07:35:46-07:36:01 | pass |
| typecheck | 07:36:01-07:36:14 | pass |
| build | 07:36:14-07:36:17 | pass |
| test:full | 07:36:17-07:37:32 | pass, 406 files, 6318 passed / 2 skipped; coverage 94.03 / 90.82 / 94.98 / 95.26 |
| check:engine-alone | 07:37:32 fail (clock test under load, above); 07:41:39-07:42:26 | pass on rerun |
| check:pack | 07:38:16-07:38:41 | pass (caps as raised) |
| check:node-consumer | 07:38:41-07:38:52 | pass |
| check:react-consumer | 07:38:52-07:39:00 | pass |
| check:three-newest | 07:39:00-07:39:52 | pass |
| measure:example | 07:39:52-07:39:57 | 1,865,389 / 535,687 first-open; within 1,866,000 / 536,200; 513 B gzip headroom (≥300) |
| check-shelf-split | 07:46:06-07:46:15 | default pass; `--import` switchToggles, distanceShells, floorGrid, boundarySphere, distanceReadout (readoutTile implied) each pass; negative proof fails as it must |
| `git diff --check main..HEAD` | 07:53 | one blank line at EOF in `docs/architecture/scale-aids.md:121` (whitespace only) |

Browser (one job at a time):
- `npm run check:browser` (full tier), 07:46:22-07:52:37Z: all 15 steps pass, 375 s of 450 s. Evidence `docs/evidence/browser-20261206T074622Z`.
- `npm run check:browser -- --step hello-scene --step hello-react --step hello-planets --step hello-sky`, 07:52:44-07:53:44Z: all pass. Evidence `docs/evidence/browser-steps-20261206T075244Z`.

## Acceptance Classification

- SC1 (input checks, behaviour tests, README example): Proven.
- SC2 (`switchToggles` press sets the switch; `setSwitch` moves the toggle; unplaced switch is bad-part): **Issue I-228** for aid switches (the build check and the `labels` path are proven).
- SC3 (aids hide with switch and view; read inside and outside; readout updates and stays clear at both sizes): view hiding, reading, updates and layout Proven; **hide-with-switch fails** for the switch path, and the readout tile never hides (I-228).
- SC4 (first-open bytes, cap raise with numbers, shelf-split): Proven. The owner raise is recorded in T-518; ENGINE_LIMIT and its publicBuild pin moved together.
- SC5 (API lock additions only, CHANGELOG `## 0.15.0`): Proven for this stage; the Breaking section names the widened `addParts` and `PanelBlock`/`ControlFor`. Data-peer move and publish belong to T-518, after this Check.
- Design reconciliation: Design.md "Viewer interface" carries O-112; scale-aids.md "As built" covers the drift notes. Its "Cost" line still says the caps are "exceeded and not raised", which predates the owner's raise (observation).

## Issues And Materiality

| Issue | Likelihood | Impact | Materiality | Recommendation |
|---|---|---|---|---|
| I-228 aid switches never apply (no toggle rows, setSwitch throws, readout tile never hides) | High: every scene that adds an aid | High: the Objective's headline host control does not work, and the README example's panel is empty | High | Fix now (bind `present` from the scene's aids, plus one mounted table test over the four kinds), then re-check |

## Observations (non-blocking)

- `clockHoldStrictMode.test.ts` is load-sensitive (above); the StrictMode replay gap still leaks a few hundred ms of scene time.
- From inside at 375x667, a 24-orientation sweep named three of the four rings; all four were named at 1280x720.
- "0 au" for distances under 0.5 au; whole-number au is coarse near the Sun.
- scale-aids.md "Cost" line is stale after the owner's cap raise; trailing blank line at EOF.
- The `catalogue` step checks the switchToggles example's words only, not its rows (that is why I-228 passed the browser tier).

## Owner Validation Still Needed

T-518 requires owner validation after a CLEAR re-check; nothing to accept here.

## Code Style Review

- [x] STYLE-01 **One job per file**
- [x] STYLE-02 **One job per function**
- [ ] STYLE-03 **Test branches**: the `App.tsx` aid binding (`present`) has no mounted test (I-228).
- [x] STYLE-04 **Types document intent**
- [ ] STYLE-05 **Build only what is needed**: a T-511 placeholder (`present: new Set()`, "no aid parts exist yet in this step") was left in shipped code.
- [x] STYLE-06 **Handle errors at boundaries**
- [x] STYLE-07 **One source of truth**
- [x] STYLE-08 **Comments explain why**
- [x] STYLE-09 **Content lives in data**
- [ ] STYLE-10 **Small diffs**: the Objective spans about 100 files and +4,768 lines. That is expected for five parts, but large.

## Code Health

`savepoint health check O-112` (07:54:57Z, after the full gate): snapshot `sha256:e66664094a141b25b1ee0934efa772f21a6fcde09ef1f26483af80548baeaa0e` (created). It does not block clearance. Complexity, duplication and dependency vulnerabilities show no finding. The tests and coverage instances report "stale" evidence, although this session's `test:full` wrote junit and coverage at 07:37Z. Stale is a collection-freshness statement (the tree has since gained this Check's records and browser evidence), not a test failure; all tests passed. Neither grants nor withholds CLEAR.
