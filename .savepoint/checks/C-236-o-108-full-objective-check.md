---
id: C-236
scope: {kind: objective, id: O-108}
result: CLEAR
checked_by: {role: checker, session: check-o108-20261205}
executed_session: orchestrate-o108-20261206 (coordinator); T-496..T-499 builders under the coordinator
checked_at: '2026-12-05T21:12:00Z'
health_snapshot: sha256:5e5de1a8448dec07f10fc626866210cd032ec750902efe50d019ce14b25aacb2
reviewed:
  base_commit: 5b4d30b4
  head_commit: e6c5c414
  files: [packages/astraeus/src/api/AstraeusScene.tsx, packages/astraeus/src/api/fixedPoints.ts, packages/astraeus/src/api/look.ts, packages/astraeus/src/api/mount.ts, packages/astraeus/src/app/App.tsx, packages/astraeus/src/app/BodyView.tsx, packages/astraeus/src/app/DeveloperSettings.tsx, packages/astraeus/src/app/bodyDraw.ts, packages/astraeus/src/app/liveLook.ts, packages/astraeus/src/app/look.ts, packages/astraeus/src/app/sceneBodies.ts, packages/astraeus/src/app/scenePicking.ts, packages/astraeus/src/app/viewHiding.ts, packages/astraeus/src/core/constants.ts, packages/astraeus/src/presentation/lookValues.ts, packages/astraeus/src/shell/AstraeusShell.tsx, packages/astraeus/src/shell/experience.ts, packages/astraeus/src/shell/phoneLayout.ts, packages/astraeus/api-surface.lock.json, packages/astraeus/README.md, packages/astraeus/CHANGELOG.md, packages/astraeus/tests/clickOpensInfo.test.ts, packages/astraeus/tests/developerSettingsDom.test.ts, packages/astraeus/tests/look.test.ts, packages/astraeus/tests/lookSliders.test.ts, packages/astraeus/tests/sceneLookReads.test.ts, packages/astraeus/tests/scenePicking.test.ts, packages/astraeus/tests/setSelectedHiddenSets.test.ts, packages/astraeus/tests/sunGlowFalloff.test.ts, packages/astraeus-site/tests/publicBuild.test.ts, packages/astraeus-site/tests/releaseBreaks.test.ts, packages/astraeus-site/tools/validate/engine-budget.mjs, .savepoint/Design.md]
  dependencies: []
issues: []
supersedes: null
---

# C-236: O-108 Full Objective Check

This session (check-o108-20261205) is fresh: it did not plan, build or coordinate O-108. Full mode over `git diff main..HEAD` (base 5b4d30b4, head e6c5c414: the planning commit c90de6c3 and ff1bc8e3, d0e78689, f3f1564e, eeb78871, e6c5c414), every owned Task (T-496..T-499 done under owner step-check waivers; T-500, the release step, judged only for Design reconciliation and size evidence) and Design reconciliation.

**Result: CLEAR.** All four items hold end to end in a real browser through the public API (`mount`, `setLook`, `handle.look`, `setCamera`, `setSelected`, `setView`, `lookSliders`, touch taps), defaults are unchanged without opting in, the API lock gains only the named additions, and every gate passes. Closure of O-108 still waits on T-500 (merge, publish 0.14.3, post-publish verification) and the owner's acceptance.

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

## Scope lock

