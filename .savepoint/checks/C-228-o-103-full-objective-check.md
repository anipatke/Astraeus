---
id: C-228
scope: {kind: objective, id: O-103}
result: NEEDS WORK
checked_by: {role: checker, session: check-o103-20261204}
executed_session: orchestrate-o103-20261204 (T-469..T-476 builders and coordinator)
checked_at: '2026-12-04T10:55:00Z'
health_snapshot: sha256:bd5c715b32b8beab26742fd6d7f3a1b3094b5992bab44c3f10e5a4bcb1cbc4c6
reviewed:
  base_commit: f53f8577
  head_commit: 0fb3166d
  files: [package-lock.json, packages/astraeus-demo-hyades/BENCH.md, packages/astraeus-demo-hyades/credits/hyades.md, packages/astraeus-demo-hyades/data/aldebaran.json, packages/astraeus-demo-hyades/data/hyades-hr24.json, packages/astraeus-demo-hyades/package.json, packages/astraeus-demo-hyades/src/bench.ts, packages/astraeus-demo-hyades/src/catalogue.ts, packages/astraeus-demo-hyades/src/experiences/hyades/benchPage.ts, packages/astraeus-demo-hyades/src/experiences/hyades/hyadesBar.ts, packages/astraeus-demo-hyades/src/experiences/hyades/hyadesScene.ts, packages/astraeus-demo-hyades/src/experiences/hyades/membership.ts, packages/astraeus-demo-hyades/src/experiences/hyades/moonToggle.ts, packages/astraeus-demo-hyades/src/experiences/hyades/scaleCheck.ts, packages/astraeus-demo-hyades/src/experiences/hyades/sizeControls.ts, packages/astraeus-demo-hyades/src/experiences/hyades/variantSwitch.ts, packages/astraeus-demo-hyades/src/starGlow.ts, packages/astraeus-demo-hyades/src/starGlowTextures.ts, packages/astraeus-demo-hyades/src/starMapping.ts, packages/astraeus-demo-hyades/src/stress.ts, packages/astraeus-demo-hyades/tests/hyadesBar.test.ts, packages/astraeus-demo-hyades/tests/hyadesBench.test.ts, packages/astraeus-demo-hyades/tests/hyadesData.test.ts, packages/astraeus-demo-hyades/tests/hyadesMoon.test.ts, packages/astraeus-demo-hyades/tests/hyadesScale.test.ts, packages/astraeus-demo-hyades/tests/hyadesScene.test.ts, packages/astraeus-demo-hyades/tests/hyadesSizesAndEarth.test.ts, packages/astraeus-demo-hyades/tests/hyadesVariants.test.ts, packages/astraeus-demo-hyades/tests/stress.test.ts, packages/astraeus-demo-hyades/tools/capture-bench.mjs, packages/astraeus-demo-hyades/tools/data/fetch-hyades.d.mts, packages/astraeus-demo-hyades/tools/data/fetch-hyades.mjs, packages/astraeus-site/package.json, packages/astraeus-site/src/main.tsx, packages/astraeus-site/tests/apiTypeLint.allowlist.json, packages/astraeus-site/tests/demoAbout.test.ts, packages/astraeus-site/tests/packageBoundaries.test.ts, packages/astraeus-site/tests/publicBuild.test.ts, packages/astraeus-site/tools/validate/engine-budget.mjs, packages/astraeus-site/tools/validate/public-build-assets.mjs, packages/astraeus/CHANGELOG.md, packages/astraeus/README.md, packages/astraeus/api-surface.lock.json, packages/astraeus/src/api/assembleScene.ts, packages/astraeus/src/api/errors.ts, packages/astraeus/src/api/fixedPoints.ts, packages/astraeus/src/api/index.ts, packages/astraeus/src/api/scene.ts, packages/astraeus/src/app/App.tsx, packages/astraeus/src/app/AstraeusScene.tsx, packages/astraeus/src/app/FixedPointsView.ts, packages/astraeus/src/app/experienceDefinition.ts, packages/astraeus/src/app/sceneContentsHooks.ts, packages/astraeus/src/app/sceneFrame.ts, packages/astraeus/src/app/sceneHooks.ts, packages/astraeus/src/app/sceneTargets.ts, packages/astraeus/tests/farPointsReach.test.ts, packages/astraeus/tests/fixedPoints.test.ts, packages/astraeus/tests/fixedPointsListed.test.ts, packages/astraeus/tests/sceneFrame.test.ts, packages/astraeus/tests/sceneInputCopies.test.ts, packages/astraeus/tests/viewDisposal.test.ts, tools/owner-preview.mjs, .savepoint/Design.md]
  dependencies: []
