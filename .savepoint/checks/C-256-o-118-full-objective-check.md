---
id: C-256
scope: {kind: objective, id: O-118}
result: CLEAR
checked_by: {role: checker, session: check-o118-c256-20261229}
executed_session: check-o117-c254-20261229
checked_at: '2026-12-29T01:54:11Z'
health_snapshot: 'sha256:12f4d479b83cb216791ef794e6e1a3b034321b02140d6f780b07a86338b50bbd'
reviewed:
  base_commit: 0681f47ed46d83c417a89d0a5c9b3ae3bf4a0b8d
  head_commit: 2d12814d56242920dd02b9995cc3d6c71753844f
  files: [".savepoint/objectives/O-118-tests-that-pass-every-time/Objective.md", ".savepoint/objectives/O-118-tests-that-pass-every-time/tasks/T-540-make-the-two-viewers-test-read-the-right-viewer.md", "packages/astraeus/tests/slideGestures.test.ts"]
  dependencies: [packages/astraeus/src/app/App.tsx, packages/astraeus/src/app/AstraeusScene.tsx, packages/astraeus/src/app/sceneContentsHooks.ts, packages/astraeus/src/api/mount.ts, packages/astraeus/src/api/AstraeusScene.tsx, packages/astraeus/tests/twoViewers.test.ts, packages/astraeus/tests/domSetup.ts]
issues: []
supersedes: null
---

# C-256: O-118 Full Objective Check

Fresh, independent session; did not plan or build this work. Reviewed `0681f47e..2d12814d` on branch `o118-code-health` (Objective O-118 under Goal G-041, sole owned Task T-540, Issue I-244).

**CLEAR.** All locally verifiable acceptance criteria (O-118 success conditions 1 to 3 and the local part of condition 4, plus I-244 Proof Needed) are proven by independent evidence, every configured gate passes fresh, and Code Health reports `tests` as `good` and does not block clearance. **I-244 is resolved as `verified`.** Condition 4's GitHub CI confirmation on Node 22 and Node 24 is **owed at the owner's next push**, as the Objective states. No new Issues were opened and no materiality actions are required.

## Scope Lock

1. **Requirements:** O-118 Success Conditions 1 to 4; T-540 Done When; I-244 Proof Needed; Guardrails API-03, SEC-01, TEST-01 to TEST-04, CODE-01, STYLE-01 to STYLE-10 (advisory); `quality_gates` in `.savepoint/config.yml`; `docs/agents/verification.md`, `docs/agents/build.md`, `docs/agents/browser-policy.md`; Design reconciliation; official `savepoint health check O-118`.
2. **Changed files and entry points:** Only one non-`.savepoint/` file changed in `0681f47e..2d12814d`: `packages/astraeus/tests/slideGestures.test.ts` (+14/-13 lines), alongside `.savepoint/` metadata (`Objective.md`, `T-540`, `router.md`, `task-ids.yml`). Supported surfaces verified: `mount(element, scene, { panning })` and `<AstraeusScene scene={scene} panning={...} />` per-viewer `panning` isolation, the `slideGestures.test.ts` stand-in `AstraeusScene` `WeakMap` capture and `controls(viewer)` helper, and every other test file in `packages/` that reads rendered props from a mocked scene.
3. **Directly relied-on runtime behavior:** `packages/astraeus/src/app/App.tsx` per-instance `controls = useRef<SceneControls>(...)` (line 501), `controls.current.panning = panning === true` (line 676), and the 100 ms `window.setInterval` clock poll (lines 753-764); `packages/astraeus/src/api/mount.ts:84` and `packages/astraeus/src/api/AstraeusScene.tsx:267` passing `panning` per mounted `<App>`; `packages/astraeus/src/app/sceneContentsHooks.ts:201,210,216` reading `controls.panning`; React 19 inline callback `ref` execution on mount and re-render.
4. **Matrix axes and cells:** Covered in the matrix below (public surfaces, option shapes and orderings, redraw/timer transitions, mutation/fault injection, multi-file test-suite audit, gates and health). Not applicable with scope reasons: serialization round trips and text-width/Unicode classes (no serialized format or text width in scope); terminal/output sinks (no CLI output code changed); persistent storage/transactions (in-memory DOM/React test harness only); browser runner re-execution (reused from unchanged `cf658454`, see Gates).
5. **Issue admission boundary:** Any reproducible failure of O-118 SC1-SC4 (local), weakened or bypassed test assertion, unaddressed multi-viewer `latest`-prop race in another test file, shared `panning` state in the engine, or failing gate/health blocker admits an Issue.

