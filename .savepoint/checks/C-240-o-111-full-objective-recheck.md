---
id: C-240
scope: {kind: objective, id: O-111}
result: CLEAR
checked_by: {role: checker, session: recheck-o111-20261206}
executed_session: repair-i223-20261206 (I-223 repair); orchestrate-o111-20261206 (coordinator); T-507..T-509 builders under the coordinator
checked_at: '2026-12-06T03:19:36Z'
health_snapshot: sha256:0af3a3abc6cbb3746a283e995efbd7ca5c725274c82995f450f86306ce7ff741
reviewed:
  base_commit: 01c78941
  head_commit: 00c1c909
  files: [packages/astraeus/src/core/elementsBody.ts, packages/astraeus/tests/publicErrorContract.test.ts, packages/astraeus/CHANGELOG.md, .savepoint/issues/I-223-an-elements-validity-moment-past-year-9999-throws-an-uncoded-error.md, .savepoint/objectives/O-111-audit-bugs-slips-and-dead-code/tasks/T-507-fix-the-three-audit-bugs-hosts-can-hit.md]
  dependencies: []
issues: []
supersedes: C-239
---

# C-240: O-111 Full Objective Re-check (after I-223 repair)

This session (recheck-o111-20261206) is fresh: it did not plan, build, repair, coordinate or write C-239. Full mode, re-check after remediation under C-239's frozen scope lock. Repair diff: `git diff 01c78941..00c1c909` (the I-223 repair commit against its parent); the rest of `main..HEAD` is unchanged since C-239.

**Result: CLEAR.** I-223 is repaired and proven: every validity moment inside the Date range but outside years 0000-9999 now throws `SceneError` `bad-element` naming `addBodyFromElements.accuracy.valid.*`, and the year edges are accepted. The repair touches only `moment()` in `core/elementsBody.ts`, one new table test, a CHANGELOG line and Savepoint records. Every gate passes.

## Closure Map Of Prior Issues

| Issue | State | Evidence |
|---|---|---|
| I-223 | **Closed (verified by this Check)** | Proof Needed met: table test present and green; independent public-API probe below |

No prior owner acceptance or exception exists on O-111 (T-507..T-509 carry owner `check_waiver`s, which are not acceptance/exception decisions and need no carry-forward entry). Nothing to assess under Closure Rules.

## Full Check Progress Checklist

