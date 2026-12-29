---
id: C-259
scope: {kind: objective, id: O-120}
result: NEEDS WORK
checked_by: {role: checker, session: check-o120-c259-20261229}
executed_session: check-o117-c254-20261229
checked_at: '2026-12-29T04:07:00Z'
health_snapshot: 'sha256:8606bbedbbfb2218a49bcee4d25353a4042612ce14cc684633ca3b0c715a45c4'
reviewed:
  base_commit: e47914f42599d459dee42cbf477f5f1df910c842
  head_commit: 8acdf276abe9991d3aa61fc37d172ca0c1515ed6
  files: [".savepoint/Design.md", ".savepoint/checks/C-258-o-120-full-objective-check.md", ".savepoint/health/config.json", ".savepoint/health/snapshots/2c82e6514ac7985d4834b3fe765c392985879b8c6935abbdced6373f4b686002.json", ".savepoint/issues/I-245-developer-drawer-reopen-test-failed-once-under-load.md", ".savepoint/objectives/O-120-complexity-measured-accurately-at-20/Objective.md", ".savepoint/objectives/O-120-complexity-measured-accurately-at-20/tasks/T-542-read-complexity-from-the-project-s-own-checker.md", ".savepoint/objectives/O-120-complexity-measured-accurately-at-20/tasks/T-543-review-the-twelve-functions-at-the-limit.md", ".savepoint/objectives/O-120-complexity-measured-accurately-at-20/tasks/T-544-try-the-stricter-limit-of-10-on-eight-input-checks.md", ".savepoint/objectives/O-120-complexity-measured-accurately-at-20/tasks/T-545-bring-the-rest-of-the-input-and-setup-code-to-10.md", ".savepoint/releases/G-041-code-health-five-out-of-five/Release.md", ".savepoint/router.md", ".savepoint/task-ids.yml", "docs/agents/build.md", "docs/evidence/browser-quick-20261229T034129Z/group-labels/results.json", "docs/evidence/browser-quick-20261229T034129Z/look-out/results.json", "docs/evidence/browser-quick-20261229T034129Z/meteor-shower/results.json", "docs/evidence/browser-quick-20261229T034129Z/orbit-lines/results.json", "docs/evidence/browser-quick-20261229T034129Z/planets-phone/results.json", "docs/evidence/browser-quick-20261229T034129Z/smoke-public-showers/results.json", "docs/evidence/browser-quick-20261229T034129Z/smoke/results.json", "docs/evidence/browser-quick-20261229T034129Z/summary.txt", "docs/evidence/browser-quick-20261229T034129Z/synthetic-journey/results.json", "docs/evidence/browser-quick-20261229T034129Z/views/results.json", "docs/evidence/browser-steps-20261229T035350Z/smoke/results.json", "docs/evidence/browser-steps-20261229T035350Z/summary.txt", "packages/astraeus-site/tests/complexityCsv.test.ts", "packages/astraeus/CHANGELOG.md", "packages/astraeus/src/api/aboutInput.ts", "packages/astraeus/src/api/activity.ts", "packages/astraeus/src/api/assembleScene.ts", "packages/astraeus/src/api/bodies.ts", "packages/astraeus/src/api/bodySetChecks.ts", "packages/astraeus/src/api/cameraRequest.ts", "packages/astraeus/src/api/data.ts", "packages/astraeus/src/api/fixedPoints.ts", "packages/astraeus/src/api/given.ts", "packages/astraeus/src/api/group.ts", "packages/astraeus/src/api/groupLookInput.ts", "packages/astraeus/src/api/inputChecks.ts", "packages/astraeus/src/api/lookInput.ts", "packages/astraeus/src/api/planBodies.ts", "packages/astraeus/src/api/planBodySets.ts", "packages/astraeus/src/api/planCamera.ts", "packages/astraeus/src/api/planGroups.ts", "packages/astraeus/src/api/planLabels.ts", "packages/astraeus/src/api/planMoonPanel.ts", "packages/astraeus/src/api/planParts.ts", "packages/astraeus/src/api/planPaths.ts", "packages/astraeus/src/api/planPicker.ts", "packages/astraeus/src/api/planPlaces.ts", "packages/astraeus/src/api/planSkyFigures.ts", "packages/astraeus/src/api/planStory.ts", "packages/astraeus/src/api/planTimeline.ts", "packages/astraeus/src/api/planViews.ts", "packages/astraeus/src/api/scene.ts", "packages/astraeus/src/api/shownDuring.ts", "packages/astraeus/src/api/story.ts", "packages/astraeus/src/api/sunOrbit.ts", "packages/astraeus/src/api/switches.ts", "packages/astraeus/src/api/viewerClock.ts", "packages/astraeus/src/api/viewerPanels.ts", "packages/astraeus/src/api/viewerSelection.ts", "packages/astraeus/src/api/viewerZones.ts", "packages/astraeus/src/api/views.ts", "packages/astraeus/src/shell/ObjectControls.tsx", "packages/astraeus/src/shell/panels/usePanels.ts", "packages/astraeus/tests/developerDrawerFolds.test.ts", "tools/health/complexity-csv.mjs"]
  dependencies: ["eslint.config.js", "package.json", "tools/lint/use-typescript6.cjs", "tools/check-packs.mjs", "tools/check-node-consumer.mjs", "packages/astraeus/src/api/index.ts", "packages/astraeus/src/api/mount.ts", "packages/astraeus/src/api/AstraeusScene.tsx", "packages/astraeus/src/shell/AstraeusShell.tsx", "packages/astraeus/src/shell/panels/panelRule.ts", "packages/astraeus/src/shell/topBarIcons.tsx", "packages/astraeus/src/app/App.tsx", "packages/astraeus/src/app/DeveloperDrawer.tsx", "packages/astraeus/tests/panelPlacementDom.test.ts", "packages/astraeus-site/tools/validate/browser-steps.mjs", "packages/astraeus-site/tools/validate/runner.mjs", "packages/astraeus-site/tools/validate/run-browser.mjs", "packages/astraeus-site/tools/validate/harness.mjs", "packages/astraeus-site/tools/validate/browser-smoke.mjs", "packages/astraeus-site/src/catalogue/page.ts", "packages/astraeus-site/index.html", "packages/astraeus-site/assets.html", "packages/astraeus-site/components.html"]
