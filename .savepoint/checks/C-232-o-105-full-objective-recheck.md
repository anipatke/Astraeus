---
id: C-232
scope: {kind: objective, id: O-105}
result: CLEAR
checked_by: {role: checker, session: check-o105-recheck-20261205}
executed_session: orchestrate-o105-20261205 (coordinator); repair-i218-i219-20261205 (I-218, I-219 repair); T-484 Sun rename under the coordinator
checked_at: '2026-12-05T03:50:00Z'
health_snapshot: sha256:d638a5a25670f6f796377bf90d39c386c57c94d8fb945cb29d60820166c86f45
reviewed:
  base_commit: 336ab57e
  head_commit: 3e30e336
  files: [packages/astraeus-demo-hyades/credits/CREDITS.md, packages/astraeus-demo-hyades/credits/hyades.md, packages/astraeus-demo-hyades/src/experiences/hyades/hyadesBar.ts, packages/astraeus-demo-hyades/src/experiences/hyades/hyadesScene.ts, packages/astraeus-demo-hyades/src/experiences/hyades/moonToggle.ts, packages/astraeus-demo-hyades/tests/hyadesBar.test.ts, packages/astraeus-demo-hyades/tests/hyadesGlow.test.ts, packages/astraeus-demo-hyades/tests/hyadesMoon.test.ts, packages/astraeus-demo-hyades/tests/hyadesScene.test.ts, packages/astraeus-demo-hyades/tests/hyadesSizesAndEarth.test.ts, packages/astraeus-site/src/main.tsx, packages/astraeus-site/tests/demoAbout.test.ts, packages/astraeus-site/tests/demoCreditRows.test.ts, packages/astraeus-site/tests/demoRules.test.ts, packages/astraeus-site/tests/publicPageSets.test.ts, packages/astraeus-site/tests/smokeDemoViews.test.ts, packages/astraeus-site/tools/validate/browser-smoke.mjs, packages/astraeus-site/tools/validate/driver.mjs, packages/astraeus-site/tools/validate/load-budget.mjs, packages/astraeus-site/tools/validate/public-demos.mjs, packages/astraeus-site/tools/validate/public-demos.d.mts, packages/astraeus/src/app/FixedPointsView.ts, packages/astraeus/src/app/sceneDebug.ts, packages/astraeus/src/app/sceneFrame.ts, packages/astraeus/tests/fixedPointsReadout.test.ts, .savepoint/Design.md]
  dependencies: []
issues: []
supersedes: C-231
---

# C-232: O-105 Full Objective recheck

This session (check-o105-recheck-20261205) is fresh: it did not plan, build, coordinate or repair any O-105 work. Full mode, recheck of C-231 under C-231's frozen scope lock. The new code under review is `git diff 5f46098f..HEAD` (HEAD 3e30e336): the I-218/I-219 repair (980e26ca) and the owner-requested Sun rename (8ea1e378). Out of scope as before: the uncommitted T-388 (O-086) change, untracked `docs/evidence/*` and `docs/research/`, and Success Condition 6's merge and push.

**Result: CLEAR.** Every gate passes; the one browser run is green and its smoke step opens the Hyades page at both sizes with dots in view. I-218, I-219 and I-216 meet their Proof Needed and are closed as verified. No new Issue. C-230 stays current.

## Closure map of prior Issues

| Issue | State |
|---|---|
| I-218 About lists internal notes as credits | Closed (verified by C-232) |
| I-219 Smoke does not open the Hyades page | Closed (verified by C-232) |
| I-216 Hyades as the public fourth demo | Closed (verified by C-232; Proof Needed already met at C-231 and still met) |

## Full Check Progress Checklist

