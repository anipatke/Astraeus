---
id: C-262
scope: {kind: objective, id: O-121}
result: CLEAR
checked_by: {role: checker, session: check-o121-c262-20261229}
executed_session: check-o117-c254-20261229
checked_at: '2026-12-29T07:03:00Z'
health_snapshot: 'sha256:70249d9b1e472004948dfbc5c2f6921be512b90ab089b74372a9b58ebece0fa1'
reviewed:
  base_commit: 5d05b397bc565f08485bbf089bd9d897197970bb
  head_commit: 27aed4ac9a3aa7c6dbded2311aaf6aed63a0f918
  files: [".savepoint/checks/C-261-o-121-full-objective-check.md",".savepoint/health/snapshots/e99f18fd1502f73bcbdc3a63156e69717854a8604ac01c5b3204f5ba02757258.json",".savepoint/issues/I-246-shown-during-menu-leaks-viewer-root-and-viewer-paths-overwrites-singleton-root.md",".savepoint/issues/I-247-copy-paste-gate-silently-passes-on-odd-cli-arguments.md",".savepoint/objectives/O-121-copy-paste-at-3-percent-or-less/Objective.md",".savepoint/objectives/O-121-copy-paste-at-3-percent-or-less/tasks/T-546-share-the-repeated-test-code-and-hold-copy-paste-at-3-percent.md",".savepoint/router.md",".savepoint/task-ids.yml","docs/agents/build.md","package-lock.json","package.json","packages/astraeus-site/tests/copyPasteGate.test.ts","packages/astraeus/tests/about.test.ts","packages/astraeus/tests/actionsEnabled.test.ts","packages/astraeus/tests/addressDom.test.ts","packages/astraeus/tests/aidSwitchesMounted.test.ts","packages/astraeus/tests/assets.test.ts","packages/astraeus/tests/barButton.test.ts","packages/astraeus/tests/barDom.test.ts","packages/astraeus/tests/barHide.test.ts","packages/astraeus/tests/cameraChoices.test.ts","packages/astraeus/tests/clockHoldStrictMode.test.ts","packages/astraeus/tests/computedLook.test.ts","packages/astraeus/tests/contextLoss.test.ts","packages/astraeus/tests/desktopPictures.test.ts","packages/astraeus/tests/developerDrawerFolds.test.ts","packages/astraeus/tests/developerToolsHide.test.ts","packages/astraeus/tests/developerToolsOption.test.ts","packages/astraeus/tests/displaySwitches.test.ts","packages/astraeus/tests/disposalFixtures.ts","packages/astraeus/tests/eventZonesDom.test.ts","packages/astraeus/tests/experiencePlugInContract.test.ts","packages/astraeus/tests/explainerLive.test.ts","packages/astraeus/tests/firstDraw.test.ts","packages/astraeus/tests/fitOrbit.test.ts","packages/astraeus/tests/groupLookHandle.test.ts","packages/astraeus/tests/groupLookRender.test.ts","packages/astraeus/tests/groupSetSelection.test.ts","packages/astraeus/tests/helpers/angle.ts","packages/astraeus/tests/helpers/barLayout.ts","packages/astraeus/tests/helpers/beltOrbits.ts","packages/astraeus/tests/helpers/builtInIds.ts","packages/astraeus/tests/helpers/offlinePage.ts","packages/astraeus/tests/helpers/pinnedScenes.ts","packages/astraeus/tests/helpers/refusals.ts","packages/astraeus/tests/helpers/rock.ts","packages/astraeus/tests/helpers/sceneStandIn.ts","packages/astraeus/tests/helpers/sceneTargets.ts","packages/astraeus/tests/helpers/shellMarkup.ts","packages/astraeus/tests/helpers/sizedCanvas.ts","packages/astraeus/tests/helpers/skyOffline.ts","packages/astraeus/tests/helpers/swarm.ts","packages/astraeus/tests/helpers/viewerPaths.ts","packages/astraeus/tests/helpers/viewerPresentation.ts","packages/astraeus/tests/hostCallOrder.test.ts","packages/astraeus/tests/hostCameraDom.test.ts","packages/astraeus/tests/hostLabelsTap.test.ts","packages/astraeus/tests/jupiterIo.test.ts","packages/astraeus/tests/lifecycle.test.ts","packages/astraeus/tests/listedMoonBodies.test.ts","packages/astraeus/tests/listedOrbitGroup.test.ts","packages/astraeus/tests/listeners.test.ts","packages/astraeus/tests/lookOut.test.ts","packages/astraeus/tests/lookOutDirectionForms.test.ts","packages/astraeus/tests/lookOutGlide.test.ts","packages/astraeus/tests/lookOutMenuDom.test.ts","packages/astraeus/tests/lookSliders.test.ts","packages/astraeus/tests/markerRuleEveryBody.test.ts","packages/astraeus/tests/moonFreeMetrics.test.ts","packages/astraeus/tests/moonOrbitLines.test.ts","packages/astraeus/tests/onReadyThrows.test.ts","packages/astraeus/tests/openPausedAndEdgeStop.test.ts","packages/astraeus/tests/orientationLabels.test.ts","packages/astraeus/tests/pacingDom.test.ts","packages/astraeus/tests/panelMenuPlace.test.ts","packages/astraeus/tests/patchedShaders.test.ts","packages/astraeus/tests/pausedRenders.test.ts","packages/astraeus/tests/picker.test.ts","packages/astraeus/tests/planetMoonSystems.test.ts","packages/astraeus/tests/planets.test.ts","packages/astraeus/tests/pointsFold.test.ts","packages/astraeus/tests/publicApi.test.ts","packages/astraeus/tests/publicApiActivity.test.ts","packages/astraeus/tests/publicApiGroup.test.ts","packages/astraeus/tests/publicApiLineStretches.test.ts","packages/astraeus/tests/publicApiPaths.test.ts","packages/astraeus/tests/publicApiProviderLines.test.ts","packages/astraeus/tests/publicApiStory.test.ts","packages/astraeus/tests/publicApiStorySteps.test.ts","packages/astraeus/tests/publicApiSunOrbits.test.ts","packages/astraeus/tests/publicApiSunPaths.test.ts","packages/astraeus/tests/readoutTile.test.ts","packages/astraeus/tests/renamedInputs.test.ts","packages/astraeus/tests/scaleAidsFold.test.ts","packages/astraeus/tests/sceneBodySets.test.ts","packages/astraeus/tests/sceneBuildContract.test.ts","packages/astraeus/tests/sceneCamera.test.ts","packages/astraeus/tests/sceneFaultOrder.test.ts","packages/astraeus/tests/sceneHooksDom.test.ts","packages/astraeus/tests/sceneInputCopies.test.ts","packages/astraeus/tests/sceneLoadOrder.test.ts","packages/astraeus/tests/sceneLookReads.test.ts","packages/astraeus/tests/sceneMoonPanelPlaces.test.ts","packages/astraeus/tests/sceneMoonScope.test.ts","packages/astraeus/tests/selectionCauseDom.test.ts","packages/astraeus/tests/selectionOwner.test.ts","packages/astraeus/tests/setSelected.test.ts","packages/astraeus/tests/setSelectedHiddenSets.test.ts","packages/astraeus/tests/shelfBar.test.ts","packages/astraeus/tests/shelfContentParts.test.ts","packages/astraeus/tests/shelfParts.test.ts","packages/astraeus/tests/shortLabels.test.ts","packages/astraeus/tests/shownDuring.test.ts","packages/astraeus/tests/shownDuringMenu.test.ts","packages/astraeus/tests/skyFigureSelect.test.ts","packages/astraeus/tests/skyFigures.test.ts","packages/astraeus/tests/skyTrace.test.ts","packages/astraeus/tests/slideButtonAndKeys.test.ts","packages/astraeus/tests/slideGestures.test.ts","packages/astraeus/tests/smallSettings.test.ts","packages/astraeus/tests/stateOfBodies.test.ts","packages/astraeus/tests/stateResolver.test.ts","packages/astraeus/tests/storyActions.test.ts","packages/astraeus/tests/syntheticRing.test.ts","packages/astraeus/tests/twoViewers.test.ts","packages/astraeus/tests/verbGrammar.test.ts","packages/astraeus/tests/viewCameraDom.test.ts","packages/astraeus/tests/viewerHostDom.test.ts","packages/astraeus/tests/viewerHostReady.test.ts","packages/astraeus/tests/viewerIds.test.ts","packages/astraeus/tests/viewerPaths.test.ts","packages/astraeus/tests/viewsDom.test.ts","packages/astraeus/tests/viewsJourneyState.test.ts","tools/health/copy-paste.mjs"]
  dependencies: [".savepoint/config.yml",".savepoint/health/config.json",".github/workflows/ci.yml",".github/workflows/publish.yml","vitest.config.ts","tools/check-engine-alone.mjs","packages/astraeus-site/tests/workflowParity.test.ts","packages/astraeus-site/tests/gateLimits.test.ts","packages/astraeus/tests/domSetup.ts","packages/astraeus/src/api/viewerHandle.ts","packages/astraeus/src/shell/panels/usePanels.ts","docs/evidence/browser-quick-20261229T053345Z/summary.txt"]
