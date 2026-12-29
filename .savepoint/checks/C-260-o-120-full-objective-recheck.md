---
id: C-260
scope: {kind: objective, id: O-120}
result: CLEAR
checked_by: {role: checker, session: check-o120-c260-20261229}
executed_session: check-o117-c254-20261229
checked_at: '2026-12-29T05:41:00Z'
health_snapshot: 'sha256:57373b824686df594e47230bcacb3c01f7f64f83523684aedb3d2031ddb8c375'
reviewed:
  base_commit: e47914f42599d459dee42cbf477f5f1df910c842
  head_commit: e02b62cd6de5a5f569afb35ea0625a8cc8a92204
  files: [".savepoint/Design.md", ".savepoint/checks/C-258-o-120-full-objective-check.md", ".savepoint/checks/C-259-o-120-full-objective-recheck.md", ".savepoint/health/config.json", ".savepoint/health/snapshots/2c82e6514ac7985d4834b3fe765c392985879b8c6935abbdced6373f4b686002.json", ".savepoint/health/snapshots/57373b824686df594e47230bcacb3c01f7f64f83523684aedb3d2031ddb8c375.json", ".savepoint/health/snapshots/8606bbedbbfb2218a49bcee4d25353a4042612ce14cc684633ca3b0c715a45c4.json", ".savepoint/issues/I-245-developer-drawer-reopen-test-failed-once-under-load.md", ".savepoint/objectives/O-120-complexity-measured-accurately-at-20/Objective.md", ".savepoint/objectives/O-120-complexity-measured-accurately-at-20/tasks/T-542-read-complexity-from-the-project-s-own-checker.md", ".savepoint/objectives/O-120-complexity-measured-accurately-at-20/tasks/T-543-review-the-twelve-functions-at-the-limit.md", ".savepoint/objectives/O-120-complexity-measured-accurately-at-20/tasks/T-544-try-the-stricter-limit-of-10-on-eight-input-checks.md", ".savepoint/objectives/O-120-complexity-measured-accurately-at-20/tasks/T-545-bring-the-rest-of-the-input-and-setup-code-to-10.md", ".savepoint/releases/G-041-code-health-five-out-of-five/Release.md", ".savepoint/router.md", ".savepoint/task-ids.yml", "docs/agents/build.md", "docs/evidence/browser-quick-20261229T034129Z/group-labels/results.json", "docs/evidence/browser-quick-20261229T034129Z/look-out/results.json", "docs/evidence/browser-quick-20261229T034129Z/meteor-shower/results.json", "docs/evidence/browser-quick-20261229T034129Z/orbit-lines/results.json", "docs/evidence/browser-quick-20261229T034129Z/planets-phone/results.json", "docs/evidence/browser-quick-20261229T034129Z/smoke-public-showers/results.json", "docs/evidence/browser-quick-20261229T034129Z/smoke/results.json", "docs/evidence/browser-quick-20261229T034129Z/summary.txt", "docs/evidence/browser-quick-20261229T034129Z/synthetic-journey/results.json", "docs/evidence/browser-quick-20261229T034129Z/views/results.json", "docs/evidence/browser-quick-20261229T053345Z/summary.txt", "docs/evidence/browser-steps-20261229T035350Z/smoke/results.json", "docs/evidence/browser-steps-20261229T035350Z/summary.txt", "packages/astraeus-site/tests/complexityCsv.test.ts", "packages/astraeus/CHANGELOG.md", "packages/astraeus/src/api/aboutInput.ts", "packages/astraeus/src/api/activity.ts", "packages/astraeus/src/api/assembleScene.ts", "packages/astraeus/src/api/bodies.ts", "packages/astraeus/src/api/bodySetChecks.ts", "packages/astraeus/src/api/cameraRequest.ts", "packages/astraeus/src/api/data.ts", "packages/astraeus/src/api/fixedPoints.ts", "packages/astraeus/src/api/given.ts", "packages/astraeus/src/api/group.ts", "packages/astraeus/src/api/groupLookInput.ts", "packages/astraeus/src/api/inputChecks.ts", "packages/astraeus/src/api/lookInput.ts", "packages/astraeus/src/api/planBodies.ts", "packages/astraeus/src/api/planBodySets.ts", "packages/astraeus/src/api/planCamera.ts", "packages/astraeus/src/api/planGroups.ts", "packages/astraeus/src/api/planLabels.ts", "packages/astraeus/src/api/planMoonPanel.ts", "packages/astraeus/src/api/planParts.ts", "packages/astraeus/src/api/planPaths.ts", "packages/astraeus/src/api/planPicker.ts", "packages/astraeus/src/api/planPlaces.ts", "packages/astraeus/src/api/planSkyFigures.ts", "packages/astraeus/src/api/planStory.ts", "packages/astraeus/src/api/planTimeline.ts", "packages/astraeus/src/api/planViews.ts", "packages/astraeus/src/api/scene.ts", "packages/astraeus/src/api/shownDuring.ts", "packages/astraeus/src/api/story.ts", "packages/astraeus/src/api/sunOrbit.ts", "packages/astraeus/src/api/switches.ts", "packages/astraeus/src/api/viewerClock.ts", "packages/astraeus/src/api/viewerPanels.ts", "packages/astraeus/src/api/viewerSelection.ts", "packages/astraeus/src/api/viewerZones.ts", "packages/astraeus/src/api/views.ts", "packages/astraeus/src/shell/ObjectControls.tsx", "packages/astraeus/src/shell/panels/usePanels.ts", "packages/astraeus/tests/developerDrawerFolds.test.ts", "tools/health/complexity-csv.mjs"]
  dependencies: ["eslint.config.js", "package.json", "package-lock.json", "tools/lint/use-typescript6.cjs", "tools/check-packs.mjs", "tools/check-engine-alone.mjs", "tools/check-node-consumer.mjs", "tools/gate-limits.json", "packages/astraeus/src/api/index.ts", "packages/astraeus/api-surface.lock.json", "packages/astraeus-site/tools/validate/browser-steps.mjs", "packages/astraeus-site/tools/validate/runner.mjs", "packages/astraeus-site/tools/validate/browser-smoke.mjs", "packages/astraeus-site/index.html", "packages/astraeus-site/assets.html", "packages/astraeus-site/components.html"]