- [x] Establish Scope
- [x] Freeze The Check Scope (C-231's lock reused unchanged)
- [x] Turn Acceptance Into Invariants
- [x] Build The Mandatory Coverage Matrix (C-231 rows re-checked; repair paths mapped onto them)
- [x] Finite External-Boundary Matrix
- [x] Workflow And Side-Effect Check Lock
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

## Admission ledger (recheck)

| Re-check item | Prior Issue / claim | Frozen cell (C-231) | Allowed result |
|---|---|---|---|
| Hyades About shows only visitor credits | I-218 | SC3 "credits file for public use" | Pass / Issue |
| General credit-row rule with planted failure | I-218 Proof Needed | SC3 same cell | Pass / Issue |
| Smoke opens `?experience=hyades` at both sizes | I-219 | SC2 "browser lists (lesson O-079)" | Pass / Issue |
| Smoke views derived from the public list; planted key fails | I-219 Proof Needed | SC2 same cell, and "page-set guard" | Pass / Issue |
| Engine readout of fixed points; stage reorder | I-219 repair (owner "Engine reports them (Recommended)") | ARCH-01 engine diff; SC1 rows; C-230 currency | Pass / Issue |
| Driver `waitForShell` change | I-219 repair | SC2 browser lists; browser gate | Pass / Issue |
| Sun rename (owner-requested) | T-484 owner wording change | "Visitor text", "SC2 public entry", "ARCH: demo kind" | Pass / Issue |
| Engine size after the repair | I-219 repair | release gate `check:pack` | Pass / Issue |
| I-216 Proof Needed | I-216 | SC2, SC3, SC4 rows | Pass / Issue |

## Re-checked matrix

| Row (C-231) | Re-check evidence | Result |
|---|---|---|
| SC1 sizeScale / ordered sizes / demo defaults / no public type change | Code unchanged since C-231 except the readout method; `api-surface.lock.json` and `src/api/index.ts` untouched in `5f46098f..HEAD`; `fixedPointsSizes` and the demo tests green in `npm test` | Pass |
| SC2 public entry | `DEMOS` still outside `__PUBLIC_BUILD__`; Hyades now imports `credits/CREDITS.md?raw`; `check:public-build` green (docs/evidence/public-build-20261205T034133Z: public-build-assets passed, public-addresses passed) | Pass |
| SC2 page budget | `load-budget.mjs` drops the `hyades.js` notes chunk (limits 1,873,000 / 592,000 unchanged, owner-approved); the public-build check holds them | Pass |
| SC2 page-set guard | `publicPageSets.test.ts` now reads keys through `public-demos.mjs` `demoKeys` (the same regex as before, moved); green | Pass |
| SC2 browser lists (I-219) | `browser-smoke.mjs` adds `demoViews(appUrl, siteDemoKeys())`. This run printed "smoke: 9 views (apollo11, planets, showers, showers-geminids, hyades, synthetic-probe, index-page, assets-page, components-page), 2 sizes"; `smoke/results.json` has 18 loads, 0 failed; hyades desktop ok (1.2 s, 512 dots in view), phone ok (1.3 s, 503 dots). Planted-key case in `smokeDemoViews.test.ts` returns `["plantedDemo"]`; the source text guard pins the `views.push(...)` line. Checker probe: `demoKeys` reads quoted and hyphenated keys (`"foo-bar"`) and ignores deeper-indented ones, so only top-level `DEMOS` keys count | Pass |
| SC3 credits for public use (I-218) | Checker probe (throwaway vitest file under happy-dom, deleted): `demoAbout` on the built Hyades scene gives 5 credits: the three Data page rows (Gaia DR3, Hunt & Reffert 2024, Aldebaran/Hipparcos) each with its link, then the picture records every About adds (Sun texture, Solar System Scope, on the Data page 9 times; Milky Way render). No notes, code paths or owner quotes. `hyades.md` keeps the notes and licence reading and is no longer imported. `demoCreditRows.test.ts` reads every `import("<pkg>/credits/<file>?raw")` in main.tsx (four files), fails on a planted `- ` line and on `hyades.md` wired in as credits | Pass |
| SC3 Data page rows | assets.html unchanged; `assetsPageCredits` green | Pass |
| SC4 grid, card, counts, picture | index.html, assets.html and `site/hyades.jpg` unchanged since C-231 (no diff) | Pass (carried from C-231) |
| SC5 owner look | "love it" recorded before the rename; after the owner-requested Sun rename the owner previewed and said "Recheck" | Pass (owner); acceptance still to record (below) |
| Visitor text (Sun rename) | Bar "Fly to Sun"/"Sun", marker label "Sun" and card, Moon wording "true to size as seen from Earth (the Sun's place here)"; a grep of the demo's visitor strings finds Earth only in those explanatory sentences. The 1 au offset is below a pixel at 47 pc, so the claim "same point" is accurate | Pass |
| Sun body in the Hyades scene | `buildHyadesScene` mounts the engine's existing `sun` reference (public API, no engine change); bodies `[["sun", listed]]` (probe); `demoRules` now holds "centred on the Sun and mounts no other body"; the opening pose and `atEarth` both use `lookOut: "sun"` consistently (`FLY_TARGETS.earth`, `buildHyadesScene`, `moonToggle.atEarth`); smoke loads it with 0 errors | Pass |
| ARCH: `demo` kind / ARCH-01 | `FixedPointsView.screenReadout` and the sceneFrame/sceneDebug changes carry no mission or dataset names; the readout test uses a made-up set (ARCH-03) | Pass |
| Existing-test edits | demoAbout (comment only); demoRules (Hyades moved from "mounts no Sun" to its own "centred on the Sun" case — an owner-requested behaviour change, not a setup change); publicPageSets (reading moved to the shared helper); demo-hyades tests (pinned strings/ids for the rename). No fixture setup was weakened | Pass |
| Design reconciliation | Design.md: package map row (CREDITS.md vs hyades.md), Verification in tiers (smoke reads DEMOS), Fixed points (diagnostics readout), Hyades demo (Sun centre, Fly to Sun, CREDITS.md) all match the code | Pass |

### Engine change (owner "Engine reports them (Recommended)") and frame order

- `FixedPointsView.screenReadout(camera)` projects the 32-bit positions as last written by `place` (origin-relative, the same space `place` projects its selectable members in), counts in-front, in-frustum points, and reports nothing when the group is hidden. It is called only inside `if (ctx.state.diagnostics)` in `placeViews`, so a page without diagnostics does no extra work.
- `placeFixedPoints` moved from after `placeViews` to before it. The camera's near/far and projection are set in stage 3 (`CameraController.tsx:286-289`, via `stepAndPoseCamera`) and the floating origin moves there too; nothing in `placeViews` writes the camera, the origin or any fixed-point state, and `placeFixedPoints` reads neither group nor body-set views. Both still precede `updateOverlays` (labels and picks read the selectable points' screen places) and `decideDraw` (reads `state.steps`). The reorder therefore changes only which frame's positions the readout sees. `fixedPointsReadout.test.ts` proves the readout lands in the frame's `data-points`; the look-out step (shader path) and smoke are green.