issues: []
unmet: [O-120-SC6]
supersedes: C-258
---

# C-259: O-120 Full Objective Re-check (superseding C-258; including I-245)

Fresh, independent checker session (`check-o120-c259-20261229`); did not plan or build this work. Re-checked `O-120` (Tasks `T-542`–`T-545`, Goal `G-041`) and direct repair `I-245` on `e47914f4..8acdf276` (`o120-complexity`), keeping `C-258`'s frozen scope lock unchanged.

## Closure Map Of Prior Issues

- **Prior Issues opened by `C-258`:** none (`issues: []`).
- **`I-245` (linked via `checks: [C-258]`):** **still open.** Its source and tests (`packages/astraeus/src/shell/panels/usePanels.ts`, `packages/astraeus/tests/developerDrawerFolds.test.ts`, `packages/astraeus/tests/panelPlacementDom.test.ts`) are unchanged since `583c9770`; fresh `npm test` (`developerDrawerFolds.test.ts` 32/32, `panelPlacementDom.test.ts` 12/12) and `check:engine-alone` (330/330) passed. Technical Proof Needed remains met, and `I-245` remains `open` with an appended `kind: rechecked` entry referencing `C-259` solely because `agent-skills/references/issue-capture.md` permits `disposition: verified` only on a `CLEAR` Check.
- **Prior unmet requirement in `C-258` (`O-120-SC6`, Part B — mandatory browser `smoke` step):** **still unverified** (`NEEDS WORK`, zero product Issues opened).

## Verdict Summary And Evaluation Of New Browser Evidence

**Result: `NEEDS WORK` (zero product Issues; `unmet: [O-120-SC6]`).**