1. Criteria: O-108 Outcome 1-4 and Success Conditions 1-4 plus SC5's in-scope parts (API lock, CHANGELOG `## 0.14.3` with an empty breaking list, README notes, this Check with real-browser probes); each Task's Done When; owner rules from the brief (public API only, defaults unchanged, each item optional). Guardrails API-03, API-07, ARCH-02, TEST-01..04, STYLE-07, STYLE-10. Out of lock: the publish and npm re-verification (T-500, after this Check).
2. Entry points: `SunGlowLook.falloff`/`minPx` via `setLook` and `handle.look.sunGlow`; Developer drawer Sun fold; `lookSliders` with `sunGlow.*`; touch and mouse picking of a body with a drawn halo; `setSelected`, `setCamera({ focus })`, `setView` with fixed-point sets named by views; `MountOptions.openCardOnTap`, `AstraeusSceneProps.openCardOnTap`.
3. Relied-on runtime: the one width function `glowSizePx` (draw in `BodyView`/`applyGlowLook`, readout in `bodyScreenReadouts`, pick cap in `pickCandidatesOf`); scale policy `linearUnitsPerKm` and `KM_PER_PC`; `hiddenByView` feeding `cameraTargets` and `experienceInView`; `pickOpensInfo` in `pickObject` (taps) and `applyAskedCard` (quiet asks).
4. Matrix axes below; text classes, serialization and output sinks are not applicable (no text-width, persistence or CLI output in scope).
5. Admission: a reproducible violation of a named criterion through the public API or a release gate, introduced or touched by O-108.

## Coverage matrix

