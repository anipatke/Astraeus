---
id: C-264
scope: {kind: objective, id: O-123}
result: CLEAR
checked_by: {role: checker, session: check-o123-c264-20261229}
executed_session: check-o117-c254-20261229
checked_at: '2026-12-29T08:55:00Z'
health_snapshot: 'sha256:27a37de2e7068f3a9e5d4a846923728e1380ffdacc3a28e3f633a631b59e9786'
reviewed:
  base_commit: 4ae0dd4e3e1674c4190160fe21f4fee3b0889473
  head_commit: 67195defe84867538d3fa0236e2f89972e8dbfe2
  files: ["packages/astraeus/CHANGELOG.md", "packages/astraeus/README.md", "packages/astraeus/src/api/time.ts", "packages/astraeus/src/core/timeInput.ts", "packages/astraeus/tests/samplesBetween.test.ts", "packages/astraeus/tests/timeInputDays.test.ts", ".savepoint/objectives/O-123-real-dates-and-a-guide-to-recorded-paths/Objective.md", ".savepoint/objectives/O-123-real-dates-and-a-guide-to-recorded-paths/tasks/T-548-refuse-a-date-that-does-not-exist.md", ".savepoint/objectives/O-123-real-dates-and-a-guide-to-recorded-paths/tasks/T-549-explain-how-close-together-a-path-s-samples-must-be.md", ".savepoint/issues/I-226-an-impossible-calendar-date-is-accepted-as-a-time.md", ".savepoint/issues/I-101-how-a-recorded-path-is-drawn-between-samples-is-not-documented.md"]
  dependencies: ["packages/astraeus/src/core/sampledTrajectory.ts", "packages/astraeus/src/api/planPaths.ts", "packages/astraeus/src/app/viewLink.ts", "packages/astraeus/src/app/TrackedBodyView.ts", "docs/agents/verification.md", "docs/agents/browser-policy.md", ".savepoint/config.yml"]
issues: []
supersedes: null
---

# C-264: O-123 Full Objective Check

Fresh, independent checker session (`check-o123-c264-20261229`); it did not plan or build this work and repaired nothing. Reviewed `4ae0dd4e..67195def` (`main..HEAD`, branch `o123-small-fixes`) in an isolated clone: Objective O-123 (Goal G-042), Tasks T-548 and T-549, Issues I-226 and I-101. The owner asked for a quick check, so the matrix, probes and this record are sized to a change of one function, one README section and two test files.

**`CLEAR`.** All four Success Conditions are proven by this session's own probes, every gate passed on its first run, and Code Health does not block clearance. I-226 and I-101 are closed as `verified`. Seven non-blocking observations are listed at the end; the first two are worth a look before 0.15.5 is released.

## Full Check Progress Checklist

- [x] Establish Scope
- [x] Freeze The Check Scope
- [x] Turn Acceptance Into Invariants
- [x] Build The Mandatory Coverage Matrix
- [x] Finite External-Boundary Matrix
- [x] Workflow And Side-Effect Check Lock
- [x] Matrix Completion Lock
- [x] Parallel Planning Advice (not an acceptance requirement here; not evaluated)
- [x] Perform The Adversarial Pass
- [x] Re-check After Remediation (not applicable: first Check of O-123, no prior Check or owner decision on this scope)
- [x] Verify File Reality
- [x] Verify Evidence And Gates
- [x] Collect Code Health Evidence
- [x] Complete The Issues Pass
- [x] Summarize Materiality
- [x] Review Code Style

## Scope Lock

1. **Requirements:** O-123 Success Conditions 1 to 4, Decisions and Boundaries; T-548 and T-549 Done When; the Proof Needed of I-226 and I-101; Guardrails ARCH-03, API-01, API-05, TEST-01 to TEST-03, STYLE-05, STYLE-07, STYLE-08; `quality_gates`, `check:pack` (named by T-548; holds the size limit of condition 4), the browser policy and `savepoint health check O-123`.
2. **Changed files and entry points:** `core/timeInput.ts` (`timeInputMs`, new `namesRealDay`), a doc comment in `api/time.ts`, README "How close together samples must be", CHANGELOG 0.15.5, `tests/timeInputDays.test.ts`, `tests/samplesBetween.test.ts`. Public entries: every `Scene` call that takes a `TimeInput`, the page address `?t=`, `addTrajectory` samples and `stateOf`.
3. **Relied on:** `Date.parse` and `toISOString` in Node 22; `toUtcMs` (`api/time.ts`) and the callers that wrap it in their own code; `SampledTrajectory` (cubic Hermite with velocity, linear without); `planPaths.ts` giving the drawn line the sample times alone.
4. **Axes:** the matrix below. Not applicable, with reason: state transitions, output sinks, serialization and text-width classes (no state, output or text rendering changed); UI, camera, shader and layout cells (no such file changed); packed examples (no packaging, `examples/` or API surface change; `api-surface.lock.json` is untouched).
5. **Issue admission:** a supported public call that accepts a day that does not exist, or reads any other input differently from `main`; a README sentence or figure that the code contradicts; a new test that stays green with the fix or a figure wrong; a failing gate or a blocking health verdict. Date text read from data or settings files, which is not a `TimeInput`, is outside the lock and is an observation.