## Coverage Matrix

All independent probes ran from scratch copies in `/tmp/check-o118-c256-probes/` against repository source without modifying the checkout.

| Requirement / Axis | Cells tested | Result & evidence |
|---|---|---|
| O-118 SC1: Cause reproduced and named | Old test (`git show 0681f47e:packages/astraeus/tests/slideGestures.test.ts`) under 60-120 ms busy wait (`60 + (i % 61)` ms) before second mount, 150 runs (`01-old-repro.test.ts`); source inspection of `App.tsx`, `mount.ts`, `api/AstraeusScene.tsx`, `sceneContentsHooks.ts`, `scenePointer.ts`, `sceneKeys.ts`, `cameraSlide.ts`; per-viewer render counter across 150 ms wait (`03-adversarial-and-renders.test.ts`). | **Proven.** Old test failed **18 of 150** runs, every failure returning `[true, true]` (e.g. runs 27-31 at 87-91 ms). Render counter proved both viewer 1 and viewer 2 redraw (`2 -> 3` renders each) during the 150 ms wait on `App.tsx:754`'s 100 ms clock timer. Engine holds no shared `panning` state; the fault was solely the test's singleton `sceneProps.latest`. |
| O-118 SC2 & I-244: 150/150 pass after repair | Repaired test (`HEAD:packages/astraeus/tests/slideGestures.test.ts`) under identical 150-run 60-120 ms busy wait plus the test's 150 ms redraw wait (`02-repaired-repro.test.ts`). | **Proven.** **150 of 150 passed** (`failures: 0`, `sameRef: 0` across all 150 runs: each viewer always resolved to a distinct `SceneControls` instance). |
| O-118 SC2 & I-244: Still fails when two viewers share option | Three fault modes (`03-adversarial-and-renders.test.ts`, `04-engine-leak-mutation.test.ts`): **M1** second viewer also given `{ panning: true }`; **M2** mutated `App-mutated.tsx` where module-level `panning` is set on mount (last mount wins, overwriting viewer 1 on its 100 ms redraw); **M3** mutated `App-mutated.tsx` where `panning: true` sticks across viewers. | **Proven.** Baseline passes `[true, false]`. M1 yields `[true, true]`; M2 yields `[false, false]`; M3 yields `[true, true]` — all three fail `toEqual([true, false])`. |
| Assertion strength & `WeakMap` ref behavior | Diff audit of `slideGestures.test.ts` (all 25 cases); **A1** inline `ref` updates `controlsOf` when `AstraeusScene` re-renders with a new `controls` reference; **A2** all 6 pairings (`mount`/`AstraeusScene`, `(true,false)` and `(false,true)`) after 150 ms redraw; **A3** unmounting viewer 1 leaves viewer 2's controls intact after 150 ms; **A4** empty host throws loudly rather than falling back to another viewer. | **Proven.** No assertion weakened (25/25 cases pass in `slideGestures.test.ts`). Reading live `controls()` after the 150 ms wait instead of a pre-second-mount snapshot is stronger (catches M2). A1-A4 all pass. |
| O-118 SC3: Audit other tests for same fault | Programmatic scan and direct read of all 45 test files mocking `../src/app/AstraeusScene` and all `vi.hoisted` mocks across `packages/`: all 20 `sceneProps` files (17 `sceneProps.latest`, 3 `sceneProps.controls`), `pausedRenders.test.ts`, `twoViewers.test.ts`, `sceneMoonScope.test.ts`, `firstDraw.test.ts`, `loadingCoverChain.test.ts`. | **Proven.** No other test has the I-244 fault. Every real-timer `sceneProps` test closes one viewer before opening the next and unmounts in `afterEach` (`onReadyThrows.test.ts` unmounts at test end and never reads `sceneProps.latest`). The one concurrent two-viewer test in a `sceneProps` file (`lifecycle.test.ts:1763`) uses fake interval timers and checks only DOM `[data-testid=scene]` presence. `twoViewers.test.ts` and `sceneMoonScope.test.ts` already use per-element `WeakMap`s; `loadingCoverChain.test.ts` deduplicates `frameState` refs in `canvas.states`. |
| O-118 SC4: `quality_gates`, Code Health `tests: good`, GitHub CI | Fresh run of `lint`, `typecheck`, `build`, `test` (with junit), `git diff --check`, and `savepoint health check O-118`. | **Local part Proven; GitHub CI part Owed.** All four `quality_gates` exited 0 (418 files, 6,518 passed, 3 skipped, 0 failed); official snapshot `tests` measure is `fresh` and `good` (0 failures of 6,521). GitHub CI on Node 22 and Node 24 is owed at the owner's next push. |