1. **Zero code, test, fixture, dependency, or gate-definition change since `583c9770`:** `git diff --name-only 583c9770..HEAD` lists exactly 16 files in commit `8acdf276`, all inside `.savepoint/` metadata/Check/snapshot/issue/task records and `docs/evidence/browser-*/`. `git diff 583c9770..HEAD -- ':!.savepoint/' ':!docs/evidence/'` is empty, and `.savepoint/config.yml`, `.savepoint/health/config.json`, `.savepoint/Guardrails.md`, and `.savepoint/Design.md` are untouched.
2. **All non-browser gates re-verified fresh on `HEAD` (`8acdf276`) and official Code Health collected:** `git diff --check main..HEAD`, `npm run lint`, `npm run typecheck`, `npm run build`, `npm test -- --reporter=default --reporter=junit --outputFile.junit=junit.xml` (419 files, 6,527 passed, 2 skipped, writing a fresh `junit.xml`), `npm run check:pack` (`1,874,173` B raw / `539,996` B gzip, inside `1,877,500` / `540,500`), `npm run check:engine-alone` (330 files, 5,262 passed, 1 skipped), `npm run check:node-consumer` (13/13), and `savepoint health check O-120` (`sha256:8606bbedbbfb2218a49bcee4d25353a4042612ce14cc684633ca3b0c715a45c4`, `dirty: false`, `Code Health does not block clearance.`) all exited 0.
3. **Evaluation of `docs/evidence/browser-steps-20261229T035350Z` (`npm run check:browser -- --step smoke`, executor's run outside the sandbox):**
   - **Does it cover what failed in `docs/evidence/browser-quick-20261229T034129Z`?** **Yes.** `browser-steps.mjs` defines one `smoke` step (`browser-smoke.mjs`, `ASTRAEUS_SKIP_VIEWS=synthetic-journey,synthetic-belt`, Vite dev server at `http://localhost:5479/app.html`) whether invoked via `--tier quick` or `--step smoke`. Programmatic comparison of `browser-quick-20261229T034129Z/smoke/results.json` (`loads: 18, failed: 6`) against `browser-steps-20261229T035350Z/smoke/results.json` (`loads: 18, failed: 0`) confirms the exact same 18 `(label, size)` loads in the exact same order, `exit=0`, `43s` (within the 65 s step limit), `error-lines=0`. All 6 loads that failed in `C-258` (`index-page`, `assets-page`, `components-page`, desktop & phone — each solely with `console: Failed to load resource: net::ERR_CERT_AUTHORITY_INVALID`) passed with `ok: true, failures: []`, and all 12 interactive scene loads passed with matching `drawn` metrics (identical `bodies`, `paths`, `stars`, and `sunPath` coordinates `[0.476, 0.666, 0.331, 0.934]` / `[0.418, 0.993, 0.331, 0.86]`).
   - **Was it run on the same code?** Git proves committed code, tests, HTML, fixtures, dependencies, and gate definitions did not change between `583c9770` and `8acdf276`. The run window (`03:53:51Z`–`03:54:33Z`, finishing 2 m 44 s after `C-258` and 13 s before commit `8acdf276` at `03:54:46Z`) and the matching scene readouts are consistent with `583c9770`. **However**, neither `summary.txt` nor `smoke/results.json` records a git commit SHA, working-tree status, CLI arguments, or toolchain versions, and the scratch logs (`/tmp/astraeus-check-logs-XhS5HP`) are outside the repository; clean-tree provenance therefore rests on the executor's report (`T-545` and commit `8acdf276`).
   - **Ownership and rule ruling — can it count together with `C-258`'s other eight steps to grant `CLEAR`?** **No. It is the executor's run (`check-o117-c254-20261229`), not this independent checker's run, and the project's rules do not allow it to grant `CLEAR`:**
     1. *Independence and evidence rules (`savepoint-check/SKILL.md`, `check-method.md`, `check-full.md`, `docs/agents/verification.md`):* `smoke` has never exited 0 in an independent Check session — neither `C-258` nor `C-259` could run it cleanly inside this TLS-proxied sandbox. `check-method.md` (`Establish Scope`, `Complete The Issues Pass`) treats executor logs and green test reports as claims to verify rather than proof and defines `Proven` as supported by independent evidence; `check-full.md` (`Matrix Completion Lock`) requires classifying environment-blocked verification as `Unverified` and returning `NEEDS WORK` rather than shrinking the matrix; `savepoint-check/SKILL.md` (`Closure Rules`) states that waiving unproven evidence is an owner `exception` (completion by exception, never `CLEAR`), which only the owner may record.
     2. *Reuse and browser-policy rules (`docs/agents/verification.md`, `docs/agents/browser-policy.md`, `docs/agents/build.md`):* `verification.md` permits reusing a **"successful full result"** only for metadata-only corrections with original command, time, toolchain, and result recorded. `C-258`'s 9-step browser run exited 1 (not a successful full result), and `browser-steps-20261229T035350Z` is an executor-run single-step `--step smoke` (`tier: steps`) without recorded toolchain or commit SHA. `browser-policy.md` assigns the browser gate to the Full Objective Check ("A Full Objective Check runs one browser command once ... The steps are chosen by the checker from the diff") and scopes standalone `--step <name>` to Tasks editing browser scripts or diagnosing failures, while reusing `C-258`'s 8 independently passing steps is permitted on unchanged code ("Never run it twice for one change; a later check reuses the earlier run").
4. **Convergence limit (`check-method.md`, Re-check After Remediation):** Zero product defects remain and no code changed since `583c9770`; no further remediation or sandboxed re-check can bypass Chromium's NSS trust rejection of the sandbox HTTPS proxy on Google Fonts. Stop here for the owner's decision:
   - **For `CLEAR` (as `G-041` Success Conditions specify):** run a fresh independent checker outside the sandbox TLS proxy (either the selected 9-step command once cleanly, avoiding any split-run ambiguity, or `--step smoke` if the owner authorizes pairing an independent checker's `smoke` pass with `C-258`'s 8 independent steps).
   - **For completion by exception (without `CLEAR`):** record an explicit structured owner `exception` covering `O-120-SC6` accepting `C-258`'s 8 independent steps plus the executor's `browser-steps-20261229T035350Z` (with an explicit owner decision on `G-041`'s `CLEAR` wording).

## Frozen Scope Lock

`C-258`'s numbered Scope Lock (items 1–5) is immutable and reused verbatim without widening:
1. Requirements: `O-120` SC1–SC6 and Architectural Considerations; Tasks `T-542`–`T-545`; Issue `I-245` Proof Needed; Guardrails `SEC-01`, `SEC-03`, `ARCH-01`–`ARCH-06`, `API-01`–`API-07`, `DATA-01`, `TEST-01`–`TEST-04`, `CODE-01`, `CODE-02`, `STYLE-01`–`STYLE-10` (advisory); `.savepoint/config.yml` `quality_gates`; `docs/agents/verification.md`, `docs/agents/build.md`, `docs/agents/browser-policy.md`; Design reconciliation; official `savepoint health check O-120`.
2. Changed product files and entry points: identical to `C-258` (zero product/test/HTML/config changes since `583c9770`).
3. Directly relied-on runtime behavior: identical to `C-258`.
4. Matrix axes and not-applicable cells: identical to `C-258`.
5. Issue admission boundary: identical to `C-258`.

## Re-check Admission Ledger

Created before running re-check probes (`check-method.md`, Re-check After Remediation):

| Re-check item | Prior Issue / remediation claim | Exact frozen matrix cell | Allowed result |
|---|---|---|---|
| Diff invariance `583c9770..HEAD` | `T-545` "After C-258": "No code changed since C-258" (commit `8acdf276`) | Scope Lock items 1–3 (`55` changed files in `e47914f4..583c9770`; `verification.md` metadata-only check) | Proven / Issue (if unrecorded product change found) |
| Executor `smoke` rerun (`docs/evidence/browser-steps-20261229T035350Z`) | `C-258` unmet `O-120-SC6` + `T-545` "After C-258" claim | `O-120 SC6 (Part B — Mandatory browser gate)` | Proven / Unverified (`NEEDS WORK`) / Issue (product fault only) |
| Fresh `quality_gates`, `check:pack`, `check:engine-alone`, `check:node-consumer` | `C-258` overall gate set exited 1 on browser; clone `junit.xml` came from executor's `02:58:40Z` run | `O-120 SC6 (Part A — API, behaviour, pack, node/engine-alone)` | Proven / Unverified / Issue |
| Unchanged-code continuity (`SC1`–`SC5`, `I-245`) + fresh `savepoint health check O-120` | `C-258` proven cells (`complexity-csv.mjs`, health config, 12-at-20, trial of 10, `src/api/`, `usePanels.ts`) | `O-120 SC1 & T-542`, `SC2 & T-542`, `SC3 & T-543`, `SC4 & T-544`, `SC5 & T-545`, `I-245` | Proven / Unverified / Issue |
| Closure map & prior owner decisions | `I-245` open; `T-544` `owner_validation.required: true`; `O-120` / `G-041` Decisions | Scope Lock item 1 (`Closure Rules`) | Closure status & `carried_forward` record |

## Diff Proof (`583c9770..HEAD`) And Re-check Coverage Matrix

`git diff --name-status 583c9770..HEAD` (commit `8acdf276abe9991d3aa61fc37d172ca0c1515ed6`, 16 files total):
- `A .savepoint/checks/C-258-o-120-full-objective-check.md`
- `A .savepoint/health/snapshots/2c82e6514ac7985d4834b3fe765c392985879b8c6935abbdced6373f4b686002.json`
- `M .savepoint/issues/I-245-developer-drawer-reopen-test-failed-once-under-load.md` (added `checks: [C-258]` and `kind: rechecked` history entry)
- `M .savepoint/objectives/O-120-complexity-measured-accurately-at-20/tasks/T-545-bring-the-rest-of-the-input-and-setup-code-to-10.md` (added 4-line `### After C-258` note)
- `A docs/evidence/browser-quick-20261229T034129Z/{summary.txt,{group-labels,look-out,meteor-shower,orbit-lines,planets-phone,smoke,smoke-public-showers,synthetic-journey,views}/results.json}` (10 files)
- `A docs/evidence/browser-steps-20261229T035350Z/{summary.txt,smoke/results.json}` (2 files)

`git diff 583c9770..HEAD -- ':!.savepoint/' ':!docs/evidence/'` returned 0 bytes. `git diff --check main..HEAD` exited 0.

| Frozen matrix cell | Re-check evidence on `HEAD` (`8acdf276`) | Classification |
|---|---|---|
| `O-120 SC1 & T-542`: Converter under-reporting | Source (`tools/health/complexity-csv.mjs`) and test (`complexityCsv.test.ts`) unchanged since `583c9770` and read directly; fresh `npm test` passed `complexityCsv.test.ts` (4/4); fresh `savepoint health check O-120` ran `complexity-csv.mjs` cleanly (`20,119` functions, max `20`, `0` > 20, `191` > 10, `average_ccn: 1.675`, `fresh`). | **Proven** |
| `O-120 SC2 & T-542`: Health config & owner decision | `.savepoint/health/config.json` unchanged since `583c9770`, verified directly (`name: "eslint"`, `provider: "lizard-csv"`, `thresholds: { good: 20, watch: 20 }`, exclusions unchanged); `complexityCsv.test.ts` confirms parity with `eslint.config.js`; `G-041/Release.md` records owner decision (2026-12-29); official snapshot `sha256:8606bbed...` records `complexity via lizard-csv (eslint)`. | **Proven** |
| `O-120 SC3 & T-543`: Review of the 12 functions at 20 | `packages/astraeus/src/api/data.ts`, `ObjectControls.tsx`, and all other reviewed files unchanged since `583c9770`; fresh `savepoint health check O-120` confirms `0` functions > 20 and highest `20`; `C-258` differential checks remain valid on unchanged code. | **Proven** |
| `O-120 SC4 & T-544`: Trial of 10 + owner decision | All 8 trial files and `T-544` unchanged since `583c9770`; `O-120/Objective.md` & `T-544` record owner prose decision ("Keep them and go further"). Structured `owner_validation` acceptance on `T-544` still needed before Task closure. | **Proven** |
| `O-120 SC5 & T-545`: Rest of `src/api/` brought to <= 10 | All 37 `packages/astraeus/src/api/*.ts` files unchanged since `583c9770`; fresh `savepoint health check O-120` matches `C-258` (`191` functions > 10 across full scan, `0` > 20). | **Proven** |
| `O-120 SC6 (Part A — API, behaviour, pack, node/engine-alone)` | All code, tests, `src/api/index.ts`, and `api-surface.lock.json` unchanged since `583c9770`. Fresh sequential gates on `8acdf276` all exited 0: `lint`, `typecheck`, `build`, `npm test` (419 files, 6,527 passed, 2 skipped; `apiRules.test.ts` 19/19, `allowlistGrowth.test.ts` 9/9, `layerRule.test.ts` 3/3, `presentationLayer.test.ts` 3/3), `check:pack` (`1,874,173` B raw / `539,996` B gzip vs `1,877,500` / `540,500`; both self-proofs passed), `check:engine-alone` (330 files, 5,262 passed, 1 skipped), `check:node-consumer` (13/13). `C-258`'s 19/19 `main` vs `HEAD` differential suite (6,000 fuzz inputs) remains valid on unchanged code. | **Proven** |
| `O-120 SC6 (Part B — Mandatory browser gate)` | Audited `browser-steps.mjs`, `runner.mjs`, `run-browser.mjs`, `harness.mjs`, `browser-smoke.mjs`, `index.html`, `assets.html`, `components.html`, `packages/astraeus-site/src/catalogue/page.ts`, and all `results.json` files in `browser-quick-20261229T034129Z` and `browser-steps-20261229T035350Z`. Verified all 8 non-`smoke` steps in `C-258`'s `browser-quick-20261229T034129Z` passed (`exit=0`, `error-lines=0`; reused without rerunning per `browser-policy.md`). Verified `index.html`, `assets.html`, and `components.html` were untouched by `O-120` (`components.html`'s `page.ts` uses `import type` from `astraeus` at load and dynamically imports `astraeus` only on Run click). Verified `browser-steps-20261229T035350Z` (`--step smoke`) covers all 18 identical loads (`exit=0`, `43s`, `failed: 0`, `error-lines=0`), but it was run by the **executor**, not an independent checker, lacks commit/toolchain provenance in its artifacts, and cannot be verified in this sandbox because Chromium NSS still blocks Google Fonts via the sandbox TLS proxy. | **Unverified (`NEEDS WORK`; not a product fault)** |
| `I-245`: Cause, repair, phone rule, host-driven `developerMode`, load runs | `usePanels.ts`, `developerDrawerFolds.test.ts`, and `panelPlacementDom.test.ts` unchanged since `583c9770` and read directly; fresh `npm test` passed `developerDrawerFolds.test.ts` (32/32) and `panelPlacementDom.test.ts` (12/12); fresh `check:engine-alone` passed (330/330). `C-258` independent cause/repair/load proofs remain valid on unchanged code. | **Proven (stays `open` until a `CLEAR` Check)** |

## External Boundaries, Workflow Lock, And File Reality

- **Finite External-Boundary Matrix:** Unchanged from `C-258`. This sandbox's HTTPS proxy CA is not trusted by Playwright Chromium's NSS store, so `smoke` on the 3 static pages linking `https://fonts.googleapis.com` was not rerun (`index.html`, `assets.html`, `components.html`). `npm_config_cache=/tmp/recheck-o120/npm-cache` resolved the read-only `/home/user/.npm` cache for `check:pack`, `check:engine-alone`, and `check:node-consumer`. Local `eslint`, `prettier`, `tsc`, `vite`, `vitest`, `jscpd`, `osv-scanner` (0 vulnerabilities), and `savepoint` all exited 0.
- **Workflow And Side-Effect Check Lock:** Unchanged from `C-258`; `complexity-csv.mjs` and `usePanels.ts` unchanged since `583c9770`. Clone hygiene verified: `coverage/coverage-final.json` (7 December, `4,887,647` bytes) kept the exact same SHA-256 (`78628c8f88a85ce15c6b5453309e8d8dcbafefde5b172d2cb8f900e61c668995`) before and after every command; `junit.xml` was replaced by this checker's fresh `npm test` output (`9f26f8c2ab1ba67a41641a936190a40ce136c902fa74f7419997578e135d0d69`, replacing the executor's copied `02:58:40Z` file `b2c4dd5d...`); nothing in `/home/user/code` was read or changed.
- **Parallel Planning Advice:** Not an acceptance requirement; not evaluated.
- **File Reality:** Verified on disk: all 16 files added/modified in `583c9770..HEAD`, all 9 step `results.json` files and `summary.txt` in `docs/evidence/browser-quick-20261229T034129Z`, `summary.txt` and `smoke/results.json` in `docs/evidence/browser-steps-20261229T035350Z`, `tools/health/complexity-csv.mjs`, `packages/astraeus-site/tests/complexityCsv.test.ts`, `.savepoint/health/config.json`, `packages/astraeus/src/shell/panels/usePanels.ts`, `packages/astraeus-site/src/catalogue/page.ts`, `packages/astraeus-site/{app,index,assets,components}.html`, `coverage/coverage-final.json`, and `junit.xml`.

