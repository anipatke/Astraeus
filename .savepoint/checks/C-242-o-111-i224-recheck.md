---
id: C-242
scope: {kind: objective, id: O-111}
result: NEEDS WORK
checked_by: {role: checker, session: recheck-o111-i224-20261206}
executed_session: repair-i224-20261206
checked_at: '2026-12-06T05:06:19Z'
health_snapshot: sha256:8dc989fe36e194caa03c015aa79ab72864cae5cc7983d12ed810ab745290669d
reviewed:
  base_commit: 13f6c13f
  head_commit: 0f7eb5a0
  files: [packages/astraeus/src/app/sceneFrame.ts, packages/astraeus/src/app/AstraeusScene.tsx, packages/astraeus/tests/clockHold.test.ts, packages/astraeus/tests/clockHoldStrictMode.test.ts, packages/astraeus/CHANGELOG.md, docs/release-notes-0.14.6.md]
  dependencies: []
issues: [I-225]
supersedes: C-241
---

# C-242: O-111 recheck after the I-224 repair (commit 0f7eb5a0)

This session (recheck-o111-i224-20261206) is fresh. It did not plan, build, repair or coordinate any O-111 work, and it did not write C-239, C-240 or C-241. It is the Full-mode re-check of C-241, run under C-241's frozen scope lock and matrix, against the repair commit `0f7eb5a0` ("the scene holds the clock until its own first drawn frame").

**Result: NEEDS WORK, with one low-severity Issue (I-225).** The I-224 repair is proven. The StrictMode probe now reads 00:00:00.360Z at the first draw (it was 00:23:01.980Z). The tests are red at 13f6c13f and green now. The fix is general, and every gate and browser run passes. The repair, however, grew the first download by 8 raw bytes, and the size stated in the 0.14.6 changelog and release notes was not updated (RELEASING step 5, API-07). That is a two-number, metadata-only correction. I-224 stays open with its proof recorded here. A verified closure needs a `CLEAR` Check (issue-capture.md), so the next recheck closes it.

## Closure Map of Prior Issues

| Issue | State after this run |
|---|---|
| I-224 | Proof Needed met (all three points, below). It stays `open` only because this Check is not `CLEAR`. The next `CLEAR` recheck closes it as `verified` without re-proving it, unless `sceneFrame.ts`, `AstraeusScene.tsx` or the clock-hold tests change |

## Full Check Progress Checklist