## Coverage Matrix

Probes are in `/tmp/claude-1000/s/505481196994/scratchpad/probe-o123-c264/` (`dates.probe.ts`, `readme.probe.ts`, a throwaway copy `mutant/`, `logs/`); nothing in this checkout was changed by them. `main`'s `timeInputMs` was taken with `git show main:packages/astraeus/src/core/timeInput.ts` and run side by side.

| Requirement | Cells | Result |
|---|---|---|
| SC1 refusal, at the converter | Every date text from `0000-00-00` to `9999-13-32` (4,620,000 texts; 3,652,425 real days by my own Gregorian rule and day count), and 21 chosen years × months 00 to 13 × days 00 to 32 × 19 time forms (184,338 texts: `Z`, `24:00`, offsets from -12:00 to +14:00 that cross midnight, fractions, hours 25, minute 60, second 60, no zone, malformed tails) | **Proven.** 0 wrong: every real day is read to the instant my own day count gives and to the same value as `main`; every day that does not exist is NaN. 1,365 of the 184,338 differ from `main`, all of them days that do not exist. |
| SC1 refusal, at each entry, with its own code and the text named | 22 calls × 4 texts (`2026-02-30`, `2026-04-31T00:00:00Z`, `2025-02-29T10:00+10:00`, `2026-06-31T23:59:59.999-05:00`), each with a real neighbouring day as control: `stateOf` (body, samples path, provider path), `addTrajectory` sample time, `bounds.start`, `bounds.end`, `addEvents`, `setTimeline` start, end and `at`, `setTime`, `addGroup` `referenceTime` and orbit `time`, `addActivity` start and sample time (all `bad-time`); `addBody` `shownDuring` (`bad-body`), `addTrajectory` `shownDuring` (`bad-trajectory`), anchor (`bad-anchor`), `addStoryPanels` `at.time` (`bad-panels`), `addBodyFromElements` `valid.start` and `valid.end` (`bad-element`), `setMoonPanel` `listDate` (`bad-moon-panel`) | **Proven.** 88 of 88 refused with the stated code and the text in the message; no control was refused as a bad moment (some controls were refused for being outside a path or window, as they should be). |
| SC1 entries not run | The mounted viewer's `setTime` (`viewerClock.ts:56`), `addBodySet` member `elements.time`, `setTimeline` span start and end (`story.ts:379`), path provenance spans (`pathProvenance.ts:33`) | **Passed by code trace only:** each calls `toUtcMs`, which throws `bad-time` on NaN. Not exercised. |
| SC2 no other input changes | 71 inputs through both versions: Dates (valid, invalid, built from a rolled-over date), numbers (0, -0, fractions, NaN, infinities, out of range), `null`, `undefined`, objects, arrays, bigint, symbol, `String` object; malformed text (spaces, newline after a date, lower-case `t` and `z`, short fields, six-digit years, year 10000, week and ordinal dates, full-width digits, comma fraction, offsets `+24:00`, `+10:60`, `+10`, nine fraction digits), `24:00` on the last day of a month and of year 9999, year 0000 with a +14:00 offset | **Proven.** Identical (`Object.is`) except five texts, each naming a day that does not exist. `2026-01-31T24:00:00Z` is still 1 February, as on `main`. |
| SC1/SC4 bypass: date text read without `timeInputMs` | `grep` of `Date.parse` and `new Date(` over every package's `src` | **Proven for moments:** every `TimeInput` reaches `timeInputMs` (through `toUtcMs`, `elementsBody.ts:105`, `storyPanels.ts:161`, `viewLink.ts:129`). `elementsBody.ts:196,354` re-parse text that `moment()` has already passed. Readers of data and settings text are observation 5. |
| SC4 page address | `timeFromSearch` with `?t=2026-02-30`, `?t=2026-04-31T00:00:00Z`, with another parameter, a real day, `soon`, empty | **Proven.** A day that does not exist gives `undefined`, the same as no `t` or `?t=soon`, and `App.tsx:226` passes that to `openHeldClock`, so the page opens at its usual start; real days are read. Not opened in a browser (see Unverified). |
| SC4 CHANGELOG, API, size | CHANGELOG 0.15.5 read at its top; `git diff main..HEAD --stat`; `npm run check:pack` | **Proven.** The entry names the change of behaviour under Fixed and under Breaking changes with the migration; no `api/index.ts` or `api-surface.lock.json` change; `engine budget: 1874289 B raw (limit 1877500), 540041 B gzip (limit 540500)`, the figures the CHANGELOG states. See observation 4. |
| SC3 README, object between samples | Own two-body hyperbola (bisection on the hyperbolic Kepler equation, tilted plane, three GM and closest-distance pairs, eccentricity 1.0005 to 50, ten phases, 4,001 times per run) against `Scene.stateOf` | **Proven.** Worst stray as a share of the closest distance: one unit apart 0.23% with `velocityKmS` (README 0.3%) and 6.0% without (7%); a quarter 0.0027% (under 0.01%) and 0.39% (0.5%). Closer spacings (0.9 to 0.1 of the unit) and uneven spacings never exceed them, so "no farther apart than" holds. |
| SC3 README, the drawn line | `planPaths.ts:159` gives `pathTimesUtcMs` the sample times; `TrackedBodyView.ts:102` reads positions at those times into a plain line; own measure of the chords against the true curve | **Proven.** Straight from sample to sample with or without velocities; chords stray 5.98% at one unit and 0.39% at a quarter, inside the column that names the drawn line. |
| SC3 README, `velocityKmS` on every sample or none | Three mixed patterns, all, none | **Proven.** Mixed is refused (`bad-trajectory`, "velocity must be present on every sample or on none"); all and none are accepted. |
| SC3 README, Voyager 1 example | Own flyby: Jupiter GM 126,687,000 km³/s², closest 348,890 km, 10.8 km/s at infinity, daily samples with velocities at 20 phases | **Proven.** Eccentricity 1.321, 29.03 km/s at closest (README 29), 349,000 ÷ 29 = 3.34 h (README about 3.3); daily samples half a day either side of closest approach give 180,804 km (README about 180,000; I-101 reported 180,300). Hourly samples give 348,883 km. See observations 1 to 3. |
| SC3 clear to an app author | Read as a reader who knows only the public API | **Proven.** It says what the object does with and without velocities, what the line does, one rule with one worked sum, a two-row table and that spacing may vary. |
| Tests fail when the fix or figures are wrong (TEST-01 to TEST-03) | Seven planted faults in the throwaway copy, the two new test files run each time (36 green unchanged) | **Proven.** Fix removed: 17 fail. Fix for date-only text alone: 4 fail. Day checked after the offset is applied: 2 fail (`2026-03-01T00:30+10:00`, `24:00`). Velocities ignored: 4 fail. Straight-line path bent 20%: 4 fail. README `0.3%` to `0.2%`: 1 fails. README `0.5%` to `0.3%`: 1 fails. |