## Gates And Evidence

**Gate reuse decision (`docs/agents/verification.md` & `docs/agents/browser-policy.md`):**
- `verification.md` allows reusing a **"successful full result"** only for metadata-only corrections. Because `C-258`'s overall full-gate run exited 1 on `check:browser` (not a successful full result) and the clone's `junit.xml` came from the executor's `02:58:40Z` run rather than `C-258`, all non-browser gates (`quality_gates`, `check:pack`, `check:engine-alone`, `check:node-consumer`) were run **fresh, one after another** on `HEAD` (`8acdf276`, Node `v22.22.2`, npm `10.9.7`, Savepoint `v2.3.1`), writing a fresh `junit.xml` before `savepoint health check O-120`.
- For the browser gate, `C-258`'s 8 independently verified passing steps in `docs/evidence/browser-quick-20261229T034129Z` (`orbit-lines`, `synthetic-journey`, `smoke-public-showers`, `planets-phone`, `meteor-shower`, `views`, `look-out`, `group-labels`; run `2026-12-29T03:41:29Z`–`03:47:24Z` on `583c9770` under Node `v22.22.2`, npm `10.9.7`, Savepoint `v2.3.1`) are reused without rerunning per `docs/agents/browser-policy.md` ("Never run it twice for one change; a later check reuses the earlier run"), with code/tests/fixtures/dependencies/gate definitions proved unchanged since `583c9770`. `smoke` was not rerun in this sandbox because Chromium NSS still blocks Google Fonts through the sandbox TLS proxy.