### Driver change

`waitForShell` now resolves on the timeline controls or on `.astraeus-shell[data-timeline-hidden="true"]`, which the shell sets only from `experience.hideTimeline === true` (`AstraeusShell.tsx:836`). A scene with a timeline is still held to the timeline being up. No previously passing scenario had a hidden timeline, so no assertion was loosened for an existing scenario. Every step that calls `waitForShell` and is in the policy's reach ran in this browser command (smoke, planets-phone, look-out, meteor-shower, views) and passed; the hello-* example checks also call it but examples are outside this Objective's trigger (no packaging, `examples/` or public API change).

**External-boundary matrix.** Unchanged from C-231 (Vite public build, preview, data chunk fetch); exercised again by `check:public-build` and the browser runner's scratch public build. No new external boundary.

**Workflow lock.** No new multi-step side-effecting workflow; the browser runner order is unchanged.

## Adversarial pass

- Credit-guard bypass: `aboutCreditFiles` reads only dynamic `import("...?raw")` calls. A static `import x from ".../credits/notes.md?raw"` would not be read. Today every demo uses the dynamic form, and `demoAbout.test` counts four `credits: credits.default` uses, so a fifth wiring would be noticed there. Observation, not an Issue (no supported path ships notes today).
- Smoke-list bypass: a public experience outside `DEMOS` (planets, showers, Apollo) is listed by the existing discovery as before; a new key in `DEMOS` is opened automatically (planted case).
- Readout correctness under the custom clip: the fixed-point shader clamps in-front vertices into the clip volume, so a point beyond the far plane may be drawn but not counted. Diagnostics only; the scene's `cover` widens the far plane to the farthest set (I-114), and smoke counted 503–512 dots. Not a finding.
- Rename bypass: an old address carrying a `lookOut: "earth"` pose no longer matches a body in the scene. The demo has not been public yet (O-105 is unmerged), so no shared public address carries it. Observation.

## Gates (HEAD 3e30e336, one job at a time, 2026-12-05T03:39:20Z..03:46:46Z)

| Gate | Result |
|---|---|
| `git diff --check 5f46098f..HEAD` | clean |
| `npm run typecheck` | pass (8 s) |
| `npm run lint` | pass (8 s) |
| `npm test -- --reporter=default --reporter=junit --outputFile.junit=junit.xml` | pass: 381 files, 5,951 passed, 2 skipped (42 s) |
| `npm run build` | pass (3 s) |
| `npm run check:pack` | pass (22.9 s); engine 1,854,711 B raw (limit 1,855,000; 289 B headroom), 531,997 B gzip (limit 532,100; 103 B headroom) |
| `npm run check:node-consumer` | pass |
| `npm run check:engine-alone` | pass (37.3 s) |
| `npm run measure:example` | first-open total 1,854,711 / 531,997 |
| `npm run check:public-build` | pass; docs/evidence/public-build-20261205T034133Z |
| `npm run check:browser -- --tier quick --step look-out --step synthetic-journey --step orbit-lines --step meteor-shower --step views --skip-examples` (once) | pass, total 300 s (limit 515 s), 0 error lines in every step: smoke 47 s (limit 65), orbit-lines 59 s (limit 60), synthetic-journey 69 s (115), smoke-public-showers 5 s (15), planets-phone 9 s (20), meteor-shower 20 s (30), views 17 s (30), look-out 71 s (100); docs/evidence/browser-quick-20261205T034146Z |