## External Boundaries And Workflow Lock

- **Finite External-Boundary Matrix:** No server, provider, or network call is introduced or changed by O-118. The only external-boundary tools invoked by this Check are local Vitest/TypeScript/ESLint/Vite/Savepoint CLI commands (all exited 0; `osv-scanner` inside `savepoint health check O-118` ran cleanly and produced a fresh result; `coverage/coverage-final.json` was absent as expected because a Full Objective Check runs `npm test` rather than `test:full`). Browser runner boundary: reused from `cf658454` (`docs/evidence/browser-20261229T001104Z/`, 16/16 steps exit 0, 0 error lines).
- **Workflow And Side-Effect Check Lock:** Not applicable for implementation (no multi-step command, persistence, or generated-artifact workflow changed; `slideGestures.test.ts` operates in happy-dom memory only). For the check's own test probes, all scratch files were written under `/tmp/check-o118-c256-probes/` leaving the repository working tree untouched apart from the official health snapshot, this Check record, and the I-244 update.
- **Parallel Planning Advice:** Not an acceptance requirement; not evaluated.
- **File Reality:** Verified on disk: `packages/astraeus/tests/slideGestures.test.ts`, `packages/astraeus/tests/twoViewers.test.ts`, `packages/astraeus/tests/addressDom.test.ts`, `packages/astraeus/tests/lifecycle.test.ts`, `packages/astraeus/tests/domSetup.ts`, `packages/astraeus/src/app/App.tsx`, and all `.savepoint/` files in `0681f47e..2d12814d`.

## Gates And Evidence

Run fresh on `2d12814d` (Node `v22.22.2`, npm `10.9.7`), sequentially:

| Command | UTC window | Elapsed (advisory limit) | Result |
|---|---|---|---|
| `git diff --check 0681f47e HEAD` | 01:48Z | <1 s | Exit 0 (no whitespace errors) |
| `npm run lint` | 01:50:35Z–01:50:56Z | 21 s (15 s) | Exit 0 (over advisory limit on sandbox; not a failure) |
| `npm run typecheck` | 01:50:56Z–01:51:08Z | 12 s (20 s) | Exit 0 |
| `npm run build` | 01:51:08Z–01:51:13Z | 5 s (15 s) | Exit 0 |
| `npm test -- --reporter=default --reporter=junit --outputFile.junit=junit.xml` | 01:51:13Z–01:52:45Z | 92 s (55 s) | Exit 0; 418 files passed, 6,518 passed, 3 skipped (6,521 total), 0 failed; `slideGestures.test.ts` 25/25 passed. Over advisory time limit on sandbox; not a failure. |
| `savepoint health check O-118` | 01:52:54Z–01:53:19Z | 25 s | Exit 0; created official snapshot `sha256:12f4d479b83cb216791ef794e6e1a3b034321b02140d6f780b07a86338b50bbd` (`dirty: false`, `commit: 2d12814d`). Verdict: **Code Health does not block clearance.** |
| Probe run 1 (`01-old-repro.test.ts`, `02-repaired-repro.test.ts`) | 01:49:27Z–01:50:17Z | 42.2 s | Exit 0; old test failed 18/150 (`[true,true]`); repaired test passed 150/150 (`sameRef: 0`). |
| Probe run 2 (`03-adversarial-and-renders.test.ts`, `04-engine-leak-mutation.test.ts`) | 01:49:14Z–01:49:18Z | 4.4 s | Exit 0; 14/14 passed (redraw count `2->3` on both viewers, mutations M1/M2/M3 caught, A1-A4 passed). |

**Skipped tests note:** Three tests skipped in `npm test`: the two standard opt-in tests (`apollo11Reconstruction.test.ts` byte-identical second run; `listedOrbitGroup.test.ts` `ASTRAEUS_PERF=1`) plus `packages/astraeus-site/tests/allowlistGrowth.test.ts` (`skipped: git or ref main is not available (shallow checkout?)`) because this isolated clone has only branch `o118-code-health` and no `main` ref. `git diff --name-only 0681f47e..HEAD` proves no allowlist or source import file changed.

**Browser steps decision (`docs/agents/browser-policy.md`):** Not rerun; **`docs/evidence/browser-20261229T001104Z/` reused** (full 16-step tier on `cf658454`, 412 s of 450 s, all 16 steps exit 0 with 0 error lines, including every quick-tier step plus `two-viewers` and `slide`). Proof of unchanged browser inputs: `git diff --name-only cf658454..HEAD` touches only `.savepoint/` records and `packages/astraeus/tests/slideGestures.test.ts`, a happy-dom Vitest unit test never imported by the site build, packaged engine, or Playwright validation scripts. No path on any `browser-policy.md` list (Camera, Layout, Shaders, Sky, Packaging, any full-tier step list, `examples/`, or public API surface) changed; under `browser-policy.md` a later check reuses the earlier run rather than duplicating browser runs for unchanged code.

**Extra build gates (`docs/agents/build.md`):** `check:engine-alone`, `check:pack`, `check:public-build`, `check:shelf-split`, `check:three-newest`, and `test:full` are not triggered because no source, import, `package.json`, build config, shader, shelf part, public-build, or release artifact changed.

**Code Health breakdown (`sha256:12f4d479b83cb216791ef794e6e1a3b034321b02140d6f780b07a86338b50bbd`):**
- `tests` (`vitest-junit`): **available, fresh, `good`** — 0 failures / 0 errors across 6,521 tests (3 skipped).
- `complexity` (`lizard-csv`): available, fresh, `needs_attention` — highest CCN 199 (standing repo-wide observation; scoped to O-120).
- `duplication` (`jscpd-json`): available, fresh, `watch` — 3.72% (standing repo-wide observation; scoped to O-121).
- `dependency_vulnerabilities` (`osv-scanner-json`): available, fresh, `watch` — 2 medium findings (`semver 6.3.1` and `semver 7.8.5`, `GHSA-rfgr-cjwv-66j6`; 0 high/critical; standing observation scoped to O-119).
- `coverage` (`vitest-v8-coverage`): **absent, `unknown`** — collection failure ("no report at `coverage/coverage-final.json`"). Expected on a Full Objective Check in a fresh clone because `build.md` runs `npm test` rather than `test:full` (scoped to O-122). Optional; does not block.