| Command | UTC window | Elapsed (advisory limit) | Result |
|---|---|---|---|
| `git diff --name-only 583c9770..HEAD` & `git diff 583c9770..HEAD -- ':!.savepoint/' ':!docs/evidence/'` | 03:56Z–03:58Z | <1 s | Exit 0; 16 metadata/evidence files only; 0 code/test/fixture/dependency/gate changes |
| `git diff --check main..HEAD` | 03:59Z | <1 s | Exit 0 (no whitespace errors) |
| Programmatic diff of `browser-quick-20261229T034129Z/smoke/results.json` vs `browser-steps-20261229T035350Z/smoke/results.json` | 04:01Z | <1 s | Exit 0; identical 18 `(label, size)` loads in identical order (`12/18` -> `18/18` passed; only the 6 TLS-blocked static pages flipped `false` -> `true`) |
| `npm run lint` | 04:01:32Z–04:01:48Z | 16 s (15 s) | Exit 0 (over advisory limit on sandbox; not a failure) |
| `npm run typecheck` | 04:01:48Z–04:01:59Z | 11 s (20 s) | Exit 0 |
| `npm run build` | 04:01:59Z–04:02:03Z | 4 s (15 s) | Exit 0 |
| `npm test -- --reporter=default --reporter=junit --outputFile.junit=junit.xml` | 04:02:03Z–04:03:12Z | 69 s / 60.95 s Vitest (55 s) | Exit 0; 419 files passed, 6,527 passed, 2 skipped (6,529 total), 0 failed (`complexityCsv.test.ts` 4/4, `developerDrawerFolds.test.ts` 32/32, `panelPlacementDom.test.ts` 12/12, `apiRules.test.ts` 19/19, `allowlistGrowth.test.ts` 9/9, `layerRule.test.ts` 3/3, `presentationLayer.test.ts` 3/3). Wrote fresh `junit.xml`. Over advisory limit on sandbox; not a failure. |
| `npm_config_cache=/tmp/recheck-o120/npm-cache npm run check:pack` | 04:03:21Z–04:03:58Z | 37 s / 36.0 s internal (35 s) | Exit 0; all 9 packages inside limits (`astraeus` 7.31 MB packed / 9.58 MB unpacked, 754 files); engine budget `1,874,173` B raw (limit `1,877,500`) / `539,996` B gzip (limit `540,500`); both self-proofs passed. Over advisory limit on sandbox; not a failure. |
| `npm_config_cache=/tmp/recheck-o120/npm-cache npm run check:engine-alone` | 04:03:58Z–04:05:07Z | 69.2 s (40 s) | Exit 0 (`typecheck` 1.1 s, `lint` 7.7 s, `test` 44.5 s — 330 files, 5,262 passed, 1 skipped). Over advisory limit on sandbox; not a failure. |
| `npm_config_cache=/tmp/recheck-o120/npm-cache npm run check:node-consumer` | 04:05:07Z–04:05:19Z | 12 s (15 s) | Exit 0 (13/13 passed) |
| `savepoint health check O-120` | 04:05:38Z–04:06:11Z | 33 s | Exit 0; created official snapshot `sha256:8606bbedbbfb2218a49bcee4d25353a4042612ce14cc684633ca3b0c715a45c4` (`commit: 8acdf276`, `dirty: false`). Verdict: **Code Health does not block clearance.** |
| Browser gate (`check:browser`) | Reused `C-258` 8 steps (03:41:29Z–03:47:24Z); `smoke` not rerun in sandbox | — | **Unverified (`smoke` not independently passed).** 8/9 steps independently passed in `C-258` (`docs/evidence/browser-quick-20261229T034129Z`); executor's `docs/evidence/browser-steps-20261229T035350Z` (`--step smoke`, 03:53:51Z–03:54:33Z, exit 0, 43 s, 18/18) reviewed and held insufficient for independent `CLEAR`. |