issues: []
supersedes: C-261
---

# C-262: O-121 Full Objective Re-check (superseding C-261)

Fresh, independent checker session (`check-o121-c262-20261229`); did not plan or build this work, and repaired nothing. Re-checked Objective `O-121` (Goal `G-041`, sole owned Task `T-546`) on `5d05b397..27aed4ac` (remediation commit `f132f983..27aed4ac` on branch `o121-copy-paste`, clean tree at start), keeping `C-261`'s frozen scope lock unchanged.

## Closure Map Of Prior Issues

- **`I-246`** (`shownDuringMenu omits closeRoot() in afterEach and viewerPaths tracks only one module-level root`, previously blocking `O-121-SC2`): **closed (`verified`).** Both original reproductions failed on `f132f983` and passed cleanly on `27aed4ac`, counting both `host.childElementCount` and live `document` listeners (`keydown`, `pointerdown`, `selectionchange`), across both halves of `shownDuringMenu.test.ts` and across two-viewer teardown in either stop order, repeated `stop()` calls, and `closeRoots()`.
- **`I-247`** (`The copy-paste gate silently passes on malformed or unknown CLI arguments`, previously blocking `O-121-SC3`): **closed (`verified`).** Every malformed invocation from `I-247` (plus adjacent CLI cases) was replayed on both `f132f983` (reproducing silent exit `0` / uncaught `TypeError`) and `27aed4ac` (all exit `1` cleanly with a single `copy-paste:` message, before creating a temporary folder, and leaving `0` `/tmp/copy-paste-*` folders). Ordinary `npm run lint`, `npm run check:copy-paste`, and CI/release wiring are unaffected.

## Verdict

**`CLEAR`.** Every Success Condition of `O-121` (SC1, SC2, SC3), every frozen matrix cell from `C-261`, and Proof Needed for both `I-246` and `I-247` are proven by independent evidence produced or re-run in this session. All four `quality_gates`, `check:copy-paste`, `check:engine-alone`, and `savepoint health check O-121` (`Code Health does not block clearance.`) exited `0` on the first run; browser validation from `e02b62cd` (`docs/evidence/browser-quick-20261229T053345Z/`) remains valid and reused because zero runtime, site, HTML/CSS, demo, data, packaging, example, or browser-script files changed. No new Issue was opened.