issues: [I-214, I-215]
unmet: [GATE-check-public-build, HEALTH-dependency-vulnerabilities]
supersedes: null
---

# C-228: O-103 Full Objective Check

Fresh session (check-o103-20261204); it did not plan, build, coordinate or repair O-103. Full mode. Diff `git diff main...HEAD` (main f53f8577, branch `o103-hyades-renderer-spike` at 0fb3166d; 80 files). Out of scope: the uncommitted T-388 (O-086) change, untracked `docs/evidence/*` and `docs/research/`. This Objective is a spike that ends at an owner review; nothing here decides the renderer.

**Result: NEEDS WORK.** The spike's substance holds: the layer, data, scene, variants, bench and scale check are proven by fresh gates, an independent probe harness and a regression browser run that covers the Sun, planet lighting, time controls, the belt and the meteor showers, all green. Two things block clearance:

1. **I-214**: `npm run check:public-build` fails on this branch and **passes on main**. The coordinator's observation that it also fails on a fresh worktree of main is **refuted**: in identical worktrees with linked dependencies, main f53f8577 passes and HEAD 0fb3166d fails, and bisection puts the start at 59aa6cbd (T-470, the engine's lazy `FixedPointsView` chunk). (A likely reason for the earlier result: a worktree whose `node_modules` is a symlink to the main checkout's resolves the workspace links `../packages/*` to the branch's packages.)
2. **I-215**: the official Code Health snapshot says "blocks clearance": 1 critical and 2 high advisories, in `cross-spawn` 7.0.6 and `ws` 8.22.0 (plus 2 medium in `minimatch` 10.2.6). These are pre-existing dev dependencies that O-103 did not change (its only lock change is the workspace entry); the advisories are newer than C-227's clean snapshot. Recorded because a blocking health verdict prevents `CLEAR` (check-full.md, Collect Code Health Evidence, step 4), not as an O-103 defect.

**This Check is preliminary for the Tasks awaiting owner decisions** (T-473, T-474, T-475, T-476; see Owner validation). It does not record any owner acceptance.

## Full Check Progress Checklist