**Code Health breakdown (`sha256:8606bbedbbfb2218a49bcee4d25353a4042612ce14cc684633ca3b0c715a45c4`):**
- `complexity` (`lizard-csv`, `name: "eslint"`): **available, fresh** — highest CCN **20** (0 over 20, 191 over 10, average `1.675` across 20,119 functions); meets Good threshold 20 (`watch` only because the restarted `eslint` history has 2 official checks and Good needs 3 comparable official checks).
- `tests` (`vitest-junit`): **available, fresh, `good`** — **0 failures, 0 errors** across 6,529 tests (2 skipped), read from this checker's fresh `junit.xml`.
- `dependency_vulnerabilities` (`osv-scanner-json`): **available, fresh, `good`** — **0 vulnerabilities**.
- `duplication` (`jscpd-json`): **available, fresh, `watch`** — **3.71%** (550 clones, 6,942 / 187,234 lines; standing repo-wide signal scoped to `O-121`).
- `coverage` (`vitest-v8-coverage`): **available, stale, `watch`** — **94.04%** (17,700 / 18,821 statements from the intentionally stale 7 December `coverage/coverage-final.json`, untouched; scoped to `O-122`).

## I-245 Assessment

- `packages/astraeus/src/shell/panels/usePanels.ts`, `packages/astraeus/tests/developerDrawerFolds.test.ts`, and `packages/astraeus/tests/panelPlacementDom.test.ts` are unchanged since `583c9770`.
- Fresh `npm test` (`developerDrawerFolds.test.ts` 32/32, `panelPlacementDom.test.ts` 12/12) and `check:engine-alone` (330/330) passed on `8acdf276`.
- **`I-245` remains `open`** (`checks: [C-258, C-259]`, `kind: rechecked` entry appended). Technical Proof Needed remains met; closure as `verified` requires a `CLEAR` Check per `agent-skills/references/issue-capture.md`.

