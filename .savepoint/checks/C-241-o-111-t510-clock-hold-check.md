---
id: C-241
scope: {kind: objective, id: O-111}
result: NEEDS WORK
checked_by: {role: checker, session: check-o111-t510-20261206}
executed_session: repair builder under orchestrate-o111-20261206 (T-510 publish-failure repair)
checked_at: '2026-12-06T04:39:41Z'
health_snapshot: sha256:39c678e04b6c613d6b9e00f583699ec394592ad33e872097c8e7a64ef40912a7
reviewed:
  base_commit: 13ac2880
  head_commit: 13f6c13f
  files: [packages/astraeus/src/core/clock.ts, packages/astraeus/src/app/App.tsx, packages/astraeus/src/app/AstraeusScene.tsx, packages/astraeus/src/app/LayeredRender.tsx, packages/astraeus/src/app/sceneFrame.ts, packages/astraeus/src/presentation/pacing.ts, packages/astraeus/tests/clockHold.test.ts, packages/astraeus-site/tools/validate/check-hello-scene.mjs, packages/astraeus/CHANGELOG.md, docs/release-notes-0.14.6.md]
  dependencies: []
issues: [I-224]
supersedes: C-240
---

# C-241: O-111 Full Check of the T-510 clock-hold fix (commit 13f6c13f)

This session (check-o111-t510-20261206) is fresh. It did not plan, build, repair or coordinate any O-111 work, and it did not write C-239 or C-240. This is a Full-mode Check scoped to the commit after C-240's CLEAR: `git show 13f6c13f` ("O-111 T-510: the clock holds at the opening time until the first frame is drawn"), which fixes the 0.14.6 publish failure (run 47603572854, packed-example check "the scene opens at the time setTime gave"). The earlier O-111 work stays as C-240 cleared it. This Check judges the fix and looks for regressions. It supersedes C-240 as the latest O-111 Check (the tool keeps one chain per scope). C-240 stays intact, and its CLEAR still covers the work before 13f6c13f.

**Result: NEEDS WORK, with one low-severity Issue (I-224).** In production the fix is sound and does what it says. Every gate passes. The publish workflow's browser sequence passes 3 of 3 runs, and the full tier passes. Under React StrictMode in development, however, the scene's first-draw hold is lost and the clock runs before the first frame, as in 0.14.5, which contradicts the CHANGELOG line. This is not a regression and cannot affect the publish run (production React). The owner can repair it or accept it.

## Full Check Progress Checklist

- [x] Establish Scope
- [x] Freeze The Check Scope
- [x] Turn Acceptance Into Invariants
- [x] Build The Mandatory Coverage Matrix
- [x] Finite External-Boundary Matrix
- [x] Workflow And Side-Effect Check Lock
- [x] Matrix Completion Lock
- [x] Parallel Planning Advice (none recorded; not a finding)
- [x] Perform The Adversarial Pass
- [x] Re-check After Remediation (not applicable: the commit after C-240 is new work, given its own scope lock here)
- [x] Verify File Reality
- [x] Verify Evidence And Gates
- [x] Collect Code Health Evidence
- [x] Complete The Issues Pass
- [x] Summarize Materiality
- [x] Review Code Style

## Scope Lock