| Row | Cells (expected -> actual) | Evidence | Result |
|---|---|---|---|
| Glow width, default (`fixed`) | 0.5 / 10 / 30 / 300 pc -> 72 px each | Probe 1: readout 72, 72, 72, 72 (camera at 0.50001 / 9.99996 / 30.0001 / 300.001 pc by `handle.camera.distance` / (pc km / 6371 km)) | Proven |
| Glow width, `distance`, minPx 4 | 0.5 -> 72; 10 -> 7.2; 30 -> 4 (floor; 2.4 below it); 300 -> 4 | Probe 1: 72, 7.2, 4, 4 | Proven |
| Boundary: minPx 3 at 300 pc | 3 | Probe 1: 3 | Proven |
| Back to `fixed` at 300 pc | 72 | Probe 1: 72 | Proven |
| Disc rule close up (`scale` x disc) | width >= 2.5 x disc | `sunGlowFalloff.test.ts` "falls from the named distance and still frames the disc close up" (250 / 25 px); probe 2's earlier run saw 4198.6 px for an 839.7 px-radius disc = 2.5 x 1679.5 | Proven |
| Read back | default `{sizePx 72, brightness 1, scale 2.5, falloff "fixed", minPx 4}`; after setLook `falloff "distance"`; then `minPx 3` | Probe 1 `defaultRead`, `distanceRead`, `min3Read` | Proven |
| Malformed input | `falloff: "far"`, `minPx: -1`, `NaN`, `401` -> `bad-look` | Probe 1: all four `bad-look`; `sunGlowFalloff.test.ts` also names the field | Proven |
| Drawer | "Shrink with distance" switch and "Smallest Sun" slider present in the Sun fold, drive the look | Probe 1: 1 switch, 1 slider; aria-pressed false -> true, `handle.look.sunGlow.falloff` "distance"; slider 20 -> `minPx` 20 and drawn width at 300 pc 20 | Proven |
| `lookSliders` with `sunGlow.sizePx`/`minPx` | builds with values 72 / 4; moving size sets the look and moves the Sun | Probe 1: inputs read 72 and 4; size slider 32 -> `look.sunGlow.sizePx` 32, drawn width 32 at 0.5 pc. `falloff` refused as not a range (`lookSliders.test.ts` row) | Proven |
| Tap, default 72 px halo (touch, 1280x800) | 10 px and 20 px select the Sun; 30 px (beyond 22 px tolerance) selects nothing | Probe 2: sun, sun, nothing (selection stayed on the pre-selected `far-pt`, no `onSelect` event) | Proven (today's behaviour kept) |
| Tap, 12 px halo | 10 px -> nothing; 4 px -> Sun; 10 px again -> nothing | Probe 2: nothing, sun, nothing | Proven |
| Tap, `distance` at floor (4 px, 300 pc) | 10 px -> nothing; 1 px -> Sun | Probe 2: nothing, sun | Proven |
| Tap, halo hidden / planet without halo | as today (disc + 22/10 px) | `scenePicking.test.ts` "pickTarget with a drawn halo" and "carries a drawn halo's radius ... none when hidden or absent"; code read of `pickCandidatesOf` (cap only when `glow.sizePx > 0`) | Proven |
| Tap on shown name beside small halo | selects | `scenePicking.test.ts` "still selects through the shown name beside a small halo" | Proven |
| `setSelected` on a point of a view-hidden set | `bad-selection`, no card | Probe 3 (view "a" hides `sb`): `bad-selection`, `.info-panel` count 0, selection unchanged | Proven |
| `setCamera({ focus })` on it | `bad-camera` | Probe 3: `bad-camera` | Proven |
| Shown set / view switch | select `sa-pt` in view a; switch to b drops it; select `sb-pt` in b; switch back to a drops it | Probe 3: `sa-pt`; after switch `sun` (selection dropped to the scene default); `sb-pt`; after switch back `sun` | Proven |
| Body-set members | no gap | T-498 evidence (members are view-nameable ids, `assembleScene.ts`); not re-probed | Proven by code read |
| Phone first tap, 375x667 touch (`data-phone="true"`) | option off: point selected, card closed; option on: point selected, card open | Probe 4: off -> `one-pt`, 0 cards; on -> `one-pt`, 1 card | Proven |
| Quiet story asks with option on | card stays closed | `AstraeusShell.tsx:556` still calls `pickOpensInfo(phone)` without the option (code read) | Proven by code read |
| Desktop | unchanged either way | `clickOpensInfo.test.ts` table (desktop true regardless) | Proven |
| API lock | only `SunGlowLook.falloff`, `SunGlowLook.minPx`, widened `LookRead.sunGlow`, `MountOptions.openCardOnTap`, `AstraeusSceneProps.openCardOnTap` (and the `AstraeusScene` signature that lists the prop) | `git diff main..HEAD -- packages/astraeus/api-surface.lock.json`; `releaseBreaks.test.ts` NOT_BREAKING names `LookRead.sunGlow` | Proven |
| CHANGELOG / README | `## 0.14.3`, `- None` breaking, two Added and two Fixed lines; README mount/AstraeusScene rows and sunGlow note with the lookSliders example | diff review | Proven |

External boundary: the probes and `check:browser` run Chromium (SwiftShader) against Vite dev servers; configured and actual target matched (scratch app on :5611; the runner's own servers); no network, retry or secret surface is in scope. Workflow/side-effect lock: not applicable beyond the release step, which this Check does not judge.

Adversarial pass: a bypass of the hidden-set rule through `setCamera` (refused), through a view switch (dropped) and through a tap (hidden sets are not drawn, unchanged since O-106) was tried or read; `glowSizePx` with distance 0 or NaN keeps `sizePx` (`|| 1` guard; unit rows); a policy without `linearUnitsPerKm` gives 0 pc and no shrink. Defaults: without `setLook` the width is 72 at every distance and the drawer switch starts unpressed; without `openCardOnTap` the phone tap keeps the card closed.

## Commands and results

| Command | Result | Time (UTC end) |
|---|---|---|
| `npm run lint` | exit 0, 8 s | 2026-12-05T20:53:12Z |
| `npm run typecheck` | exit 0, 13 s | 20:53:25Z |
| `npm run build` | exit 0, 3 s | 20:53:28Z |
| `npm run test:full` (replaces `npm test` this pass) | exit 0, 80 s: 391 files, 6063 passed, 2 skipped; coverage statements 93.84 %, lines 95.07 % | 20:54:48Z |
| `npm run check:engine-alone` | exit 0, 57 s (over its 40 s limit as a WARNING only; run while nothing else ran) | 20:55:45Z |
| `npm run check:pack` | exit 0, 23 s; engine budget 1,860,534 B raw (limit 1,861,000) / 533,999 B gzip (limit 534,300) | 20:56:08Z |
| `npm run check:node-consumer` | exit 0, 13 s | 20:56:21Z |
| `npm run measure:example` | exit 0; first-open total 1,860,534 / 533,999 | 20:56:27Z |
| `git diff --check main..HEAD` | clean | 20:56:27Z |
| `savepoint health check O-108` | snapshot sha256:5e5de1a8…aacb2 (created); "does not block clearance"; every instance reported only, no finding | 20:56:43Z |
| `npm run check:browser -- --tier quick --step look-out --step synthetic-journey --step two-viewers` (examples included: the API lock changed) | exit 0; 10 steps, all exit 0, error-lines 0; total 313 s (limit 410 s); evidence `docs/evidence/browser-quick-20261205T205648Z/` | 21:02:02Z |
| Probes (`scratchpad/check-o108/probes/probes.mjs` 1-4 against a scratch Vite app aliasing `astraeus` to the workspace engine, diagnostics on) | all expectations met; no page or console errors | 21:03-21:10Z |

Browser steps chosen from the diff (browser policy): Layout (`src/shell/`) adds `look-out`; `phoneLayout.ts` and `AstraeusShell.tsx` add `synthetic-journey`; `api/mount.ts` and `app/bodyDraw.ts` add `two-viewers`; the `api-surface.lock.json` change keeps the four packed examples. No camera, shader, sky, views, group-label, orbit-line or catalogue paths changed.

Size evidence (T-500): 1,860,534 / 533,999 B against the owner-approved 1,861,000 / 534,300 cap (466 B raw, 301 B gzip headroom, meeting T-500's >= 300 B gzip rule by 1 B); `ENGINE_LIMIT` and its `publicBuild.test.ts` pin moved together.

Design reconciliation: T-496 and T-497 drift notes are in "Headless use and looks as settings", T-498 in "Views of one scene", T-499 in "Viewer interface" (diff of `.savepoint/Design.md`); each matches the code.

File reality: every file named in the Task evidence exists at HEAD.

## Code Health

Snapshot sha256:5e5de1a8448dec07f10fc626866210cd032ec750902efe50d019ce14b25aacb2, official, created after the full gate; verdict "does not block clearance"; complexity, coverage, vulnerabilities, duplication and tests all reported only with no finding.

## Issues

None. No materiality actions are required.

## Observations (non-blocking)

- T-499's tests prove the rule (`pickOpensInfo`) only, not a rendered 375x667 shell; this Check's probe 4 covers the gap once. A shell-level test would keep it covered.
- The `lookSliders` unit test moves only `sunGlow.minPx`; moving `sunGlow.sizePx` is proven here in the browser (72 -> 32 px).
- `bodyScreenReadouts` rounds the halo width to 0.001 px; with `minPx: 0` and an extreme distance (width under 0.0005 px, e.g. sizePx 1 past ~2000 pc) the pick sees "no halo" and the full 22/10 px tolerance returns. Opt-in, contained, below any visible size.
- Gzip headroom is 301 B, at the edge of the runner's observed ~230 B drift; T-500's publish run may land close to the cap.
- `check:engine-alone` took 57 s against a 40 s limit (WARNING only).

## Code Style Review

- [x] STYLE-01 **One job per file**
- [x] STYLE-02 **One job per function**
- [x] STYLE-03 **Test branches**
- [x] STYLE-04 **Types document intent**
- [x] STYLE-05 **Build only what is needed**
- [x] STYLE-06 **Handle errors at boundaries**
- [ ] STYLE-07 **One source of truth** — the `minPx` range 0..400 is written in both `app/look.ts` `LOOK_FIELDS` and `app/bodyDraw.ts` `GLOW_LIMITS` (the same pattern `sizePx` already follows); the width itself has one source (`glowSizePx`).
- [x] STYLE-08 **Comments explain why**
- [x] STYLE-09 **Content lives in data**
- [x] STYLE-10 **Small diffs**

## Owner validation still needed

T-500 (`owner_validation.required: true`): merge, publish 0.14.3 and the npm scratch-consumer re-verification, then the owner closes O-108. The owner may try the drawer's "Shrink with distance" switch on localhost:5490.
