---
id: C-238
scope: {kind: objective, id: O-110}
result: CLEAR
checked_by: {role: checker, session: check-o110-20261206}
executed_session: orchestrate-o110-20261206 (coordinator); T-503..T-505 builders under the coordinator
checked_at: '2026-12-06T02:03:00Z'
health_snapshot: sha256:6b42d7d79f7760378becf2434b85981340b2f3ff2ec6fe0b7a53d0d2545a2970
reviewed:
  base_commit: b5929529
  head_commit: aa6cef2a
  files: [packages/astraeus/src/api/inputChecks.ts, packages/astraeus/src/api/scene.ts, packages/astraeus/src/api/sceneReads.ts, packages/astraeus/src/app/App.tsx, packages/astraeus/src/app/AstraeusScene.tsx, packages/astraeus/src/app/BodyMesh.tsx, packages/astraeus/src/app/BodyView.tsx, packages/astraeus/src/app/sceneBodies.ts, packages/astraeus/src/app/sceneContentsHooks.ts, packages/astraeus/src/app/sceneFrame.ts, packages/astraeus/src/app/viewerPort.ts, packages/astraeus/src/shell/AstraeusShell.tsx, packages/astraeus/src/shell/InfoPanel.tsx, packages/astraeus/src/shell/experience.ts, packages/astraeus/src/shell/infoModel.ts, packages/astraeus/src/shell/parts/parts.css, packages/astraeus/tests/cardFactLists.test.ts, packages/astraeus/tests/openingPictures.test.ts, packages/astraeus/tests/pictureOnDisc.test.ts, packages/astraeus/tests/viewCameraDom.test.ts, packages/astraeus/api-surface.lock.json, packages/astraeus/README.md, packages/astraeus/CHANGELOG.md, packages/astraeus-site/tests/publicBuild.test.ts, packages/astraeus-site/tests/releaseBreaks.test.ts, packages/astraeus-site/tools/validate/engine-budget.mjs, .savepoint/Design.md]
  dependencies: []
issues: []
supersedes: null
---

# C-238: O-110 Full Objective Check

This session (check-o110-20261206) is fresh: it did not plan, build, repair or coordinate O-110. Full mode over `git diff main..HEAD` (base b5929529, head aa6cef2a: planning commit b71c796c, T-503 7c4dc862, T-504 e42594df, T-505 7203e230 including its repair round, coordinator aa6cef2a), every owned Task (T-503..T-505 done under recorded owner `check_waiver`s; T-506, the release step, judged only for Design reconciliation and size evidence) and Design reconciliation.