issues: []
supersedes: C-259
---

# C-260: O-120 Full Objective Re-check (superseding C-259; including I-245)

Fresh, independent checker session (`check-o120-c260-20261229`); did not plan or build this work, and repaired nothing. Re-checked `O-120` (Tasks `T-542` to `T-545`, Goal `G-041`) and the direct repair of `I-245` on `e47914f4..e02b62cd` (branch `o120-complexity`, clean tree at the start), keeping `C-258`'s frozen scope lock. The owner asked for this further re-check after `C-259` stopped at the convergence limit; this environment has no TLS-intercepting proxy, so Chromium can load Google Fonts.

## Closure Map Of Prior Issues

- **Issues opened by `C-258` or `C-259`:** none.
- **Unmet requirement of `C-258` and `C-259` (`O-120-SC6`, the browser `smoke` step never passed in an independent Check session):** **closed.** This session ran the whole browser command `C-258` chose, once; all nine steps exited 0, `smoke` with 18 of 18 loads and 0 error lines (`docs/evidence/browser-quick-20261229T053345Z`).
- **`I-245`:** **closed as `verified`** by this Check (its files are unchanged since `583c9770`; its reproduction, its tests and a repeat under load all passed here).

## Verdict

**`CLEAR`.** Every Success Condition of `O-120` and `I-245`'s Proof Needed is proven by evidence this session produced or re-ran; all four `quality_gates`, the three project gates the frozen SC6 cell names, and the one browser command exited 0 on the first and only run of each; Code Health does not block clearance. No Issue was opened.

## Frozen Scope Lock