- [x] Establish Scope
- [x] Freeze The Check Scope (C-241's lock reused unchanged; no new axes)
- [x] Turn Acceptance Into Invariants
- [x] Build The Mandatory Coverage Matrix (C-241 rows re-run, below)
- [x] Finite External-Boundary Matrix (unchanged from C-241; same runner and probe server)
- [x] Workflow And Side-Effect Check Lock (C-241 table; step 2 re-checked)
- [x] Matrix Completion Lock
- [x] Parallel Planning Advice (none recorded; not a finding)
- [x] Perform The Adversarial Pass
- [x] Re-check After Remediation
- [x] Verify File Reality
- [x] Verify Evidence And Gates
- [x] Collect Code Health Evidence
- [x] Complete The Issues Pass
- [x] Summarize Materiality
- [x] Review Code Style

## Admission Ledger

| Re-check item | Prior Issue or claim | Frozen cell (C-241) | Allowed result |
|---|---|---|---|
| StrictMode replay holds until first draw | I-224 | row 13 | Issue if the clock runs before the first draw |
| Unmount before first draw lets go | repair claim | row 10 | Issue on a lingering hold |
| Remount/rebuild with a new runtime | repair claim ("once drawn, nothing holds") | row 11 | Issue on a stuck or skipped hold |
| Viewer whose scene never draws plays as before | repair claim | rows 8, 14 | Issue on regression |
| Host setTime/setRate/pause before draw | — | rows 17, 18 | Issue on regression |
| mount() / `<AstraeusScene>` without StrictMode | — | row 21 | Issue on regression |
| Packed examples in workflow order ×3, full tier | T-510 Done When | row 22, gates | Issue on any failure |
| Size measured and stated in changelog/release notes | T-510 Done When (RELEASING step 5), API-07 | C-241 gate row `measure:example` "matching the CHANGELOG line", File Reality | Issue on a mismatch |

## I-224 Proof Needed

1. **A test that fails at 13f6c13f.** `tests/clockHoldStrictMode.test.ts` mounts the real `<AstraeusScene>`/App under `<StrictMode>`, with only the Canvas stubbed. With `sceneFrame.ts` swapped to its 13f6c13f text (then restored with `git checkout`, tree clean), `clockHold.test.ts` + `clockHoldStrictMode.test.ts` give **3 failed / 5 passed**: the StrictMode mount, the replay case, and the restated case. At HEAD they give **8/8**. This matches the repair's claim.
2. **A general fix, and the restated intent.** `holdForFirstDraw` now keys on `state.framesDrawn > 0` (the count the first-draw tell reads) instead of `clock.held`, so there is no StrictMode special case. The restated test ("a scene mounted after the opening hold is gone still holds until its first drawn frame…") was added in 13f6c13f itself (`git show 13f6c13f --stat`: `clockHold.test.ts | 142 +++`, a new file), so it is not an older, owner-set expectation. Its old setup (opening hold released, then a frame state with nothing drawn) is exactly the state a StrictMode replay leaves, so the old "does not hold" assertion encoded the bug. The restatement is justified. The no-hold intent survives as "once its frame state has drawn, a remounted or rebuilt scene does not hold". Mutation: holding unconditionally (`if (false)` in place of the `framesDrawn` guard) turns that case red (1 failed / 7 passed), so it guards the rule. Restored, clean.
3. **The browser probe** (C-241's page and runner, Vite 8.3.5 dev server on port 5677 serving the repacked `examples/hello-scene/node_modules/astraeus` 0.14.6, whose `src/app/sceneFrame.js` carries the `framesDrawn > 0` guard; development React; rate 600; setTime 2026-01-01T00:00:00Z; `earth-bmng*.jpg` delayed 2 s). Run 05:04:40-05:05:54Z, server stopped afterwards:

| Mode | onReady | onFirstDraw (real ms) | frames | page errors |
|---|---|---|---|---|
| `<StrictMode><AstraeusScene>` | 00:00:00.300Z | **00:00:00.360Z** (2388) — was 00:23:01.980Z | 315 | 0 |
| `<AstraeusScene>` | 00:00:00.000Z | 00:00:00.060Z (2325) | 319 | 0 |
| `mount()` | 00:00:00.000Z | 00:00:00.060Z (2327) | 321 | 0 |

StrictMode ticks: 00:00:00.240Z at 501, 1001, 1501 and 2001 ms real (held), then 00:04:18.8Z at 2780 ms and 00:16:39.6Z at 4014 ms (playing at 600 after the draw, with no jump).

## Coverage Matrix (C-241 rows re-run)

| # | Cell | Evidence (this run) | Result |
|---|---|---|---|
| 1-7 | `SimulationClock.hold` semantics | `clock.ts` unchanged since 13f6c13f; `clockHold` 7/7 | Pass |
| 8 | App opening hold released by its mount effect, so a viewer without a drawing scene plays | `App.tsx:399` `useEffect(() => runtime.releaseOpening(), [runtime])` unchanged (it re-runs per runtime); `pacingDom` (scene stubbed) green in `test:full` | Pass |
| 9 | Scene hold released by the first drawn frame | probe above; `clockHold` cases | Pass |
| 10 | Unmount before the first draw lets go | restated case's second half (unchanged), green | Pass |
| 11 | Remount/rebuild with a new runtime | Same frame state, new clock, after a draw: no hold (unit case, mutation-guarded). Independent scratch test (StrictMode `<AstraeusScene>`; written, run and deleted, tree clean): held at 00:00:00.207Z before draw, playing after `frameDrawn` (00:01:33.7Z); a host scene swap then gave a **new** frame state (6 new refs, `framesDrawn` 0), so the swapped-in canvas holds until its own first draw (03:00:00.041Z, still held with the stub canvas that never draws). That matches 13f6c13f, where the new runtime's opening hold led to the scene hold, and it matches the promise ("until the first frame is drawn", per canvas) | Pass |
| 12 | Two viewers | full tier `two-viewers` exit 0 | Pass |
| 13 | **StrictMode replay** | test red-first plus probe 00:00:00.360Z | **Pass (I-224 proven)** |
| 14 | No WebGL | probe `--disable-webgl --disable-webgl2`: `ready` rejects `no-webgl`, message shown, 0 errors | Pass |
| 15 | First draw never comes | unchanged rule: time stays held (observation, as in C-241) | Pass (observation) |
| 16 | Pacing does not step a held clock | `clockHold` case green | Pass |
| 17 | Host setTime+setRate before the draw | probe `host=1`: onFirstDraw 02:00:00.012Z at rate 60 | Pass |
| 18 | setPlaying(false) before the draw | probe `pause=1`: onFirstDraw 00:00:00.000Z, playing false | Pass |
| 19-20 | `timeUtcMs`/`onChange` while held | StrictMode ticks above; `onChange` path unchanged | Pass |
| 21 | mount vs `<AstraeusScene>` | 00:00:00.060Z both | Pass |
| 22 | Packed examples in workflow order ×3 | all exit 0; `opened` 1767225600000 (one .060) in hello-scene/hello-react results | Pass |
| — | Size stated in changelog/release notes | measured 1,862,145 raw / 534,580 gzip; stated 1,862,137 | **Issue I-225** |

## Gates (this session, Node 22.22.2)

| Gate | Time (UTC) | Result |
|---|---|---|
| `npm run lint` | 04:49:16-04:49:35 | pass |
| `npm run typecheck` | 04:49:35-04:49:43 | pass |
| `npm run build` | 04:49:43-04:49:46 | pass |
| `npm run test:full` | 04:49:46-04:50:57 | 399 files, 6154 passed, 2 skipped; `clockHold` 7/7, `clockHoldStrictMode` 1/1 |
| `npm run check:engine-alone` | 04:50:57-04:51:40 | pass |
| `npm run check:pack` | 04:51:40-04:52:03 | pass; engine 1,862,145 raw / 534,580 gzip (limit 1,862,500 / 535,000) |
| `npm run check:node-consumer` | 04:52:03-04:52:10 | pass |
| `npm run check:react-consumer` | 04:52:10-04:52:17 | pass |
| `npm run check:three-newest` | 04:52:17-04:53:06 | pass |
| `npm run measure:example` | 04:53:06-04:53:10 | first-open 1,862,145 / 534,580 (changelog says 1,862,137: I-225) |
| `git diff --check` | 04:53:10 | clean |
| focused red-first and mutation runs | 04:53-04:54 | as above, tree restored and clean |
| `check:browser -- --step hello-scene --step hello-react --step hello-planets --step hello-sky` ×3 | 04:55:06-04:56:07 / 04:56:07-04:57:01 / 04:57:01-04:57:58 | all exit 0, 0 error lines. `docs/evidence/browser-steps-20261206T045506Z`, `…T045607Z`, `…T045701Z` |
| `npm run check:browser` (full tier) | 04:57:58-05:03:58 | 15/15 steps exit 0, 0 error lines, 359 s (limit 450 s). `docs/evidence/browser-20261206T045758Z` |
| `savepoint health check O-111` | 05:04:08 | snapshot `sha256:8dc989fe…290669d` (created). "Code Health does not block clearance". All instances optional: complexity, duplication and vulnerabilities show no finding; coverage and tests are reported as "stale" (optional, so this does not block) |
| probe (one browser job, after the full tier) | 05:04:40-05:05:54 | above |

The browser jobs ran one at a time.

## Issues

### I-225: the 0.14.6 size lines no longer match the measurement

- Violated: T-510 Done When "Release per docs/RELEASING.md" (step 5: the `measure:example` first-open total goes in the changelog and release notes), API-07 (honest docs). This was in C-241's lock (the `measure:example` gate row "matching the CHANGELOG line").
- Scenario: `npm run measure:example` at 0f7eb5a0 prints `first-open total 1862145 534580`.
- Expected: `packages/astraeus/CHANGELOG.md:9` and `docs/release-notes-0.14.6.md:7` say 1,862,145 raw and -15 raw against 0.14.5. Actual: 1,862,137 and -23.
- Cause: the repair changed `sceneFrame.ts` (+8 raw bytes in the bundle) and did not re-measure.
- Missing evidence: the repair's handoff lists no `measure:example` run.

## Materiality

| Issue | Likelihood | Impact | Materiality | Recommendation |
|---|---|---|---|---|
| I-225 | High: it will ship as written | Low: 8 bytes in a stated figure; the size is under its cap and every size check passes | Low | Fix now: edit the two lines, re-run `measure:example`. It is metadata-only, so the recheck may reuse this run's gates and browser evidence once it shows only those lines changed |

## Observations (non-blocking)

- A host scene swap on `<AstraeusScene>` remounts the viewer with a fresh frame state, so the new canvas holds the clock until its own first draw (as at 13f6c13f). Only a rebuild that keeps the frame state after a draw skips the hold. This is consistent with "time starts when the picture appears".
- Health shows coverage and tests as "stale" (optional instances). This is a collection-freshness statement, not a finding.
- The `clockHoldStrictMode` run prints "Multiple instances of Three.js being imported" on stderr in vitest. This is test-environment noise, and the test passes.
- Lingering processes seen after the runs: a `vite preview examples/hello-scene --port 5611` (the runner's), the owner preview on 5490, and a `~/code/clusters` vite. None were started by this session's probe. The probe server on 5677 was stopped.

## File Reality

Every file in `reviewed.files` exists. The repair's evidence directory `docs/evidence/browser-steps-20261206T044616Z` exists (untracked). The scratch test and the mutation edits were removed, and `git status` shows only untracked evidence folders and `docs/research/`.

## Closure Notes

NEEDS WORK, so there is no closure readiness. I-225 goes back as a direct repair under the Issue. I-224's proof is recorded here, and the next `CLEAR` recheck closes it as `verified`. T-510 stays as the owner left it (`owner_validation.required`). No owner acceptance or exception exists on O-111 to carry forward. `unmet` is not set: I-225 rests on RELEASING step 5 within T-510's release criterion and API-07 rather than a separately numbered ID.

## Code Style Review

- [x] STYLE-01 **One job per file**
- [x] STYLE-02 **One job per function** (`holdForFirstDraw` is still three lines)
- [x] STYLE-03 **Test branches** (both branches of the `framesDrawn` guard are tested, and mutation-guarded)
- [x] STYLE-04 **Types document intent**
- [x] STYLE-05 **Build only what is needed**
- [x] STYLE-06 **Handle errors at boundaries**
- [x] STYLE-07 **One source of truth** (the guard reads the same `framesDrawn` count as the first-draw tell)
- [x] STYLE-08 **Comments explain why**
- [x] STYLE-09 **Content lives in data**
- [x] STYLE-10 **Small diffs** (+1/-1 logic, +116 tests)