## Guardrails, Prior Owner Decisions, Design Reconciliation, And Closure Rules

- **Guardrails:** `SEC-01`, `SEC-03`, `ARCH-01`–`ARCH-06`, `API-01`–`API-07`, `DATA-01`, `CODE-01`, `CODE-02` remain satisfied (re-confirmed by fresh `lint`, `typecheck`, `npm test`, `check:pack`, `check:engine-alone`, `check:node-consumer`, and `osv-scanner`). `TEST-01`–`TEST-03` remain satisfied for all unit/integration/package/engine checks; the mandatory browser `smoke` gate remains unverified in an independent Check session.
- **Prior owner decisions (`carried_forward` assessment):** Checked `O-120/Objective.md`, `T-542`–`T-545`, and `G-041/Release.md`. No structured `owner_validation` acceptances (`accepted_check`/`accepted_by`) or structured `exception` records exist on `O-120` or its Tasks, so no `carried_forward` entries apply to append. Prose decisions (`G-041` Decisions 1–3; `O-120` Decision 1 / `T-544` "Keep them and go further") remain unchanged.
- **Design reconciliation:** `.savepoint/Design.md` (Code Health paragraph, line 247) is unchanged since `C-258` and matches `.savepoint/health/config.json`, `tools/health/complexity-csv.mjs`, and `docs/agents/build.md`.
- **Closure Rules (`TEST-04`):** Before closing `O-120`, the owner still needs: (1) an independent `CLEAR` Check after `smoke` passes outside the sandbox TLS proxy (or an explicit structured owner `exception` covering `O-120-SC6`, which yields completion by exception rather than `CLEAR`), (2) explicit owner Task-check waivers (or Task Checks) and Task closure for `T-542`–`T-545` plus structured `owner_validation` acceptance on `T-544`, and (3) `I-245` closure via that `CLEAR` Check (or explicit owner acceptance).

## Materiality

No product Issues were opened; no materiality actions are required.