`C-258`'s numbered Scope Lock (items 1 to 5) is reused unchanged: requirements (`O-120` SC1 to SC6 and Architectural Considerations, `T-542` to `T-545`, `I-245` Proof Needed, the Guardrails it lists, `quality_gates`, the verification, build and browser policies, Design reconciliation, the official health check); the 55 files of `e47914f4..583c9770`; the relied-on runtime behaviour; the matrix axes and not-applicable cells; the Issue admission boundary. No axis, layer or interpretation was added.

## Re-check Admission Ledger

Written before the probes ran.

| Re-check item | Prior Issue or claim | Exact frozen cell | Allowed result |
|---|---|---|---|
| Diff since `583c9770` | `C-259` and `T-545` "After C-258": no code changed | Scope Lock items 1 to 3 | Proven / Issue |
| One complete browser run | `C-258`, `C-259` unmet `O-120-SC6`; executor's `browser-steps-20261229T035350Z` (a claim) | SC6 Part B | Proven / Unverified / Issue (product fault only) |
| Fresh `quality_gates`, `check:pack`, `check:engine-alone`, `check:node-consumer` | Earlier Checks' gate results | SC6 Part A | Proven / Unverified / Issue |
| Converter and config on HEAD and on `main` | `C-258` proofs | SC1 and SC2 (`T-542`) | Proven / Issue |
| Counts at 20 and over 10; source read of the diff | `C-258` proofs | SC3 (`T-543`), SC4 (`T-544`), SC5 (`T-545`) | Proven / Issue |
| `main` against HEAD comparison (the original reproductions, re-run here) | `C-258` 19 of 19 | SC6 Part A | Proven / Issue |
| `I-245` reproduction, tests, repeat under load | `C-258` proofs, `C-259` re-run | `I-245` | Proven / Issue |
| Prior owner decisions | none structured on `O-120` | Scope Lock item 1 (Closure Rules) | `carried_forward` entries, if any |

## What Changed Since 583c9770

`git diff --name-status 583c9770..HEAD` lists only `.savepoint/` records (Checks `C-258` and `C-259`, two health snapshots, `I-245` history, the `T-545` note) and `docs/evidence/browser-*` result files, in commits `8acdf276` and `e02b62cd`. `git diff 583c9770..HEAD -- ':!.savepoint/' ':!docs/evidence/'` is 0 bytes; `.savepoint/config.yml`, `.savepoint/health/config.json`, `.savepoint/Guardrails.md` and `.savepoint/Design.md` are unchanged. `git diff --check main..HEAD` exits 0. `main` is `e47914f4`, the merge base.

## Coverage Matrix

Probes are in `/tmp/claude-1000/s/505481196994/scratchpad/check-o120-c260/`, against this session's own `git archive main` copy (byte-identical to the tree `C-258` used).

