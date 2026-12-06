---
id: C-239
scope: {kind: objective, id: O-111}
result: NEEDS WORK
checked_by: {role: checker, session: check-o111-20261206}
executed_session: orchestrate-o111-20261206 (coordinator); T-507..T-509 builders under the coordinator
checked_at: '2026-12-06T03:11:29Z'
health_snapshot: sha256:4296cb0fd0c330c6b8b0fe9f10cd0d4043f1320564821e5395461904fee88926
reviewed:
  base_commit: 41d46c75
  head_commit: 4650b45a
  files: [packages/astraeus/src/api/AstraeusScene.tsx, packages/astraeus/src/api/assembleScene.ts, packages/astraeus/src/api/scene.ts, packages/astraeus/src/app/SkyFiguresView.ts, packages/astraeus/src/app/experienceDefinition.ts, packages/astraeus/src/app/mission.ts, packages/astraeus/src/app/trackedMetrics.ts, packages/astraeus/src/assets/compositions.ts, packages/astraeus/src/core/bodies/jupiterMoons.ts, packages/astraeus/src/core/chebyshevEphemeris.ts, packages/astraeus/src/core/elementsBody.ts, packages/astraeus/src/core/timeInput.ts, packages/astraeus/tests/helpers/satelliteMeanElements.ts, packages/astraeus/tests/experiencesContract.test.ts, packages/astraeus/tests/loadedFromPastEnd.test.ts, packages/astraeus/tests/moonOrbits.test.ts, packages/astraeus/tests/onReadyThrows.test.ts, packages/astraeus/tests/publicApiOpeningSelection.test.ts, packages/astraeus/tests/publicApiSunPaths.test.ts, packages/astraeus/tests/publicErrorContract.test.ts, packages/astraeus/tests/sceneLookReads.test.ts, packages/astraeus/tests/sceneReadsFixedPoints.test.ts, packages/astraeus/tests/skyFigures.test.ts, packages/astraeus/tests/viewDisposal.test.ts, tools/check-shelf-split.mjs, packages/astraeus/CHANGELOG.md, docs/MOON_ORBITS.md, docs/ASTRONOMY_VALIDATION.md, docs/architecture/codebase-details.md]
  dependencies: []
issues: [I-223]
supersedes: null
---

# C-239: O-111 Full Objective Check

This session (check-o111-20261206) is fresh: it did not plan, build, repair or coordinate O-111. Full mode over `git diff main..HEAD` (main 41d46c75, head 4650b45a: plan 31a3d4e2, T-507 8d9af534, T-508 cf56d662, T-509 284c94ba, coordinator 4650b45a), every owned Task (T-507..T-509 done under recorded owner `check_waiver`s; T-510, the release step, judged only for size evidence) and Design reconciliation.

**Result: NEEDS WORK, on one small Issue (I-223).** Every bug, slip and dead-code item works through the public API and every gate passes. The one gap is in row 1.5b: an `addBodyFromElements` validity moment that is inside the Date range but past year 9999 or before year 0 (for example `8.64e15`, the largest Date) throws a plain `ElementsBodyError` with no code, not `bad-element`. Numbers outside the Date range (`1e16`) are handled correctly. The same throw happened on 0.14.5, but O-111 rewrote this function and promised the rule. It is a one-function repair plus a table test; the owner may instead accept it.

## Full Check Progress Checklist

- [x] Establish Scope
- [x] Freeze The Check Scope
- [x] Turn Acceptance Into Invariants
- [x] Build The Mandatory Coverage Matrix
- [x] Finite External-Boundary Matrix
- [x] Workflow And Side-Effect Check Lock
- [x] Matrix Completion Lock
- [x] Parallel Planning Advice (advisory; not a finding)
- [x] Perform The Adversarial Pass
- [x] Re-check After Remediation (n/a: first run)
- [x] Verify File Reality
- [x] Verify Evidence And Gates
- [x] Collect Code Health Evidence
- [x] Complete The Issues Pass
- [x] Summarize Materiality
- [x] Review Code Style

## Scope Lock

1. Criteria: O-111 Outcome 1-3 and Success Conditions 1-4 (except publishing, which is T-510); T-507..T-509 Done When; Guardrails API-03, API-05, ARCH-02, TEST-01..04, STYLE-07, STYLE-10; gates from `docs/agents/verification.md` and `build.md`, plus the extra gates the coordinator asked for (check:engine-alone, check:pack, check:node-consumer, measure:example).
2. Changed files: the `reviewed.files` list. Public entry points: `Scene.panels`, `Scene.views`, `mount`, `Scene.addBodyFromElements`, `Scene.setTime` (and every `TimeInput` going through `timeInputMs`), `Scene.look`, `<AstraeusScene onReady/onError>`, `ChebyshevEphemeris.loadedFromUtcMs` (internal; no host caller), `tools/check-shelf-split.mjs`.
3. Relied-on runtime: React 19.3.1 StrictMode dev effect replay, R3F 9.8.2, `disposeOwned`, `toUtcMs`/`isUtcUnixMs`, `parseElementsBodyRecord` → `buildElementsBody` double parse, the selection's opening rule (`initialObjectId`, `App.tsx:473`).
4. Axes: below.
5. Admission: reachable through the public API or a named gate, inside the Outcome text or a Required guardrail.

