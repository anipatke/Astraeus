---
id: C-234
scope: {kind: objective, id: O-106}
result: CLEAR
checked_by: {role: checker, session: recheck-o106-20261205}
executed_session: orchestrate-o106-20261205 (coordinator; I-220 repair); T-486..T-491 builders under the coordinator
checked_at: '2026-12-05T10:05:30Z'
health_snapshot: sha256:f44c6ec446a98d0e8c7e139becc2c667a5fbb68124f908b2271eae90048f447b
reviewed:
  base_commit: 5653a585
  head_commit: b29570dc
  files: [packages/astraeus-site/tests/publicBuild.test.ts, packages/astraeus-site/tools/validate/engine-budget.mjs, .savepoint/objectives/O-106-fixed-point-scene-controls-for-the-clusters-app/Objective.md, .savepoint/issues/I-220-the-engine-limit-pin-in-publicbuild-test-was-not-moved-with-the-cap-raise.md, .savepoint/issues/I-221-looksliders-entries-take-low-high-and-no-step-unlike-the-objective-text.md]
  dependencies: []
issues: []
supersedes: C-233
---

# C-234: O-106 Full Objective Recheck

This session (recheck-o106-20261205) is fresh. It did not plan, build, coordinate, repair or run C-233. Full mode, recheck of C-233 under its frozen scope lock (C-233 Scope Lock items 1-5, unchanged). SC6 (merge, release prep, publish) stays outside the lock, as in C-233; it follows this Check under T-492.

**Result: CLEAR.** The I-220 repair holds: the pin matches the owner-approved cap and the full gate is green (6,016 passed, 0 failed). I-221 is resolved `accepted` by the owner and the Objective text matches what was built. No implementation code changed since C-233, so its matrix results and browser evidence stand.

## Closure Map Of Prior Issues

| Issue | Prior state | Now |
|---|---|---|
| I-220 (defect, gate) | open, repair attempted (b29570dc) | **closed: verified** by this Check |
| I-221 (drift, owner decision) | resolved `accepted` by the owner | closed (owner); record consistent, nothing technical to verify |

## Full Check Progress Checklist

- [x] Establish Scope
- [x] Freeze The Check Scope (C-233 lock reused unchanged)
- [x] Turn Acceptance Into Invariants
- [x] Build The Mandatory Coverage Matrix (C-233 matrix; cells re-classified below)
- [x] Finite External-Boundary Matrix (unchanged; no boundary code changed)
- [x] Workflow And Side-Effect Check Lock (unchanged; no workflow code changed)
- [x] Matrix Completion Lock
- [x] Parallel Planning Advice (advisory; not a finding)
- [x] Perform The Adversarial Pass (limited to the remediation path)
- [x] Re-check After Remediation
- [x] Verify File Reality
- [x] Verify Evidence And Gates
- [x] Collect Code Health Evidence
- [x] Complete The Issues Pass
- [x] Summarize Materiality
- [x] Review Code Style

## What Changed Since C-233

`git diff --stat 5653a585..HEAD`: six files. One code line (`packages/astraeus-site/tests/publicBuild.test.ts:175`, the pin). The rest are records: C-233, its health snapshot, I-220, I-221 and O-106 Objective.md (Outcome 3b text). `git diff --stat 5653a585..HEAD -- packages/ tools/ examples/ package.json package-lock.json .savepoint/config.yml` names only the test file. The working tree adds no code: the uncommitted O-086 T-388 record and the untracked `docs/` files are outside scope (as in C-233). C-233's temporary probe file is gone (`packages/astraeus/tests/zzCheck*` does not exist). So the C-233 browser run (`docs/evidence/browser-quick-20261205T095056Z`, 12 steps, 0 error lines) and the engine-alone, node-consumer, measure:example and shelf-split results still apply to the same source. They were not rerun.

## Admission Ledger

| # | Recheck item | Prior Issue / claim | Frozen cell (C-233) | Allowed result |
|---|---|---|---|---|
| 1 | Pin equals `ENGINE_LIMIT` and quotes the owner | I-220 Proof Needed 1 | "Full gate" row; STYLE-07 note | pass / Issue |
| 2 | `npm test` (quality gate) 0 failed | I-220 Proof Needed 2 | "Full gate" row | pass / Issue |
| 3 | Fresh health check reports no failing test | I-220 Proof Needed 2 | Collect Code Health | pass / Issue |
| 4 | Measured size still inside the cap | I-220 evidence; SC5 | SC5 row | pass / Issue |
| 5 | Objective 3b text matches built shape; I-221 resolution recorded | I-221 Proof Needed (a) | 3b row | consistent / observation |
| 6 | No other code changed (reuse of C-233 cells) | recheck premise | every C-233 matrix row | pass / reopen cell |

## Coverage Matrix (recheck)