## External Boundaries And Workflow Lock

- **External boundaries:** local tools only (git, ESLint, Prettier, jscpd, tsc, Vite, Vitest, Playwright through the runner, osv-scanner inside the health check). The browser runner served on ports 5479 and 5480 with `--strictPort`; the owner's preview on 5490 was neither used nor stopped, and no process this session did not start was stopped. Refusal, timeout and retry cells are not applicable: the scoped code makes no external call.
- **Workflow:** the scoped code is one pure function with no side effect, so the lock applies to the gate order alone: `git diff --check`, lint, typecheck, build, `check:pack`, the one browser command, `test:full` last, `savepoint health check O-123` at once (no file written between them), then this record and `savepoint resume`.
- **Adversarial pass:** another entry or form that bypasses the rule (none for a `TimeInput`: Dates and numbers carry no day text; `new Date("2026-02-30")` is already invalid and refused as before); offsets that move the instant to another day (the rule reads the day as written, so a real day near midnight is kept and a false one is refused whatever the offset); `24:00` (kept on real days, refused on false ones); years 0000 and 9999 (read; `toISOString` keeps four digits across the whole range the patterns admit); tests that reuse the code's own sum (my oracle is a separate calendar rule and a separate orbit solver).
- **File reality:** every file named in the Task evidence and the diff exists; `api-surface.lock.json` and the reference page are unchanged apart from the `TimeInput` clause, as T-549 says.

## Gates And Evidence

Run once each, in order, on `67195def` (logs in the probe folder under `logs/`):

