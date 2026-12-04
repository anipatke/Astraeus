---
id: C-230
scope: {kind: objective, id: O-104}
result: CLEAR
checked_by: {role: checker, session: check-o104-20261205}
executed_session: orchestrate-o104-20261205 (coordinator); build-t479-20261205; repair-i217-20261205; T-477, T-478, T-480 builders under the coordinator
checked_at: '2026-12-04T22:30:22Z'
health_snapshot: sha256:8d122724ec754de808f5421ecad6bf3e32d8bd442c5f1909d65d9eeeba10af08
reviewed:
  base_commit: bdd3a9c2
  head_commit: 5e10b9fa
  files: [packages/astraeus-demo-hyades/BENCH.md, packages/astraeus-demo-hyades/credits/hyades.md, packages/astraeus-demo-hyades/src/bench.ts, packages/astraeus-demo-hyades/src/experiences/hyades/benchPage.ts, packages/astraeus-demo-hyades/src/experiences/hyades/centre.ts, packages/astraeus-demo-hyades/src/experiences/hyades/hyadesBar.ts, packages/astraeus-demo-hyades/src/experiences/hyades/hyadesScene.ts, packages/astraeus-demo-hyades/src/experiences/hyades/membership.ts, packages/astraeus-demo-hyades/src/experiences/hyades/moonToggle.ts, packages/astraeus-demo-hyades/src/experiences/hyades/scaleCheck.ts, packages/astraeus-demo-hyades/src/experiences/hyades/sizeControls.ts, packages/astraeus-demo-hyades/src/experiences/hyades/variantSwitch.ts, packages/astraeus-demo-hyades/src/starGlow.ts, packages/astraeus-demo-hyades/src/starGlowTextures.ts, packages/astraeus-demo-hyades/src/starMapping.ts, packages/astraeus-demo-hyades/tests/hyadesBar.test.ts, packages/astraeus-demo-hyades/tests/hyadesBench.test.ts, packages/astraeus-demo-hyades/tests/hyadesGlow.test.ts, packages/astraeus-demo-hyades/tests/hyadesMoon.test.ts, packages/astraeus-demo-hyades/tests/hyadesScale.test.ts, packages/astraeus-demo-hyades/tests/hyadesScene.test.ts, packages/astraeus-demo-hyades/tests/hyadesSizesAndEarth.test.ts, packages/astraeus-demo-hyades/tools/capture-bench.mjs, packages/astraeus-site/src/main.tsx, packages/astraeus-site/tests/apiSettings.allowlist.json, packages/astraeus-site/tests/apiTypeLint.allowlist.json, packages/astraeus-site/tests/publicBuild.test.ts, packages/astraeus-site/tools/validate/engine-budget.mjs, packages/astraeus-site/tools/validate/load-budget.d.mts, packages/astraeus-site/tools/validate/load-budget.mjs, packages/astraeus-site/tools/validate/public-build-assets.mjs, packages/astraeus-site/vite.config.ts, packages/astraeus/CHANGELOG.md, packages/astraeus/README.md, packages/astraeus/api-surface.lock.json, packages/astraeus/src/api/aboutInput.ts, packages/astraeus/src/api/activity.ts, packages/astraeus/src/api/bodySetChecks.ts, packages/astraeus/src/api/errors.ts, packages/astraeus/src/api/fixedPoints.ts, packages/astraeus/src/api/inputChecks.ts, packages/astraeus/src/api/look.ts, packages/astraeus/src/api/planBodies.ts, packages/astraeus/src/api/planLabels.ts, packages/astraeus/src/api/planMoonPanel.ts, packages/astraeus/src/api/planPicker.ts, packages/astraeus/src/api/planPlaces.ts, packages/astraeus/src/api/planSkyFigures.ts, packages/astraeus/src/api/scene.ts, packages/astraeus/src/app/App.tsx, packages/astraeus/src/app/AstraeusScene.tsx, packages/astraeus/src/app/DeveloperDrawer.tsx, packages/astraeus/src/app/FixedPointsView.ts, packages/astraeus/src/app/TrackedBodyView.ts, packages/astraeus/src/app/experienceDefinition.ts, packages/astraeus/src/app/liveLook.ts, packages/astraeus/src/app/look.ts, packages/astraeus/src/app/renderCoordinates.ts, packages/astraeus/src/app/sceneFrame.ts, packages/astraeus/src/app/scenePicking.ts, packages/astraeus/tests/fixedPoints.test.ts, packages/astraeus/tests/fixedPointsCards.test.ts, packages/astraeus/tests/fixedPointsSizes.test.ts, packages/astraeus/tests/fixedPointsTwinkle.test.ts, packages/astraeus/tests/groupSetSelection.test.ts, packages/astraeus/tests/helpers/viewerPresentation.ts, packages/astraeus/tests/hostLabelsTap.test.ts, packages/astraeus/tests/inputChecks.test.ts, packages/astraeus/tests/look.test.ts, packages/astraeus/tests/sceneFrame.test.ts, packages/astraeus/tests/scenePicking.test.ts, tools/owner-preview.mjs, .savepoint/Design.md]
  dependencies: []
