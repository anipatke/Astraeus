---
id: C-229
scope: {kind: objective, id: O-103}
result: CLEAR
checked_by: {role: checker, session: recheck-o103-20261204}
executed_session: orchestrate-o103-20261204 (T-469..T-476 builders and coordinator); repair-o103-20261204 (repair 8361ff66)
checked_at: '2026-12-04T11:25:00Z'
health_snapshot: sha256:adb25c63398e9df22c359275b6a46b4ff4eb96daa24823bec32a325bb87b23e0
reviewed:
  base_commit: f53f8577
  head_commit: 8361ff66
  files: [package-lock.json, package.json, packages/astraeus-demo-hyades/BENCH.md, packages/astraeus-demo-hyades/credits/hyades.md, packages/astraeus-demo-hyades/data/aldebaran.json, packages/astraeus-demo-hyades/data/hyades-hr24.json, packages/astraeus-demo-hyades/package.json, packages/astraeus-demo-hyades/src/bench.ts, packages/astraeus-demo-hyades/src/catalogue.ts, packages/astraeus-demo-hyades/src/experiences/hyades/benchPage.ts, packages/astraeus-demo-hyades/src/experiences/hyades/hyadesBar.ts, packages/astraeus-demo-hyades/src/experiences/hyades/hyadesScene.ts, packages/astraeus-demo-hyades/src/experiences/hyades/membership.ts, packages/astraeus-demo-hyades/src/experiences/hyades/moonToggle.ts, packages/astraeus-demo-hyades/src/experiences/hyades/scaleCheck.ts, packages/astraeus-demo-hyades/src/experiences/hyades/sizeControls.ts, packages/astraeus-demo-hyades/src/experiences/hyades/variantSwitch.ts, packages/astraeus-demo-hyades/src/starGlow.ts, packages/astraeus-demo-hyades/src/starGlowTextures.ts, packages/astraeus-demo-hyades/src/starMapping.ts, packages/astraeus-demo-hyades/src/stress.ts, packages/astraeus-demo-hyades/tests/hyadesBar.test.ts, packages/astraeus-demo-hyades/tests/hyadesBench.test.ts, packages/astraeus-demo-hyades/tests/hyadesData.test.ts, packages/astraeus-demo-hyades/tests/hyadesMoon.test.ts, packages/astraeus-demo-hyades/tests/hyadesScale.test.ts, packages/astraeus-demo-hyades/tests/hyadesScene.test.ts, packages/astraeus-demo-hyades/tests/hyadesSizesAndEarth.test.ts, packages/astraeus-demo-hyades/tests/hyadesVariants.test.ts, packages/astraeus-demo-hyades/tests/stress.test.ts, packages/astraeus-demo-hyades/tools/capture-bench.mjs, packages/astraeus-demo-hyades/tools/data/fetch-hyades.d.mts, packages/astraeus-demo-hyades/tools/data/fetch-hyades.mjs, packages/astraeus-site/package.json, packages/astraeus-site/src/main.tsx, packages/astraeus-site/tests/apiTypeLint.allowlist.json, packages/astraeus-site/tests/demoAbout.test.ts, packages/astraeus-site/tests/packageBoundaries.test.ts, packages/astraeus-site/tests/publicBuild.test.ts, packages/astraeus-site/tools/validate/engine-budget.mjs, packages/astraeus-site/tools/validate/load-budget.d.mts, packages/astraeus-site/tools/validate/load-budget.mjs, packages/astraeus-site/tools/validate/public-build-assets.mjs, packages/astraeus-site/vite.config.ts, packages/astraeus/CHANGELOG.md, packages/astraeus/README.md, packages/astraeus/api-surface.lock.json, packages/astraeus/src/api/assembleScene.ts, packages/astraeus/src/api/errors.ts, packages/astraeus/src/api/fixedPoints.ts, packages/astraeus/src/api/index.ts, packages/astraeus/src/api/scene.ts, packages/astraeus/src/app/App.tsx, packages/astraeus/src/app/AstraeusScene.tsx, packages/astraeus/src/app/FixedPointsView.ts, packages/astraeus/src/app/experienceDefinition.ts, packages/astraeus/src/app/sceneContentsHooks.ts, packages/astraeus/src/app/sceneFrame.ts, packages/astraeus/src/app/sceneHooks.ts, packages/astraeus/src/app/sceneTargets.ts, packages/astraeus/tests/farPointsReach.test.ts, packages/astraeus/tests/fixedPoints.test.ts, packages/astraeus/tests/fixedPointsListed.test.ts, packages/astraeus/tests/sceneFrame.test.ts, packages/astraeus/tests/sceneInputCopies.test.ts, packages/astraeus/tests/viewDisposal.test.ts, tools/owner-preview.mjs, .savepoint/Design.md]
  dependencies: [cross-spawn 7.0.6 -> 7.1.2 (root override ^7.1.2), minimatch 10.2.6 -> 11.0.10 (root override ^11.0.8; adds @isaacs/nonrecursive-glob-match 1.1.0), ws 8.22.0 -> 8.23.1]