| Frozen cell | Evidence from this session | Class |
|---|---|---|
| SC1 and `T-542`: converter | Read `tools/health/complexity-csv.mjs` whole. Own probe on made-up files: a function under `/* eslint-disable complexity */`, `// eslint-disable-next-line` and `/* eslint complexity: "off" */` is still listed (5 functions, scores 4, 2, 1, 2, 3); `dist/` and `coverage/` are skipped; a file with a syntax error gives exit 1 naming `src/b.tsx:2` and leaves an existing `--out` file untouched; no `--out` gives exit 1. Whole repo: 20,119 functions, 11 columns in every row. `complexityCsv.test.ts` 4 of 4 in `npm test`. | **Proven** |
| SC2 and `T-542`: config and decision | `.savepoint/health/config.json`: provider `lizard-csv`, name `eslint`, Good 20, Watch 20; `eslint.config.js` `complexity: ["error", 20]`; `G-041` Decision 1 records the owner's "20 now, then trial 10". The official snapshot reads `complexity via lizard-csv (eslint)`, `good`. | **Proven** |
| SC3 and `T-543`: the 12 at 20 | Converter on `main`: 0 over 20, exactly 12 at 20 (the 12 `T-543` names). On HEAD: 0 over 20, 8 at 20; `installData`, `buildTracked`, `checkShape` and `assembleScene` left the list; the 8 left each have a reason in `T-543`. `packages/astraeus/src/app` has no diff, so no per-frame code was touched. Read the `data.ts` and `ObjectControls.tsx` diffs: same steps in the same order; the icon and word table gives the same four looks. | **Proven** |
| SC4 and `T-544`: trial of 10 | Read the eight functions' diffs; each split keeps every message and its order. The report (functions, bytes, faults, readability) and the owner's "Keep them and go further" are in `T-544` and `O-120` Decision 1. | **Proven** |
| SC5 and `T-545`: the other 47 | `src/api` over 10: 56 on `main`, 6 on HEAD (`assembleScene` 17, `Scene.stateOf` 16, `#catalogueRefusal` 13, `TimelinePlan.span`, `FixedPointsPlan.add` and `cameraOf` 11), each with a reason in `T-545`. Read the whole `src/api` diff (2,985 lines): all 107 removed conditional spreads tested `=== undefined` (or an equal test) and `given` drops exactly the undefined fields in the same order; `absentOr` equals the removed `!== undefined &&` tests; `isObject` admits arrays as the old tests did; `reachEntry` keeps the old precedence (fitted orbit, then reach, then cover). | **Proven** |
| SC6 Part A: behaviour, API, size | The original 19 comparison cases re-run here against this clone: 19 of 19 pass. Own five cases, also `main` against HEAD, order-sensitive on keys: all 1,024 subsets of ten `addBody` options (all accepted, same reads and definition); 272 single and paired bad `addBody` values (270 refused with the same error, 2 accepted by both); 16 `addFixedPoints`, 20 view camera rules, 10 switch settings, 16 timelines (accepted and refused both present): 0 differences. `src/api/index.ts`, `api-surface.lock.json`, `package.json` and the lockfile are unchanged. `check:pack` 1,874,173 B raw (limit 1,877,500), 539,996 B gzip (limit 540,500); `check:engine-alone` 330 files, 5,262 passed, 1 skipped; `check:node-consumer` 13 of 13. | **Proven** |
| SC6 Part B: browser gate | One command, once, in this session: `npm run check:browser -- --tier quick --step look-out --step synthetic-journey --step views --step meteor-shower --step group-labels --step orbit-lines --skip-examples`, exit 0, 300 s (limit 531 s), nine steps each exit 0 with 0 error lines. `smoke`: 18 loads, 0 failed; `index-page`, `assets-page` and `components-page` pass at desktop and phone size. | **Proven** |
| `I-245` | Re-ran the original reproduction against this clone: 5 of 5 (the forced close and reopen shuts the drawer on `main` and not on HEAD, wide and phone; the phone rule and host-driven mode cases hold). `npm test`: `developerDrawerFolds.test.ts` 32 of 32, `panelPlacementDom.test.ts` 12 of 12. Repeat under load (8 busy loops, 3 rounds of 2 concurrent runs of both files): 6 of 6 runs, 44 of 44 each. Read the `usePanels.ts` diff: the follow effect runs before the mirror effect and ignores a close the mode caused. | **Proven** |

Not applicable, as in `C-258`: text width, persistent stores, registry publish.

## Reuse Decision

Nothing is reused as gate evidence. `docs/agents/verification.md` allows reuse of a successful full result for metadata-only corrections; code is provably unchanged, so reuse of `C-259`'s non-browser gates was arguable, but every gate was cheap, so each ran fresh. For the browser gate, `docs/agents/browser-policy.md` means one command, once; `C-258`'s run exited 1 and the executor's `--step smoke` run is a claim, so there was no successful run to reuse. One complete run of the command the checker chooses from the diff is the policy's own form, and avoids pairing eight steps from one session with one from another. The step choice was re-derived from the diff and equals `C-258`'s: camera (`cameraRequest.ts`, `planCamera.ts`), layout (`src/shell/`) and sky (`planSkyFigures.ts`) paths add `look-out`; `shell/panels/` adds `synthetic-journey`; `planViews.ts`, `views.ts` add `views`; `planStory.ts`, `story.ts` add `meteor-shower`; `planLabels.ts` adds `group-labels`; `sunOrbit.ts` adds `orbit-lines`; no packaging, `examples/` or public surface change, so `--skip-examples`; `two-viewers`, `slide` and `catalogue` paths are untouched. The earlier Checks' probes were reused only as test text, re-run here; their results were not.

