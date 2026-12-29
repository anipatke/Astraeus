---
id: C-263
scope: {kind: objective, id: O-122}
result: CLEAR
checked_by: {role: checker, session: check-o122-c263-20261229}
executed_session: check-o117-c254-20261229
checked_at: '2026-12-29T07:56:00Z'
health_snapshot: 'sha256:b746a32488931a9da3e8b570a682b2d4abddd9680160f036f6740543ffef5338'
reviewed:
  base_commit: f70bd455e03cb03a24ec90dd64590aedf0ab2a60
  head_commit: 174904136582e1359f263d16d4ee7367a955bd9b
  files: [".savepoint/Design.md", ".savepoint/objectives/O-122-coverage-that-is-up-to-date/Objective.md", ".savepoint/objectives/O-122-coverage-that-is-up-to-date/tasks/T-547-take-a-fresh-coverage-reading-and-keep-it-fresh.md", ".savepoint/router.md", ".savepoint/task-ids.yml", "docs/agents/build.md", "docs/agents/verification.md"]
  dependencies: [".savepoint/config.yml", ".savepoint/health/config.json", ".savepoint/releases/G-041-code-health-five-out-of-five/Release.md", ".savepoint/checks/C-256-o-118-full-objective-check.md", ".savepoint/checks/C-257-o-119-full-objective-check.md", ".savepoint/checks/C-260-o-120-full-objective-recheck.md", ".savepoint/checks/C-262-o-121-full-objective-recheck.md", ".github/workflows/ci.yml", ".github/workflows/publish.yml", ".gitignore", "AGENTS.md", "agent-skills/savepoint-check/SKILL.md", "agent-skills/references/check-method.md", "agent-skills/references/check-full.md", "agent-skills/savepoint-task/SKILL.md", "agent-skills/savepoint-design/SKILL.md", "docs/RELEASING.md", "docs/agents/browser-policy.md", "docs/evidence/browser-quick-20261229T053345Z/summary.txt", "package.json", "tools/gate-limits.json", "vitest.config.ts"]
issues: []
supersedes: null
---

# C-263: O-122 Full Objective Check

Fresh, independent checker session (`check-o122-c263-20261229`); did not plan or build this work and repaired nothing. Reviewed `f70bd455..17490413` (`main..HEAD` on branch `o122-coverage`, Objective `O-122`, sole owned Task `T-547`, final Objective of Goal `G-041`), plus Goal `G-041`'s success conditions against `C-256`, `C-257`, `C-260`, `C-262`, and `C-263`.

**`CLEAR`.** All three Success Conditions of `O-122` and `T-547` Done When are proven by independent evidence produced in this session. Following the new policy in its exact stated order (`lint`, `typecheck`, `build`, then `npm run test:full` last, then `savepoint health check O-122` immediately with nothing written in between) passed every gate on the first run and produced official snapshot `sha256:b746a32488931a9da3e8b570a682b2d4abddd9680160f036f6740543ffef5338` (`dirty: false`, `Code Health does not block clearance.`) with **`coverage` fresh and `good` at `94.15%` (`18,240/19,373` statements)**, **`tests` fresh and `good` (`0/6,542`)**, all **5/5 measures `fresh` and `good`**, and overall badge **`summary.overall: "good"`**. Isolated `/tmp` probes against the real `savepoint` scorer confirmed the claimed reason for the ordering rule. Coverage scope (`vitest.config.ts` and `.savepoint/health/config.json`) did not change on this branch or since 7 December. A pre-existing documentation mismatch on whether `test:full` also runs at release (`docs/agents/build.md` & `.savepoint/Design.md` vs `docs/RELEASING.md`, `.github/workflows/publish.yml`, and `docs/agents/verification.md`) is recorded as a non-blocking observation (and advisory unticked `STYLE-07`). No Issues were opened and no materiality actions are required.

## Scope Lock