| Item / criterion | Evidence | Result |
|---|---|---|
| 1 Points fold | code unchanged since C-233; suites pass | Proven (C-233 cells stand) |
| 2 `PickerInput.display` | unchanged; suites pass | Proven |
| 3 `pointBrightness` | unchanged; suites pass | Proven |
| 3b `lookSliders` | unchanged; Outcome 3b now reads `{ look, label?, low?, high? }` with the look's own step, citing the owner's I-221 choice; matches `factory.ts`, CHANGELOG, README and T-491 | Proven; the I-221 drift is resolved by the owner |
| 4 views over fixed-point sets | unchanged; suites pass | Proven |
| 5 `onFrameStats` | unchanged; suites pass | Proven |
| 6 lazy sky star file | unchanged; suites pass | Proven (same observation as C-233) |
| SC2 defaults | unchanged; full suite green | Proven |
| SC3 docs/lock | unchanged; `apiReference`/`apiSurface` in the green suite | Proven |
| SC4 Hyades on `lookSliders` | unchanged | Proven; T-491 owner acceptance still to record (below) |
| SC5 size | `check:pack`: 1,859,037 B raw / 533,441 B gzip within 1,859,500 / 533,800 | Proven |
| Full gate | see Commands (all pass) | **Proven (I-220 closed)** |
| Design reconciliation | Design.md unchanged since C-233 | Proven |

Independent probe (ledger row 1), not an existing test: a node script imported `ENGINE_LIMIT` from `engine-budget.mjs` and parsed every `ENGINE_LIMIT).toEqual(...)` pin in `publicBuild.test.ts`. Result: exactly one pin, `{ 1859500, 533800 }`, equal to `ENGINE_LIMIT`. A repo grep for the old values (`1_855_000`, `532_500`) in `packages/astraeus-site/tests`, `packages/astraeus-site/tools` and `tools/` finds only the history comments in `engine-budget.mjs`, so no stale copy is left. The pin's comment quotes "Raise to 1,859,500 / 533,800 (Recommended)" (O-106 T-492, release 0.14.1), in the same style as the earlier pins.

## Commands And Results

| Command | Time (UTC) | Result |
|---|---|---|
| `npm run lint` | 10:01:56-10:02:04 | pass |
| `npm run typecheck` | 10:02:04-10:02:12 | pass |
| `npm run build` | 10:02:12-10:02:19 | pass |
| `npm test -- --reporter=default --reporter=junit --outputFile.junit=junit.xml` | 10:02:19-10:03:02 | pass: 387 files, 6,018 tests: 6,016 passed, 0 failed, 2 skipped |
| `npm run test:full` (coverage, on the coordinator's ask) | 10:03:02-10:04:06 | pass: 387 files, 6,016 passed, 2 skipped; `coverage/coverage-final.json` and `junit.xml` written |
| `npm run check:pack` | 10:04:06-10:04:26 | pass (19.4 s): engine budget 1,859,037 B raw (limit 1,859,500), 533,441 B gzip (limit 533,800) |
| `savepoint health check O-106 .` | 10:04:33 | snapshot sha256:f44c6ec4…f447b (created): **does not block clearance**; tests, coverage, complexity, duplication and vulnerabilities show no blocking finding |
| `git diff --check 5653a585..HEAD` | | clean |
| C-233 reused: `check:engine-alone`, `check:node-consumer`, `measure:example`, `check:shelf-split`, `check:browser` quick tier + look-out, synthetic-journey, views, two-viewers, catalogue (packed examples) | 09:49-09:55 | pass (no code changed since; see What Changed) |

Toolchain: node v22.22.2, npm 10.9.7.

## Issues And Materiality

No Issues. No materiality actions are required.

## Owner Decisions (carried forward)

- I-221 owner resolution `accepted` ("Keep as built (Recommended)", 2026-12-05T10:01:18Z): applies. Its scope (the `lookSliders` input shape in `factory.ts`) is unchanged since the decision.
- T-492 cap raise ("Raise to 1,859,500 / 533,800 (Recommended)"): applies. `ENGINE_LIMIT` is unchanged, and the pin now agrees with it.
- No structured `exception` and no recorded `owner_validation.accepted_check` exist on O-106 Tasks yet, so there are no `carried_forward` entries to write.

## Owner Validation And Closure

- T-491 and T-492 have `owner_validation.required: true`. The owner's T-491 look is in the Task log ("Looks good, carry on (Recommended)"). The owner can now record acceptance against this Check: `accepted_check: C-234`. This Check does not record it. The I-221 `step` question is now settled, so the acceptance needs no carve-out.
- T-491 and T-492 are `in_progress / audit`. O-106 closes only when the owner marks every Task done. T-492 also carries SC6: land on main, prepare 0.14.1, and publish on the owner's yes.

## Observations (non-blocking, carried from C-233, still open)

- The `bad-view` message (`packages/astraeus/src/api/views.ts:125`) still names only bodies, groups and paths, though set ids are accepted.
- `tools/check-shelf-split.mjs` `MARKERS` has no `lookSliders` entry.
- `api/shelf.html` is about 10 B under its 35,000 B raw limit.
- No browser step covers a sky that is hidden and then shown.
- The T-491 evidence still mentions a "zero step" table row.

## Code Style Review

- [x] STYLE-01 **One job per file**
- [x] STYLE-02 **One job per function**
- [x] STYLE-03 **Test branches**
- [x] STYLE-04 **Types document intent**
- [x] STYLE-05 **Build only what is needed**
- [x] STYLE-06 **Handle errors at boundaries**
- [x] STYLE-07 **One source of truth**: the deliberate pin agrees with `ENGINE_LIMIT` again (the C-233 drift is repaired)
- [x] STYLE-08 **Comments explain why**
- [x] STYLE-09 **Content lives in data**
- [x] STYLE-10 **Small diffs**: the repair is one line