**Result: CLEAR.** In a real browser through the public API: a list fact draws one line per entry in one tile, strings as before, same-label facts both show with no React key warning; a tap on the Sun the host framed at 65 pc selects it and the camera does not move (0.000% over 3 s), taps 120 px right and 80/150 px below select nothing, the phone tap with `openCardOnTap` opens the card without moving the camera, and a tap on another body (the Moon) still flies there; the clusters-like scene makes no `sun-2k.jpg` request until the Sun is drawn as a disc, then exactly one, and the disc is textured. Opening discs (Earth) still hold the first draw and `onFirstDraw` until their picture lands (proved with a 3 s held response), and a 404 picture still draws (flat) rather than staying black. Every gate passes. Closure of O-110 still waits on T-506 (merge, publish 0.14.5, npm re-verification) and the owner's acceptance.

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
- [x] Re-check After Remediation (n/a: first run; T-505's builder-side repair reviewed as part of the diff)
- [x] Verify File Reality
- [x] Verify Evidence And Gates
- [x] Collect Code Health Evidence
- [x] Complete The Issues Pass
- [x] Summarize Materiality
- [x] Review Code Style

## Scope Lock

1. Criteria: O-110 Success Conditions 1-3 and the Design/size parts of 4; T-503/T-504/T-505 Done When; Guardrails API-03, API-07, ARCH-02, TEST-01..04, STYLE-07, STYLE-10; gates per `docs/agents/verification.md` and `build.md`; browser tier per `browser-policy.md`.
2. Changed files: the `reviewed.files` list. Public entry points: `CardFactInput` via `addBody`, `addBodySet` members, `addFixedPoints` `selectable`, `addSkyFigures`; scene taps and name-label taps; `handle.setCamera`, `onSelect`, `onFirstDraw`, `setSelected`; mount option `openCardOnTap`.
3. Relied-on runtime: the marker swap (`swapSmallBodiesToMarkers`/`drawsAsMarker`), R3F Suspense and `useLoader` cache (`useBodyTexture`'s `SafeTextureLoader` that resolves a failed load with an empty texture), the frame loop's draw decision and first-draw signal, the camera readout.
4. Matrix axes below; look-out and sky-figure taps, menu Focus, defaults other than the three fixes are regression rows.
5. Issue boundary: reproducible through the public API on a supported setup, inside the three outcomes.

## Coverage Matrix

| # | Row | Cells | Evidence | Result |
|---|---|---|---|---|
| F1 | List value renders | 2 entries -> 2 `dd > span`, in order, on separate lines (tops 244/264 px desktop, 362/381 px phone) | probe (body card, fixed-point card) | pass |
| F2 | String value | `dd` text only, no span (`4.6 Gyr`) | probe; `cardFactLists.test.ts` markup equality | pass |
| F3 | Same label twice | both rows shown; no console error/warning other than GPU ReadPixels stalls (React dev build via Vite) | probe; test spies console.error | pass |
| F4 | Bad input (body path, own probe) | text ok, list ok, one-entry ok; empty list, empty entry, non-text entry, number, null, nested list -> `bad-body` | probe `facts.mjs` | pass |
| F5 | Bad input, other paths (body set, fixed points, sky figure) | same table | `cardFactLists.test.ts` table (7 values x 4 paths), shared `isFacts` | pass (my sky-figure probe call was malformed; relied on the table test) |
| F6 | API lock | `CardFactInput.value` widened; `SceneBodyRead.facts`/`SceneSkyFigureRead.facts` signatures now name `CardFactInput` (consequence of the same widening), listed `NOT_BREAKING` | lock diff; `releaseBreaks.test.ts` | pass (see observation 2) |
| T1 | Framed body tap (desktop) | Sun at 65.0009 pc: onSelect `["sun","visitor"]`; distance max relative change over 12 samples / 3 s = 0; focus stays sun | probe | pass |
| T2 | Off-body taps | +120 px, +80 px, +150 px: no onSelect, selection stays none, distance unchanged | probe | pass |
| T3 | Phone 375x667, `openCardOnTap` | card closed before, onSelect `["sun","visitor"]`, card shown, distance change 0 | probe | pass |
| T4 | Other body | Earth framed at 200 Re, tap Moon: onSelect `["moon","visitor"]`, camera focus `moon` | probe | pass |
| T5 | Framed Earth tap | distance unchanged, focus earth (Earth was already selected, so no onSelect expected) | probe | pass |
| T6 | Menu Focus re-frames; phone without option selects only; look-out tap old rule | `viewCameraDom.test.ts` (6 new cases); look-out and views browser steps | pass |
| P1 | Glow-only Sun | 0 `sun-2k.jpg` fetches through load, card and tap probes (Vite `?import` module requests excluded; no image fetch at all for non-disc bodies) | probe | pass |
| P2 | Sun becomes disc | camera to 1500 Re (radius 70.3 px): exactly 1 `sun-2k.jpg`; disc luminance sd 61.9 (textured) | probe | pass |
| P3 | Away and back | still 1 request | probe | pass |
| P4 | Opening disc (Earth) | requested at open; screenshot box at onFirstDraw mean 10.9 / sd 23.5 vs one second later 10.9 / 23.5 (same, textured; flat draws mean 42.8) | probe | pass |
| P5 | Opening disc, picture held 3 s | `data-frames-drawn` absent (0) and `onFirstDraw` not told across 8 samples during the hold; first draw after release; frame textured | probe | pass |
| P6 | Picture 404 | `useBodyTexture` warns "texture not found", viewer draws (78 frames in 1 s), Earth flat (mean 42.8), onFirstDraw at 290 ms | probe | pass |
| P7 | Two viewers / context loss / disposal | full-tier `two-viewers` step | pass |
| P8 | Packed examples (hello-scene, hello-react, hello-planets, hello-sky) | full tier | pass |

External boundary (picture fetch): success (P2, P4), delayed (P5), non-success 404 (P6), cached second use (P3, two-viewers), cancellation by unmount (code: `Loading` cleanup and `useBodyRefs` unmount reset). Redirect, malformed response: n/a beyond the existing `SafeTextureLoader` error path (a decode failure takes the same `onError` route). Secret-safe output: n/a.

## Workflow And Side-Effect Lock (picture counter, T-505 repair)

| Order | Operation | State change | Failure / final state | Oracle |
|---|---|---|---|---|
| 1 | Frame N marker rule, disc decision | `onDisc` latch, `picturesLoading += 1`, `setDiscs` | latch is once per body | P1-P3; `pictureOnDisc.test.ts` |
| 2 | Commit with new disc | surface mounts; if the picture suspends, `Loading` fallback `+1`; parent layout effect `-1` per newly rendered disc | cached or no-picture body nets 0 | `openingPictures.test.ts` |
| 3 | Before first draw | `runFrame` draws nothing while `picturesLoading > 0`; `onFirstDraw` rAF re-schedules | held response keeps frames at 0 (P5) | P5 |
| 4 | Picture lands or fails | `Loading` unmounts: `-1`, `wakes += 1` | 404 resolves to an empty texture -> flat, counter freed (P6) | P6 |
| 5 | After first draw | counter never blocks; later disc draws flat until its picture lands | P2 | P2 |
| 6 | Scene unmount | `Loading` cleanups then passive reset to 0 | no lingering wait | code review |

## Adversarial Pass

- Repair scrutiny (T-505): the first-draw hold only applies while `framesDrawn === 0`, so a slow later picture can never freeze a shown scene; a failed load cannot hang the hold because `SafeTextureLoader` resolves failures (P6). A hanging network response holds the first draw indefinitely, which is the same as 0.14.4 (the whole Canvas suspended then).
- A disc latched with no picture or a cached picture is counted only from the latch to its commit; the frames in between do not draw, then the next frame draws; P4/P8 show no stall.
- Hidden or off-screen bodies close enough to be discs still latch (distance-only decision, as the swap itself): conservative, never a missing picture.
- Tap rule: `cameraTarget` reads the readout (one source), falls back to the opening view; menu Focus path untouched; non-listed id equal to the framed target no longer requests a focus it already has.
- Input: list entries are checked as non-empty texts; nested lists and non-texts refused (F4).

## Gates (this session, branch head aa6cef2a)

- `npm run lint` pass (ESLint + Prettier); `npm run typecheck` pass; `npm run build` pass; `npm test` (junit) 394 files, 6,115 passed, 2 skipped (01:45:55-01:47:03Z).
- `npm run check:engine-alone` pass in 40.5 s (limit 40 s: timing warning only); `npm run check:pack` pass (19.0 s), engine budget 1,862,160 raw / 534,440 gzip against the owner-approved 1,862,500 / 535,000 (560 B gzip local headroom, about 304 B after the +256 B runner offset T-506 records, meeting its >= 300 B aim); `npm run check:node-consumer` pass; `npm run measure:example` first-open 1,862,160 / 534,440 (matches T-506).
- `git diff --check main..HEAD` clean.
- `npm run check:browser -- --tier full` exit 0, all 15 steps error-lines 0, total 364 s (limit 450 s), evidence `docs/evidence/browser-20261206T014902Z` (01:49:02-01:55:06Z). Full tier chosen because the diff touches the public API lock (packed examples), the shell and CSS (look-out, synthetic-journey) and `AstraeusScene.tsx` (two-viewers); it is a superset of the policy's selection.
- Probes: scratch app and scripts under `/tmp/claude-1000/-home-user-code-Astraeus/c99413ae-0498-4fec-94dc-3e845206ec36/scratchpad/check-o110/` (`probes/probes.mjs`, `probes/facts.mjs`; outputs `probes/*.out`), Vite on :5613 importing the engine source; screenshots taken in memory only for luminance stats, none saved.

## Code Health

`savepoint health check O-110` after the full gate: snapshot `sha256:6b42d7d79f7760378becf2434b85981340b2f3ff2ec6fe0b7a53d0d2545a2970` (created), "Code Health does not block clearance". Complexity, vulnerabilities, duplication, tests: no finding. Coverage: stale (expected; a Full Objective Check runs `npm test`, coverage refreshes at release).

## Design Reconciliation

`.savepoint/Design.md` "Viewer interface" carries the O-110 note (list facts keyed by position, framed-body tap selects only, pictures on first disc draw with opening discs holding the first draw). The T-503 and T-505 drift notes are reflected; T-504's was non-architectural. Release-side reconciliation stays with T-506.

## File Reality

Every file named in T-503..T-506 evidence exists; `docs/evidence/browser-quick-20261206T013919Z` (T-505 repair evidence) is committed.

## Issues

None. No materiality actions are required.

## Observations (non-blocking)

1. Doc comments still say "both texts non-empty" for facts (`scene.ts` line 140 `AddBodyOptions.facts`, `skyFigureInput.ts` line 37) and the refusal message (`planBodies.ts` 72, `bodySetChecks.ts` 39, `planSkyFigures.ts` 40) does not mention list values; `CardFactInput`'s own comment was shortened to "A fact on an info card." The README (fixed points row) and CHANGELOG state the list form, so hosts are told; worth a one-line doc touch at T-506 if size allows.
2. NOT_BREAKING call on `SceneBodyRead.facts` / `SceneSkyFigureRead.facts`: sound at runtime (a read returns a list only where the host gave one), but a TypeScript host that assigns `facts[i].value` to `string` gets a compile error after upgrading. Acceptable under the owner's "empty breaking list" for this patch; a short note in the CHANGELOG Added line would make it fully honest (API-07 spirit).
3. Theoretical: if a scene's contents remount on the same frame state, the old scene's passive reset to 0 can run after the new scene's first counts, letting the counter go negative and the new first draw not wait. Not reproduced; consequence at worst a flat first frame.
4. `check:engine-alone` 40.5 s against a 40 s limit (warning only).
5. Owner judges the look of list tiles and the late-disc flat-to-textured swap on the preview.

## Owner Validation Still Needed

T-506 `owner_validation.required: true`: the owner reads the version, names and post-publish npm verification.

## Code Style Review

- [x] STYLE-01 **One job per file**
- [x] STYLE-02 **One job per function**
- [x] STYLE-03 **Test branches**
- [x] STYLE-04 **Types document intent**
- [x] STYLE-05 **Build only what is needed**
- [x] STYLE-06 **Handle errors at boundaries**
- [x] STYLE-07 **One source of truth** — disc decision feeds both the swap and the latch; camera target read from the readout only.
- [x] STYLE-08 **Comments explain why**
- [x] STYLE-09 **Content lives in data**
- [x] STYLE-10 **Small diffs**