## Frozen Scope Lock

`C-261`'s numbered Scope Lock (items 1–5) is frozen and reused unchanged:

1. **Requirements:** O-121 Success Conditions 1–3, Architectural Considerations, and Boundaries; T-546 Done When & Technical Verification; Guardrails SEC-01, SEC-03, ARCH-01..ARCH-06, API-01..API-07, DATA-01, TEST-01..TEST-04, CODE-01, CODE-02, STYLE-01..STYLE-10 (advisory); `.savepoint/config.yml` `quality_gates`; `docs/agents/verification.md`, `docs/agents/build.md`, `docs/agents/browser-policy.md`; Design reconciliation; official `savepoint health check O-121`.
2. **Changed files and supported entry points:** `C-261`'s 129 files plus the remediation commit `f132f983..27aed4ac` (134 total files from `main` `5d05b397` to `HEAD` `27aed4ac`: 1 added test file `packages/astraeus/tests/viewerPaths.test.ts`, 4 `.savepoint/` records for C-261/I-246/I-247/snapshot, and edits to `viewerPaths.ts`, `openPausedAndEdgeStop.test.ts`, `selectionCauseDom.test.ts`, `selectionOwner.test.ts`, `shownDuringMenu.test.ts`, `copyPasteGate.test.ts`, `tools/health/copy-paste.mjs`, and `T-546`). Zero files changed under `packages/astraeus/src/`, `packages/astraeus-site/src/`, `packages/astraeus-demo-*`, `packages/astraeus-data*`, `examples/`, `.claude/`, `.github/`, `.savepoint/health/config.json`, `CHANGELOG.md`, `api-surface.lock.json`, `package.json`, `package-lock.json`, or `docs/agents/build.md` in `f132f983..27aed4ac`.
3. **Directly relied-on runtime behavior:** Pinned `jscpd@5.4.0` (`node_modules/jscpd/run-jscpd.js`) + `.savepoint/health/config.json` duplication `--ignore` arg + Savepoint `jscpd-json` provider; Vitest `5.0.3`, React 19 `createRoot`/`act`, happy-dom DOM and `document` listener lifecycle (`usePanels.ts`), and CI/release workflows (`ci.yml`, `publish.yml`, `workflowParity.test.ts`).
4. **Matrix axes and not-applicable cells:** Identical to `C-261` (no new axis, dependency layer, or interpretation added).
5. **Issue admission boundary:** Identical to `C-261`.

## Re-check Admission Ledger

Written before running probes:

| Re-check item | Prior Issue or remediation claim | Exact frozen matrix cell | Allowed result |
|---|---|---|---|
| Diff since `f132f983` & unchanged config, lockfile, workflows, and runtime/site/browser paths | Remediation commit `27aed4ac`; `C-261` browser reuse decision | Scope Lock items 1–3; O-121 SC1, SC3 Part B | Proven / Issue |
| Duplication reading & scan parity (`2.68%` vs `<= 3.00%`, pinned vs PATH `jscpd@5.4.0`, source count `+1`, zero scan narrowing) | `T-546` "Repair after C-261" (`2.68%`, `4,996` of `186,350` lines) | O-121 SC1: Duplication reading & scan integrity | Proven / Issue |
| `I-246` Part 1 (`shownDuringMenu.test.ts` mid-test failure after `pick("pa")` and second-half failure after `aimAt(handle)`, counting `hostChildren` and live `document` listeners on `main`, `f132f983`, `HEAD`) | `I-246` Evidence 1 & history (`repair_attempted` noted document listeners were not counted) | O-121 SC2 (Part C): Test isolation, module state, leaks | Proven / Issue |
| `I-246` Part 2 (`viewerPaths.ts` two `<AstraeusScene>` and `mount` viewers stopped in either order, repeated `stop()`, `closeRoots()`, counting `hostChildren` and `document` listeners on `f132f983` vs `HEAD`, plus `viewerPaths.test.ts` replay on `f132f983`) | `I-246` Evidence 2 & Proof Needed; `viewerPaths.test.ts` claim | O-121 SC2 (Part C): Test isolation, module state, leaks | Proven / Issue |
| Test names & assertion parity across changed files (`main`, `f132f983`, `HEAD`), `shownDuringMenu.test.ts` second-half parity vs `main`, and shuffled runs of the 5 `viewerPaths` test files | `I-246` history ("second half starts viewers with the helper", "Two leftover steps that never ran"); `T-546` count (`421` files, `6,540` passed, `2` skipped) | O-121 SC2 (Part A & C): Test diff, test names/counts, assertions, isolation | Proven / Issue |
| Planted engine faults `C-261` used for `viewerPaths.ts` (`F18`, `F19`) plus `F19b` (second half I-175 hold) and `F12-owner` (`selectionOwner`) across `main`, `f132f983`, `HEAD` | `C-261` Planted Engine Faults (`F18`, `F19`); `shownDuringMenu.test.ts` second-half parity | O-121 SC2 (Part B): Planted engine faults across helpers | Proven / Issue |
| `I-247` replay of every CLI invocation in the Issue plus adjacent CLI and threshold boundary probes on `f132f983` vs `HEAD`, read-only `TMPDIR` pre-temp refusal check, zero temp-dir leak, and `copyPasteGate.test.ts` replay on `f132f983` | `I-247` Evidence & Proof Needed; `copyPasteGate.test.ts` 7 new cases | O-121 SC3 (Part A): Copy-paste gate boundaries, failure modes, and odd CLI arguments | Proven / Issue |
| Fresh sequential `quality_gates`, `check:copy-paste`, `check:engine-alone`, `git diff --check`, and `savepoint health check O-121` | Verification policy; `C-261` Gates & Code Health | Scope Lock item 1; O-121 SC1, SC3; Code Health | Proven / Unverified / Issue |
| Prior structured owner decisions on `O-121` / `T-546` | Closure Rules (none recorded; `owner_validation: {required: false}`) | Scope Lock item 1 (Closure Rules) | `carried_forward` entries if any |