1. **Criteria.** The commit's promise in the CHANGELOG line (O-111 T-510): the viewer's clock stays at the opening time (`setTime`, or the timeline start) until the first frame is drawn, then plays from there, and a host `setTime`, pause or rate change before the first draw still lands. No regression elsewhere. T-510 Done When: gates, full browser tier, packed-example steps in workflow order. Guardrails API-07 and TEST-01..04. Release gates: `docs/agents/build.md`, `docs/agents/browser-policy.md` (release means the full tier).
2. **Changed files and entry points.** The files listed in `reviewed.files`. Entry points: `mount()` (with its handle's `timeUtcMs`/`setTime`/`setRate`/`setPlaying`/`onChange`/`onFirstDraw`) and `<AstraeusScene>` (props and `onReady` handle), each in production and in development (StrictMode).
3. **Relied-on orchestration.** React commit order (child layout effects run before the parent's passive effects, and StrictMode replays effects). R3F `useFrame` drawing in `LayeredRender`. The first draw waits for disc pictures (T-505). App's 100 ms interval runs `frameTime`, pacing, and `onChange` publishing.
4. **Matrix.** Below. Not applicable: text classes and serialization (no text or serialized form changes), and redirected/no-colour output (no CLI).
5. **Admission boundary.** A supported public path (mount or `<AstraeusScene>`, in production or development) that breaks the promise in item 1, or a regression against 0.14.5/C-240 behaviour.

## Coverage Matrix

| # | Row | Cell | Evidence | Result |
|---|---|---|---|---|
| 1 | `SimulationClock.hold` | one holder, then release: time frozen, then runs on from the held or seeked time | scratch table test (below) and `clockHold.test.ts` | Pass |
| 2 | | several holders, and release called twice: a second release of A does not free B | scratch test | Pass |
| 3 | | `pause`/`play`/`seek`/`setRate` (including negative) while held: they land, time does not move, and no jump on release | scratch test, `clockHold` case 3 | Pass |
| 4 | | hold while paused, release while paused, then play: no jump | scratch test | Pass |
| 5 | | re-hold after a release captures the running time | scratch test | Pass |
| 6 | | `wrapWithin` while held folds once and stays held | scratch test | Pass |
| 7 | | `setRate` while held does not advance the anchor | mutation M4: `clockHold` goes red (1/5) | Pass |
| 8 | App opening hold | released by App's mount effect; a viewer without a drawing scene plays | code `App.tsx:218,399`; `clockHold` case 4 | Pass |
| 9 | Scene first-draw hold | taken in the mount commit while the opening hold is on, released by the first drawn frame | `clockHold` cases 1-2; mutations M3 (3/5 red) and M5 (1/5 red); browser probe | Pass |
| 10 | | unmount before the first draw lets go | `clockHold` case 4; the layout-effect cleanup returns the release | Pass |
| 11 | | remount with a new runtime (scene rebuild): the effect re-runs on `[runtime.clock]` and holds the new clock while its opening hold is on, and the next drawn frame releases it (a playing clock always draws: `readDrawInputs` `clockPlaying`) | code review `sceneFrame.ts:762`, `AstraeusScene.tsx:235` | Pass |
| 12 | | two viewers: separate clocks and frame states | code; full tier `two-viewers` passes | Pass |
| 13 | | **React StrictMode (development)**: effect replay | browser probe: onFirstDraw at **00:23:01.980Z** | **Issue I-224** |
| 14 | | scene never draws (no WebGL) | `mount` and `<AstraeusScene>` check `hasWebgl2()` before rendering App, so no clock is ever built. Probe with `--disable-webgl --disable-webgl2`: `ready` rejects `no-webgl`, message shown, no errors. The code path is unchanged from 0.14.5 | Pass (same as 0.14.5) |
| 15 | | scene that never finishes its first draw (a picture that never lands, background tab with rAF paused) | The clock stays held while nothing is on screen. 0.14.5 ran time with nothing drawn. Judged sensible: time starts when the picture appears | Pass (observation) |
| 16 | Pacing | does not step a held clock | `clockHold` case 5; mutation M2 (1/5 red) | Pass |
| 17 | Host calls before the first draw | `setTime` + `setRate` after `ready` and before the draw land, and time runs from them after the draw | probe `host=1`: onFirstDraw 02:00:00.006Z at rate 60 | Pass |
| 18 | | `setPlaying(false)` before the draw: stays paused at the opening time | probe `pause=1`: onFirstDraw 00:00:00.060Z, playing false | Pass |
| 19 | `handle.timeUtcMs` before the first draw | reads the held time (playing true, rate 600) | probe: 00:00:00.060Z at every 500 ms tick until the draw | Pass |
| 20 | `onChange` | no playback reports while held (time unchanged). Host-caused reports arrive at once. After the draw, reports run on smoothly with no jump (00:00:00.18 to 00:03:51.9 over 386 ms real at 600) | probe | Pass |
| 21 | `mount()` vs `<AstraeusScene>` (production React behaviour) | mount: onFirstDraw 00:00:00.180Z. `<AstraeusScene>` without StrictMode: 00:00:00.060Z | probe | Pass |
| 22 | Packed examples in workflow order ×3 | hello-scene/react/planets/sky pass. `opened` = 2026-01-01T00:00:00.000Z in every run (one at .060Z) | evidence dirs below | Pass |

The task brief asked that "the time read at onFirstDraw equals the setTime value". It is within 0.06-0.18 s of scene time at rate 600: the first-draw tell comes one rAF after the drawn frame that released the hold, plus the tiny slip between `openClock`'s play and the opening hold. Judged equal for the promise ("until the first frame is drawn"), so no finding.

## External Boundary and Workflow Lock

| Order | Operation | State change | Failure / final state | Oracle |
|---|---|---|---|---|
| 1 | `buildRuntime` (useMemo) | clock opened and held | runtime discarded on rebuild, so a held orphan clock is harmless | code |
| 2 | Scene layout effect | second hold (only while the opening hold is on) | unmount runs the cleanup release. StrictMode replay leaves no hold (I-224) | probe |
| 3 | App passive effect | opening released (idempotent) | n/a | `clockHold` |
| 4 | First `LayeredRender` draw | `frameDrawn` releases the scene hold, and later frames call a release that does nothing | if no draw ever happens, time stays held (row 15) | probe, M3 |
| 5 | rAF `told` → host `onFirstDraw` | none | n/a | probe |

Browser runner boundary: Chromium with swiftshader (harness flags). The no-webgl variant adds `--disable-webgl --disable-webgl2`. Server start and reuse are handled by the runner (`run-browser.mjs`). For the probe, Vite 8.3.5 served the packed `examples/hello-scene/node_modules/astraeus` from a scratchpad root. Timeouts and retries: none hit.

## Independent Scenarios (not existing tests)

- Scratch Vitest table (written, run and deleted, so the tree is unchanged): holds, double release, pause/play/seek/negative rate while held, wrap while held, and hold/release while paused. 1/1 passed.
- Mutations of the fix, each reverted with `git checkout` and then `clockHold` confirmed 5/5 green and the tree clean: M1 `now()` ignores holds gives 4 failed / 1 passed (matching the "4 of 5 red before" claim). M2 pacing steps a held clock gives 1 failed. M3 `frameDrawn` does not release gives 3 failed. M4 `setRate` advances while held gives 1 failed. M5 the scene holds unconditionally gives 1 failed.
- Browser probe (scratchpad page and Playwright, `page.route` delays `earth-bmng*.jpg` by 2 s, scene rate 600, setTime 2026-01-01T00:00:00Z), results in rows 13-21.

## Gates (this session, toolchain Node 22.22.2)

| Gate | Time (UTC) | Result |
|---|---|---|
| `npm run lint` | 04:21:56-04:22:13 | pass |
| `npm run typecheck` | 04:22:13-04:22:23 | pass |
| `npm run build` | 04:22:23-04:22:30 | pass |
| `npm run test:full` (release full gate, replaces `npm test`) | 04:22:30-04:23:54 | 398 files, 6151 passed, 2 skipped. `clockHold.test.ts` 5/5 |
| `npm run check:engine-alone` | 04:23:54-04:24:45 | pass |
| `npm run check:pack` | 04:24:45-04:25:09 | pass. Engine 1,862,137 raw / 534,580 gzip (limit 1,862,500 / 535,000) |
| `npm run check:node-consumer` | 04:25:09-04:25:20 | pass |
| `npm run measure:example` | 04:25:20-04:25:29 | first-open 1,862,137 / 534,580, matching the CHANGELOG line |
| `npm run check:react-consumer` | 04:25:29-04:25:38 | pass (React 19.3.1, three 0.187.0) |
| `npm run check:three-newest` | 04:25:38-04:26:41 | pass |
| `git diff --check` | 04:26:41 | clean |
| `savepoint health check O-111` | 04:26:51 | snapshot `sha256:39c678e0…a912a7` (created). "Code Health does not block clearance". All instances optional, no findings |
| `check:browser -- --step hello-scene --step hello-react --step hello-planets --step hello-sky` ×3 | 04:27:48 / 04:28:53 / 04:29:52 | all exit 0. `docs/evidence/browser-steps-20261206T042748Z`, `…T042853Z`, `…T042952Z` |
| `npm run check:browser` (full tier) | 04:30:57-04:36:59 | all 15 steps exit 0, 0 error lines, total 361 s (limit 450 s). `docs/evidence/browser-20261206T043057Z` |

The browser jobs ran one at a time. The probe ran after the full tier.

## Issues

### I-224: under React StrictMode (development) the first-draw hold is lost

- Violated: the CHANGELOG promise of T-510 (API-07 honest docs) on a supported path, which the package explicitly supports (`link.reopen()` exists for StrictMode, and T-507 fixed a StrictMode bug in this Objective). TEST-01: no StrictMode case.
- Scenario: `<StrictMode><AstraeusScene …/></StrictMode>` on a Vite dev server, rate 600, setTime 00:00Z, Earth picture delayed 2 s. onFirstDraw reads 00:23:01.980Z (without StrictMode: 00:00:00.060Z).
- Cause: `sceneFrame.ts:201` holds only `if (clock.held)`. StrictMode's cleanup at `AstraeusScene.tsx:235` releases the scene hold after `App.tsx:399` has already released the opening hold, so the replayed effect finds nothing held and takes no hold.
- Missing test: `clockHold.test.ts` never replays the layout effect after its cleanup.

## Materiality

| Issue | Likelihood | Impact | Materiality | Recommendation |
|---|---|---|---|---|
| I-224 | Medium: StrictMode is the default in common React templates, but only in development | Low: development only, and the same as 0.14.5 (not a regression). Production and the publish workflow are unaffected | Low | Fix now if cheap (holding while the frame state has drawn nothing is general and small, plus one replay test), or the owner accepts it for 0.14.6 and it goes to a follow-up |

## Observations (non-blocking)

- Row 15: a viewer whose first draw never comes (a picture that never lands, or a page opened in a background tab) now keeps its time at the opening time until something is drawn. 0.14.5 ran time with nothing on screen. This is arguably better, and is consistent with the promise.
- `onChange` sends no playback reports while held. A host sees `playing: true` with the time standing still until the first draw. This matches the clock's documented hold semantics.
- About 60 ms of scene time passes between `openClock` starting play and `buildRuntime`'s hold at rate 600 (0.1 ms real). This is negligible.
- `check-hello-scene.mjs` now prints the opened time in its message. This is diagnostics only, and the assertion is unchanged.

## File Reality

Every file in the commit exists. The T-510 drift note names `core/clock.ts`, `LayeredRender`, `sceneFrame`, pacing and `tests/clockHold.test.ts`, and all of them exist. The release notes and CHANGELOG lines match the measured size.

## Closure Notes

NEEDS WORK, so no closure readiness. I-224 goes back to the executor as a direct repair under the Issue, or the owner resolves it `accepted`. T-510 stays as the owner left it. No prior owner acceptance or exception exists on O-111 to carry forward. `unmet` is not set, because the Issue rests on the CHANGELOG promise and API-07/TEST-01 rather than a numbered T-510 criterion.

## Code Style Review

- [x] STYLE-01 **One job per file**
- [x] STYLE-02 **One job per function** (`hold`, `holdForFirstDraw`, `frameDrawn` small and named)
- [ ] STYLE-03 **Test branches**: the StrictMode replay branch of `holdForFirstDraw` is untested (I-224)
- [x] STYLE-04 **Types document intent**
- [x] STYLE-05 **Build only what is needed**
- [x] STYLE-06 **Handle errors at boundaries**
- [x] STYLE-07 **One source of truth** (one hold counter on the clock)
- [x] STYLE-08 **Comments explain why**
- [x] STYLE-09 **Content lives in data**
- [x] STYLE-10 **Small diffs** (+205/-9 over 11 files, 142 of them the test)