- [x] Establish Scope
- [x] Freeze The Check Scope (C-239's lock reused unchanged; immutable on re-check)
- [x] Turn Acceptance Into Invariants
- [x] Build The Mandatory Coverage Matrix (C-239 matrix; row 1.5b re-run in full)
- [x] Finite External-Boundary Matrix (unchanged; browser tier reused, see Gates)
- [x] Workflow And Side-Effect Check Lock (unchanged: `parseRecord` → `buildElementsBody` double parse re-traced)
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

## Admission Ledger

| # | Re-check item | Prior Issue / claim | Frozen cell | Allowed result |
|---|---|---|---|---|
| 1 | `8.64e15`, `-8.64e15`, `2.6e14`, `-1e14`, year-10000 and year -1 numbers | I-223 reproduction | C-239 row 1.5b (`8.64e15`, `2.6e14`, `-1e14`) | works or `SceneError` `bad-element` naming the field |
| 2 | Offset text landing past 9999 / before 0000; `Date` values past 9999 | I-223 repair claim | row 1.5b (offset start / Date start) | same |
| 3 | Edge moments `9999-12-31T23:59:59.999Z` and `0000-01-01T00:00:00Z` as number, text, Date; `9999-12-31` date-only | I-223 Proof Needed ("each works") | row 1.5b (accepted forms, boundary) | works |
| 4 | Remaining 1.5b cells (`1e16`, `-1e16`, `8.64e15+1`, Infinity, NaN, Symbol, `{}`, zoneless, prose, missing, fractional, date-only, offset, offset without seconds, Date + ms) | no regression from repair | row 1.5b | as C-239 |
| 5 | Every other C-239 row (1.3, 1.5a, 1.1, 1.10c, 1.7c, 1.4, 3.3b, dead code, API lock) | code unchanged since C-239 | rows as listed | full gate green; diff scope proves no change |

## Re-check Results

Independent probe: a scratch vitest file (written to `packages/astraeus/tests/`, run, then deleted; source kept at `/tmp/claude-1000/-home-user-code-Astraeus/c99413ae-0498-4fec-94dc-3e845206ec36/scratchpad/probe.ts` and `probe2.ts`) through the public `astraeus` entry only: `new Scene().addBody(sun).addBodyFromElements(record)` with a **different record from the repo test** (perihelion-time placement, `perihelionJdTdb`, not mean anomaly), runs 03:15:56-03:20Z.

| Value | Result |
|---|---|
| `end: 8.64e15`, `start: -8.64e15`, `end: 253402300800000` (year 10000), `end: 2.6e14`, `start: -62167219200001` (year -1), `start: -1e14` | `SceneError` `bad-element`, message names `addBodyFromElements.accuracy.valid.end` / `.start` |
| `end: "9999-12-31T22:00:00-03:00"` (lands in 10000), `start: "0000-01-01T00:30:00+01:00"` (lands in year -1) | `SceneError` `bad-element` naming the field |
| `end: new Date(8.64e15)`, `end: new Date(253402300800000)` | `SceneError` `bad-element` naming the field |
| `end: "+010000-01-01T00:00:00Z"` (expanded-year text) | `SceneError` `bad-element` naming the field |
| `end: 253402300799999`, `start: -62167219200000`, `"9999-12-31T23:59:59.999Z"`, `"0000-01-01T00:00:00Z"`, `new Date(253402300799999)`, `"9999-12-31"` | works (both parses inside `addBodyFromElements` read the moment) |
| `-1e16`, `8.64e15+1`, `1e16`, Infinity, NaN, Symbol, `{}`, zoneless text, prose, missing, fractional ms | `SceneError` `bad-element` naming the field (unchanged) |
| date-only start, offset start, offset end without seconds, Date start + ms end, normal control | works (unchanged) |

No other error type in any row (33 cases). New repo table test `publicErrorContract.test.ts` (9 rows, I-223) passes; read: it asserts `SceneError`, `bad-element`, the `addBodyFromElements.accuracy.valid.<key>` path, and `undefined` for the four edge rows. Root cause addressed generally: `moment()` now only returns moments whose `toISOString()` has a four-digit year, so the second parse in `buildElementsBody` always reads its own output (the same `moment()` serves `parseElementsBodyRecord`, the public parser, so no bypass).

## Diff Scope

`git show --stat HEAD`: 5 files, +42/-3. Source change: `elementsBody.ts` adds two constants and one range condition to `moment()` plus the message text. Tests: one appended `it.each` block; no existing test setup or assertion changed. CHANGELOG `## 0.14.6`: one Fixed line. Records: I-223 `repair_attempted` entry, T-507 repair note. No other source, test, fixture, dependency or gate definition changed. `git diff --check` clean (repair and `main..HEAD`).

## Gates

| Command | Time (UTC) | Result |
|---|---|---|
| `npm run lint` | 03:16:41-03:17:01 | exit 0 |
| `npm run typecheck` | 03:17:01-03:17:09 | exit 0 |
| `npm run build` | 03:17:09-03:17:13 | exit 0 |
| `npm test -- --reporter=default --reporter=junit --outputFile.junit=junit.xml` | 03:17:16-03:18:01 | exit 0: 397 files, 6,146 passed, 2 skipped (C-239: 6,137; +9 = the I-223 table); 39.7 s |
| `savepoint health check O-111` | 03:18:05 | snapshot `sha256:0af3a3ab…f741` (created); "does not block clearance" |
| `npm run check:pack` | 03:18:24-03:18:47 | pass, 22.8 s; engine 1,861,688 B raw (limit 1,862,500), 534,415 B gzip (limit 535,000): 585 B gzip headroom |
| `npm run check:node-consumer` | 03:18:47-03:18:54 | pass (13 tests) |
| `npm run measure:example` | 03:18:54-03:18:58 | first open 1,861,688 / 534,415 B |

Full gate per `docs/agents/verification.md` is the `quality_gates` set with `npm test` (coverage `test:full` runs at release), so `test:full` was not run. `check:engine-alone` was not rerun: the repair adds no import or package edge (one file, constants and a condition).

**Browser tier reused, not rerun:** the repair touches only `core/elementsBody.ts` (a parse-time check with no rendering, view, Sky or packaging path) and tests, so no browser-policy step's paths changed since C-239's run. Evidence reused: `docs/evidence/browser-quick-20261206T025721Z/` (C-239, 02:57:21-02:59:39Z, quick tier + `look-out` + `two-viewers`, `--skip-examples`, all pass, 0 error lines).

## Code Health

Snapshot `sha256:0af3a3abc6cbb3746a283e995efbd7ca5c725274c82995f450f86306ce7ff741`, taken after the full gate: does not block clearance. Complexity, duplication, dependency vulnerabilities, tests: no finding. Coverage: stale (collection state; refreshed at release by `test:full`), not a finding.

## File Reality

Every file named in the I-223 `repair_attempted` entry and the T-507 repair note exists and matches the commit. Untracked after this run: the new health snapshot (cited above). The scratch probe files were removed from `packages/astraeus/tests/`.

## Design Reconciliation

The repair narrows one input range in a parser; non-architectural. C-239's reconciliation stands.

## Acceptance Classification

| Criterion | Class |
|---|---|
| O-111 Outcome 1 / T-507 1.5b | Proven (I-223 closed) |
| API-05 | Satisfied |
| Every other criterion in C-239's table | Proven / Satisfied, unchanged (code unchanged; full gate green) |
| Success 4 (CHANGELOG `## 0.14.6`, lock unchanged, Full Check CLEAR) | Proven (this record); publishing remains T-510 |

## Issues

None. No materiality actions are required.

## Observations (non-blocking)

- **T-510's recorded size is now stale.** T-510 line 59 records first open 1,861,573 / 534,358 B; after the repair it is 1,861,688 / 534,415 B (+115 raw, +57 gzip). Still under the cap with 585 B gzip headroom (≥300 B kept), so no cap change; T-510 should record the new numbers when it runs.
- The I-223 `repair_attempted` entry is stamped `2026-12-06T04:00:00Z`, later than the repair commit (03:15:04Z) and this Check; a placeholder time rather than a real one. Not changed here (history is append-only).
- `npm test` ran in 39.7 s this time (C-239 noted 58 s against a 55 s warning limit); timing varies with machine load.
- C-239's other observations stand (non-discriminating StrictMode browser probe, `"2026-02-30"` rolling to 2 March, constellations JSON import in a Vite dev page).

## Owner Validation

None required for T-507..T-509. T-510 carries the owner's release check. Closure: T-507..T-509 are done; with this CLEAR and I-223 verified, O-111 can close once the owner closes T-510.

## Code Style Review

- [x] STYLE-01 **One job per file**
- [x] STYLE-02 **One job per function**
- [x] STYLE-03 **Test branches** (both sides of each year edge in the new table)
- [x] STYLE-04 **Types document intent**
- [x] STYLE-05 **Build only what is needed**
- [x] STYLE-06 **Handle errors at boundaries** (range refused at the first parse, naming the field)
- [x] STYLE-07 **One source of truth** (one `moment()` reader; edges defined once as constants)
- [x] STYLE-08 **Comments explain why** (constants say why four-digit years are the limit)
- [x] STYLE-09 **Content lives in data**
- [x] STYLE-10 **Small diffs** (+42/-3 over 5 files)