## What Changed Since `f132f983`

`git diff --stat f132f983..27aed4ac` changes 13 files:

- `.savepoint/` records (5): `C-261` check record, `C-261` official health snapshot (`e99f18fd...`), `I-246`, `I-247`, and a 4-line `### Repair after C-261` note in `T-546`.
- `I-246` repair (6): `packages/astraeus/tests/helpers/viewerPaths.ts` (tracks all open `Root`s in `Set<Root>`, `stop: () => close(root)` closes only its own root, `closeRoots()` closes all remaining open roots), `openPausedAndEdgeStop.test.ts`, `selectionCauseDom.test.ts`, `selectionOwner.test.ts` (`closeRoot` -> `closeRoots`), `shownDuringMenu.test.ts` (calls `closeRoots()` in `afterEach`, switches the second `describe.each(VIEWER_PATHS)` to use `start`, drops the two dead `if (root) host.replaceChildren()` statements), and new `packages/astraeus/tests/viewerPaths.test.ts` (2 cases).
- `I-247` repair (2): `tools/health/copy-paste.mjs` (adds `chosenRoot(args)` inside `try` before `mkdtempSync`, accepting only `[]` or `["--root", nonEmpty]` and refusing anything else with a single `copy-paste:` error line and exit `1`; guards `rmSync(out)` in `finally` with `if (out !== undefined)`), and `packages/astraeus-site/tests/copyPasteGate.test.ts` (+7 negative CLI cases).

`git diff f132f983..HEAD -- package.json package-lock.json .savepoint/health/config.json .github/ docs/agents/build.md .savepoint/config.yml .savepoint/Guardrails.md .savepoint/Design.md` is 0 bytes. `grep -rn "closeRoot" packages/ tools/` confirms zero stale `closeRoot` references remain; all 4 `VIEWER_PATHS` callers plus `viewerPaths.test.ts` call `closeRoots()` in `afterEach`.

## Coverage Matrix

