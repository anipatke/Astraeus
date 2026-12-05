---
id: C-233
scope: {kind: objective, id: O-106}
result: NEEDS WORK
checked_by: {role: checker, session: check-o106-20261205}
executed_session: orchestrate-o106-20261205 (coordinator); T-486..T-491 builders under the coordinator
checked_at: '2026-12-05T09:56:00Z'
health_snapshot: sha256:938098de09a93e971b057ef09f4c1055400794eee5aa5d46a33128b63f092bb9
reviewed:
  base_commit: e36d32de
  head_commit: 5653a585
  files: [packages/astraeus/src/api/AstraeusScene.tsx, packages/astraeus/src/api/assembleScene.ts, packages/astraeus/src/api/errors.ts, packages/astraeus/src/api/fixedPoints.ts, packages/astraeus/src/api/index.ts, packages/astraeus/src/api/look.ts, packages/astraeus/src/api/pickerInput.ts, packages/astraeus/src/api/planPicker.ts, packages/astraeus/src/api/scene.ts, packages/astraeus/src/api/viewerFrameStats.ts, packages/astraeus/src/api/viewerHandle.ts, packages/astraeus/src/api/viewerLink.ts, packages/astraeus/src/api/viewerParts.ts, packages/astraeus/src/api/views.ts, packages/astraeus/src/app/App.tsx, packages/astraeus/src/app/AstraeusScene.tsx, packages/astraeus/src/app/DeveloperDrawer.tsx, packages/astraeus/src/app/FixedPointsView.ts, packages/astraeus/src/app/SkyView.ts, packages/astraeus/src/app/frameStats.ts, packages/astraeus/src/app/listSwitch.ts, packages/astraeus/src/app/liveLook.ts, packages/astraeus/src/app/look.ts, packages/astraeus/src/app/sceneFrame.ts, packages/astraeus/src/app/sceneHooks.ts, packages/astraeus/src/app/shelfContract.ts, packages/astraeus/src/app/style.css, packages/astraeus/src/app/useFrameReport.ts, packages/astraeus/src/app/useShelf.ts, packages/astraeus/src/app/useShelfLook.ts, packages/astraeus/src/app/viewerPort.ts, packages/astraeus/src/shelf/lookSliders/View.tsx, packages/astraeus/src/shelf/lookSliders/factory.ts, packages/astraeus/src/shelf/lookSliders/part.css, packages/astraeus/src/shelf/part.ts, packages/astraeus/src/shell/SwitchControl.tsx, packages/astraeus/src/shell/bar/barEntries.tsx, packages/astraeus/src/shell/bar/barItems.ts, packages/astraeus/src/shell/bar/fitBar.ts, packages/astraeus/README.md, packages/astraeus/CHANGELOG.md, packages/astraeus/api-surface.lock.json, packages/astraeus-demo-hyades/src/experiences/hyades/sizeControls.ts, packages/astraeus-site/src/main.tsx, packages/astraeus-site/tools/validate/engine-budget.mjs, packages/astraeus-site/tools/validate/load-budget.mjs, packages/astraeus-site/tools/validate/journey-catalogue.mjs, packages/astraeus-site/tests/apiTypeLint.allowlist.json, packages/astraeus-site/tests/apiSettings.allowlist.json, packages/astraeus-site/tests/publicBuild.test.ts, .savepoint/Design.md]
  dependencies: []
issues: [I-220, I-221]
supersedes: null
unmet: [O-106-SC6, O-106-SC1-item-3b]
---

# C-233: O-106 Full Objective Check

This session (check-o106-20261205) is fresh. It did not plan, build, coordinate or repair any O-106 work. This is a Full mode Check. Scope: `git diff main...HEAD` (main e36d32de, HEAD 5653a585, 79 files including records), plus every Task T-486..T-492. Out of scope: the uncommitted O-086 T-388 change, the untracked `docs/` files, and the merge, release prep and publish under SC6, which follow a CLEAR Check.

**Result: NEEDS WORK.** Six of the seven items behave as stated and are proven independently. Defaults are unchanged. The engine-alone, pack, node consumer, size, shelf-split and browser checks all pass. Two Issues remain:

- **I-220 (blocking, gate):** `npm test` / `test:full` fails 1 of 6,018 tests. The cap-raise commit 5653a585 moved `ENGINE_LIMIT` but did not move the pin in `packages/astraeus-site/tests/publicBuild.test.ts:175`. Health blocks clearance on the same failing test.
- **I-221 (owner decision):** `lookSliders` entries are `{ look, label?, low?, high? }` with no `step`. The owner-confirmed Outcome 3b says `{ look, label?, min?, max?, step? }`. The rename follows the house `low`/`high` word (API-04). Dropping `step` has no recorded owner decision. The fix is either owner acceptance or adding `step?`.