## Gates And Evidence

Node `v22.22.2`, npm `10.9.7`, Savepoint `v2.3.1`, Linux, 16 cores, HEAD `e02b62cd`. Each command ran once, one after another; none was rerun.

| Command | UTC | Time (advisory limit) | Result |
|---|---|---|---|
| `git diff --check main..HEAD` | 05:26Z | under 1 s | exit 0 |
| `npm run lint` | 05:28:25Z | 14.2 s (15 s) | exit 0 |
| `npm run typecheck` | 05:28:39Z | 12.1 s (20 s) | exit 0 |
| `npm run build` | 05:28:51Z | 3.5 s (15 s) | exit 0 |
| `npm test -- --reporter=default --reporter=junit --outputFile.junit=junit.xml` | 05:28:55Z | 46.6 s (55 s) | exit 0; 419 files, 6,527 passed, 2 skipped; fresh `junit.xml` (6,529 tests, 0 failures, 0 errors) |
| `npm run check:pack` | 05:30:25Z | 25.1 s (35 s) | exit 0; sizes above; both self-proofs pass |
| `npm run check:engine-alone` | 05:30:50Z | 40.6 s (40 s) | exit 0; 330 files, 5,262 passed, 1 skipped |
| `npm run check:node-consumer` | 05:31:30Z | 6.9 s (15 s) | exit 0; 13 of 13 |
| Probes (comparison, `I-245`, converter) | 05:31:52Z to 05:33Z | seconds | all pass; see Limits for two first-run faults of the checker's own probe |
| `npm run check:browser -- --tier quick --step look-out --step synthetic-journey --step views --step meteor-shower --step group-labels --step orbit-lines --skip-examples` | 05:33:45Z to 05:38:45Z | 300 s (531 s) | **exit 0.** `smoke` 39 s, `orbit-lines` 56 s, `synthetic-journey` 77 s, `smoke-public-showers` 3 s, `planets-phone` 8 s, `meteor-shower` 14 s, `views` 21 s, `look-out` 73 s, `group-labels` 6 s; each exit 0, error-lines 0, inside its limit. Evidence `docs/evidence/browser-quick-20261229T053345Z`; logs `/tmp/astraeus-check-logs-l4gkg7` |
| `I-245` repeat under load | 05:38:50Z | about 25 s | 6 of 6 runs exit 0 |
| `savepoint health check O-120` | 05:39:21Z to 05:39:34Z | 13 s | exit 0; snapshot created; "Code Health does not block clearance." |