1. **Requirements:** `O-122` Success Conditions 1 to 3, Decisions, Architectural Considerations, and Boundaries; `T-547` Done When and Technical Verification; Guardrails `SEC-01` (Blocker), `TEST-01` and `TEST-04` (Required), `CODE-01` and `STYLE-01`..`STYLE-10` (Guideline, specifically `STYLE-07` and `STYLE-10` named in `T-547`); `quality_gates` in `.savepoint/config.yml`; `docs/agents/verification.md`, `docs/agents/build.md`, `docs/agents/browser-policy.md`; Design reconciliation; official `savepoint health check O-122`; Goal `G-041` success-condition review against `C-256`, `C-257`, `C-260`, `C-262`, and `C-263`.
2. **Changed files and supported entry points (`f70bd455..17490413`, 7 files):** `docs/agents/verification.md`, `docs/agents/build.md`, `.savepoint/Design.md`, `.savepoint/objectives/O-122-coverage-that-is-up-to-date/Objective.md`, `.savepoint/objectives/O-122-coverage-that-is-up-to-date/tasks/T-547-take-a-fresh-coverage-reading-and-keep-it-fresh.md`, `.savepoint/router.md`, and `.savepoint/task-ids.yml`. Zero source, test, config, lockfile, workflow, or browser-script files changed. Supported surfaces verified: policy consistency across `docs/agents/verification.md`, `docs/agents/build.md`, `.savepoint/Design.md`, `.savepoint/config.yml`, `docs/RELEASING.md` (+ `.github/workflows/{ci,publish}.yml`), and packaged skill text (`agent-skills/**`, `.claude/skills/**`, `AGENTS.md`); `npm run test:full` (`package.json` + `vitest.config.ts`); `savepoint health check O-122` (`savepoint v2.3.1` + `.savepoint/health/config.json`); automated doc/parity tests (`gateLimits.test.ts`, `workflowParity.test.ts`).
3. **Directly relied-on runtime behavior:** `package.json` `"test:full": "vitest run --coverage --reporter=default --reporter=junit --outputFile.junit=junit.xml"` writing `junit.xml` and `coverage/coverage-final.json`; `vitest.config.ts` `test.coverage` v8 configuration (`include`/`exclude` globs); `savepoint` health collector & staleness evaluator across `.savepoint/health/config.json` and `.gitignore`; reused browser baseline `docs/evidence/browser-quick-20261229T053345Z/` (`e02b62cd`).
4. **Matrix axes and not-applicable cells:** Six applicable axes in the Coverage Matrix below (policy consistency, gate order & staleness invariant, coverage reading & scope integrity, SC3 5/5 vs overall badge, Goal `G-041` audit, browser & extra gates). Explicitly not applicable with scope reasons: UI/DOM/camera/rendering state transitions (no runtime, UI, CSS, or browser-script code changed); Unicode/text-width rendering (no text renderer or formatter changed); npm publish & network-only consumer checks (`check:react-consumer`, `check:three-newest`, `check:pack`, `check:engine-alone`, `check:shelf-split` — none of their trigger paths changed; publishing forbidden); persistent database/transaction lifecycles (policy markdown and CLI health snapshots only).
5. **Issue admission boundary:** Any reproducible failure of `O-122` SC1–SC3, contradiction introduced by `O-122` in live policy/skill/config text, misrecorded owner decision, coverage `< 80%` or stale after following the stated order, coverage scope manipulation, false ordering claim breaking the stated order, or failing gate / blocking Code Health verdict admits an Issue. Pre-existing discrepancies not introduced by `O-122` and advisory `STYLE-*` departures alone are evaluated under `check-method.md` Issue Admission Test and recorded as non-blocking observations.

## Coverage Matrix

Independent probes ran under `/tmp/check-o122-c263-probes/` without modifying this checkout.