- [x] Establish Scope
- [x] Freeze The Check Scope
- [x] Turn Acceptance Into Invariants
- [x] Build The Mandatory Coverage Matrix
- [x] Finite External-Boundary Matrix (the browser runner, its servers and scratch public build; the packed examples; the VizieR fetch tool by reading only. The owner's :5490 was left alone)
- [x] Workflow And Side-Effect Check Lock (scene build → `prepare` lazy import → per-viewer views → frame stages 2b/5c → dispose; the site's rebuild-with-carried-camera)
- [x] Matrix Completion Lock
- [x] Parallel Planning Advice (advisory; not a finding)
- [x] Perform The Adversarial Pass
- [x] Re-check After Remediation (n/a: first Check)
- [x] Verify File Reality
- [x] Verify Evidence And Gates
- [x] Collect Code Health Evidence
- [x] Complete The Issues Pass
- [x] Summarize Materiality
- [x] Review Code Style

## Scope lock

1. Criteria: O-103 Success Conditions 1-7 and G-029's Success Conditions and Boundaries, as amended by owner decisions quoted in the Task evidence (below); each Task's Done When (T-469..T-476); Guardrails ARCH-01..04, API-01..06, PROV-01/02, DATA-01, CODE-02, TEST-01..04, STYLE-*; release gates in `docs/agents/build.md` the diff calls for (`check:pack` with the engine cap, `measure:example`, `check:public-build`, `check:node-consumer`, `check:engine-alone` (a `package.json` and engine imports changed), `check:three-newest` (a shader patch and new three usage), API lock currency); browser steps per `docs/agents/browser-policy.md`.
2. Changed files: `reviewed.files`. Entry points: `Scene.addFixedPoints` (and `FixedPointsInput`, `FixedPointInput`, `SceneErrorCode` `bad-fixed-points`), `scene.check`/`mount`, the site entry `?experience=hyades` (`&variant`, `&members`, `&maxPx/&minPx`, `&moon`, `&scale`, `&bench`, `&cells`, `&pose`), `npm run preview:owner -- --lan`, the demo package's exports.
3. Relied-on runtime: `assembleScene` → definition → `prepare` (dynamic import of `FixedPointsView`); `useFixedPointViews` per viewer; `runFrame` stages 2b `syncFixedPoints` and 5c `placeFixedPoints`; `pickCandidatesOf`; `sceneTargets`; `pathCover`/`cover` (I-114); rolldown/Vite chunking of the public site and packed example.
4. Axes: below. Not applicable: text classes (no width/truncation rule added), CLI sinks (no CLI except `--lan`, read), serialization beyond the snapshot JSON.
5. Admission: supported paths (the public scene API, the site's local entry, the public build, release gates) that O-103 introduced or touched.

### Owner decisions that changed scope (each backed by a quote in the Task evidence)

| Change | Quote / record | Verified |
|---|---|---|
| Engine first-download cap raised to 1,854,800 / 531,820 on this branch only | T-470: "Raise the limit on this branch only"; `engine-budget.mjs` comment | Yes; `check:pack` 1,854,551 / 531,744 within it |
| `index` unitless allowlist entry | T-470: "Approve 'index' (Recommended)"; allowlist `approved.by: owner` | Yes |
| Eye-like brightness built, then reverted | T-473: "The earlier, brighter look" | Yes; no `closeUp` in engine (grep) |
| Main cluster (459 within 9 pc) by default, 927 as toggle; C capped at floor(5%) of shown (22 / 42) | T-473: "Main cluster, all 927 as toggle (Recommended)" | Yes; independent recount below |
| Live size sliders; defaults 6 / 1 px | T-473: "Add a live size slider (Recommended)", "I think for this demo 6px and 1px looks good" | Yes |
| A/B/C removed from the bar (C default, A/B by address); Fly to core / Earth; Sizes button | T-473: "but lets remove A /B /C from the header C is the design we want …" | Yes |
| Earth marker | T-473: "earth needs a label lol", "can we give it a bright blue / green colour zoomed out?" | Yes |
| Moon-size toggle, Earth view only | T-473: "the moon is a great reference size, but from the earth view only" | Yes |
| T-476 scale check added; owner-requested screenshots (exception to the no-screenshot rule for checks) | T-476 Why: owner request quoted 2026-12-04 | Yes; captures sit outside `tools/validate` |
| Step checks waived | each Task's `check_waiver` ("orchestrate O103") | Yes (TEST-04) |

## Coverage matrix

| Row | Cells | Evidence | Result |
|---|---|---|---|
| SC1 layer: per-point position/colour/size, picture, additive, flicker, tap → card, listed | normal; each option on/off | `fixedPoints.test.ts` (27), `fixedPointsListed.test.ts`, green in the full run | Pass |
| SC1 input validation (API-04/05) | empty, non-multiple-of-3, NaN, Infinity, string, colour <0 / >1, size 0 / <0, short colours, wrong plane, empty id, empty picture, bad blending, flicker 2 / period 0, `listed` string, index out of range / -1 / 0.5, point id = set id, selectable not a list, no provenance; id clash with a body; unknown centre; boundary colour 0/1 and 1 point; caller mutation after the call | Independent harness (below): 23 bad rows throw `bad-fixed-points` at the call; clash → `duplicate-id`; unknown centre → `bad-fixed-points` at build; boundaries build; mutation does not reach the plan | Pass |
| SC1 ARCH-01 vocabulary | engine diff | `git diff main...HEAD -- packages/astraeus/src` added lines: no star/orbit/meteor/catalogue/cluster/Gaia/parallax word (only the pre-existing `useSkyStars` import name) | Pass |
| SC1 ARCH-03 | made-up configuration | `fixedPoints.test.ts`, `fixedPointsListed.test.ts`, `farPointsReach.test.ts` use made-up clouds | Pass |
| SC1 experimental marking | JSDoc, lock, CHANGELOG, README | `@experimental` on `addFixedPoints`; CHANGELOG "0.14.0 (proposed; branch … only, not for main)" "Added (experimental)"; README only the generated error row; `node tools/api-surface.mjs` regenerated the lock byte-identical | Pass |
| SC1 API-03 | two viewers | `useFixedPointViews` per viewer; `fixedPoints.test.ts` two-viewer case; browser `two-viewers` step green; `viewDisposal` row | Pass |
| SC1 CODE-02 | per-frame work | stages 2b/5c in `runFrame`; `sceneFrame.test.ts` cases | Pass |
| SC2 no regressions (named tests) | groups ×8, PointsView ×5, body sets ×2, sky ×3, logDepth, sceneTargets, lookOut | none in the diff (`git diff --name-only`); all green in `npm test` | Pass |
| SC2 browser regression: Sun, planet lighting, time controls, belt, showers | smoke (every public page and demo view, incl. Sun, planets, showers), planets-phone, smoke-public-showers, meteor-shower (play, seek, panel), orbit-lines (made-up belt, time playing), look-out, two-viewers, hello-scene (time set and movable), hello-planets (Sun to Mars, sliders) | one run, all exit 0, error-lines 0 | Pass |
| SC2 Sun / lighting / time code untouched | engine diff file list | no Sun, lighting, timeline or time-control file in the diff; existing-path edits are additive (read) | Pass |
| SC3 data | 927 rows, ids unique, `inrt` 386, max parallax error 6.1% (<10%), distances 27.6-112.0 pc | independent Python recount of `hyades-hr24.json` | Pass |
| SC3 provenance and reuse terms | credits, JSON provenance | `credits/hyades.md` (source, epoch, units, frame, membership, depth rule, CDS/VizieR and Gaia terms); snapshot `sourceType: measured`; stress `illustrative` (harness) | Pass |
| SC3 Aldebaran | Hipparcos, `member: false`, out of counts | `aldebaran.json`; harness: Aldebaran only in its own one-point sets, never in the 927/459 base set, never in C's rich count; `buildHyadesScene` refuses a member-flagged record | Pass |
| SC3 real vs synthetic apart | separate modules, labelled | `stress.ts` separate; bench stress cells are their own minimal scene | Pass |
| SC3 / Goal: data and credits out of engine bundle | packed engine, first download | `check:pack` (engine pack contents) and `measure:example` first-open chunk list: no Hyades file; only `FixedPointsView` (on demand) | Pass |
| SC3 / SC4 / Goal: out of the public build | public build | `check:public-build` synthetic check: `ok`, no `hyades` entry key matched (key added to `SYNTHETIC_KEYS`); `startHyadesBench` and the SYNTHETIC map are `__PUBLIC_BUILD__`-gated (read). `packageCredits` listing `credits/hyades.md` is a repo inventory, not build content (`package-credits.mjs` read) | Pass |
| Release gate `check:public-build` | branch vs main | **branch FAILS** (components.html page set: `assets/api-*.js imports … jsx-runtime-*.js / address-*.js, which the page set does not list`); main passes; first bad commit 59aa6cbd | **Issue I-214** |
| SC4 scene | Earth view, frozen J2016.0, sky off, cards for γ, δ¹, ε, θ¹, θ² Tau and Aldebaran | `hyadesScene.test.ts`; harness `scene.check()` for A/B/C | Pass |
| SC5 C ceiling | A/B/C × main/all | harness: base counts 459 / 927; C rich distinct stars 22 (= floor(5%×459)) and 42 (≤ 46); A no glow sets; B ≤ 8 sets (batched); "all" C rich set equals the G ≤ 6 members by an independent magnitude oracle; stress ceiling and ceiling+1 in `hyadesVariants.test.ts` | Pass |
| SC5 switch keeps camera | membership toggle, size release (variant by address) | `hyadesVariants.test.ts` carried-pose cases; reshaped by the owner's bar decision | Pass (by owner decision) |
| SC6 bench | path deterministic; 22 cells; owner tables | `hyadesBench.test.ts`; T-474 records the owner's desktop and phone tables (all cells at refresh cap, 10k stretch included) | Pass; owner validation pending |
| SC6 captures | `docs/evidence/hyades-bench-20261204T094459Z/`, `hyades-scale-20261204T085700Z/` | exist with `capture.json` / log | Pass |
| SC7 review artifact | link recorded in T-475 | https://claude.ai/artifact/7LJfERy2SBF6uz8msFSMuZ recorded; content not re-read by this Check (owner's own review) | Pass (record) |
| Design reconciliation | Drift Notes T-469..T-476 | T-475 table accounts for every note; Design.md diff has the experimental, branch-only paragraphs and the codebase-map row | Pass |
| No push/merge/publish | | branch has no upstream; no remote branch for it; package versions unchanged | Pass |

## Independent probe harness

`packages/astraeus-demo-hyades/tests/zzCheckO103.test.ts`, written by this session, run once with `npx vitest run` (35 passed, 4.6 s), then removed from the tree (copy kept in the session scratchpad only). It captures the sets through a spy on the public `Scene.addFixedPoints`, places the 927 with its own trig (1000/parallax pc × 3.0856775814913673e13 km), matches every base point to one oracle star, counts glow-set stars by position, and drives the 23-row bad-input table above against the engine.

## Workflow and side effects

| Order | Operation | Side effect | Failure | Oracle |
|---|---|---|---|---|
| 1 | `addFixedPoints` | frozen copy, ids reserved | throws at the call (harness) | harness |
| 2 | build (`assembleScene`) | layers about a held centre; objects, cover | unknown centre throws `bad-fixed-points` | harness |
| 3 | `prepare` | dynamic import of the view chunk, makers filled once | import failure rejects mount (same as other lazy chunks) | read |
| 4 | per-viewer views | geometry, material, texture | disposed on scene change (`viewDisposal` row; `two-viewers` step) | test + browser |
| 5 | frame 2b/5c | origin rewrite, wobble, screen points; wakes | none | `sceneFrame.test.ts` |
| 6 | site switch | address rewrite + rebuild with carried pose | none persistent | tests |

## Adversarial notes

- A scene without fixed points: `fixedPoints.cover` returns the paths' cover unchanged, no `fixedPoints` key in the definition, no import of the chunk; the existing paths see no change. Confirmed by reading and by the unchanged named tests.
- `FixedPointsView.dispose` frees the material map: `dotMaterial` makes a new disc per material, so no shared texture is freed.
- The B variant stays batched however many stars (harness: ≤ 8 sets for 927; test for 1k vs 10k).
- Aldebaran's own glow sets are outside C's ceiling, by the owner's "excluded from counts" rule (T-473 deviation 8); counting it would still be 23 ≤ floor(5% × 460).

## Gates (this session, UTC)

| Gate | Time | Result |
|---|---|---|
| `git diff --check main...HEAD` | 10:46 | clean |
| `npm run lint` | 10:45 | pass, 14 s |
| `npm run typecheck` | 10:45 | pass, 12 s |
| `npm run build` | 10:45 | pass, 4 s |
| `npm test` (junit) | 10:45 | pass, 43 s: 375 files, 5940 passed, 2 skipped |
| `npm run check:pack` | 10:46 | pass, 23 s; engine 1,854,551 B raw / 531,744 B gzip (branch limits 1,854,800 / 531,820) |
| `npm run measure:example` | 10:46 | first-open 1,854,551 / 531,744; `FixedPointsView` 3,362 / 1,640 on demand |
| `npm run check:public-build` | 10:46 | **FAILED** (`docs/evidence/public-build-20261204T104638Z`); main worktree passes (10:48); HEAD worktree fails (10:48); 02bd654e passes, 59aa6cbd fails |
| `npm run check:node-consumer` | 10:46 | pass, 6 s |
| `npm run check:engine-alone` | 10:46 | pass, 40 s |
| `npm run check:three-newest` | 10:47 | pass, 50 s |
| API lock | 10:47 | `node tools/api-surface.mjs` rewrote the lock byte-identical |
| `npm run check:browser -- --tier quick --step look-out --step two-viewers --step meteor-shower --step orbit-lines` | 10:49:14-10:53:55 | exit 0, 11 steps, 281 s (limit 385 s), error-lines 0: smoke 45 s, orbit-lines 59 s, smoke-public-showers 5 s, planets-phone 8 s, meteor-shower 20 s, look-out 71 s, two-viewers 7 s, hello-scene 12 s, hello-react 6 s, hello-planets 3 s, hello-sky 19 s. Evidence `docs/evidence/browser-quick-20261204T104914Z` |
| `savepoint health check O-103` | 10:53:58 | snapshot above, "blocks clearance" (I-215) |

How the browser steps were chosen (checker, from the diff): quick tier; `look-out` because `FixedPointsView.ts` uses `onBeforeCompile` (Shaders); `two-viewers` because `AstraeusScene.tsx`, `sceneHooks.ts`, `sceneContentsHooks.ts` and a new view class with `dispose` changed; `meteor-shower` and `orbit-lines` on the owner's ask for showers and belt regression evidence (their own paths are not touched); packed examples kept because `api/index.ts` and `api-surface.lock.json` changed. Not added: `views`, `group-labels`, `synthetic-journey`, `catalogue` (none of their paths touched).

## Code Health

Snapshot `sha256:bd5c715b32b8beab26742fd6d7f3a1b3094b5992bab44c3f10e5a4bcb1cbc4c6`: **blocks clearance** on dependency vulnerabilities (1 critical, 2 high, 2 medium: `cross-spawn` 7.0.6 GHSA-ghv9-86vm-4v8m and GHSA-m6qr-m48x-3xhh, `ws` 8.22.0 GHSA-37g9-w4hg-h9qr, `minimatch` 10.2.6 GHSA-c859-jr93-m5j4 and GHSA-g3hv-75wg-m249), recorded as I-215. Complexity and duplication: no finding. Coverage and the junit report are stale: a collection note, not a finding (coverage refreshes at release; this session ran a probe vitest after the junit run).

## Issues

| Issue | Likelihood | Impact | Materiality | Recommendation |
|---|---|---|---|---|
| I-214 `check:public-build` fails on the branch (components.html page set misses chunks the lazy layer split out) | High: every run of the gate on this branch | Medium: a release gate is red; the published components page's load budget is unmeasured; the branch is unmergeable as is | Medium | Fix now if the branch may be adopted: list the new chunks in the components page set (or keep the engine split stable) and prove with `check:public-build`; or defer with the renderer decision by explicit owner choice, since the branch is not merged |
| I-215 Dependency advisories in `cross-spawn`, `ws`, `minimatch` (pre-existing, not from O-103) | Low: dev tooling; the `cross-spawn` advisories are Windows batch-file spawning | Medium: critical/high CVSS on tools that run gates | Low for O-103 | Combine into a narrow dependency-bump fix on main (or an owner `accepted` resolution); not O-103 work |

`unmet`: GATE-check-public-build (I-214), HEALTH-dependency-vulnerabilities (I-215).

## Owner validation still needed (this Check is preliminary for these)

- **T-473** (`owner_validation.required`): the owner's look approval "love it" (2026-12-04T09:35Z) is recorded in prose; the coordinator may record it as `owner_validation.accepted_check: C-228` scoped to the look, since it does not touch I-214 or I-215.
- **T-474**: the owner's desktop and phone tables are recorded; the owner's acceptance of them can reference C-228.
- **T-475**: the owner reads the review artifact and decides A, B, C or neither. Not made.
- **T-476**: the owner's look at the scale check and verdict is pending.
- No prior owner acceptance or structured exception on O-103 to carry forward (first Check). The cap raise, `index` allowlist and the scope changes above are owner decisions recorded in the Task files, not structured exceptions.

## Observations (non-blocking)

1. T-474's and T-475's evidence say `check:public-build` fails on main too; that is refuted above. The Task text should be corrected when I-214 is repaired.
2. The Objective's Success Condition 5 still reads "Hyades C is exactly the G ≤ 6 set (42)"; the owner's main-cluster decision makes the default 22 of 34. The decision is in T-473, not in the Objective's Decisions section.
3. `check:pack`'s engine margin on the branch is 249 B raw / 76 B gzip; any further engine change on this branch will need another owner decision.
4. The Aldebaran Gaia conversion coefficients were never compared with the printed table (T-472 limitation); display only.
5. `FixedPointsView` copies `TRACK_LAYER` and the EQJ swap for size (STYLE-07, recorded in T-470 and Design).
6. Bench frame times sit at the refresh cap on both devices, so they do not rank the variants; GPU time was not measured (recorded in T-474).

## Code Style Review

- [x] STYLE-01 **One job per file**
- [x] STYLE-02 **One job per function**
- [x] STYLE-03 **Test branches**
- [x] STYLE-04 **Types document intent**
- [x] STYLE-05 **Build only what is needed**
- [x] STYLE-06 **Handle errors at boundaries**
- [ ] STYLE-07 **One source of truth**: `FixedPointsView.ts` repeats `TRACK_LAYER` (3) and the EQJ→render swap (deliberate, for size; T-470).
- [x] STYLE-08 **Comments explain why**
- [x] STYLE-09 **Content lives in data**
- [ ] STYLE-10 **Small diffs**: 80 files, +7,552 lines in one Objective (a spike with a demo package; expected, advisory).