## Coverage Matrix

| Row | Cells | Result |
|---|---|---|
| 1.3 panels/views with fixed-point ids | story panel naming a fixed **point** (`cloud-pt`) and the **set** (`cloud`); a view whose `objects` names the set and whose `panels` name both; `scene.panels`, `scene.views` read; `mount`, `ready`, `setView("v")`, `setSelected("cloud-pt")`; `scene.panels` read again after mount; negative: unknown id `nope` | Pass: panels `["about-point","about-set"]`, view items read (`objects: [sun, earth, cloud]`), mount ready, setView and setSelected do not throw, `selected` = `cloud-pt`; `nope` still throws `bad-panels`. A view `objects` entry naming a fixed **point** is refused with `bad-view` by both the read and `mount` alike (consistent; not in the Outcome). One collector `sceneObjectIds` (`assembleScene.ts:147-162`) feeds both callers (STYLE-07). |
| 1.5b elements moments | date-only start; offset start; offset end without seconds; Date start + ms end; `1e16`, `-1e16`, `8.64e15+1`, `Infinity`, `NaN`, Symbol, `{}`, zoneless text, prose text, missing, fractional ms; `8.64e15` (Date max), `2.6e14` (year 10209), `-1e14` (year -1199); `"2026-02-30"` | Accepted forms pass; every out-of-range or malformed value throws `SceneError` `bad-element` naming `addBodyFromElements.accuracy.valid.*`. **Issue I-223:** `8.64e15`, `2.6e14`, `-1e14` throw `ElementsBodyError` (no code, path `body.…`). `"2026-02-30"` is accepted (V8 rolls it to 2 March; same as `setTime`; observation). Fractional ms is now refused, as `toUtcMs` already does (consistent with `TimeInput`). |
| 1.5a timeInputMs | `setTime(Symbol)`, `setTime(1e16)` | Pass: both `bad-time`. |
| 1.1 view dispose keeps graph | `SkyFiguresView` dispose then place (unit); every `viewDisposal` row keeps its children (SkyView excluded by design, drift note); real browser `<AstraeusScene>` in `StrictMode` dev with two host sky figures, and the same without StrictMode | Pass: `data-sky-lines` = `sky-figures` at 3 s and 5 s, frames advancing, `onReady` once, no errors, same as the non-strict control. Observation: the browser probe does not discriminate: with the 0.14.5 `dispose` patched back in through a Vite transform, the same StrictMode page also kept `sky-figures`, so in this setup the replay never disposed the live view. The fix is proven at the view level (unit tests, red first recorded in T-507) and by reading the code (`group.clear()` emptied the group while `#drawn` kept the entries, so `place()` never re-added them). |
| 1.10c look freeze | every object-valued `scene.look` part frozen generically | Pass: `scene.ts:427-428` freezes `Object.values(read)`; new test walks every part, `interface` included. |
| 1.7c onReady throw | `<AstraeusScene>` in StrictMode, real browser: with `onError`; without (console.error) | Pass: `onError` called once with the host's own Error (`host onReady boom`); without it, `console.error` gets it; no `unhandledrejection` in either. |
| 1.4 loadedFromUtcMs past end | inside, +1 day, 2031 | Pass (`loadedFromPastEnd.test.ts`); check placed before the time-scale conversion that throws past the table. |
| 3.3b shelf split | default run; `--import lookSliders`; self-proof `--import filterChips,lookSliders --allow filterChips`; folder/marker guard with an extra folder, a missing folder, and a matching set (scratch copies) | Pass: default and lookSliders ok; self-proof fails naming `shelf-look-slider` (exit 1, as intended); guard throws naming `newPart` / `chart`, loads with 9 markers when they match. |
| Dead code | `grep -rn` over packages, tools, examples and docs for the five `*MoonsSystem`, `spacecraftDiscrepancyMetric`, `discrepancyAt`, `positionDiscrepancies`, `PositionDiscrepancy`, `installJupiterMoonEphemeris`, `initialObjectIdOf`, `core/satelliteMeanElements` | Pass: 0 hits outside the CHANGELOG. `packageBoundaries.test.ts` unchanged and green. |
| API lock | `api-surface.lock.json`, `src/api/index.ts`, `scene.d.ts` | Unchanged (empty diff); lock test green. |
| Text classes, output sinks, serialization | n/a: no text width, terminal output or serialized format in scope. |