All differential, isolation, shuffle, gate, and planted-fault probes ran in isolated `/tmp/recheck-o121-c262/` `git archive` copies (`main-copy` = `5d05b397`, `f132-copy` = `f132f983`, `head-copy` = `27aed4ac`, with workspace packages symlinked to each copy's own `packages/`), leaving this clone untouched.

| Frozen cell | Evidence from this session | Class |
|---|---|---|
| O-121 SC1: Duplication reading & scan integrity | `.savepoint/health/config.json` byte-identical to `main` and `f132f983`. On `head-copy`, pinned `jscpd@5.4.0`, PATH `jscpd@5.4.0`, `npm run check:copy-paste`, and official health snapshot `sha256:70249d9b...` produced identical totals: **`2.68%`** (`2.6809766568285482%`, `4,996` of `186,350` lines, `402` clones, `1,199` sources, `-1,946` duplicated lines vs `main`'s `3.71%` / `6,942` of `187,234`; `+1` source vs `f132f983`'s `1,198` = exact new `viewerPaths.test.ts`; `0` files hidden; classified `good`). Zero product code, release notes, API lock file, hooks, or mirrored synthetic scenes changed. | **Proven** |
| O-121 SC2 (Part A): Test diff, test names/counts, assertions, `shownDuringMenu.test.ts` second-half parity | Expanded test-name comparison (`vitest run --reporter=json`) across all 4 `viewerPaths.ts` callers (`openPausedAndEdgeStop.test.ts`, `selectionCauseDom.test.ts`, `selectionOwner.test.ts`, `shownDuringMenu.test.ts`): **85/85 identical** across `main`, `f132f983`, and `HEAD` (`onlyA: []`, `onlyB: []`). `copyPasteGate.test.ts`: `f132f983` `4` -> `HEAD` `11` (`onlyA: []`, `onlyB` = exact 7 new `I-247` cases). `viewerPaths.test.ts`: `2` new cases on `HEAD`. Assertion audit: `openPausedAndEdgeStop` (`15/15`), `selectionCauseDom` (`2/2`), `selectionOwner` (`10/10`) unchanged; `shownDuringMenu.test.ts` moved the second half's inline `vi.waitFor(() => expect(got).toBeDefined())` into `viewerPaths.ts` `rendered()` (`37 -> 36` inline `expect(`, `38 -> 36` vs `main`, zero assertions lost); the two removed `if (root) host.replaceChildren()` lines never ran on `main` either (`root` was `undefined` on `mount` and already set to `undefined` inside `stop()` on `AstraeusScene`). | **Proven** |
| O-121 SC2 (Part B): Planted engine faults (`viewerPaths.ts` + `shownDuringMenu.test.ts` second half) | Planted **4 faults** across `main-copy`, `f132-copy`, and `head-copy`, restoring after each run: **F18** (`planTimeline.ts` drop `timeline?.playing === false` -> `3` failed / `12` passed on `openPausedAndEdgeStop.test.ts`), **F19** (`viewHiding.ts` `shownAt` always `true` -> `21` failed / `0` passed on `shownDuringMenu.test.ts`), **F19b** (`App.tsx` `holdCameraOffShown` skips `holdCamera()` -> `12` failed / `9` passed, all 6 `mount` + all 6 `AstraeusScene` second-half I-175 cases on `shownDuringMenu.test.ts`), and **F12-owner** (`App.tsx` `controls.selectedObjectId` returns `""` -> `28` failed / `3` passed on `selectionOwner.test.ts`). **4/4 exact sorted failing-case matches (`main === f132 === HEAD`, `mismatches=0`)**. Unchanged helpers carry `C-261`'s 22/22 proof unchanged. | **Proven** |
| O-121 SC2 (Part C): `I-246` reproductions, teardown isolation, two-viewer orders, repeated stops, shuffle | **1A (`shownDuringMenu.test.ts` first-half failure after `pick("pa")`, counting `hostChildren` + live `document` listeners across all 21 tests):** `main-copy` clean (`maxHostChildren=0`, `maxLiveDocListeners=1` [`selectionchange:1`], `leakedTests=0`); `f132-copy` reproduced `I-246` (`t6: hostChildren=1, liveDocListeners=3 [keydown:1, pointerdown:1, selectionchange:1]`, persisting `liveDocListeners=3` through all 15 remaining tests `t7..t21`, `leakedTests=16`); `head-copy` fixed (`maxHostChildren=0`, `maxLiveDocListeners=1`, `leakedTests=0`). **1B (second-half failure after `aimAt(handle)`):** `main-copy`, `f132-copy`, and `head-copy` all clean (`maxHostChildren=0`, `maxLiveDocListeners=1`, `leakedTests=0`). **2 (`viewerPaths.ts` two-viewer probe, 5 cases):** on `f132-copy`, `5/5` failed with `a` permanently mounted (`a:1, b:0`) and leaked `keydown`/`pointerdown` listeners accumulating `0 -> 2 -> 4 -> 6 -> 8` across tests; on `head-copy`, `5/5` passed — stopping first-then-second (`{a:1,b:1,panelDoc:4}` -> `{a:0,b:1,panelDoc:2}` -> repeated `first.stop()` leaves `b` open -> `{a:0,b:0,panelDoc:0}` -> repeated `second.stop()` safe), stopping second-then-first (`{a:1,b:1,panelDoc:4}` -> `{a:1,b:0,panelDoc:2}` -> repeated `second.stop()` leaves `a` open -> `{a:0,b:0,panelDoc:0}`), `closeRoots()` on two open viewers + repeated `closeRoots()` + late `stop()` calls (`{a:0,b:0,panelDoc:0}`), `first.stop()` then `closeRoots()` twice (`{a:0,b:0,panelDoc:0}`), and `mount` path in both orders + repeated stops (`{a:0,b:0,panelDoc:0}`). **3 (`viewerPaths.test.ts` replay on `f132-copy`):** both cases failed (`2 failed (2)`); passed `2/2` on `head-copy`. **4 (shuffle):** 2 `--sequence.shuffle` seeds (`12345`, `98765`) on all 5 `viewerPaths` test files passed `5/5` files (`87/87` tests) each. | **Proven** |
| O-121 SC3 (Part A): `I-247` CLI replay, boundary probes, temp cleanup | Replayed all 19 CLI & boundary invocations on `f132-copy` vs `head-copy` (table below): every `I-247` malformed/unknown invocation (`--root ""`, `--root=<high-dup>`, `--rot <high-dup>`, positional `<high-dup>`, duplicate `--root <3.00%> --root <high-dup>`, bare `--root`, `--root <3.00%> x`, plus `""` and `--help`) silently exited `0` (or crashed with uncaught `TypeError` for bare `--root`) on `f132-copy`, and all `9/9` exited `1` on `head-copy` with a single clean `copy-paste: use --root <folder>, or nothing for the whole project; got [...]` line, `stack=false`, and `0` leftover temp folders. Running those 9 invocations on `head-copy` with a read-only `TMPDIR` (`0o555`) returned `exit=1` and `cleanRefusalBeforeTmp=true` for all `9/9`, proving no temporary folder is even created on rejected arguments. Adjacent `--root` values (`"   "`, `"--root"`, nonexistent path, regular file) all exit `1` with `0` leaked temp dirs. Boundaries exact on `head-copy`: `3.00%` (`30/1000`) -> `exit=0`; `3.10%` (`31/1000`) -> `exit=1`; empty, ignored-only (`coverage/`, `dist/`, `docs/evidence/`), and blank-only dirs -> `exit=1`; `0` args -> `exit=0` (`2.68%`, `4,996` of `186,350`). Replaying `HEAD`'s `copyPasteGate.test.ts` on `f132-copy` failed all 7 new `I-247` cases (`7 failed \| 4 passed (11)`); passed `11/11` on `head-copy`. | **Proven** |
| O-121 SC3 (Part B): CI, release workflow, and pinned dev-only lockfile | `package.json`, `package-lock.json`, `.github/workflows/ci.yml`, `.github/workflows/publish.yml`, and `.savepoint/health/config.json` are byte-identical to `f132f983` (`C-261` clean `/tmp` `npm ci`, `npm audit`, `npm audit signatures`, and `npm view` proofs carry unchanged). Fresh `npm run lint`, `npm run check:copy-paste`, `workflowParity.test.ts` (`25/25`), and `osv-scanner` inside `savepoint health check O-121` (`0` vulnerabilities) all passed. | **Proven** |

### `I-247` Replay Table (`f132f983` vs `HEAD` `27aed4ac`, `/tmp/recheck-o121-c262/`)

| Invocation | `f132f983` actual | `HEAD` (`27aed4ac`) actual | Leftover temp dirs (`HEAD`) |
|---|---|---|---|
| `--root ""` | **Exit 0** (`2.67%`, 4975/186315) | **Exit 1**: `copy-paste: use --root <folder>, ...` (refused before `mkdtempSync`) | 0 |
| `--root=<high-dup>` (33.33%) | **Exit 0** (`2.67%`, 4975/186315) | **Exit 1**: `copy-paste: use --root <folder>, ...` (refused before `mkdtempSync`) | 0 |
| `--rot <high-dup>` | **Exit 0** (`2.67%`, 4975/186315) | **Exit 1**: `copy-paste: use --root <folder>, ...` (refused before `mkdtempSync`) | 0 |
| `<high-dup>` (positional) | **Exit 0** (`2.67%`, 4975/186315) | **Exit 1**: `copy-paste: use --root <folder>, ...` (refused before `mkdtempSync`) | 0 |
| `--root <3.00%> --root <high-dup>` | **Exit 0** (`3.00%`, 30/1000) | **Exit 1**: `copy-paste: use --root <folder>, ...` (refused before `mkdtempSync`) | 0 |
| `--root` (bare) | Exit 1 with uncaught `TypeError` stack trace (`node:path:1272`) | **Exit 1**: `copy-paste: use --root <folder>, ...` (refused before `mkdtempSync`) | 0 |
| `--root <3.00%> x` | **Exit 0** (`3.00%`, 30/1000) | **Exit 1**: `copy-paste: use --root <folder>, ...` (refused before `mkdtempSync`) | 0 |
| `""` (empty single arg) / `--help` | **Exit 0** (`2.67%`) | **Exit 1**: `copy-paste: use --root <folder>, ...` (refused before `mkdtempSync`) | 0 |
| `--root "   "` / `--root --root` / nonexistent / file | Exit 1 (`jscpd exited with null: undefined`) | Exit 1 (`jscpd exited with null: undefined`) | 0 |
| `--root <3.00%>` / `--root <3.10%>` | Exit 0 (`3.00%`) / Exit 1 (`3.10%`) | Exit 0 (`3.00%`) / Exit 1 (`3.10%`) | 0 |
| `--root <empty \| ignored-only \| blank-only>` | Exit 1 (`no files read under ...`) | Exit 1 (`no files read under ...`) | 0 |
| *(no args, project root)* | Exit 0 (`2.67%`, 4975/186315) | Exit 0 (`2.68%`, 4996/186350) | 0 |

## External Boundaries And Workflow Lock

- **Finite External-Boundary Matrix:**
  - *Local CLI & toolchain (`eslint`, `prettier`, `tsc`, `vite`, `vitest`, pinned & PATH `jscpd@5.4.0`, `osv-scanner`, `savepoint v2.3.1`):* All exited `0` on the first run.
  - *npm cache (`/home/user/.npm` read-only policy):* Used `npm_config_cache=/tmp/recheck-o121/npm-cache` as instructed; `package-lock.json` is unchanged since `f132f983`.
  - *Browser runner:* Reused `docs/evidence/browser-quick-20261229T053345Z/` (9/9 steps exit `0`, 0 error lines; see Browser Policy Decision below).
- **Workflow And Side-Effect Check Lock:**
  - *`tools/health/copy-paste.mjs`:* `chosenRoot(process.argv.slice(2))` runs inside `try` **before** `mkdtempSync` (proven with read-only `TMPDIR`: 9/9 rejected invocations fail cleanly with exit `1` without creating a temp dir) -> `mkdtempSync` -> read `.savepoint/health/config.json` duplication `--ignore` -> spawn pinned `jscpd` -> verify `run.status === 0` -> parse report -> check `lines > 0` -> fail above `3%` naming top 10 repeats -> `catch` prints single `copy-paste:` line and sets `process.exitCode = 1` -> `finally` removes `out` only when `out !== undefined` (`0` `/tmp/copy-paste-*` dirs left behind across all probes and gate runs).
  - *`packages/astraeus/tests/helpers/viewerPaths.ts`:* `rendered()` adds each `Root` to module-level `open = new Set<Root>()`; `stop: () => close(root)` deletes and unmounts only that root (`open.delete(root)` guards repeated stops); `closeRoots()` unmounts every remaining open root (`open.forEach(close)` safely visits all open roots and is idempotent).
  - *Clone hygiene:* `coverage/coverage-final.json` (7 December, intentionally stale) stayed untouched before and after all runs (SHA-256 `111af73fde12fcdfe82a4aee2f7f6e51fe5d7282d6a05181a7995dd2794114d5`, mtime `2026-12-07 18:24:42 +1100`). All probes ran under `/tmp/recheck-o121-c262/`. Nothing in `/home/user/code` was read or changed.
- **Parallel Planning Advice:** Not an acceptance requirement; not evaluated.
- **File Reality:** Verified on disk: all 134 files in `5d05b397..27aed4ac`, `coverage/coverage-final.json`, `docs/evidence/browser-quick-20261229T053345Z/summary.txt`, and the new official health snapshot `sha256:70249d9b...`.

## Gates And Evidence

Run fresh on `27aed4ac` (Node `v22.22.2`, npm `10.9.7`, Savepoint `v2.3.1`, `npm_config_cache=/tmp/recheck-o121/npm-cache`), sequentially, once each:

| Command | UTC window | Elapsed (advisory limit) | Result |
|---|---|---|---|
| `git diff --check 5d05b397..HEAD` | 06:58:06Z | 0.1 s | Exit 0 (no whitespace errors) |
| `npm run lint` | 06:58:06Z–06:58:24Z | 17.6 s (15 s) | Exit 0 (`eslint` + `prettier --check` + `copy-paste: 2.68% (4996 of 186350 lines), limit 3%`). Over advisory limit on sandbox; not a failure. |
| `npm run typecheck` | 06:58:24Z–06:58:36Z | 12.5 s (20 s) | Exit 0 |
| `npm run build` | 06:58:36Z–06:58:40Z | 4.2 s (15 s) | Exit 0 |
| `npm test -- --reporter=default --reporter=junit --outputFile.junit=junit.xml` | 06:58:40Z–06:59:46Z | 65.1 s (55 s) | Exit 0; 421 files passed, 6,540 passed, 2 skipped (6,542 total), 0 failed (`copyPasteGate.test.ts` 11/11, `viewerPaths.test.ts` 2/2, `shownDuringMenu.test.ts` 21/21, `openPausedAndEdgeStop.test.ts` 15/15, `selectionCauseDom.test.ts` 18/18, `selectionOwner.test.ts` 31/31, `workflowParity.test.ts` 25/25, `gateLimits.test.ts` 28/28, `allowlistGrowth.test.ts` 9/9, `slideGestures.test.ts` 25/25, `developerDrawerFolds.test.ts` 32/32). Over advisory limit on sandbox; not a failure. |
| `npm run check:copy-paste` | 06:59:46Z–06:59:47Z | 1.6 s | Exit 0 (`copy-paste: 2.68% (4996 of 186350 lines), limit 3%`; 0 `/tmp/copy-paste-*` dirs left) |
| `npm run check:engine-alone` | 06:59:47Z–07:00:47Z | 59.2 s (40 s) | Exit 0 (`typecheck` 1.3 s, `lint` 4.7 s, `test` 44.5 s — 331 files, 5,264 passed, 1 skipped). Over advisory limit on sandbox; not a failure. |
| `savepoint health check O-121` | 07:00:47Z–07:01:18Z | 31.4 s | Exit 0; created official snapshot `sha256:70249d9b1e472004948dfbc5c2f6921be512b90ab089b74372a9b58ebece0fa1` (`dirty: false`, `commit: 27aed4ac`). Verdict: **Code Health does not block clearance.** |
| Independent probes (`/tmp/recheck-o121-c262/`) | 06:51Z–06:57Z | ~3 min | `I-246` reproduced on `f132f983` and verified fixed on `HEAD` (both halves of `shownDuringMenu.test.ts` + 5/5 two-viewer/order/repeat/listener probes + `viewerPaths.test.ts` 2/2 failing on `f132f983`); `I-247` replayed across 19 invocations on `f132f983` and `HEAD` + read-only `TMPDIR` pre-temp proof + `copyPasteGate.test.ts` 7/7 new cases failing on `f132f983`; 85/85 expanded test names exact across `main`/`f132`/`HEAD`; 2x shuffle runs `87/87` each; 4/4 planted engine faults exact match across `main`/`f132`/`HEAD`. |

**Browser policy decision (`docs/agents/browser-policy.md`):** Reused `C-261`'s decision (**`docs/evidence/browser-quick-20261229T053345Z/`** from `e02b62cd`, 9/9 steps exit `0`, 0 error lines, 300 s). Proof: `git diff --name-only e02b62cd..HEAD -- ':!.savepoint/' ':!docs/evidence/' ':!packages/astraeus/tests/'` returns only `docs/agents/build.md`, `package-lock.json`, `package.json`, `packages/astraeus-site/tests/copyPasteGate.test.ts`, and `tools/health/copy-paste.mjs`. Zero runtime, site, HTML/CSS, demo, data, packaging, example, or browser-script files changed since `e02b62cd` or `f132f983`.

**Extra build gates (`docs/agents/build.md`):**
- `check:engine-alone` and `check:copy-paste`: **Ran and passed.**
- `test:full`: **Not run** (`verification.md` runs `npm test` on a Full Objective Check; `coverage/coverage-final.json` stayed untouched on purpose).
- `check:pack`, `check:public-build`, `check:shelf-split`, `check:node-consumer`, `check:react-consumer`, `check:three-newest`: **Not triggered** (their trigger paths under `docs/agents/build.md` were untouched).

**Code Health breakdown (`sha256:70249d9b1e472004948dfbc5c2f6921be512b90ab089b74372a9b58ebece0fa1`, `dirty: false`):**
- `duplication` (`jscpd-json`): **available, fresh, `good`** — **2.68%** (`4,996` of `186,350` lines, `402` clones, `1,199` sources).
- `complexity` (`lizard-csv`, `name: "eslint"`): **available, fresh, `good`** — highest CCN **20** (`0` over 20, `191` over 10 across `19,954` functions).
- `dependency_vulnerabilities` (`osv-scanner-json`): **available, fresh, `good`** — **0** vulnerabilities across all severities.
- `tests` (`vitest-junit`): **available, fresh, `good`** — **0** failures, **0** errors across `6,542` tests (`2` skipped).
- `coverage` (`vitest-v8-coverage`): **available, stale, `watch`** — **94.04%** (`17,700` / `18,821` statements from the intentionally stale 7 December `coverage/coverage-final.json`, untouched; optional, scoped to `O-122`).

## Issues And Materiality

No Issues were opened by this Check; `I-246` and `I-247` are closed as `verified`. No materiality actions are required.

Existing resolved Issues **I-244** and **I-245** remain untouched and unaffected (`slideGestures.test.ts` 25/25, `developerDrawerFolds.test.ts` 32/32).

## Guardrails, Design Reconciliation And Closure

- **SEC-01, SEC-03:** Satisfied (no secrets; `osv-scanner` 0 vulnerabilities; `package-lock.json` unchanged since `C-261`).
- **ARCH-01..ARCH-06, API-01..API-07, DATA-01:** Satisfied (zero product source, API surface, or data changes; `allowlistGrowth.test.ts` 9/9 and `check:engine-alone` 331/331 pass).
- **TEST-01, TEST-02, TEST-03:** Satisfied (all changed behaviors and both bug fixes `I-246` and `I-247` have named regression tests failing on `f132f983` and passing on `HEAD`, plus independent reproductions and planted-fault parity).
- **TEST-04 & Closure Rules:**
  - Prior structured owner decisions (acceptance or exception) on `O-121` or `T-546`: none recorded (`owner_validation: {required: false}` on `T-546`; no structured `exception` on `O-121` or `T-546`), so no `carried_forward` entry is required.
  - Both `I-246` and `I-247` are now `resolved` (`disposition: verified`, `check: C-262`).
  - Sole owned Task `T-546` (`owner_validation: {required: false}`) remains `status: in_progress`, `stage: audit` with no optional Task Check and no recorded owner Task-check waiver yet. Under `docs/agents/verification.md` and `savepoint-check` Closure Rules, this `CLEAR` Full Objective Check satisfies the mandatory Objective Check gate; before marking `T-546` `done` and closing `O-121`, the owner records an explicit Task-check waiver (or requests an optional Task Check) for `T-546`. No Task, Objective, or Goal status was changed here.
- **CODE-01, CODE-02:** Satisfied (highest CCN 20, 0 over 20; no per-frame code touched).
- **Design reconciliation:** Unchanged since `C-261` (`docs/agents/build.md` accurately describes `npm run check:copy-paste`, `tools/health/copy-paste.mjs`, the 3% limit, and `packages/astraeus/tests/helpers`; no architecture change).

## Observations (Non-Blocking)

- **`viewerPaths.test.ts` test title vs stop order tested:** `packages/astraeus/tests/viewerPaths.test.ts:35` is titled `"each of two viewers closes itself, in either order"`, while its body exercises only `first.stop()` then `second.stop()` (not `second.stop()` then `first.stop()`, nor repeated `stop()` on one viewer while another stays open). Independent probes in this session confirmed both orders and repeated stops work cleanly on `viewerPaths.ts`.
- **`copy-paste.mjs` error wording when `spawnSync` fails to spawn (`cwd` missing/not a dir):** Passing a non-empty `--root` value that does not point to an existing directory (such as `"   "`, `"--root"`, a nonexistent path, or a file) fails closed with exit `1` and zero temp leak, printing `copy-paste: jscpd exited with null: undefined` because `spawnSync` sets `run.error` (`ENOENT`/`ENOTDIR`) with `run.status = null` and `run.stderr = undefined`. Including `run.error?.message` would make that error message clearer (optional follow-up).
- **Advisory time limits exceeded on this sandbox:** `lint` 17.6 s (15 s), `test` 65.1 s (55 s), and `check:engine-alone` 59.2 s (40 s); none is a failure (`tools/gate-limits.json`).
- **Carried-over non-blocking observations from `C-261`:** 4 `sceneStandIn.ts` callers do not clear `sceneProps.latest` (pre-existing on `main`), `tools/health/complexity-csv.mjs` (O-120) uses a similar `indexOf("--root")` pattern, stale `coverage` (`94.04%`) is scoped to `O-122`, and mentioning the 3% `lint` gate in `Design.md` Current Technical State is optional. (`C-261`'s observation on the duplicate inline `AstraeusScene` render block in `shownDuringMenu.test.ts` was cleaned up in `27aed4ac`.)

## Code Style Review

- [x] STYLE-01 **One job per file**
- [x] STYLE-02 **One job per function**
- [ ] STYLE-03 **Test branches** — `packages/astraeus/tests/viewerPaths.test.ts:35-42` checks only `first.stop()` then `second.stop()` despite its title `"in either order"` (both orders and repeated stops were proven independently on `viewerPaths.ts`; advisory only).
- [x] STYLE-04 **Types document intent**
- [x] STYLE-05 **Build only what is needed**
- [x] STYLE-06 **Handle errors at boundaries**
- [x] STYLE-07 **One source of truth**
- [x] STYLE-08 **Comments explain why**
- [x] STYLE-09 **Content lives in data**
- [ ] STYLE-10 **Small diffs** — `5d05b397..27aed4ac` spans 134 files across the full Objective (inherent to deduplicating ~100 test files; the remediation commit `f132f983..27aed4ac` itself is small and focused).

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

- **Node 24 and GitHub Actions CI:** Verified locally on Linux, Node `v22.22.2`, npm `10.9.7`; Node 24 and live GitHub Actions runs (`ci.yml`, `publish.yml`) cannot be executed from this local session (`workflowParity.test.ts` `25/25` verified workflow parity statically).
- **Read-only `/home/user/.npm`:** `npm_config_cache=/tmp/recheck-o121/npm-cache` was used for npm commands due to sandbox policy (not a product fault).
- **Stale coverage (`coverage/coverage-final.json`):** Intentionally stale 7 December copy (SHA-256 `111af73fde12fcdfe82a4aee2f7f6e51fe5d7282d6a05181a7995dd2794114d5`, unchanged before and after); `npm run test:full` was not run.
- **Browser validation:** Reused `docs/evidence/browser-quick-20261229T053345Z/` (`C-260` on `e02b62cd`, 9/9 steps exit `0`, 0 error lines) under `docs/agents/browser-policy.md` because zero runtime, site, HTML/CSS, demo, data, packaging, example, or Playwright files changed since `e02b62cd`.
- **Untriggered release gates:** `check:pack`, `check:public-build`, `check:shelf-split`, `check:node-consumer`, `check:react-consumer`, and `check:three-newest` were not run because their trigger paths under `docs/agents/build.md` were untouched.