| Command | Result |
|---|---|
| `git diff --check main..HEAD` | exit 0 |
| `npm run lint` | exit 0, 19 s (advisory limit 15 s); `copy-paste: 2.68% (4996 of 186554 lines), limit 3%` |
| `npm run typecheck` | exit 0, 8 s |
| `npm run build` | exit 0, 3 s |
| `npm run check:pack` | exit 0, 24 s; engine 1,874,289 B raw, 540,041 B gzip, inside both limits |
| `npm run check:browser -- --tier quick --skip-examples` | exit 0, 57 s; `smoke`, `smoke-public-showers`, `planets-phone` each exit 0 with 0 error lines; evidence `docs/evidence/browser-quick-20261229T084905Z/`. The diff touches no path on either list of the browser policy and no packaging, `examples/` or API surface, so this is the default command. |
| `npm run test:full` | exit 0, 70 s; 423 files passed; 6,576 passed, 2 skipped, 0 failed; statements 94.15% (18,244/19,377), branches 90.66%, functions 95.22%, lines 95.36% |
| `savepoint health check O-123` | exit 0; snapshot created; "Code Health does not block clearance." |
| Own probes | `dates.probe.ts` 26 of 26; `readme.probe.ts` 4 of 4; seven planted faults all caught |

## Code Health Evidence

Official snapshot `sha256:27a37de2e7068f3a9e5d4a846923728e1380ffdacc3a28e3f633a631b59e9786`, overall `good`. Supporting evidence only; it grants no clearance.

| Measure | Reading | Freshness | Class |
|---|---|---|---|
| complexity (eslint) | 20 | fresh | good |
| coverage | 94.15% | fresh | good |
| dependency vulnerabilities | 0 | fresh | good |
| duplication | 2.68% | fresh | good |
| failing tests | 0 | fresh | good |

## Acceptance Classification

| Criterion | Class |
|---|---|
| SC1 a day that does not exist is refused everywhere a moment is read, with that entry's error; real edge days read as before | Proven (four entries by code trace only) |
| SC2 no other time input changes | Proven |
| SC3 README states the rule, the straight line and the spacing, with figures a test holds | Proven (the table's figures are held by the test; the example's figures are confirmed here, observation 2) |
| SC4 CHANGELOG names the change; API unchanged; size limit holds | Proven |
| T-548 and T-549 Done When | Proven |
| I-226 Proof Needed | Proven: table tests over impossible dates give `bad-time` and `bad-element` naming the text; leap days are accepted |
| I-101 Proof Needed | Proven: the README says the method, whether `velocityKmS` is used, and gives guidance for close flybys. No warning was added, so its second line does not apply. |

No Issues. No materiality actions are required.

## Issues Closed

- I-226: resolved, `verified` by this Check.
- I-101: resolved, `verified` by this Check.

## Observations (non-blocking)

1. README, one paragraph gives the true closest distance two ways: "instead of 348,000 km" and then "349,000 km ÷ 29 km/s". I-101 reported 348,436 km; the two-body figure is 348,890 km. One figure in both places would read better.
2. The README's example figures (180,000 km, 29 km/s, 3.3 hours) are held by no test; only the table rows are. This Check worked them out and they are right.
3. "daily samples ... put it about 180,000 km from the planet" is the worst case, when closest approach falls midway between two samples; with a sample at closest approach the same path reads 348,890 km. "can put it" would be exact.
4. The CHANGELOG says such a time "now throws". A page address does not throw: `?t=2026-02-30` used to open at 2 March and now opens at the page's usual start. The engine never writes such an address, so this is a wording gap only.
5. Date text that is not a `TimeInput` is still read with `Date.parse` and rolls over: `core/chebyshevEphemeris.ts:106` (a data index's `fromUtc`, `toUtc`), `core/fieldReaders.ts:36` (`instant`, with no engine caller found), `presentation/moonListText.ts:10` (a data date shown as text), and the settings readers of the planets and showers demos. Whether an app's own data can reach the first was not traced.
6. Without velocities, daily samples of the same flyby pass as near as 15,000 km from Jupiter's centre at the worst phase, inside the planet; the README gives only the case with velocities.
7. `npm run lint` took 19 s against its 15 s advisory limit on this machine; not a failure.

## Unverified

- The four entries passed by code trace (above) were not run.
- No page was opened in a browser with `?t=2026-02-30`; the proof is `timeFromSearch` and the line that uses it.
- The flyby measurements are two-body with one planet (T-549 states the same limit).
- `check:engine-alone`, `check:react-consumer`, `check:three-newest` and the full browser tier were not run: their triggers do not apply here and they belong to the release.

## Owner Validation Still Needed

None required by T-548 or T-549 (`owner_validation.required: false`). Closing the Tasks and the Objective is the owner's decision.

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