No Task is retreated. I-220 is a one-line direct repair. I-221 needs the owner to choose.

## Full Check Progress Checklist

- [x] Establish Scope
- [x] Freeze The Check Scope
- [x] Turn Acceptance Into Invariants
- [x] Build The Mandatory Coverage Matrix
- [x] Finite External-Boundary Matrix
- [x] Workflow And Side-Effect Check Lock
- [x] Matrix Completion Lock
- [x] Parallel Planning Advice (advisory; not a finding)
- [x] Perform The Adversarial Pass
- [x] Re-check After Remediation (n/a: first run)
- [x] Verify File Reality
- [x] Verify Evidence And Gates
- [x] Collect Code Health Evidence
- [x] Complete The Issues Pass
- [x] Summarize Materiality
- [x] Review Code Style

## Scope Lock

1. Criteria: O-106 Outcome items 1, 2, 3, 3b, 4, 5, 6 and Success Conditions 1-5 (SC6 follows this Check), plus each Task's Done When. Guardrails: ARCH-01..03, API-01..07, CODE-02, TEST-01..04, STYLE-07/10. Release gates: `quality_gates`, engine-alone, check:pack, check:node-consumer, measure:example, check:shelf-split (a shelf part was added) and one browser run.
2. Public entry points: `LookInput/LookRead.pointBrightness` and `?pointbrightness=`; the drawer Points fold; `PickerInput.display`; `lookSliders`, `LookSlidersInput`, `LookSliderInput`; `setViews` objects naming fixed-point set ids, and `Scene.views`; `ViewerHandle.onFrameStats`, the React `onFrameStats` prop and `FrameStatsReading`; lazy sky star loading (no name).
3. Relied-on runtime: frame stages (`applyViewVisibility` 5b, `requestSkyStars` 4a, `countDrawnFrame` 9); `FixedPointsView` uniforms; `holdFrameStats`; `ViewerLink` / `ViewerPort`; `useShelfLook` → `live.setLook` → `applyLook`; `fitBar`; and the `loadStarCatalogue` module cache.
4. Matrix axes: public surfaces × input shape (normal, absent, wrong type, non-finite, out of range, duplicate, empty) × state (listener add/stop/unmount, drawer and host holders, sky hidden then shown, view switch) × environment (mount and React, two viewers, desktop and phone in the browser) × boundaries (0, 2, just outside them, low = high). Not applicable: text classes (no width or truncation logic added), serialization (no new persisted form beyond the address key, which the look mapping test covers).
5. Admission: a supported public path, inside this diff, against a named criterion or gate.

## Coverage Matrix And Evidence