issues: []
supersedes: C-228
---

# C-229: O-103 Full Objective recheck

Fresh session (recheck-o103-20261204); it did not plan, build, coordinate or repair O-103, and it is not C-228's checker. Full mode, recheck under C-228's frozen scope lock (O-103 Success Conditions 1-7, G-029, T-469..T-476 Done When, the guardrails and release gates C-228 lists), plus the repair commit 8361ff66 and the two Issues it addresses. Diff `git diff main...HEAD` (main f53f8577, HEAD 8361ff66, 88 files including records). Out of scope as before: the uncommitted T-388 (O-086) change, untracked `docs/evidence/*` and `docs/research/`.

**Result: CLEAR (technical).** Both C-228 Issues are proven repaired with fresh evidence, every gate in the frozen lock passes on HEAD, the regression browser run is green, and the official health snapshot does not block clearance. No new Issue.

**Preliminary for the Tasks awaiting owner decisions** (T-473, T-474, T-475, T-476, all `owner_validation.required: true`; see Owner validation). This Check records no owner acceptance and closes no Task.

## Closure map of prior Issues

| Issue | State | Proof |
|---|---|---|
| I-214 `check:public-build` fails on the branch | **Closed, verified** | `npm run check:public-build` exit 0 on HEAD (`docs/evidence/public-build-20261204T111004Z`): `loadBudget.ok: true`, components.html 14 files, own 1,327,108 B raw / 364,302 B gzip within the unchanged 1,380,000 / 390,000; budget self-proof true. Page limits unchanged (`git diff main...HEAD` adds no limit). Independent probe below shows the two split chunks are now measured in the page's first load, and that the rule still fails on site/demo bytes. |
| I-215 Dependency advisories (cross-spawn, ws, minimatch) | **Closed, verified** | Owner decision "Fix them on this branch now" (I-215 history, commit 8361ff66) moves the fix from main to this branch. `npm audit`: found 0 vulnerabilities; installed cross-spawn 7.1.2, minimatch 11.0.10 (×3), ws 8.23.1; lock diff only those plus the workspace entry; health snapshot `sha256:adb25c63…` dependency_vulnerabilities "no finding", verdict "does not block clearance". Gates green after the change (lint, typecheck, build, test, engine-alone, three-newest, pack, node-consumer). |

## Full Check Progress Checklist