| Requirement / Axis | Cells tested | Result & evidence |
|---|---|---|
| O-122 SC2: Policy consistency & owner decision fidelity | Line-by-line audit of `docs/agents/verification.md`, `docs/agents/build.md`, `.savepoint/Design.md`, `.savepoint/config.yml`, `docs/RELEASING.md`, `.github/workflows/{ci,publish}.yml`, `AGENTS.md`, `agent-skills/savepoint-{check,task,design,idea}/SKILL.md`, `agent-skills/references/{check-method,check-full,check-quick,commands-and-procedures,issue-capture}.md`, `.claude/skills/savepoint-*/SKILL.md`; `git grep` across active docs/skills/tools for `test:full`, `P04`, `O-094`, `coverage`, `stale`; `gateLimits.test.ts` (`28/28`) & `workflowParity.test.ts` (`25/25`). | **Proven.** Owner decision (`2026-12-29`, `"At every independent check (Recommended)"`, replacing `O-094` tick `P04`) is recorded verbatim in `O-122/Objective.md` and `docs/agents/verification.md:12`, and reconciled consistently in `docs/agents/build.md:6,34` and `.savepoint/Design.md:124,247`. No old `O-094` P04 rule stands in any active document (`docs/architecture/reconciliation-history.md:418` is dated history `[Detail as built, 2026-11-22]`). `.savepoint/config.yml` (`quality_gates.test` = `npm test` with junit) matches `AGENTS.md`, `build.md`, and `ci.yml`. Packaged skill text (`check-full.md:165-169`, `savepoint-check/SKILL.md:33,44`) aligns cleanly. Pre-existing release-wording drift in `docs/RELEASING.md:12` / `publish.yml:37` (`npm test` vs `build.md`/`Design.md` "and release") is recorded under Observations (Non-Blocking). |
| O-122 SC1: Policy execution order & staleness invariant | Fresh sequential run on clean clone (`17490413`, no pre-existing `coverage/` or `junit.xml`): `git diff --check`, `lint`, `typecheck`, `build`, `npm run test:full` last, then `savepoint health check O-122` at once; plus 11 isolated real-`savepoint` staleness probes (`S0`–`S9`) in `/tmp/check-o122-c263-probes/staleness-probe` testing clean state, browser evidence write, tracked doc/source touch, `.savepoint/**` writes, `dist/` & `packages/astraeus-site/dist/` writes, `coverage/` write, 7 Dec mtime, and missing report. | **Proven.** Workspace snapshot `sha256:b746a324...` reports both `coverage` and `tests` as `available`, **`fresh`**, and **`good`**. Isolated probes prove the claimed reason is **true**: any non-gitignored, non-excluded file newer than `junit.xml` / `coverage/coverage-final.json` — specifically `docs/evidence/browser-*/summary.txt` (`S1`) and tracked docs/source (`S2`, `S3`) — makes **both `tests` and `coverage` `stale` (`watch`)**. Excluded `.savepoint/**` (`S4a`, `S4b`) and gitignored `dist/` / `coverage/` (`S5`, `S6`, `S7`) do not trigger staleness. |
| O-122 SC1: Coverage figure & scope integrity | Independent recalculation from `coverage/coverage-final.json`; comparison against Vitest summary, Savepoint snapshot `sha256:b746a324...`, `T-547`'s claim (`18,240/19,373 = 94.15%`), and 7 December baseline (`17,700/18,821 = 94.04%`); `git log` on `vitest.config.ts` (full & `-L 92,107`) and `.savepoint/health/config.json`; completeness check of all 452 in-scope tracked files on disk vs `coverage-final.json` and vs `070d1d59` (440 files). | **Proven.** Independent recount matches Vitest, Savepoint, and `T-547` to the single statement: **`18,240 / 19,373 = 94.151654%`** (`94.15%`, >= `80%`), branches `10,745 / 11,852` (`90.66%` exact / `90.65%` Vitest floor), functions `4,622 / 4,854` (`95.22%`), lines `15,736 / 16,501` (`95.36%`). Zero commits touched `vitest.config.ts` on this branch or since 7 Dec (last edit `071a0b00`, 2026-11-22; `test.coverage` unchanged since `18863175`, 2026-10-24). All `452/452` in-scope files present (`0` missing, `0` extra, `+12` added and `0` removed since `070d1d59`). |
| O-122 SC3: 5/5 measures Good on value vs overall badge | Full inspection of `sha256:b746a324...` (`results[]`, `summary.capabilities[]`, `summary.overall`) and last 12 historical snapshots (`2c82e651`..`70249d9b`) tracing the post-`O-120` check count. | **Proven.** All five measures are `available`, **`fresh`**, meet their Good threshold on value (`complexity 20`, `coverage 94.15%`, `dependency_vulnerabilities 0`, `duplication 2.68%`, `tests 0`), are classified **`good`**, and yield **`summary.overall: "good"`** (6th official check since `O-120`'s `eslint` switch). Badge waits for nothing further in this snapshot. |
| Goal `G-041` audit against `C-256`, `C-257`, `C-260`, `C-262`, `C-263` | Reviewed `.savepoint/releases/G-041-.../Release.md`, `O-118`..`O-122` `Objective.md`, `T-540`..`T-547`, `I-244`..`I-247`, `C-256`, `C-257`, `C-260`, `C-262`, and `git diff 0681f47e..HEAD -- .savepoint/health/config.json vitest.config.ts eslint.config.js`. | **Audited (see Goal G-041 section below).** Conditions 2 and 3 are met (no unapproved scan exclusions across `G-041`; official snapshot is 5/5 and overall `good`). Under Condition 1, `O-118`..`O-121` are `done` with `CLEAR` Checks (`O-118` SC4's GitHub CI confirmation on Node 22/24 is not logged by run ID in `.savepoint/` and cannot be queried here); `O-122` (`T-547`) awaits owner waiver/closure (`status: done`), and `G-041` itself remains `planned` (not marked here). |
| Browser policy & extra build gates | `git diff --name-only main..HEAD` and `git diff --name-only e02b62cd..HEAD` checked against every trigger list in `docs/agents/browser-policy.md` and `docs/agents/build.md`. | **Proven.** Zero runtime, site, CSS, shader, sky, camera, layout, packaging, example, public API, or Playwright files changed since `e02b62cd`; `docs/evidence/browser-quick-20261229T053345Z/` (9/9 exit 0) is reused under `browser-policy.md`. No extra build gate triggered. |

## Staleness Order Probes (`/tmp/check-o122-c263-probes/run-staleness-probes.mjs`)

Run in an isolated clone of `o122-coverage` using the verbatim `tests` (`vitest-junit`) and `coverage` (`vitest-v8-coverage`) entries from `.savepoint/health/config.json`, this session's `junit.xml` and path-rewritten `coverage/coverage-final.json`, and the real `savepoint health check O-122` binary (`v2.3.1`):

| Case | Scenario after `test:full` wrote `junit.xml` & `coverage-final.json` | `dirty` | `tests` freshness / class | `coverage` freshness / class | Verdict |
|---|---|---|---|---|---|
| `S0` | Clean immediately after `test:full` (nothing written) | `false` | **`fresh` / `good`** | **`fresh` / `good`** | Does not block |
| `S1` | Untracked `docs/evidence/browser-probe/summary.txt` written (simulates `check:browser` after `test:full`) | `true` | **`stale` / `watch`** | **`stale` / `watch`** | Does not block |
| `S2` | Tracked `docs/agents/verification.md` mtime newer than reports | `false` | **`stale` / `watch`** | **`stale` / `watch`** | Does not block |
| `S3` | Tracked `packages/astraeus/src/api/index.ts` mtime newer than reports | `false` | **`stale` / `watch`** | **`stale` / `watch`** | Does not block |
| `S4a` | Excluded `.savepoint/checks/C-999-probe.md` (valid frontmatter) newer than reports | `true` | `fresh` / `good` | `fresh` / `good` | Does not block |
| `S4b` | Excluded `.savepoint/Design.md` mtime newer than reports | `false` | `fresh` / `good` | `fresh` / `good` | Does not block |
| `S5` | Excluded & gitignored `dist/probe.js` newer than reports | `false` | `fresh` / `good` | `fresh` / `good` | Does not block |
| `S6` | Gitignored `packages/astraeus-site/dist/index.html` (`npm run build` output) newer than reports | `false` | `fresh` / `good` | `fresh` / `good` | Does not block |
| `S7` | Gitignored `coverage/probe.txt` newer than reports | `false` | `fresh` / `good` | `fresh` / `good` | Does not block |
| `S8` | `coverage-final.json` mtime set to `2026-12-07T07:24:42Z`; `junit.xml` fresh (simulates `npm test`) | `false` | `fresh` / `good` | **`stale` / `watch`** | Does not block |
| `S9` | `coverage-final.json` removed (simulates fresh clone before `test:full`) | `false` | `fresh` / `good` | **`absent` / `unknown`** | Does not block |

**Finding on claimed reason:** Savepoint determines report staleness by comparing report mtime against every non-gitignored, non-excluded file in the repository. Because `docs/evidence/**/summary.txt` and `results.json` are neither gitignored (`.gitignore` ignores only `*.png`, `*.log`, `*.err`, `*.out`, `*.mjs` under `docs/evidence/`) nor listed in `tests`/`coverage` `exclusions` in `.savepoint/health/config.json`, running `npm run check:browser` after `test:full` (`S1`) — or editing/touching any tracked doc or source file (`S2`, `S3`) — makes **both** `tests` and `coverage` stale (`watch`). Running `test:full` last (after any browser run and with nothing written in between) and `savepoint health check` at once (`S0`) is therefore genuinely required to produce current (`fresh`) readings for both measures.

## External Boundaries And Workflow Lock

- **Finite External-Boundary Matrix:**
  - *Local CLI & toolchain (`git`, `eslint`, `prettier`, `jscpd`, `tsc`, `vite`, `vitest`, `@vitest/coverage-v8`, `osv-scanner`, `savepoint v2.3.1`):* All exited `0` on the first run.
  - *npm cache boundary:* `/home/user/.npm` is read-only under sandbox policy; `npm_config_cache=/tmp/check-o122/npm-cache` was set per instructions (no npm network calls were needed by `lint`, `typecheck`, `build`, or `test:full`).
  - *OSV scanner boundary inside `savepoint health check O-122`:* Ran live in standard sandbox mode without bypass, returning `0` vulnerabilities (`fresh`, `good`).
  - *Browser runner boundary:* Not re-invoked; `docs/evidence/browser-quick-20261229T053345Z/` reused under `docs/agents/browser-policy.md`.
- **Workflow And Side-Effect Check Lock (Full Objective Check gate-and-health workflow):**

| Order | Real operation | Side effect / state change | Failure timing & owner | Cleanup / secondary failure | Independent oracle |
|---|---|---|---|---|---|
| 1 | `git diff --check main..HEAD` | Read-only whitespace/conflict check | Fails gate before mutation | None | Exit 0, empty stdout |
| 2 | `npm run lint` | Runs ESLint + Prettier `--check --cache` + `copy-paste.mjs` (temp dir cleaned by script) | Command-fatal; blocks clearance | `0` `/tmp/copy-paste-*` leftovers | Exit 0; `copy-paste: 2.68% (4996 of 186350 lines)` |
| 3 | `npm run typecheck` | Read-only `tsc --noEmit` | Command-fatal; blocks clearance | None | Exit 0 |
| 4 | `npm run build` | Writes gitignored `packages/astraeus-site/dist/` | Command-fatal; blocks clearance | Gitignored (`S6` proves no staleness) | Exit 0 (`built in 3.61s`) |
| 5 | *(Browser step, when triggered)* | Writes non-ignored `docs/evidence/browser-*/summary.txt` & `results.json` | Must precede `test:full`; otherwise `S1` proves `tests` & `coverage` turn `stale` | Reused unchanged `browser-quick-20261229T053345Z/` here | `git diff --name-only e02b62cd..HEAD` |
| 6 | `npm run test:full` *(LAST)* | Writes gitignored `junit.xml` and `coverage/coverage-final.json` newer than all tracked & `docs/evidence/` files | Command-fatal; blocks clearance | Overwrites prior reports cleanly | Independent recount of `coverage-final.json` (`18,240/19,373`) & `junit.xml` (`6,540` passed, `2` skipped, `0` failed) |
| 7 | `savepoint health check O-122` *(at once, before writing `C-263`)* | Runs `complexity-csv.mjs`, `jscpd`, `osv-scanner`; reads `junit.xml` & `coverage-final.json`; saves permanent official snapshot `.savepoint/health/snapshots/<hash>.json` | Non-zero only if no snapshot saved; blocking verdict exits 0 so stdout verdict is checked | Snapshot saved cleanly (`dirty: false`) | Snapshot JSON parsed directly: 5/5 `fresh`, 5/5 `good`, `summary.overall: "good"` |
| 8 | Write `C-263` & run `savepoint resume` | Writes `.savepoint/checks/C-263-o-122-full-objective-check.md` (`.savepoint/**` excluded per `S4a`); read-only index validation | Load failure must be fixed before stopping | No source/config/router/status edits | `savepoint resume` exits 0 loading project index cleanly |

- **Adversarial Pass:** Challenged: (a) whether `coverage` scope silently narrowed via `vitest.config.ts` or `.savepoint/health/config.json` (disproved: 0 changes since 7 Dec / Oct 24, 452/452 files covered, +12 added, 0 removed); (b) whether the ordering claim ("a file newer than the report makes coverage and test readings stale") holds against real `savepoint` behavior across tracked, untracked-evidence, `.savepoint/`, and gitignored files (proven true for browser evidence and tracked files via `S1`–`S3`; exact exclusion boundaries mapped in `S4a`–`S7`); (c) whether `docs/RELEASING.md`, `.github/workflows/publish.yml`, `.savepoint/config.yml`, or packaged skills contradict `verification.md`/`build.md`/`Design.md` (found pre-existing release-wording drift in `RELEASING.md`/`publish.yml`, evaluated strictly against Issue Admission Test); (d) whether `5/5` on value could mask a `watch` overall badge (disproved: snapshot `b746a324` is 5/5 `fresh` + `good` AND `summary.overall: "good"`, 6th post-`O-120` official check); (e) whether `O-118`..`O-122` left any unmet `G-041` obligation (found `O-122` awaiting owner closure and `O-118` SC4's GitHub CI run unrecorded in `.savepoint/`).
- **Parallel Planning Advice:** Not an acceptance requirement; not evaluated.
- **File Reality:** Verified on disk: all 7 files in `f70bd455..17490413`, `vitest.config.ts`, `.savepoint/config.yml`, `.savepoint/health/config.json`, `docs/RELEASING.md`, `.github/workflows/{ci,publish}.yml`, `docs/agents/browser-policy.md`, `docs/evidence/browser-quick-20261229T053345Z/summary.txt`, `C-256`, `C-257`, `C-260`, `C-262`, `G-041/Release.md`, `O-118`..`O-122`, `T-540`..`T-547`, `I-244`..`I-247`, fresh `junit.xml`, fresh `coverage/coverage-final.json`, and new snapshot `sha256:b746a324...`.

## Gates And Evidence

Run fresh on `17490413` (Node `v22.22.2`, npm `10.9.7`, Savepoint `v2.3.1`, `npm_config_cache=/tmp/check-o122/npm-cache`), sequentially in exact policy order, once each, before writing any file:

| Command | UTC window | Elapsed (advisory limit) | Result |
|---|---|---|---|
| `git diff --check main..HEAD` | 07:45:55Z | 0.03 s | Exit 0 (no whitespace errors) |
| `npm run lint` | 07:45:55Z–07:46:16Z | 21.14 s (15 s) | Exit 0 (`eslint` + `prettier --check` + `copy-paste: 2.68% (4996 of 186350 lines), limit 3%`). Over advisory limit on sandbox; not a failure. |
| `npm run typecheck` | 07:46:16Z–07:46:25Z | 8.89 s (20 s) | Exit 0 |
| `npm run build` | 07:46:25Z–07:46:29Z | 4.13 s (15 s) | Exit 0 (`built in 3.61s`) |
| `npm run test:full` | 07:46:29Z–07:48:03Z | 94.28 s wall / 81.39 s Vitest (80 s) | Exit 0; 421 files passed, 6,540 passed, 2 skipped (6,542 total), 0 failed; fresh `junit.xml` & `coverage/coverage-final.json`; `Statements: 94.15% (18240/19373)`, `Branches: 90.65% (10745/11852)`, `Functions: 95.22% (4622/4854)`, `Lines: 95.36% (15736/16501)`. Includes `gateLimits.test.ts` (28/28), `workflowParity.test.ts` (25/25), `allowlistGrowth.test.ts` (9/9), `copyPasteGate.test.ts` (11/11), `complexityCsv.test.ts` (4/4). Over advisory limit on sandbox; not a failure. |
| `savepoint health check O-122` | 07:48:12Z–07:48:43Z | 31.31 s | Exit 0; created official snapshot `sha256:b746a32488931a9da3e8b570a682b2d4abddd9680160f036f6740543ffef5338` (`dirty: false`, `commit: 17490413`). Verdict: **Code Health does not block clearance.** |
| Independent probes (`/tmp/check-o122-c263-probes/`) | 07:49Z–07:53Z | ~2.2 min | Coverage recount & 452/452 scope audit exact; 11 real-`savepoint` staleness probes (`S0`–`S9`) passed as tabulated above. |

**Skipped tests note:** Exactly the two standard opt-in tests skipped in `junit.xml`:
1. `packages/astraeus-demo-apollo11/tests/apollo11Reconstruction.test.ts` (`produces byte-identical output on a second run`, skipped when tool hash is unchanged);
2. `packages/astraeus/tests/listedOrbitGroup.test.ts` (`fills 30,000 members inside the frame budget and as fast as the existing orbit group (on request: ASTRAEUS_PERF=1)`).

**Browser policy decision (`docs/agents/browser-policy.md`):** Not rerun; **`docs/evidence/browser-quick-20261229T053345Z/` reused** (from `C-260` on `e02b62cd`, 9/9 steps exit 0, 0 error lines, 300 s of 531 s). Proof: `main..HEAD` touches only `.savepoint/` records, `docs/agents/build.md`, and `docs/agents/verification.md`. Across the full span since `e02b62cd` (`git diff --name-only e02b62cd..HEAD -- ':!.savepoint/' ':!docs/evidence/' ':!packages/astraeus/tests/'`), only `docs/agents/build.md`, `docs/agents/verification.md`, `package.json`, `package-lock.json`, `packages/astraeus-site/tests/copyPasteGate.test.ts`, and `tools/health/copy-paste.mjs` changed — zero runtime source, site source, CSS, shader, sky, camera, layout, demo, data, packaging, `examples/`, public API surface, or Playwright files changed. Under `docs/agents/browser-policy.md`, a later Check reuses the earlier passing browser run rather than duplicating runs for unchanged code.

**Extra build gates (`docs/agents/build.md`):** `check:engine-alone`, `check:pack`, `check:public-build`, `check:shelf-split`, `check:node-consumer`, `check:react-consumer`, and `check:three-newest` are not triggered because none of their trigger paths changed in `main..HEAD`.

## Code Health Evidence & Badge Analysis

Official snapshot `sha256:b746a32488931a9da3e8b570a682b2d4abddd9680160f036f6740543ffef5338` (`origin: official`, `created_at: 2026-12-29T07:48:43Z`, `commit: 17490413`, `dirty: false`). Verdict: **Code Health does not block clearance** (supporting evidence only; never grants clearance).

| Measure | Provider (instance) | Outcome & freshness | Value | Classification | Scorer explanation |
|---|---|---|---|---|---|
| `complexity` | `lizard-csv` (`eslint`) | `available`, **`fresh`** | **20 ccn** (`0` over 20, `191` over 10, `19,954` functions, avg `1.68`) | **`good`** | Highest complexity 20 meets the good threshold. Unchanged at 20 over 5 official checks. |
| `coverage` | `vitest-v8-coverage` | `available`, **`fresh`** | **94.15%** (`18,240/19,373` statements; `10,745/11,852` branches; `4,622/4,854` functions) | **`good`** | Coverage 94.2% meets the good threshold. Recent range 94% to 94.2% over 5 official checks, steady. |
| `dependency_vulnerabilities` | `osv-scanner-json` | `available`, **`fresh`** | **0** (`0` critical/high/medium/low/unknown) | **`good`** | Vulnerabilities 0 meets the good threshold. Unchanged at 0 over 5 official checks. 44 earlier official results not compared. |
| `duplication` | `jscpd-json` | `available`, **`fresh`** | **2.68%** (`4,996/186,350` lines, `402` clones, `1,199` sources) | **`good`** | Duplication 2.7% meets the good threshold. Recent range 2.7% to 3.7% over 5 official checks, steady. 46 earlier official results not compared. |
| `tests` | `vitest-junit` | `available`, **`fresh`** | **0** failures / **0** errors (`6,542` tests, `2` skipped) | **`good`** | Failing tests 0 meets the good threshold. Unchanged at 0 over 5 official checks. |

**Overall badge:** `summary.overall = "good"`.

**Difference between the 5/5 count and the overall badge, and what the badge waits for:**
- **5/5 value count** counts how many of the five measures meet their Good numeric threshold (`complexity <= 20`, `coverage >= 80%`, `dependency_vulnerabilities == 0`, `duplication <= 3%`, `tests == 0`). In `C-262` (`70249d9b`), all 5 values already met their Good thresholds (`20`, `94.04%`, `0`, `2.68%`, `0`), yet `coverage` was classified **`watch`** because its 7 December report was **stale**, which held `summary.overall` at **`watch`** (4/5 classified `good`, 1/5 `watch` despite 5/5 values meeting Good).
- **Overall badge (`summary.overall`)** reads **`good`** only when **all five** measures are classified `good` — requiring Good numeric value **and** `fresh` evidence **and** enough comparable official-check history (three official checks after a provider/threshold change such as `O-120`'s switch to `eslint`) **and** no material decline against the recent median.
- **What the badge still waits for:** **Nothing in this snapshot.** This snapshot (`sha256:b746a324...`) is the **6th** official check after `O-120`'s switch to `eslint` (`2c82e651` [`C-258`], `8606bbed` [`C-259`], `57373b82` [`C-260`], `e99f18fd` [`C-261`], `70249d9b` [`C-262`], and `b746a324` [`C-263`]), so the 3-check history requirement was already cleared at `C-260` and all 5 measures now have full 5-check comparable windows, `fresh` readings, and `good` classifications. Both the 5/5 count and `summary.overall` are now **`good`**. (On the owner's main checkout, the board reflects this once this snapshot is brought over / committed there.)

## Policy Cross-Check

| Surface | Status vs `O-122` policy | Notes |
|---|---|---|
| `docs/agents/verification.md` | **Consistent** | Line 12 replaces `O-094` tick `P04` with `npm run test:full` in place of `npm test` for every Full Objective Check, run last after any browser run and with nothing written in between, then `savepoint health check` at once. Records owner decision verbatim: `(Owner, 2026-12-29, "At every independent check (Recommended)", O-122; this replaces tick P04 of O-094.)`. Retains `O-094` tick `P03` unchanged. |
| `docs/agents/build.md` | **Consistent on Full Check; minor pre-existing release-wording drift** | Lines 6 and 34 state `npm run test:full` runs at every Full Objective Check and release (`O-122`, owner `2026-12-29`), replaces `npm test`, runs last before `savepoint health check`, and refreshes `coverage/coverage-final.json`; ordinary hand-offs run `npm test`. Limit table (`test:full` = `80 s`) matches `tools/gate-limits.json` (`gateLimits.test.ts` 28/28). |
| `.savepoint/Design.md` | **Consistent on Full Check; minor pre-existing release-wording drift** | Lines 124 and 247 state `test:full` runs / refreshes coverage at every Full Objective Check and release (`O-122`); old `O-094` P04 wording removed. `a stale coverage reading never blocks a Check` matches `.savepoint/health/config.json` (`coverage` is optional; confirmed by `S8` and `S9`). |
| `.savepoint/config.yml` | **Consistent** | `quality_gates.test` stays `"npm test -- --reporter=default --reporter=junit --outputFile.junit=junit.xml"`, owning ordinary Task hand-offs and matching `.github/workflows/ci.yml` (`workflowParity.test.ts` 25/25). `package.json`'s `test:full` uses the same JUnit flags plus `--coverage`. |
| `docs/RELEASING.md` (+ `publish.yml`) | **Pre-existing discrepancy (non-blocking observation)** | Step 4 (`docs/RELEASING.md:12`) and `.github/workflows/publish.yml:37` run `npm test` (not `npm run test:full`), and `docs/RELEASING.md:73` does not name `test:full`, whereas `docs/agents/build.md:6,34` and `.savepoint/Design.md:124,247` say `test:full` runs "at every Full Objective Check **and release**" (while `verification.md:12` dropped `coverage (test:full)` from its release clause). Pre-existing since 2026-11-22 (`2a7c4fd2` / `b0147d06`), not introduced by `O-122`. |
| Packaged skill text (`agent-skills/**`, `.claude/skills/**`, `AGENTS.md`) | **Consistent** | `agent-skills/references/check-full.md:165-169` already expects the full gate to write both test and coverage reports before `savepoint health check`; `agent-skills/savepoint-check/SKILL.md:33,44` and `AGENTS.md:37,77` delegate gate commands to `docs/agents/verification.md` and restrict `savepoint health check` to Full Objective Checks. Putting `test:full` last in `Verify Evidence And Gates` fits `check-full.md`'s checklist order with zero contradiction. |

## Goal `G-041` Success Conditions Review (Read-Only; Goal Not Marked)

Checked `.savepoint/releases/G-041-code-health-five-out-of-five/Release.md` against `O-118`..`O-122`, `C-256`, `C-257`, `C-260`, `C-262`, and `C-263`:

1. **`O-118 to O-122 are done, each with a Full Objective Check CLEAR.` — Partially unmet (awaiting owner closure of `O-122`; one external CI confirmation unrecorded for `O-118`):**
   - `O-118` (`done`, `C-256` `CLEAR`, `T-540` `done` with owner waiver, `I-244` `verified`): Done and `CLEAR`. **Unrecorded external check:** `O-118` SC4 and `C-256` stated that GitHub Actions CI confirmation on Node 22 and Node 24 was owed at the owner's next push; commit `2935acaf` noted "GitHub CI on Node 22 and 24 is confirmed by this push", but no GitHub run ID or post-push result is recorded in `.savepoint/`, and this isolated clone cannot query GitHub Actions.
   - `O-119` (`done`, `C-257` `CLEAR`, `T-541` `done` with owner waiver; `I-245` later `verified` in `C-260`): Met.
   - `O-120` (`done`, `C-260` `CLEAR` superseding `C-259`/`C-258`, `T-542`..`T-545` `done` with owner waivers and structured `T-544` owner acceptance `accepted_check: C-260`, `I-245` `verified`): Met (owner explicitly accepted `C-260`'s limits in `O-120` Decision 2).
   - `O-121` (`done`, `C-262` `CLEAR` superseding `C-261`, `T-546` `done` with owner waiver, `I-246` & `I-247` `verified`): Met (`workflowParity.test.ts` 25/25 verified CI wiring statically; live GitHub CI execution of the new copy-paste lint step on Node 22/24 is likewise outside local verification).
   - `O-122` (`status: in_progress`, `T-547` `status: in_progress` at `stage: audit`, `C-263` `CLEAR`): **Unmet until owner closes `T-547` and `O-122`.** `C-263` supplies the mandatory `CLEAR` Full Objective Check, but the owner still needs to record an explicit Task-check waiver (or optional Task Check) for `T-547`, set `T-547` `status: done`, and set `O-122` `status: done` (`last_check: C-263`). `G-041` itself remains `status: planned` (untouched here).
2. **`An official health snapshot reads Good on the value of all five measures: 5/5 on the board. The overall badge also needs fresh readings and three official checks after O-120.` — Met:**
   - Official snapshot `sha256:b746a324...` reads Good on all 5 values, `fresh` on all 5 measures, `good` on all 5 classifications, and `summary.overall: "good"` on the 6th official check after `O-120`. (Becomes visible on the owner's board once copied/committed to the main checkout.)
3. **`No reading becomes Good by leaving code out of the scan without the owner's decision.` — Met:**
   - `git diff 0681f47e..HEAD -- .savepoint/health/config.json vitest.config.ts eslint.config.js` confirms **zero** new exclusions were added to `tests`, `complexity`, `duplication`, `dependency_vulnerabilities`, or `coverage` across the entire `G-041` range. The only config change in `G-041` was `O-120`'s owner-approved switch from `lizard` to `eslint` (`tools/health/complexity-csv.mjs`, covering *more* functions than lizard: `19,954` functions) with Good/Watch at `20` (`G-041` Decision 1, 2026-12-29). `O-121` lowered duplication from `3.71%` to `2.68%` solely by sharing test helpers (`+18` sources); `O-122` left `vitest.config.ts` untouched (`452/452` files covered, `+12` added and `0` removed since 6/7 Dec).

## Guardrails, Design Reconciliation And Closure

- **SEC-01:** Satisfied (no secrets committed; `osv-scanner` 0 vulnerabilities).
- **TEST-01:** Satisfied (named fresh gate runs, official snapshot, coverage scope audit, and 11 isolated staleness probes recorded).
- **TEST-04 & Closure Rules:**
  - Prior structured owner acceptances or exceptions on `O-122` / `T-547`: none recorded (`owner_validation: {required: false}` on `T-547`; no structured `exception`), so no `carried_forward` entry is required.
  - Sole owned Task `T-547` remains `status: in_progress`, `stage: audit` with neither an optional Task Check nor an explicit owner `check_waiver` recorded yet. Before the owner sets `T-547` `status: done` and closes `O-122`, `T-547` needs an explicit owner Task-check waiver (or an optional Task Check) under `docs/agents/verification.md`. No Task, Objective, or Goal status was changed here.
- **CODE-01:** Satisfied (highest CCN `20`, `0` over 20; no code changed).
- **Design reconciliation:** Both paragraphs touched in `.savepoint/Design.md` (lines 124 and 247) accurately reflect the new `O-122` Full Objective Check coverage refresh policy.

## Materiality

No Issues were opened; no materiality actions are required.

## Observations (Non-Blocking)

- **Pre-existing release-command mismatch (`docs/RELEASING.md` & `publish.yml` vs `docs/agents/build.md`, `.savepoint/Design.md`, and `docs/agents/verification.md`):** `docs/agents/build.md:6,34` and `.savepoint/Design.md:124,247` state that `npm run test:full` runs "at every Full Objective Check **and release**", while `docs/RELEASING.md:12` (step 4 of `## Each release`) and `.github/workflows/publish.yml:37` still run `npm test`, `docs/RELEASING.md:73` does not mention `test:full`, and `docs/agents/verification.md:12` dropped `coverage (test:full)` from its release clause when moving it to Full Objective Check. Pre-existing from 2026-11-22 (`O-094` / `O-090`), not introduced by `O-122`, and low-impact because every Full Objective Check now refreshes coverage and releases do not run `savepoint health check`; worth reconciling in one sentence when convenient (either remove "and release" from `build.md`/`Design.md` or update `RELEASING.md` step 4 to `npm run test:full`).
- **Staleness phrasing nuance:** `docs/agents/verification.md:12` says "a file newer than the report makes the coverage and test readings stale". Probes `S0`–`S7` show this is true for every non-gitignored, non-excluded file (including `docs/evidence/browser-*/summary.txt` and tracked docs/source), while `.savepoint/**` and gitignored build/coverage outputs (`dist/`, `packages/astraeus-site/dist/`, `coverage/`) do not trigger staleness. The operational rule (run `test:full` last, after any browser run and before `savepoint health check`) is accurate and safe.
- **Scope of "every independent check":** The owner's recorded wording `"At every independent check (Recommended)"` is implemented in `docs/agents/verification.md` as every **Full Objective Check** (not optional Quick Task Checks, which never run `savepoint health check` per `AGENTS.md:77` and `savepoint-check/SKILL.md:44`, and matching `O-094` tick `P04`, which applied specifically to Full Objective Checks).
- **Advisory time limits exceeded on this sandbox:** `npm run lint` took `21.14 s` (limit `15 s`) and `npm run test:full` took `94.28 s` wall / `81.39 s` Vitest (limit `80 s`); per `tools/gate-limits.json`, overruns warn and never fail a gate.

## Code Style Review

- [x] STYLE-01 **One job per file**
- [x] STYLE-02 **One job per function**
- [x] STYLE-03 **Test branches**
- [x] STYLE-04 **Types document intent**
- [x] STYLE-05 **Build only what is needed**
- [x] STYLE-06 **Handle errors at boundaries**
- [ ] STYLE-07 **One source of truth** — `docs/agents/build.md:6,34` and `.savepoint/Design.md:124,247` still say `test:full` runs "and release" while `docs/RELEASING.md:12`, `.github/workflows/publish.yml:37`, and `docs/agents/verification.md:12` do not (pre-existing drift; advisory only).
- [x] STYLE-08 **Comments explain why**
- [x] STYLE-09 **Content lives in data**
- [x] STYLE-10 **Small diffs**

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
- [x] Re-check After Remediation (not applicable: first Check of O-122)
- [x] Verify File Reality
- [x] Verify Evidence And Gates
- [x] Collect Code Health Evidence
- [x] Complete The Issues Pass
- [x] Summarize Materiality
- [x] Review Code Style

## Limits

- **Node 24 and GitHub Actions CI:** Verified locally on Linux, Node `v22.22.2`, npm `10.9.7`, Savepoint `v2.3.1`. Node 24 and live GitHub Actions runs (`ci.yml`, `publish.yml`, including `O-118` SC4's post-push GitHub CI check and `O-121`'s copy-paste lint step on GitHub) could not be run or queried from this isolated sandbox.
- **Read-only `/home/user/.npm`:** `npm_config_cache=/tmp/check-o122/npm-cache` was used for npm commands due to sandbox policy (not a product fault).
- **Browser validation:** Reused `docs/evidence/browser-quick-20261229T053345Z/` (`C-260` on `e02b62cd`, 9/9 exit 0) under `docs/agents/browser-policy.md` because zero runtime, site, CSS, demo, data, packaging, example, public API, or browser-script files changed since `e02b62cd`; live browser steps were not re-executed in this session.
- **Untriggered release/package gates:** `check:engine-alone`, `check:pack`, `check:public-build`, `check:shelf-split`, `check:node-consumer`, `check:react-consumer`, and `check:three-newest` were not run (untriggered under `docs/agents/build.md`).
- **Isolated clone:** Official snapshot `sha256:b746a324...` and `C-263` were written in this isolated clone; the owner's main checkout board will show 5/5 and overall `good` once brought over there.