| Item / criterion | Cells | Evidence | Result |
|---|---|---|---|
| 1 Points fold for fixed-point scenes | Sun + sets with sky off; Earth + set; Earth alone | `pointsFold.test.ts` (3-row table); code: fold `id: points` on `runtime.fixedPoints?.length`, independent of `showsDisplayControls` | Proven |
| 3 `pointBrightness` | default 1; 0, 1, 2 accepted; -0.1, 2.1, NaN, text refused; **probe:** ±Infinity, "1", null, -1e-9, 2.0000001 all `bad-look`; fresh `Scene().look.pointBrightness === 1`; live uniform on normal and additive sets with one frame per change; address mapping | `pointBrightness.test.ts`, `look.test.ts` CASES, `apiSettings.allowlist.json`; checker probe (6 rows pass); shader `vColor *= uBright * (...)`, exact at 1.0 | Proven |
| 3b `lookSliders` | default, renamed, re-ranged, bad rows; **probe: all 17 range looks** in a live mount (Sun + Earth): a move sets `handle.look`, the slider holds the value after re-render, `setLook` moves it back, and the host `onChange` hears cause `visitor` | `lookSliders.test.ts`, `shelfInputTable.test.ts`; checker probe (17 rows pass) | Proven as built. **I-221:** the shape differs from the Objective text (no `step`) |
| 2 `PickerInput.display` | absent/auto/buttons/select × 1280/375; drop-down press reports `onPick`; **probe:** 5, null, "", "SELECT", "Auto", {} → `bad-picker`; the 3 values and undefined accepted | `pickerDisplay.test.ts`, `fitBar.test.ts`; checker probe (10 rows pass); `fitBar` compact step needs `has(item,"compact")`, and `"select"` has only a `full` select form | Proven |
| 4 views over fixed-point sets | listed and unlisted sets hidden/shown; not tappable, not labelled; unknown id `bad-view`; camera held on a camera-less view; bar fit at 375 | `fixedPointsViews.test.ts`, `fitBar.test.ts`; both scopes (`scene.ts` views getter, `assembleScene.ts`) add `setIds()`; browser `views` step green | Proven |
| 5 `onFrameStats` | mount and React drivers; stop and unmount; prop given and removed; two viewers separate; no counting without a holder; **probe:** drawer + host share one counter, it is freed only when both release, double release is harmless, a throwing listener does not stop the next, `report()` with no ticks is all zeros, counts reset per report | `lifecycle.test.ts`, `twoViewers.test.ts`, `frameReport.test.ts`; checker probe (3 cases pass) | Proven |
| 6 lazy sky star file | hidden sky: no load until a shown frame; one-shot; opens shown: fetch on mount; two viewers keep their own loader, shared module cache | `sceneHooksDom.test.ts`, `sceneFrame.test.ts` (`requestSkyStars`), `twoViewers.test.ts`; browser look-out and hello-sky green | Proven (unit + stage; no end-to-end browser cell for hidden-then-shown, see observation) |
| SC2 defaults unchanged | `pointBrightness` 1 is exact; picker without the field takes the same fit path; views without set ids are unchanged; a sky shown at open fetches on mount; no counting without a listener | as above, plus the unchanged existing suites (6,015 pass) | Proven |
| SC3 docs/lock | lock has every new name; README rows (setPicker, addParts, mount/props, handle table, Views example, address row, bad-part); CHANGELOG 0.14.1; API reference tests pass | `api-surface.lock.json` grep; `apiReference`/`apiSurface` tests pass | Proven |
| SC4 Hyades on `lookSliders` | `sizeBlock = lookSliders(...)`; `fillSizeControls`/`onSizeChange` removed; owner look recorded on T-491 | `hyadesSizesAndEarth.test.ts` | Proven; owner acceptance still to be recorded (below) |
| SC5 size | measured 1,859,037 / 533,441 B against the owner-approved 1,859,500 / 533,800 (463 B raw / 359 B gzip headroom, ≥300 gzip) | `measure:example`, `check:pack` | Proven |
| Full gate | lint, typecheck, build, test | `test:full` 1 failed | **Issue I-220** |
| Design reconciliation | T-486..T-491 drift notes | Design.md diff: Viewer interface (ShelfRuntime.look, picker display, fitBar compact), frame report paragraph, size budgets, Views of one scene (set ids, stage 5b), sky (stage 4a), fixed points (uBright, Points fold, POINT_LOOK_STEPS, Hyades on lookSliders) | Proven: every note is reflected |

Breaking-change lines (CHANGELOG "Breaking changes in 0.14.1") are honest. All three are type-level only. `PanelBlock`/`ControlFor` widen a union, `LookRead` and `ViewerHandle` gain required members, and `LookInput` and the props gain optional ones. These break exhaustive switches and whole-object stand-ins, and nothing else. No runtime behaviour or default changes for a consumer that uses none of the new names. Backwards compatible at runtime.

External boundaries: the browser runner, the dev and preview servers, and npm packing ran through the gates (configured and actual targets matched; no network failures). The star-file fetch is a module-cached `fetch`, unchanged here. Failure output was not changed by this diff. Its other cells are n/a.

Workflow lock: frame report (holder created → interval → publish only if link open → interval cleared → release → slot cleared only if it is still the same counter). Unmount stops callbacks (`#closed` guard plus effect cleanup). Proven by lifecycle and the probe. Sky load: loader set in an effect → a request on mount or on the first shown frame → `cancelled` guard on unmount. Proven by `sceneHooksDom`.

## Commands And Results