### External boundaries

Browser runner (check:browser and the probe page through `harness.mjs`): started, ran and closed; one browser job at a time. The constellations package could not load in the scratch dev page (its `import(..., { with: { type: "json" } })` meets Vite's JS-wrapped JSON); this is a limit of the scratch setup, not of the package (`hello-sky` builds it and passes in releases), so the StrictMode probe used host sky figures, which go through the same `SkyFiguresView`. Network, retry and secrets: n/a.

### Workflow and side effects

`AstraeusScene` ready path: attach wait → `open` guard → host `onReady` → catch → `report(onError, asError(cause))`; a closed link still skips `onReady` (rejection handler kept). `addBodyFromElements`: `parseRecord` (converts errors) → `buildElementsBody` (parses again, does not convert): the second parse is where I-223 escapes. Dispose: `disposeOwned` frees geometry, materials and maps and leaves the graph; three re-uploads on the next draw.

## Judgments the coordinator asked for

- **(a) The changed assertion in `skyFigures.test.ts:321-322`.** Justified. The old line (`children` has length 0 after `dispose`) pinned exactly the behaviour row 1.1 removes; keeping it would contradict the Outcome. Only the assertion changed, not the setup; the "disposes cleanly" intent is still checked by `not.toThrow()` there, by `viewDisposal.test.ts` (every resource freed) and by the new keep-children and redraw cases.
- **(b) The deleted assertion `initialObjectIdOf(syntheticBeltDefinition)` = `"sun"`.** No real product behaviour is lost. Since O-089 T-420 (commit 4727f062, 2026-11-22) the viewer opens on `initialObjectId(shellExperience, time)` (`App.tsx:473`), not on `initialObjectIdOf`. For the belt definition there is no start preset and `beltExperience.objects` lists Earth first (the group and the Sun are added after it), so the viewer opens on `"earth"`. The deleted line pinned a helper the viewer had stopped using two weeks earlier, so it was already untrue of the product. The retargeted cases keep their expected values against the real rule. Observation: the test title "keeps the made-up experiences starting where they did: on their own centre" now covers only the marker scene.
- **(c) Shelf-split marker list must match `src/shelf` folders.** Proven both ways (above). It runs when the script loads, so a new shelf folder without a marker makes the script fail before any build. No test imports the module, so the guard cannot break the fast suite. The script is still run by hand, not as a gate.

## Gates

| Command | Time (UTC) | Result |
|---|---|---|
| `npm run lint` (ESLint + Prettier check) | 02:53:48 | exit 0, 10 s |
| `npm run typecheck` | | exit 0, 10 s |
| `npm run build` | | exit 0, 8 s |
| `npm test -- --reporter=default --reporter=junit --outputFile.junit=junit.xml` | ends 02:55:14 | exit 0: 397 files, 6,137 passed, 2 skipped; 58 s wall (vitest 52.6 s) |
| `savepoint health check O-111` | 02:55:27 | snapshot `sha256:4296cb0f…926` (created); "does not block clearance" |
| `npm run check:engine-alone` | | pass, 42.7 s |
| `npm run check:pack` | | pass, 25.4 s; engine 1,861,573 B raw (limit 1,862,500), 534,358 B gzip (limit 535,000): 642 B gzip headroom, ≥300 B kept |
| `npm run check:node-consumer` | | pass (13 tests) |
| `npm run measure:example` | ends 02:57:05 | first open 1,861,573 / 534,358 B (matches T-510's recorded numbers; no cap change) |
| `npm run check:browser -- --tier quick --step look-out --step two-viewers --skip-examples` | 02:57:21-02:59:39 | exit 0, total 138 s; smoke, smoke-public-showers, planets-phone, look-out, two-viewers all pass with 0 error lines; evidence `docs/evidence/browser-quick-20261206T025721Z/` |
| `npm run check:shelf-split` and the two hand runs | 03:09:30 | pass / pass / self-proof fails as intended |
| `git diff --check main..HEAD` | | clean |

Browser tier per `docs/agents/browser-policy.md`: quick tier; `look-out` for the Sky path `SkyFiguresView.ts`; `two-viewers` for a `dispose` in a view class under `src/app/` (and `api/AstraeusScene.tsx`, added under "when unsure"). No packaging path, `examples/`, `src/api/index.ts` or lock change, so `--skip-examples`. One run.

Public-API probes: scratch Vite app at `/tmp/claude-1000/-home-user-code-Astraeus/c99413ae-0498-4fec-94dc-3e845206ec36/scratchpad/check-o111/` (engine source as `astraeus`, React dev build), runs 02:59:50-03:05:15 and 03:08:07-03:08:21; results in the matrix.

## Code Health

Snapshot `sha256:4296cb0fd0c330c6b8b0fe9f10cd0d4043f1320564821e5395461904fee88926`, taken after the full gate: does not block clearance. Complexity, duplication, dependency vulnerabilities and tests: no finding. Coverage: stale (a Full Objective Check runs `npm test`, not `test:full`; coverage is refreshed at release). Collection state, not a finding.

## Design Reconciliation

T-507 drift note (SkyView empties its group by design) is non-architectural; T-508 none; T-509 path updates to `tests/helpers/satelliteMeanElements.ts` made in MOON_ORBITS, ASTRONOMY_VALIDATION and codebase-details. None of the removed items is named in `.savepoint/Design.md` (grep: 0 hits). Nothing left to reconcile.

## File Reality

Every file named in T-507..T-509 evidence exists, or is recorded as deleted (`src/core/satelliteMeanElements.ts`, moved by `git mv`). Untracked after this run: the health snapshot, the browser evidence folder (both cited here).

## Acceptance Classification

| Criterion | Class |
|---|---|
| O-111 Outcome 1 / T-507 1.3 | Proven |
| O-111 Outcome 1 / T-507 1.5b | **Issue (I-223)**: moments past year 9999 or before year 0 |
| O-111 Outcome 1 / T-507 1.5a | Proven |
| O-111 Outcome 1 / T-507 1.1 | Proven (view-level red/green and real-browser keep; browser probe not discriminating, observation) |
| O-111 Outcome 2 / T-508 (1.10c, 1.7c, 1.4, 3.3b) | Proven |
| O-111 Outcome 3 / T-509 | Proven |
| Success 1 (red first, publicErrorContract Symbol + 1e16) | Proven (red first per Task evidence; tests present) |
| Success 2, 3 | Proven |
| Success 4 (lock unchanged, CHANGELOG `## 0.14.6` with empty breaking list) | Proven; Full Check CLEAR not met (this record); publishing is T-510 |
| API-05 | Issue (I-223) |
| API-03, ARCH-02, TEST-01..04, STYLE-07 | Satisfied |

## Issues

- **I-223** (defect, API-05, row 1.5b): `addBodyFromElements` with a validity moment inside the Date range whose year is past 9999 or before 0000 throws an uncoded `ElementsBodyError`. `elementsBody.ts:112` writes an expanded-year ISO text, and the second parse in `buildElementsBody` (`elementsBody.ts:285`, called from `planBodies.ts:218`) refuses it without conversion. The tests cover `1e16` only.

## Materiality

| Issue | Likelihood | Impact | Materiality | Recommendation |
|---|---|---|---|---|
| I-223 | Low: needs a far-future or ancient moment, though `8.64e15` as "no end" is a plausible host habit | Low: the call still fails, with a readable message, but without `SceneError`/`code` and with the wrong field path, so a host switching on `code` misses it | Low | Fix now inside O-111 (small: limit `moment()` to years 0000-9999 or stop the second parse refusing its own output, plus a table test), or the owner accepts it and it moves to a follow-up |

## Observations (non-blocking)

- `npm test` took 58 s wall against its 55 s limit (vitest itself 52.6 s), and `check:engine-alone` 42.7 s against 40 s. Both are warnings only, and the times are close to their limits.
- The StrictMode browser probe is not discriminating in this setup (see the 1.1 row). The probe page also failed to load `astraeus-data-constellations` under the Vite dev server because of the JSON import attributes; a host using that package in a dev server may hit the same thing (not in O-111's scope).
- `"2026-02-30"` is accepted as 2 March by every `TimeInput` reader (V8 `Date.parse`); this predates O-111.
- `loadedFromUtcMs` now calls `boundsOf` (two time-scale conversions) on each call; its one caller is inside the span, so the cost is negligible.

## Owner Validation

None required for T-507..T-509. T-510 carries the owner's release check.

## Code Style Review

- [x] STYLE-01 **One job per file**
- [x] STYLE-02 **One job per function**
- [x] STYLE-03 **Test branches** (gap is I-223's range cell)
- [x] STYLE-04 **Types document intent**
- [x] STYLE-05 **Build only what is needed**
- [x] STYLE-06 **Handle errors at boundaries** (onReady routing; Symbol guard)
- [x] STYLE-07 **One source of truth** (`sceneObjectIds`; `timeInputMs` for elements moments)
- [x] STYLE-08 **Comments explain why**
- [x] STYLE-09 **Content lives in data**
- [x] STYLE-10 **Small diffs** (37 files, mostly deletions and tests; one commit per Task)