issues: []
supersedes: null
---

# C-230: O-104 Full Objective Check

Fresh session (check-o104-20261205); it did not plan, build, coordinate or repair any O-104 work. Full mode. Scope: `git diff bdd3a9c2..HEAD` (bdd3a9c2 = O-104 planned on top of the O-103 work checked CLEAR as C-229; HEAD 5e10b9fa; 83 files including records). Out of scope: the uncommitted T-388 (O-086) change, untracked `docs/evidence/*` and `docs/research/`, and I-216 (later follow-up). During this Check a one-paragraph owner note was appended to T-481's Drift Notes in the working tree ("lets hold off merge until we put it up on the public site"); it changes no code and no gate input, so the Check continued and records it under owner decisions.

**Result: CLEAR (technical).** Every O-104 Success Condition is proven on HEAD with independent probes, every gate in the lock passes, the one browser run (full tier) is green, I-213 and I-217 are verified, and the official health snapshot does not block clearance. No Issue opened.

This Check closes no Task and records no owner acceptance. T-480 (`owner_validation.required`, owner look "love it" recorded at 3e2cbd98) may now record its acceptance against C-230. T-481 (`owner_validation.required`, stage build) still waits on the owner's merge go-ahead, which the owner has deferred until I-216.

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
- [x] Re-check After Remediation (not applicable: first Check of O-104; I-213/I-217 repairs verified against their Proof Needed)
- [x] Verify File Reality
- [x] Verify Evidence And Gates
- [x] Collect Code Health Evidence
- [x] Complete The Issues Pass
- [x] Summarize Materiality
- [x] Review Code Style

## Scope lock

1. **Criteria and rules:** O-104 Success Conditions 1–7; T-477..T-481 Done When; I-213 and I-217 Proof Needed; guardrails ARCH-01..06, API-01..07, CODE-01/02, TEST-01..04, STYLE-07/10 (Objective list). Release gates: `quality_gates` (typecheck, lint, `npm test`, build), `check:pack`, `check:node-consumer`, `check:engine-alone`, `measure:example`, `check:public-build`, `check:browser` once.
2. **Changed files and public entry points:** the files in `reviewed.files`. Public: `Scene.addFixedPoints` (`FixedPointsInput`, `FixedPointInput`), `Scene.setLook` / `ViewerHandle.setLook` / `ViewerHandle.look` (`LookInput.pointMaxPx/pointMinPx`, `LookRead`), page address `pointmax`/`pointmin`, Developer drawer sliders, `SceneError` `bad-fixed-points`; every `src/api` call whose checks moved to `inputChecks.ts` (`setAbout`, `addActivity`, `addBodySet`, `addBody`, `addLabels`, `setMoonPanel`, `setPicker`, `addPlaces`, `addSkyFigures`).
3. **Relied-on orchestration:** frame stages 5c `placeFixedPoints` → stage 8 `readDrawInputs`/`shouldDrawFrame`; look table precedence (`resolveLook`, `applyLook`, `lookReadOf`); `FixedPointsView` lazy chunk; public build → `engine-share.json` → `load-budget.mjs`; packed example → engine budget.
4. **Matrix axes:** below; not-applicable cells give reasons.
5. **Admission boundary:** an Issue needs a named criterion/guardrail/gate violation reproducible through a supported public path, introduced or touched by O-104, with credible consequence. Owner-approved caps (engine 1,855,000 / 532,100; apiReference 48,500 gzip) and the owner-approved unitless `sizeScale` and `index` are not findings in themselves.