Ports: the browser run used 5479 and 5480, both free. `localhost:5490` (the owner's preview) and a process on 5173 that this session did not start were left alone; nothing was stopped.

## Code Health

Official snapshot `sha256:57373b824686df594e47230bcacb3c01f7f64f83523684aedb3d2031ddb8c375` (commit `e02b62cd`, `dirty: true` only because this run's untracked browser evidence folder was present). Verdict: does not block clearance; it supports the result and does not grant it. Separate statements:

- complexity (`lizard-csv`, named `eslint`): fresh, **good**; highest 20, 0 over 20, 191 over 10, 20,119 functions; unchanged over 3 official checks.
- tests (`vitest-junit`): 0 failures, 0 errors of 6,529 (2 skipped), read from this session's `junit.xml`; marked **stale**, watch, because the browser run wrote its evidence folder after `junit.xml`. No code or test changed in between; the `npm test` gate itself passed.
- dependency vulnerabilities: fresh, **good**, 0.
- duplication: fresh, watch, 3.71% (550 clones); scoped to `O-121`.
- coverage: **stale** on purpose, watch, 94.04% from the 7 December file (SHA-256 `3808783c…` before and after every command); scoped to `O-122`.

## External Boundaries, Workflow Lock, File Reality

- External boundary: Google Fonts answered (HTTP 200) and the three static pages loaded with no console error; no proxy is set here. The other cells stand as `C-258` classified them.
- Workflow lock: the converter still writes `--out` only after every file parsed (probed above); the effect order in `useMirroredPanels` is as `C-258` traced (read here).
- Parallel Planning Advice: not an acceptance requirement; not evaluated.
- File reality: every file named in `T-542` to `T-545`, `I-245` and the earlier Checks exists; the new evidence folder holds `summary.txt` and nine `results.json` files. After this Check the tree's only changes are this record, the `I-245` update, the new snapshot and the new evidence folder. Nothing in `/home/user/code` was read or changed.

## I-245

Resolved as `verified` by this Check: cause reproduced on `main`, repair holds on HEAD, the regression test and its neighbours pass, also six times under load, and the `synthetic-journey` browser step passed.

## Guardrails, Owner Decisions, Design, Closure

- Guardrails `SEC-01`, `SEC-03`, `ARCH-01` to `ARCH-06`, `API-01` to `API-07`, `DATA-01`, `TEST-01` to `TEST-03`, `CODE-01`, `CODE-02`: satisfied on the evidence above (`TEST-02`: `I-245` has its regression test).
- Prior owner decisions: no structured acceptance or exception exists on `O-120` or its Tasks, so there is no `carried_forward` entry to write. The prose decisions (`G-041` Decision 1, `O-120` Decision 1) are unchanged.
- Design: the Code Health paragraph of `.savepoint/Design.md` matches the config, the converter and `docs/agents/build.md`.
- Closure (`TEST-04`), for the owner, not done here: `T-542` to `T-545` are `in_progress` at `audit` with no Task Check; each needs a Task Check or an explicit owner waiver before the owner sets it done, and `T-544` (`owner_validation.required`) needs the owner's acceptance recorded in its structured form. With those, this Check lets the owner close `O-120`. No Task, Objective or Goal status was changed.

## Materiality

No Issues; no materiality actions are required.

## Observations (Non-Blocking)

- `FixedPointsPlan`'s internal layer object now lists its number arrays after its other fields; no public read or built definition showed a difference in 16 cases.
- `addBody` accepts `description: ""` on `main` and on HEAD alike (older behaviour, outside this Objective).
- Carried from `C-258`: the `near: null` crash text in `setTimeline`, the `Math.max(...)` spread in the converter, the `**/data/**` exclusion.
- Carried from `C-259`: the three static pages depend on an outside font host, which fails this gate behind a TLS-intercepting proxy; browser run summaries record no commit or toolchain.
- `check:engine-alone` took 40.6 s against an advisory 40 s; not a failure.
- The health snapshot marks tests stale whenever the browser run follows `npm test`, which the method's own order causes.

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
- [ ] STYLE-10 **Small diffs** — 43 source and test files in one Objective (`git diff --stat main..HEAD -- packages tools`: 953 insertions, 616 deletions); advisory only.

## Full Check Progress Checklist

- [x] Establish Scope
- [x] Freeze The Check Scope (`C-258`'s lock, unchanged)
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

- Not run: Node 24, GitHub Actions, a real phone, Firefox, Safari, the owner's look on `localhost:5490`, the packed example steps, `two-viewers`, `slide`, `catalogue`, `check:public-build`, `check:shelf-split`, `check:react-consumer`, `check:three-newest`, `npm run test:full` (coverage is stale on purpose). None is called for by this diff under the policies.
- `C-258`'s converter fixture suite (`complexity-adv`) was not re-run; the converter is unchanged and this session probed its main cases itself. `C-258`'s comparison and `I-245` probes were re-run from copies pointed at this clone; their assertions were read in part, not line by line.
- The checker's own comparison probe was corrected twice before its final run: it first compared texture addresses that hold each tree's folder path (two false differences), and three of its cases first used field values both trees refuse. These were faults of the probe, not of the product; no gate was rerun.
- Speed (SC6) rests on the diff being limited to input and setup code plus one render helper, with `src/app` untouched; no timing was measured.