| Command | Time (UTC) | Result |
|---|---|---|
| `npm run lint` | 09:47:28-09:47:36 | pass (8 s) |
| `npm run typecheck` | -09:47:44 | pass (8 s) |
| `npm run build` | -09:47:48 | pass (4 s) |
| `npm run test:full` (replaces `npm test` in this pass) | 09:47:48-09:48:53 | **FAIL**: 387 files (1 failed), 6,018 tests: 6,015 passed, 1 failed, 2 skipped (65 s). Failing: `publicBuild.test.ts` "holds the engine and each demo to separate limits" (I-220). No coverage report written (run failed) |
| `savepoint health check O-106 .` | 09:49:16 | snapshot sha256:938098de…92bb9 (created): **blocks clearance**, tests 1 failing; coverage collection failure (no report); complexity, duplication and vulnerabilities show no blocking finding |
| `npm run check:engine-alone` | -09:49:55 | pass (41 s) |
| `npm run check:pack` | -09:50:14 | pass: engine budget 1,859,037 B raw (limit 1,859,500), 533,441 B gzip (limit 533,800) |
| `npm run check:node-consumer` | -09:50:24 | pass |
| `npm run measure:example` | -09:50:28 | first-open 1,859,037 / 533,441 B |
| `npm run check:shelf-split` | -09:50:32 | pass |
| `npm run check:browser -- --tier quick --step look-out --step synthetic-journey --step views --step two-viewers --step catalogue` (examples included: `api/index.ts` changed) | 09:50:56-09:55:55 | **pass**: 12 steps, 0 error lines, total 300 s (limit 456 s). Evidence `docs/evidence/browser-quick-20261205T095056Z`, logs `/tmp/astraeus-check-logs-6Tg5gX` |
| checker probe `packages/astraeus/tests/zzCheckO106Probe.test.ts` (temporary, deleted after the run) | 09:51:00 | 37/37 pass |
| `git diff --check main...HEAD` | | clean |

Browser steps were chosen from the diff: Layout (`style.css`, `part.css`, `shell/`) and Sky (`SkyView.ts`) → look-out; `shell/` → synthetic-journey; `api/views.ts` → views; `app/AstraeusScene.tsx`, `sceneHooks.ts` → two-viewers; `src/shelf/`, catalogue files → catalogue; `api/index.ts` → packed examples.

## Issues And Materiality

| Issue | Likelihood | Impact | Materiality | Recommendation |
|---|---|---|---|---|
| I-220 pinned engine limit not moved | High (fails every run) | Medium (blocks the gate, CI and publish; the size itself is fine) | High | Fix now: update the pin with the owner's quote, rerun `npm test` and the health check |
| I-221 `lookSliders` shape vs Objective (no `step`) | Medium (a host following the plan's shape has `min`/`max`/`step` silently ignored) | Low (re-ranging works through `low`/`high`; a later `step?` would be additive) | Low | Owner decides: accept as built (resolve `accepted`, reconcile Outcome 3b) or add `step?` |

## Owner Validation

T-491 has `owner_validation.required: true`. The owner's look is recorded in the Task ("Looks good, carry on (Recommended)"). This Check does not record acceptance. Once the coordinator records it, `accepted_check: C-233` stays as provenance. Its `scope` should leave out the `step` question, which is pending under I-221.

## Observations (non-blocking)

- The `bad-view` message still says "a body, group or path (addBody, addGroup, addTrajectory)" (`packages/astraeus/src/api/views.ts:125`), although set ids are now accepted. A host who misspells a set id is pointed at the wrong calls. This is cosmetic, and `sceneViews.test.ts` pins the text. It could go in with the I-220 repair.
- `tools/check-shelf-split.mjs` `MARKERS` has no entry for `lookSliders` (marker `shelf-look-slider`). The split check therefore cannot prove that this part's JS stays out of pages that do not import it. A manual grep found no `shelf-look-slider` in the plain example's JS. Under "Strategic fix first", a test that every `@shelf` part has a marker would close this gap.
- `api/shelf.html` sits about 10 B under its 35,000 B raw limit (T-491 drift note). The next shelf part needs an owner-approved raise.
- `FrameStats.report()` takes fps and frameMs from the duration ring. While the loop is not ticking (a hidden tab), a reading repeats the last second's figures with `drawnFrames: 0`. The loop is always-on (not R3F demand), so this only happens with no rAF.
- No browser step opens a scene with the sky hidden and then shows it. Lazy loading is proven at the stage and hook level only.
- T-491 evidence lists a "zero step" table row that no longer exists (11 rows). The coordinator rewrote T-491's Outcome and Done When to match the built `low`/`high` shape (see I-221).
- The Hyades sliders' step went from 0.5 px to 0.25 px for the largest size (T-491 drift note).

## Code Style Review

- [x] STYLE-01 **One job per file**
- [x] STYLE-02 **One job per function**
- [x] STYLE-03 **Test branches**
- [x] STYLE-04 **Types document intent**
- [x] STYLE-05 **Build only what is needed**
- [x] STYLE-06 **Handle errors at boundaries**
- [ ] STYLE-07 **One source of truth**: the engine cap is held in two places (`engine-budget.mjs:29` and the pin at `publicBuild.test.ts:175`). The pin is deliberate, but here they drifted apart (I-220).
- [x] STYLE-08 **Comments explain why**
- [x] STYLE-09 **Content lives in data**
- [x] STYLE-10 **Small diffs**: six additions across about 60 source/test files, each Task scoped to its lane.