- [x] Establish Scope
- [x] Freeze The Check Scope (C-228's lock reused unchanged; no new axis)
- [x] Turn Acceptance Into Invariants
- [x] Build The Mandatory Coverage Matrix (C-228 cells re-run; repair rows added as remediation code paths)
- [x] Finite External-Boundary Matrix (browser runner and scratch public build as C-228; npm registry for audit and three-newest)
- [x] Workflow And Side-Effect Check Lock (public build → engine-share sidecar → load budget; Moon button press → setSwitch → onChange → record/fly)
- [x] Matrix Completion Lock
- [x] Parallel Planning Advice (advisory; not a finding)
- [x] Perform The Adversarial Pass
- [x] Re-check After Remediation
- [x] Verify File Reality
- [x] Verify Evidence And Gates
- [x] Collect Code Health Evidence
- [x] Complete The Issues Pass
- [x] Summarize Materiality
- [x] Review Code Style

## Admission ledger (recheck)

| Re-check item | Prior Issue / claim | Frozen cell | Allowed result |
|---|---|---|---|
| `check:public-build` on HEAD | I-214 | Release gate `check:public-build` (branch) | pass / Issue |
| Load-budget rule still rejects site/demo bytes and library-only chunks | I-214 repair claim | Same gate's self-proof (adjacent, named in I-214 Proof Needed: page set matches what a browser fetches, limits unchanged) | pass / Issue |
| Advisories gone, health not blocking | I-215 | Code Health verdict (check-full.md step 4) | pass / Issue |
| Dependency bump breaks nothing | I-215 repair | Full gates + engine-alone + three-newest (C-228 lock item 1) | pass / Issue |
| Moon text button | owner request (T-473) | SC4/SC5 Hyades scene and bar (T-473 Done When, owner bar decisions) | pass / observation |
| Browser regression: Sun, lighting, time, belt, showers | C-228 SC2 row | SC2 browser regression | pass / Issue |

## Coverage matrix (re-run)

All C-228 matrix rows were re-run against HEAD through the same gates; only rows whose result or evidence changed are detailed. Rows SC1 (layer, validation, ARCH-01/03, experimental marking, API-03, CODE-02), SC3 (data, provenance, Aldebaran, real vs synthetic), SC4, SC5, SC6, SC7 and Design reconciliation: the repair did not touch their code (repair diff limited to the Hyades bar/scene/moon files, site entry, load-budget tooling, vite config, package files and records); they stay green in `npm test` (5941 passed) and the API lock regenerates byte-identical.

| Row | Cells | Evidence | Result |
|---|---|---|---|
| Release gate `check:public-build` | HEAD | exit 0, 4 s; `public-build-20261204T111004Z` | Pass (I-214) |
| I-214: followed chunks are exactly engine+library | real public build (probe) | engine-share table: `address-*.js` {engine 92,514, library 39,971, total 132,485}, `jsx-runtime-*.js` {engine 10,056, library 1,136,116, total 1,146,172}, both followed; `api-*.js` is listed in the page set | Pass |
| I-214: page set covers what a browser fetches | components page `__vite__mapDeps` | the Run preload list names `jsx-runtime-*` and `address-*`; both now in the measured 14 files | Pass |
| I-214 negative: one site/demo byte in a followed chunk | probe: `library - 1` in each table entry | `address` → fails "imports … which the page set does not list"; `jsx-runtime` → fails likewise; `api` (listed) → passes (correct, listed files are measured whole) | Pass |
| I-214 negative: table without `library` (pre-repair shape) | probe | fails with the original two problems | Pass |
| I-214: library bytes counted as the page's own | `engineShareOf` read | subtracts only `engine/total` of each file; library bytes stay inside the page limit | Pass |
| I-214 self-proof cases | `publicBuild.test.ts`, `public-build-assets.mjs` | `engineLibraryChunk` ok; `libraryChunk`, `engineLibrarySiteChunk` fail; I-136 cases unchanged | Pass |
| I-215 advisories | `npm audit`, `npm ls` | 0 vulnerabilities; fixed versions installed | Pass |
| I-215 health | snapshot `adb25c63…` | dependency_vulnerabilities: no finding | Pass |
| Moon text button: press flips switch, Earth-only behaviour kept | independent probe (below) + `hyadesBar.test.ts`, `hyadesMoon.test.ts` | pass | Pass |
| Moon switch placement `developer` is a valid, settable place | `switches.ts` doc, `displaySwitches.test.ts` ("accepts the place developer"), `viewerLooks.setSwitch` checks only that the id is placed | Pass |
| Moon button only where the switch exists | `hyadesScene.ts` L347 (bar parts only when `scale === undefined`), `addAids` (switch only when `scale === undefined`), `main.tsx` wires `onMoonButton` only in that branch | Pass |
| SC2 browser regression | one run (below) | all 11 steps exit 0, error-lines 0 | Pass |
| SC3 / Goal: Hyades out of public build | `check:public-build` synthetic check | ok | Pass |

## Independent probes (this session)

1. **Load budget on a real public build**: `scratchpad/probe-build.mjs` (session scratchpad, outside the repo) built the public site with `buildPublicSite`, read `engine-share.json`, ran `checkLoadBudget` as is and with mutated tables (results in the matrix). Baseline matched the gate's numbers exactly.
2. **Moon button end to end over the host API**: a throwaway `packages/astraeus-demo-hyades/tests/zzRecheckO103.test.ts` (run once, 1 passed, then deleted; copy in the session scratchpad) wired `onFly`, `onMoonButton` and `onMoon` together on a fake viewer whose `setSwitch` fires `onChange` (as `viewerLink`/`viewerLooks` do, cause `host`). Sequence: press before ready does nothing; press at Earth turns the Moon on with no camera move; second press turns it off; Fly to core; press away from Earth turns it on and flies to `FLY_TARGETS.earth`; a pose on the way keeps it on; arrival at Earth then leaving turns it off; address record `[true, false, true, false]`; every listener removed on stop. Not an existing test repeated: the shipped tests check `onMoonButton` and `onMoon` separately.

## Gates (this session, UTC, HEAD 8361ff66)

| Gate | Time | Result |
|---|---|---|
| `git diff --check main...HEAD` | 11:08 | clean |
| `npm run lint` | 11:08 | pass, 13 s |
| `npm run typecheck` | 11:08 | pass, 12 s |
| `npm run build` | 11:09 | pass, 3 s |
| `npm test` (junit) | 11:09 | pass, 44 s: 375 files, 5941 passed, 2 skipped |
| `npm run check:public-build` | 11:10 | pass, 4 s (`docs/evidence/public-build-20261204T111004Z`) |
| `npm run check:pack` | 11:10 | pass, 22 s; engine 1,854,551 B raw / 531,744 B gzip (branch limits 1,854,800 / 531,820) |
| `npm run measure:example` | 11:10 | first-open 1,854,551 / 531,744; `FixedPointsView` 3,362 / 1,640 on demand |
| `npm run check:node-consumer` | 11:10 | pass, 7 s (13 tests) |
| `npm audit` | 11:11 | found 0 vulnerabilities |
| `npm run check:engine-alone` | 11:11 | pass, 38 s (4667 passed, 1 skipped) |
| `npm run check:three-newest` | 11:12 | pass, 43 s |
| API lock | 11:13 | `node tools/api-surface.mjs` rewrote the lock byte-identical |
| `npm run check:browser -- --tier quick --step look-out --step two-viewers --step meteor-shower --step orbit-lines` | 11:14:33-11:19:17 | exit 0, 11 steps, 283 s (limit 385 s), error-lines 0: smoke 49 s, orbit-lines 56 s, smoke-public-showers 5 s, planets-phone 12 s, meteor-shower 17 s, look-out 72 s, two-viewers 8 s, hello-scene 16 s, hello-react 3 s, hello-planets 3 s, hello-sky 22 s. Evidence `docs/evidence/browser-quick-20261204T111433Z` |
| `savepoint health check O-103` | 11:19:22 | snapshot `sha256:adb25c63398e9df22c359275b6a46b4ff4eb96daa24823bec32a325bb87b23e0`, "does not block clearance" |

Browser steps (checker, from the diff; same command as C-228 so every original cell re-runs): quick tier; `look-out` (Shaders: `FixedPointsView.ts` `onBeforeCompile`); `two-viewers` (`AstraeusScene.tsx`, `sceneHooks.ts`, `sceneContentsHooks.ts`, a new view class with `dispose`); `meteor-shower` and `orbit-lines` for the owner's showers and belt regression ask; packed examples kept (`api/index.ts`, `api-surface.lock.json`). The repair's own paths add no step: `load-budget.mjs`, `public-build-assets.mjs` and `vite.config.ts` are the public-build file checks (`check:public-build`, not browser steps; the vite config also builds the public scratch site the `smoke-public-showers` step loads), and `main.tsx`/Hyades files are covered by `smoke` (site entry) while the Hyades view itself is local-only and judged by the owner on :5490. Not added: `views`, `group-labels`, `synthetic-journey`, `catalogue`.

## Code Health

Snapshot `sha256:adb25c63398e9df22c359275b6a46b4ff4eb96daa24823bec32a325bb87b23e0`: **does not block clearance**. complexity, duplication, dependency_vulnerabilities: no finding. coverage and tests (junit): stale — a collection note, not a finding (coverage refreshes at release; the junit report was written by this session's `npm test` at 11:09 and then aged by the throwaway probe test file being added and removed).

## Owner decisions assessed

No owner acceptance or structured `exception` exists on O-103 (C-228 recorded none; no Task carries `owner_validation.accepted_check` or `exception`), so there is nothing to carry forward. The owner decisions recorded in Task prose (branch-only engine cap, `index` allowlist, scope changes in C-228's table) are unchanged by the repair: the engine cap and its numbers are untouched, and the repair adds the owner's "Fix them on this branch now" (I-215) and the Moon text-button request (T-473).

## Issues

None. No materiality actions are required.

## Owner validation still needed (this Check is preliminary for these)

- **T-473**: the owner's look approval ("love it", 2026-12-04T09:35Z) is in prose only; the owner should also look at the new Moon text button in the bar and phone menu on :5490 (built after that approval). The coordinator may record `owner_validation.accepted_check: C-229` once the owner confirms.
- **T-474**: owner acceptance of the recorded desktop and phone bench tables.
- **T-475**: the owner's decision on the review artifact (A, B, C or neither). Not made.
- **T-476**: the owner's look at the scale check and verdict.

## Observations (non-blocking)

1. The Moon text-button entry in T-473 says "owner request relayed by the coordinator after C-228" without a verbatim owner quote, unlike the other owner scope changes; the code comment paraphrases it. T-473's earlier line describing the toggle as `place: "top-bar"` is now superseded by that entry. Worth a quote when the owner validates T-473.
2. I-215's repair note says `npm ls --all` exits 0; on HEAD it exits 1. The only error is `typescript@7.0.2 … invalid: ">=4.8.4 <6.1.0" from @typescript-eslint/project-service`, the documented TypeScript 7 / typescript-eslint gap (`docs/agents/build.md`, Lint gate), not related to the three overridden packages.
3. The dependency fix lives only on this branch (owner's choice); main keeps the advisories until this branch merges or main gets the same overrides. The `cross-spawn` and `minimatch` overrides should be dropped once eslint/typescript-eslint ask for fixed ranges themselves.
4. The load-budget rule now follows any engine+library chunk; library growth in such a chunk still counts against the page's own limit, but a library pulled in only through an engine chunk no longer needs a page-set entry. Intended by the I-214 fix (extends I-136).
5. Carried from C-228: SC5 wording in the Objective vs the owner's main-cluster default (22 of 34); 249 B raw / 76 B gzip engine margin on the branch; Aldebaran Gaia coefficients not compared with the printed table; bench frame times at the refresh cap; `FixedPointsView` repeats `TRACK_LAYER` and the EQJ swap.

## Code Style Review

- [x] STYLE-01 **One job per file**
- [x] STYLE-02 **One job per function** (repair: `onPress` shared by `onFly` and `onMoonButton`)
- [x] STYLE-03 **Test branches** (repair: three new load-budget self-proof cases, a Moon button press/close/stop case)
- [x] STYLE-04 **Types document intent**
- [x] STYLE-05 **Build only what is needed**
- [x] STYLE-06 **Handle errors at boundaries**
- [ ] STYLE-07 **One source of truth**: `FixedPointsView.ts` repeats `TRACK_LAYER` (3) and the EQJ→render swap (deliberate, for size; T-470).
- [x] STYLE-08 **Comments explain why**
- [x] STYLE-09 **Content lives in data**
- [ ] STYLE-10 **Small diffs**: the Objective is 80+ files, +8,500 lines (a spike with a demo package; expected, advisory). The repair itself is 19 files, +179/-49.