## Guardrails, Design Reconciliation And Closure

- **API-03:** Satisfied — engine keeps `panning` isolated per viewer across all embedding pairings (`mount` and `<AstraeusScene>`).
- **TEST-01, TEST-02, TEST-03:** Satisfied — named positive, negative, failing-before, passing-after, and mutation-killing evidence recorded.
- **TEST-04:** T-540 has `owner_validation: {required: false}` and is at `status: in_progress`, `stage: audit`, with neither an optional Task Check nor a recorded owner waiver yet. Before the owner sets T-540 to `status: done` (and closes O-118), T-540 needs an explicit owner Task-check waiver (or an optional Task Check) under `docs/agents/verification.md`.
- **CODE-01, SEC-01:** Satisfied (`npm run lint` passes; no secrets).
- **Design reconciliation:** Checked `.savepoint/Design.md` overview and the sliding section (line 64: `panning` read live as `SceneControls.panning`). No architecture or engine behavior changed; Design matches reality.
- **Owed post-push verification:** Condition 4's GitHub CI check on Node 22 and Node 24 is owed at the owner's next push.

## Materiality

No Issues were opened; no materiality actions are required.

## Observations (Non-Blocking)

- Advisory time limits exceeded on this sandbox: `npm run lint` took 21 s (limit 15 s) and `npm test` took 92 s (limit 55 s); neither is a failure.
- In `packages/astraeus/tests/slideGestures.test.ts:389-390`, `second.unmount()` and `other.remove()` sit after the `expect(...)` rather than in `try/finally` (pre-existing from `0681f47e`, and it is the final test in the file).
- T-540's evidence noted "18 files" when counting tests reading the latest drawn scene (matching the 17 remaining `sceneProps.latest` files plus `slideGestures.test.ts`); this Check audited all 20 `sceneProps` files (including the 3 `sceneProps.controls` files: `developerDrawerFolds.test.ts`, `pointsFold.test.ts`, `scaleAidsFold.test.ts`) plus `pausedRenders.test.ts` and confirmed none has the I-244 fault.
- Standing repository-wide Code Health signals outside O-118: complexity 199 (O-120), duplication 3.72% (O-121), 2 medium `semver` findings (O-119), absent coverage report in this clone (O-122).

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
- [x] STYLE-10 **Small diffs**

## Full Check Progress Checklist

- [x] Establish Scope
- [x] Freeze The Check Scope
- [x] Turn Acceptance Into Invariants
- [x] Build The Mandatory Coverage Matrix
- [x] Finite External-Boundary Matrix (local CLI/test tools only; browser runner reused from `cf658454`)
- [x] Workflow And Side-Effect Check Lock (not applicable: in-memory happy-dom test only)
- [x] Matrix Completion Lock
- [x] Parallel Planning Advice (not an acceptance requirement)
- [x] Perform The Adversarial Pass
- [x] Re-check After Remediation (not applicable: first Check)
- [x] Verify File Reality
- [x] Verify Evidence And Gates
- [x] Collect Code Health Evidence
- [x] Complete The Issues Pass
- [x] Summarize Materiality
- [x] Review Code Style

## Limits

- Tested locally on Node `v22.22.2` only; Node 24 was not available here, and GitHub Actions CI on Node 22 and Node 24 is owed at the owner's next push (O-118 SC4).
- `packages/astraeus-site/tests/allowlistGrowth.test.ts` skipped in this isolated single-branch clone because no `main` git ref is present (confirmed by diff that no allowlist or source import changed).
- `coverage/coverage-final.json` is absent in this isolated clone (`npm test` does not write coverage per `docs/agents/build.md`), so `coverage` in the health snapshot is `unknown`.
- Browser steps were not rerun; `docs/evidence/browser-20261229T001104Z/` from `cf658454` was reused under `docs/agents/browser-policy.md` because no runtime, site, CSS, packaging, example, or browser-script file changed since that run.