## Coverage matrix

| Row (criterion) | Cells | Evidence | Result |
|---|---|---|---|
| SC1 shared checks: one definition each | grep `function isText\|const isText` etc. in `packages/astraeus/src` | only `src/api/inputChecks.ts` defines `isText`, `isTexts`, `isNumber`, `isPositive`, `isObject`, `isFacts`; ten modules import them | Pass |
| SC1 same errors and codes | per moved copy: old vs new predicate (diff read); null fact, empty label, non-string value, sparse array, non-finite numbers | each inline predicate replaced is logically identical (`fact?.label` / `fact.value` short-circuit preserved; `activity` boolean → type guard, same runtime); no throw site or message edited; `planLabels` limits and `isPlainObject` left alone as they differ; README error table and lock unchanged by T-477; `publicErrorContract`, `apiRules`, `inputChecks.test.ts` pass in `npm test` | Pass |
| SC1 before/after size measured | T-477 evidence | 1,854,551 / 531,744 → 1,853,685 / 531,624 recorded | Pass |
| SC2 lean input shape | `FixedPointsInput` vs SC2 list | `id, label, plane: "EQJ", center?, positionsKm, colors, sizesPx?/sizeWeights?, sizeScale?, picture?, blending?, flicker?, listed?, selectable?, provenance` (blending also accepts `"normal"`, the default: harmless superset) | Pass |
| SC2 selectable card fields | `FixedPointInput extends Pick<BodySetMemberInput, "description"\|"facts"\|"knownLimitations"\|"provenance">` + `index, id, label, showLabel?`; `cardFault` shared | `fixedPointsCards.test.ts` (fixed point and body-set member cards equal from the same words; bad-card table across both calls); probe: bad facts, empty limitation, null point provenance → `bad-fixed-points` | Pass |
| SC2 not experimental; README/lock/CHANGELOG (API-01, API-07) | grep `experimental` in fixed-point code; README row vs lock | none; README row lists exactly the lock's fields (tested in `fixedPointsCards.test.ts` "lists every FixedPointsInput and FixedPointInput field"); lock regenerates (`apiSurface` green); CHANGELOG 0.14.0 entries for T-477/478/479 | Pass |
| SC2 leaf imports | `FixedPointsView.ts` imports `TRACK_LAYER`, `eqjToRenderVector` from leaf `renderCoordinates.ts`; `TrackedBodyView` re-exports | measured −22 / −24 B (T-478); FixedPointsView remains a lazy, on-demand chunk (`measure:example` lists it on-demand) | Pass |
| SC2 arrays copied once | `scene.addFixedPoints` no longer `frozenCopy`s; plan copies number lists into typed arrays, `frozenCopy`s the rest; view uses the layer arrays directly | probe: host mutates weights, a fact value and a point label after the call → layer and card unchanged | Pass |
| SC2 rename | `PickFrame.pointSets` | 4 test fixtures changed key only (diff read) | Pass |
| SC3 per-point form | `sizeWeights` (0..1) or `sizesPx` (exactly one), recorded in T-479 Drift Note 1 with reason | probe: weights exactly 0 and 1 accepted; Float32Array accepted; NaN, 1.0000001, too many, px 0 → `bad-fixed-points`; T-479 table covers neither/both/<0/>1/text/too few | Pass |
| SC3 looks in the one table, precedence, API-06 | `LOOK_FIELDS` `pointmax`/`pointmin` 0..32; `apiSettings.allowlist.json` maps both | `look.test.ts` CASES (default, setLook, address over setLook); probe: `setLook` 33, −0.01, NaN → `bad-look`; 32 and 0 accepted; `apiRules` settings mapping green | Pass |
| SC3 live without rebuild (ARCH-03) | made-up set; controls change → next frame | `fixedPointsSizes.test.ts`; independent probe: idle twinkling weighted set, controls set to 20/4 → that frame draws, radius 3 → 10 px on the same view object, scene returns to ≤ 13 frames/s; px set unaffected (T-479 test) | Pass |
| SC3 drawer slider and address | `DeveloperDrawer.tsx` sliders (shown when the scene has fixed points), App state publish, address via look table | code read; browser: drawer sliders not driven by a browser step (owner look at T-480 covered the demo's mapped sliders) | Pass (node + owner look) |
| SC4 twinkle idles | still flicker set; two sets with different periods; moving camera; no flicker; reduced motion | `fixedPointsTwinkle.test.ts` (60 → 12 frames/s, moving 60, none 0, reduced motion 0); probe: two twinkling weighted sets (periods 1.7 s and 5 s, one with `sizeScale`) idle at 12 frames/s; weighted set without flicker stops (0 in 300 frames) | Pass |
| SC4 recorded | T-478 Drift Notes + Design "A lighter frame loop" | candidates measured and choice recorded | Pass |
| SC5 Hyades on main in C | `hyadesScene.ts`, `main.tsx`, demo tests | variant/bench/scale code, tests and `capture-bench.mjs` gone (file check + grep: only `font-variant-numeric` remains); Main/All, Fly to core/Earth, Sizes, Moon, Earth marker, six cards kept (`hyadesBar`, `hyadesScene`, `hyadesSizesAndEarth`, `hyadesGlow` tests); 6/1 defaults; evidence folders `hyades-bench-20261204T094459Z`, `hyades-scale-20261204T085700Z` kept; `BENCH.md` reduced to a note naming 18089aef | Pass |
| SC5 local-only, public build unchanged | `SYNTHETIC` under `__PUBLIC_BUILD__`; type-only import of `PointSizes` | `check:public-build` green incl. public-addresses leak check | Pass |
| SC6 size on main | `ENGINE_LIMIT` 1,855,000 / 532,100 with quote; pin in `publicBuild.test.ts`; branch-only notes removed (engine-budget.mjs, CHANGELOG, Design) | `check:pack`: 1,854,690 raw / 531,993 gzip within limit; owner-approved | Pass |
| SC7 no regressions | all gates below | green | Pass |
| Existing-test edits (TEST-01..03) | engine tests | `fixedPoints`, `scenePicking`, `groupSetSelection`, `hostLabelsTap`: key rename only; `sceneFrame` 5c: same setup, `wakes` → `steps`, one 1/12 s frame added and the planned no-draw at 16 ms (SC4 rule), plus a new assertion that wakes are untouched; `look.test.ts`: two cases added; `viewerPresentation.ts` FAKE_LOOK gains the two required fields; `publicBuild.test.ts`: cap pin moved to the approved value, two I-217 assertions added. Demo tests: removed with removed features; kept tests rewritten from variants A/B/C to C only and px to weights, same behaviours asserted | Pass (no narrowed coverage of kept behaviour) |
| Design reconciliation | T-477..T-480 drift notes vs Design.md diff | codebase map (hyades), "A lighter frame loop" (twinkle), "Size budgets are split" (cap, apiReference 48,500, leaf import, I-217 runtime rule), "Core layers and demos" (Fixed points public, two size forms, `sizeScale`, `inputChecks.ts`, `cardFault`, `pointSets`; Hyades in C, centre.ts, removed tools), "Headless use and looks as settings" (point looks); T-480 drawer gap recorded as a known gap | Pass |
| I-217 rule | real build + independent probe | see I-217 section | Pass |

Not applicable: environment/output sinks (no CLI output in scope); text-width classes (no truncation logic changed); serialization round trips (no persisted form added; the address round trip is the look table's existing mechanism, covered by `look.test.ts`).

## Finite external-boundary matrix

| Boundary | Cells | Result |
|---|---|---|
| Browser runner (`check:browser`, full tier) | configured target = local dev server + scratch public build + packed examples; startup/reuse handled by runner; all 15 steps exit 0, 0 error lines | Pass |
| Public build (`check:public-build`) | scratch build with `ASTRAEUS_ENGINE_SHARE=1`; sidecar written; budget + leak checks pass; self-proofs (including runtimeChunk ok / runtimeLibraryChunk fails) pass | Pass |
| Packed tarballs (`check:pack`, `check:node-consumer`, `check:engine-alone`) | build from packs, consumer import in Node, engine alone | Pass |
| Network / timeouts / redirects | n/a: no network-facing code changed | n/a |

## Workflow and side-effect lock

| Order | Operation | Side effect | Failure owner / final state | Oracle |
|---|---|---|---|---|
| 1 | `addFixedPoints(input)` checks (id/label, plane, arrays, look, provenance, selectable, ids taken) | none until all pass | throws `bad-fixed-points` / `duplicate-id`; no id registered (ids added only after every check) | probes + `fixedPoints*.test.ts` |
| 2 | plan copy (typed arrays, frozen rest) | set stored | n/a | mutation probe |
| 3 | `prepare` → lazy `FixedPointsView` | view per viewer | existing O-103 path, browser two-viewers green | browser |
| 4 | frame 5c `place` (sizes from controls, rewrite, wobble step) → `state.steps` | uniform + positions written | n/a | twinkle/size probes |
| 5 | stage 8 `readDrawInputs` → draw or skip | frame drawn | n/a | frames-per-second probe |
| 6 | public build → `engine-share.json` (`runtime` field) → `load-budget.mjs` follow rule | evidence folder | unlisted chunk → page problem | real build + I-217 probe |

## Adversarial pass

- Bypass via another entry: `setLook` on the handle goes through the same look table (`bad-look` on out-of-range); the address goes through `resolveLook`. The drawer writes `controls` directly within 0..32 slider bounds.
- Transition: inverted looks (`pointMinPx` > `pointMaxPx`) are allowed and simply invert the scale (probe: weight 1 → 2 px when max 2 / min 8). Not prohibited by any criterion; observation only.
- Repeat/idle: a stepped frame does not restart the 30-frame idle grace (probe returns to 12/s after a change).
- Two sets step together (12/s, not 24/s) because each set's step clock starts with the scene.
- Non-finite: `sizeScale: Infinity` is accepted (see observations); NaN and ≤ 0 refused.

## I-213 verification (Proof Needed)

Public looks `pointMaxPx`/`pointMinPx` (weight 1 / weight 0), Developer drawer sliders, address `pointmax`/`pointmin` with the API-06 mapping test, applied live without rebuild, proven on made-up sets (ARCH-03), with owner-approved budget raises (apiReference 48,500; engine 1,855,000 / 532,100). All proven above. **Verified.**

## I-217 verification (Proof Needed)

- `npm run check:public-build` green on HEAD (`docs/evidence/public-build-20261204T222259Z`).
- Cause named in the repair entry (T-479's `POINT_PX_LIMIT` import moved `app/look.ts` into the shared React chunk; rolldown split its helpers into `rolldown-runtime-*.js`). Consistent with HEAD's `measure:example` output (first-open chunk now named `look-*.js`).
- General fix: `engine-share.json` records `runtime` bytes (`\0rolldown/`, `\0vite/` modules); `followEngineChunks` follows a runtime-only chunk on every page; no hash entry.
- Independent probe (`checkLoadBudget` on made-up builds, scratch script): runtime-only chunk → followed, page ok (3 files); runtime + 1 library byte → fails "imports … which the page set does not list"; runtime + 1 site byte → fails; runtime chunk importing a site chunk → fails on the site chunk; runtime chunk importing a library-only chunk → fails; table without `runtime` → fails; empty chunk (total 0) → fails. Built-in self-proofs `runtimeChunk` (ok) and `runtimeLibraryChunk` (fails) pass in `publicBuild.test.ts` and `public-build-assets.mjs`.
- Sizes before/after recorded in the repair entry (engine unchanged 1,854,690 / 531,993; api page 48,105 unchanged; components.html counts the runtime chunk).
**Verified.**

## Gates (HEAD 5e10b9fa, run 2026-12-04T22:20:30Z..22:29:54Z, one at a time)

| Command | Result |
|---|---|
| `npm run typecheck` | exit 0 |
| `npm run lint` (eslint + prettier) | exit 0; all files formatted |
| `npm test -- --reporter=default --reporter=junit --outputFile.junit=junit.xml` | exit 0; 377 files, 5,932 passed, 2 skipped |
| `npm run build` | exit 0 |
| `npm run check:pack` | pass; engine budget 1,854,690 B raw (limit 1,855,000), 531,993 B gzip (limit 532,100) |
| `npm run check:node-consumer` | pass; 13 tests |
| `npm run check:engine-alone` | pass; 293 files, 4,715 passed, 1 skipped |
| `npm run measure:example` | first-open total 1,854,690 raw / 531,993 gzip |
| `npm run check:public-build` | pass; `docs/evidence/public-build-20261204T222259Z` |
| `npm run check:browser` (full tier, once, as the coordinator asked; a superset of the policy's quick tier + `look-out` (shaders: `FixedPointsView` `onBeforeCompile`) + `two-viewers` (`AstraeusScene.tsx`) + packed examples (API lock change)) | pass; 15 steps exit 0, 0 error lines, 398 s of 450 s; `docs/evidence/browser-20261204T222316Z`. `orbit-lines` took 61 s against a 60 s soft limit (warning, not a failure; software rendering) |
| `git diff --check bdd3a9c2..HEAD` | clean |
| Checker probe `packages/astraeus/tests/zzCheckO104Probe.test.ts` (temporary, run after the gate's `npm test`, then removed from the tree) | 19/19 pass |

## Code Health

`savepoint health check O-104` → snapshot `sha256:8d122724ec754de808f5421ecad6bf3e32d8bd442c5f1909d65d9eeeba10af08` (created): "Code Health does not block clearance". complexity, duplication, dependency_vulnerabilities: no finding. coverage: stale (`test:full` is not part of an Objective Check by policy). tests (vitest-junit): stale — the snapshot judged the junit report stale although `npm test` wrote it at 22:21 this session (likely the working-tree change to T-481's record after that run); optional, non-blocking, and the gate result above stands on its own. Collection state is not a finding.

## Issues

None opened. No materiality actions are required.

## Owner decisions

- T-480: owner look recorded ("love it"); the owner may record acceptance with `accepted_check: C-230`.
- T-481: cap raise approved and in place; the merge to main is held by the owner until I-216 is built on this branch (owner note in T-481, uncommitted at the time of this Check). A merge done later after further code changes needs this Check's currency reassessed.
- Objective O-104 can close only after T-480 and T-481 are done by the owner.

## Observations (non-blocking)

1. `sizeScale: Infinity` (and `flicker.periodSeconds: Infinity`) pass the `fine()` range check in `api/fixedPoints.ts` (`fine(value, Number.MIN_VALUE)` has no finite test), while NaN and ≤ 0 are refused. Docs say "above 0", so it is not contrary to a stated rule; a host would have to pass Infinity deliberately. The shared `isPositive` (finite, > 0) would close it if wanted.
2. `pointMinPx` may exceed `pointMaxPx`; sizes then invert. Not prohibited; a host-facing note or clamp could be considered.
3. `LookRead.pointMaxPx`/`pointMinPx` carry no doc comment, unlike `LookInput`'s; the 6 / 1 defaults are literal in `pointPxOf` and repeated in the demo's `DEFAULT_POINT_SIZES` (STYLE-07, advisory).
4. The demo's Sizes sliders call `setLook`; if the page address also carries `pointmax`/`pointmin`, the address keeps precedence per the look table. Expected by design.
5. Fixed-point provenance (set and point) is checked only as an object, like body sets; unchanged from O-103.

## Code Style Review

- [x] STYLE-01 **One job per file** — `inputChecks.ts` new single-purpose module; `centre.ts` split out of the removed `scaleCheck.ts`.
- [x] STYLE-02 **One job per function**
- [x] STYLE-03 **Test branches**
- [x] STYLE-04 **Types document intent**
- [x] STYLE-05 **Build only what is needed**
- [x] STYLE-06 **Handle errors at boundaries**
- [ ] STYLE-07 **One source of truth** — point-size defaults 6 / 1 literal in `src/app/look.ts` `pointPxOf` and again in the demo's `sizeControls.ts` `DEFAULT_POINT_SIZES`; `fixedPoints.ts` keeps its own `fine()` beside the shared `isPositive`.
- [x] STYLE-08 **Comments explain why**
- [x] STYLE-09 **Content lives in data**
- [ ] STYLE-10 **Small diffs** — 83 files, +1,498 / −2,518, mostly the demo removals; engine changes per Task are proportionate.