## Observations (Non-Blocking)

- **Clarification on `components.html` load path:** Inspecting `packages/astraeus-site/src/catalogue/page.ts` shows it uses `import type { MountedScene, Scene } from "astraeus"` at top level and loads `import("astraeus")` dynamically only when a Run button is pressed (which `smoke` does not press; `catalogue` tests Run). None of `index.html`, `assets.html`, or `components.html` was modified by `O-120`. This strengthens technical confidence that `O-120` introduced zero regression, while leaving `smoke` as a mandatory `--tier quick` gate step under `browser-policy.md`.
- **Underlying workflow traps (for future follow-up outside `O-120`):** (a) `index.html`, `assets.html`, and `components.html` fetch external Google Fonts (`https://fonts.googleapis.com`), making `smoke` fail in TLS-proxied headless Chromium sandboxes whose NSS store does not trust the proxy CA; (b) `runner.mjs` / `browser-smoke.mjs` do not record git commit SHA, dirty status, or toolchain versions in `docs/evidence/browser-*/summary.txt` or `results.json`.
- **Advisory time limits exceeded on this sandbox:** `lint` 16 s (15 s), `test` 69 s / 60.95 s Vitest (55 s), `check:pack` 37 s / 36.0 s internal (35 s), `check:engine-alone` 69.2 s (40 s); none is a failure.
- **Standing Code Health signals outside `O-120`:** `duplication` 3.71% (`O-121`), stale 7 December `coverage` 94.04% (`O-122`), and `complexity` (`eslint`) needing one more comparable official Check (3 total; now 2) for `Good`.
- **Pre-existing non-blocking observations carried from `C-258`:** `near: null` `TypeError` in `story.ts`, `Math.max(...scores)` spread in `tools/health/complexity-csv.mjs:63`, and `**/data/**` exclusion in `.savepoint/health/config.json`.

## Code Style Review

- [x] STYLE-01 **One job per file**
- [x] STYLE-02 **One job per function**
- [x] STYLE-03 **Test branches**
- [x] STYLE-04 **Types document intent**
- [x] STYLE-05 **Build only what is needed**
- [x] STYLE-06 **Handle errors at boundaries**
- [x] STYLE-07 **One source of truth**
- [x] STYLE-08 **Comments explain why**
- [x] STYLE-09 **Content lives in data**
- [ ] STYLE-10 **Small diffs** — `e47914f4..8acdf276` spans 69 files (the 55 files reviewed in `C-258` combining `O-120`'s four Tasks with `I-245`, plus 14 additional metadata/evidence files in `8acdf276`; advisory only).

## Full Check Progress Checklist

- [x] Establish Scope
- [x] Freeze The Check Scope
- [x] Turn Acceptance Into Invariants
- [x] Build The Mandatory Coverage Matrix
- [x] Finite External-Boundary Matrix
- [x] Workflow And Side-Effect Check Lock
- [x] Matrix Completion Lock
- [x] Parallel Planning Advice (not an acceptance requirement)
- [x] Perform The Adversarial Pass
- [x] Re-check After Remediation
- [x] Verify File Reality
- [x] Verify Evidence And Gates
- [x] Collect Code Health Evidence
- [x] Complete The Issues Pass
- [x] Summarize Materiality
- [x] Review Code Style

## Limits

- **Browser `smoke` step (`index-page`, `assets-page`, `components-page`, desktop & phone):** Not independently executed to pass. Not rerun in this sandbox because Playwright Chromium's NSS trust store rejects the sandbox HTTPS proxy CA on external Google Fonts (`https://fonts.googleapis.com`). The executor's passing `--step smoke` run (`docs/evidence/browser-steps-20261229T035350Z`) lacks independent checker execution, commit SHA / dirty status, toolchain metadata, and committed scratch logs.
- **Reused `C-258` browser steps:** The 8 non-`smoke` steps (`orbit-lines`, `synthetic-journey`, `smoke-public-showers`, `planets-phone`, `meteor-shower`, `views`, `look-out`, `group-labels`) were not rerun in `C-259`; `C-258`'s passing run (`docs/evidence/browser-quick-20261229T034129Z`) was reused on proved-unchanged code per `docs/agents/browser-policy.md`.
- **Read-only `/home/user/.npm`:** `check:pack`, `check:engine-alone`, and `check:node-consumer` ran with `npm_config_cache=/tmp/recheck-o120/npm-cache`.
- **Coverage (`coverage/coverage-final.json`):** Intentionally stale 7 December copy (SHA-256 `78628c8f...` unchanged); `npm run test:full` was not run.
- **Platforms, browsers, and untriggered gates:** Verified locally on Linux, Node `v22.22.2`, npm `10.9.7`; Node 24, GitHub Actions CI, a real phone, Firefox, Safari, owner visual preview (`localhost:5490`), and untriggered gates (`hello-*` packed example steps, `two-viewers`, `slide`, `catalogue`, `check:public-build`, `check:shelf-split`, `check:react-consumer`, `check:three-newest`) were not run.