Browser step choice: quick tier; `look-out` because `FixedPointsView.ts` (an `onBeforeCompile` shader path) changed; `synthetic-journey` and `orbit-lines` because `browser-smoke.mjs` is on both their path lists; `meteor-shower` and `views` because the shared `driver.mjs` `waitForShell` they call changed (policy: when unsure, add the step). No examples: no packaging, `examples/` or public API change.

Extra checker probe (not a gate): one throwaway vitest file (Hyades About credits, scene bodies, `demoKeys` parsing), deleted after.

## Code Health

`savepoint health check O-105` → snapshot `sha256:d638a5a25670f6f796377bf90d39c386c57c94d8fb945cb29d60820166c86f45` (created): "Code Health does not block clearance". Complexity, duplication and dependency vulnerabilities: no finding. Coverage: stale (`test:full` is not part of an Objective Check). Tests (junit): reported stale (optional, non-blocking); `npm test` wrote junit.xml this session. These are collection states, not findings.

## C-230 currency (O-104)

Since C-231, two changes touch O-104 code: the diagnostics-only fixed-points readout and the move of `placeFixedPoints` before `placeViews`. Neither changes what is drawn, the public API (lock unchanged), input checks, sizes or twinkle: the readout runs only under diagnostics, and the reorder is safe as shown above. The engine's first download grew by 19 B raw / 4 B gzip and stays inside the O-104 cap. The Hyades demo T-480 accepted (on C-230) has since changed by the owner's own request (Sun as the centre and labels); that is an O-105 change reviewed here, not a contradiction of a C-230 conclusion. **C-230 stays current** for O-104.

## Owner decisions on the scope

- T-482, T-483, T-484 Task-check waivers (owner "ok continue", orchestration rules): scope unchanged; they still apply. They waive only the optional Task Checks.
- Owner-approved Hyades page limit (1,873,000 / 592,000): unchanged and still held; the page set dropped one chunk only.
- Owner "Engine reports them (Recommended)" (I-219) and "All three say Sun (Recommended)" (T-484): implemented as decided.
- No structured `exception` exists on O-105, so no `carried_forward` entry is needed.

## Issues

No Issues; no materiality actions are required.

## Owner decisions needed

- **T-484 acceptance** (`owner_validation.required`): record the owner's acceptance against C-232. The landing card is unchanged since the "love it" look; the demo itself now says Sun, which the owner previewed before asking for this recheck. The owner should confirm the Sun version is the one accepted.
- **T-485 / SC6:** merge and push now wait only on the owner's go-ahead (Vercel deploys from main). The npm release stays outside this Objective.
- **Engine gzip headroom:** 103 B locally; the publish runner compresses about 55 B worse, leaving about 48 B. The next engine change will probably need a cap decision before release.

## Observations (non-blocking)

1. Engine gzip headroom is thin (above). Raw headroom is 289 B.
2. `orbit-lines` ran 59 s against its 60 s limit (already known as near its limit).
3. `demoCreditRows` reads only dynamic `import("...?raw")` credit imports; a static import would bypass it (advisory).
4. Stale wording remains in comments and internal names: main.tsx's Hyades comment still says "The Earth marker is on" and "Earth view only"; `flyEarth`, `EARTH_MARKER_ID`, `FLY_TARGETS.earth` and `hyadesSizesAndEarth.test.ts` keep "earth" names. Not visitor-facing.
5. Old carried `lookOut: "earth"` poses no longer apply after the rename; no public link carries one yet.
6. C-231 observations 1–4 (git-ignored capture script, `flicker.periodSeconds: Infinity`, `entryChoice` tested with one key, the 768 px layout) are unchanged.

## Code Style Review

- [x] STYLE-01 **One job per file** — `public-demos.mjs`, `demoCreditRows.test.ts` and `smokeDemoViews.test.ts` are separate single-purpose files.
- [x] STYLE-02 **One job per function**
- [x] STYLE-03 **Test branches** — readout: in view, looking away, hidden; credit rows: planted line and notes file; smoke: planted key.
- [x] STYLE-04 **Types document intent** — `public-demos.d.mts` types the helper; `screenReadout` returns `PointsScreenReadout`.
- [x] STYLE-05 **Build only what is needed**
- [x] STYLE-06 **Handle errors at boundaries**
- [x] STYLE-07 **One source of truth** — the DEMOS key reading lives once in `public-demos.mjs`, used by the smoke step and the page-set guard.
- [ ] STYLE-08 **Comments explain why** — main.tsx's Hyades comment still describes the Earth marker and Earth view after the rename (observation 4).
- [x] STYLE-09 **Content lives in data** — visitor credits in `CREDITS.md`, notes in `hyades.md`.
- [x] STYLE-10 **Small diffs** — 29 files, +318/−50 across the repair and the rename.
