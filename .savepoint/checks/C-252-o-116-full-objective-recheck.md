---
id: C-252
scope: {kind: objective, id: O-116}
result: NEEDS WORK
checked_by: {role: checker, session: recheck-o116-20261228}
executed_session: plan-g039-20261228
checked_at: '2026-12-27T23:12:14Z'
health_snapshot: 'sha256:2982a4a1f529ae89d92a2bdf3691fe50d961a0f221e714631a97e3c6d99bda3b'
reviewed:
  base_commit: c3b84e8dc1e24fec7423109d6b0816141b64db22
  head_commit: 72784accf2aa4aefb790878d83b5a1c4f1f05807
  files: [".savepoint/Design.md", ".savepoint/objectives/O-116-slide-the-orbit-view/Objective.md", ".savepoint/objectives/O-116-slide-the-orbit-view/tasks/T-534-let-the-camera-hold-a-slide.md", ".savepoint/objectives/O-116-slide-the-orbit-view/tasks/T-535-slide-with-the-mouse-and-with-two-fingers.md", ".savepoint/objectives/O-116-slide-the-orbit-view/tasks/T-536-prove-sliding-in-a-browser-and-write-the-guide.md", ".savepoint/objectives/O-116-slide-the-orbit-view/tasks/T-537-carry-the-slide-in-saved-views-and-links.md", ".savepoint/objectives/O-116-slide-the-orbit-view/tasks/T-538-add-back-to-centre-and-the-arrow-keys.md", ".savepoint/issues/I-232-gliding-slide-pose.md", ".savepoint/issues/I-233-held-slide-exceeds-restorable-reach.md", ".savepoint/issues/I-234-slide-enters-body-set-member.md", ".savepoint/issues/I-235-default-opening-pose-jumps.md", ".savepoint/issues/I-236-slide-suppresses-sibling-menu.md", ".savepoint/issues/I-237-recentre-button-panel-overlap.md", ".savepoint/issues/I-238-malformed-slide-errors.md", ".savepoint/issues/I-239-finite-offset-overflow.md", ".savepoint/issues/I-240-slide-browser-hidden-far-label.md", "docs/BROWSER_CHECKS.md", "docs/agents/browser-policy.md", "docs/architecture/viewer-interface.md", "packages/astraeus-site/src/main.tsx", "packages/astraeus-site/src/synthetic/syntheticSlideScene.ts", "packages/astraeus-site/tests/demoAbout.test.ts", "packages/astraeus-site/tests/publicBuild.test.ts", "packages/astraeus-site/tools/validate/browser-steps.mjs", "packages/astraeus-site/tools/validate/driver.mjs", "packages/astraeus-site/tools/validate/engine-budget.mjs", "packages/astraeus-site/tools/validate/journey-slide.mjs", "packages/astraeus-site/tools/validate/public-build-assets.mjs", "packages/astraeus/CHANGELOG.md", "packages/astraeus/README.md", "packages/astraeus/api-surface.lock.json", "packages/astraeus/src/api/AstraeusScene.tsx", "packages/astraeus/src/api/cameraRequest.ts", "packages/astraeus/src/api/mount.ts", "packages/astraeus/src/api/planCamera.ts", "packages/astraeus/src/api/viewerLink.ts", "packages/astraeus/src/app/App.tsx", "packages/astraeus/src/app/BodySetView.ts", "packages/astraeus/src/app/AstraeusScene.tsx", "packages/astraeus/src/app/CameraController.tsx", "packages/astraeus/src/app/DeveloperSettings.tsx", "packages/astraeus/src/app/cameraSlide.ts", "packages/astraeus/src/app/renderCoordinates.ts", "packages/astraeus/src/app/sceneCamera.ts", "packages/astraeus/src/app/sceneContentsHooks.ts", "packages/astraeus/src/app/sceneFrame.ts", "packages/astraeus/src/app/sceneKeys.ts", "packages/astraeus/src/app/scenePointer.ts", "packages/astraeus/src/app/slideClearance.ts", "packages/astraeus/src/app/viewLink.ts", "packages/astraeus/src/presentation/startView.ts", "packages/astraeus/src/presentation/storyPanels.ts", "packages/astraeus/src/shell/AstraeusShell.tsx", "packages/astraeus/src/shell/RecentreButton.tsx", "packages/astraeus/src/shell/areas/Area.tsx", "packages/astraeus/src/shell/areas/areas.css", "packages/astraeus/src/shell/parts/parts.css", "packages/astraeus/tests/cameraSlide.test.ts", "packages/astraeus/tests/hostCameraDom.test.ts", "packages/astraeus/tests/sceneHooksDom.test.ts", "packages/astraeus/tests/slidPose.test.ts", "packages/astraeus/tests/slideButtonAndKeys.test.ts", "packages/astraeus/tests/slideGestures.test.ts", "tools/gate-limits.json"]
  dependencies: [packages/astraeus/src/app/address.ts, packages/astraeus/src/app/DeveloperDrawer.tsx, packages/astraeus/src/api/viewerCamera.ts, packages/astraeus/src/app/sceneFraming.ts, packages/astraeus/src/shell/areas/screen.ts, packages/astraeus/src/shell/look/look.css, packages/astraeus/src/shell/parts/controls.css, packages/astraeus/src/shell/parts/embedded.css, packages/astraeus-site/tools/validate/runner.mjs]
issues: []
unmet: [O-116-SC5, O-116-SC7, T-534-DW3]
supersedes: C-251
---

# C-252: O-116 Full Objective re-check after C-251 remediation

Fresh session (`recheck-o116-20261228`); did not plan, build, repair, or write `C-251`. Re-check after remediation under `C-251`'s immutable scope lock and coverage matrix (with Owner Decision 7 applied to `I-233` and `I-239`), reviewing `c3b84e8d..72784acc` on branch `o116-slide-the-view`.

**NEEDS WORK.** Eight of the nine prior Issues (`I-232`, `I-233`, `I-235`, `I-236`, `I-237`, `I-238`, `I-239`, `I-240`) are repaired and independently proven, and every configured, package, browser (13/13) and health gate passed on `72784acc`. One in-scope defect remains on **`I-234`** (frozen Cell C, `O-116-SC5` / `T-534` DW3): the new `keepOut` cap in `packages/astraeus/src/app/slideClearance.ts:19-20` leaves `camera.near > gap` for every drawn sphere of scaled radius `0.0005` to `0.001667` Earth radii (`3.19` to `10.62 km` at true scale, covering 28 moons in Astraeus's moon packages including Deimos, Adrastea, Styx, Kerberos and Ymir), clipping up to 43% of the sphere's front radius. Under `issue-capture.md`, `verified` requires a `CLEAR` Check, so the eight proven Issues stay `open` with `C-252` `rechecked` proof recorded; the next `CLEAR` re-check closes all nine as `verified`. Under the convergence limit, one targeted remediation and re-check round remains.

## Closure Map Of Prior Issues

| Issue | State after C-252 | Summary |
|---|---|---|
| I-232 (gliding slide pose) | **open — Proof Needed met** | Independent frame-1 probes match reopened link and `setCamera` within 0.004 px across nudge, Home, focus-from-slid, centred-to-slid-Moon and held-slid-recentre; `onSlid` clears immediately on `recentre`. Awaits `CLEAR` Check for `verified`. |
| I-233 (held slide beyond reach) | **open — Proof Needed met** | Judged against Owner Decision 7: held moving Moon 10 days (reach 20) reads 112.300 ER and reopens within 0.000033 ER by link and `setCamera`; visitor drag/nudge cannot push further out and can bring in; unslid held view still omits offset. Awaits `CLEAR` Check for `verified`. |
| I-234 (visible body-set member clearance) | **still open** | Camera now stands outside visible body-set balls (6371 km and 1 km pass; hidden and out-of-bounds sets ignored), but the remediation's `keepOut` cap (`slideClearance.ts:19-20`) puts `camera.near` inside the front surface for radii `3.19–10.62 km` (e.g. Deimos 6.2 km: `gap 0.000584 < near 0.001000`). Recorded as remaining evidence on `I-234`. |
| I-235 (early plain pose jumps) | **open — Proof Needed met** | `stepCameraTarget` matches `c3b84e8d` byte-for-byte; early plain Moon pose glides on frame 1 identically to 0.15.2 (`[1.740748, 1.932945, -3.495009]`, `offCentre: false`); explicit slid `startView` still opens with `transition: [0,0,0]`. Awaits `CLEAR` Check for `verified`. |
| I-236 (sibling viewer context menu) | **open — Proof Needed met** | Two-root DOM probe confirms sibling viewer B and host page menus are never cancelled after A's right drag; A's own panel suppresses the release menu only and allows a new right press immediately; middle `mousedown`/`auxclick` stopped on canvas and sibling scene markers only; `detach()` restores all. Awaits `CLEAR` Check for `verified`. |
| I-237 (Back to centre panel overlap) | **open — Proof Needed met** | `areas.css` gives `recentre` its own row at `@container astraeus-viewer (max-width: 960px)` (with and without `tile`) and leaves ≥ 201 px in column 2 at ≥ 961 px; Chromium browser step verified real rectangles at 701, 760, 900, 961 and 1280 px across two, one and zero panels. Awaits `CLEAR` Check for `verified`. |
| I-238 (malformed offset errors) | **open — Proof Needed met** | Independent probes verified `[0,0,1n]`, circular array, `[0,0,Symbol]`, `[0,0,Object.create(null)]`, `1n`, `Symbol`, `Object.create(null)`, sparse `[0,,2]` and `[MAX_VALUE,MAX_VALUE,0]` return `SceneError` `bad-camera` naming `offsetEarthRadii` through `setStartView`, `handle.setCamera` and React `<AstraeusScene camera>`, with immediate valid recovery. Awaits `CLEAR` Check for `verified`. |
| I-239 (large finite offset overflow) | **open — Proof Needed met** | Judged against Owner Decision 7: `[MAX_VALUE,MAX_VALUE,0]`, `[MAX_VALUE,0,0]`, `[1e308,1e308,0]`, `[1e21,1e21,0]` and `[0,0,-1.0001e21]` throw `bad-camera` naming `offsetEarthRadii` (and `undefined` in `?view=`); boundary `[0,6e20,8e20]` and `[1e21,0,0]` open with finite pose and planes. Awaits `CLEAR` Check for `verified`. |
| I-240 (phone far-label wait) | **open — Proof Needed met** | Deterministic driver probe confirms 4 nulls then `[180,420]` waits and returns `[180,420]`, always-null times out by name, and flapping-to-null fails the non-null check; full diff-selected Chromium browser run passed 13/13 including `slide` phone far-star drag, tap and return (48 s). Awaits `CLEAR` Check for `verified`. |

## Full Check Progress Checklist

- [x] Establish Scope
- [x] Freeze The Check Scope (`C-251`'s immutable lock reused unchanged; Owner Decision 7 applied to `I-233`/`I-239`)
- [x] Turn Acceptance Into Invariants
- [x] Build The Mandatory Coverage Matrix (`C-251` Cells A–H re-checked)
- [x] Finite External-Boundary Matrix (`C-251` Cell H re-checked)
- [x] Workflow And Side-Effect Check Lock (`C-251` operations 1–6 re-checked)
- [x] Matrix Completion Lock
- [x] Parallel Planning Advice (not an acceptance requirement)
- [x] Perform The Adversarial Pass
- [x] Re-check After Remediation
- [x] Verify File Reality
- [x] Verify Evidence And Gates
- [x] Collect Code Health Evidence
- [x] Complete The Issues Pass
- [x] Summarize Materiality
- [x] Review Code Style

## Admission Ledger

| # | Re-check item | Prior Issue / remediation claim | Frozen cell (C-251) | Allowed result | Result |
|---|---|---|---|---|---|
| A1 | Mid-glide pose read & reopen (nudge, Home, focus-from-slid, centred-to-slid, held-recentre) + `onSlid` | I-232; `sceneCamera.ts:81`, `sceneFrame.ts:401` | D, F | blocking | **pass** (max 0.0032 px / 0.000032 ER) |
| A2 | Held moving focus past reach; visitor clamp from over-reach pose; unslid hold | I-233 + Decision 7; `sceneCamera.ts`, `cameraSlide.ts` | D, C, B | blocking | **pass** (112.300 ER reopened to 0.000033 ER; visitor clamped at 112.300) |
| A3 | Visible non-focused `BodySetView` clearance & near plane across moon radii; hidden and out-of-bounds sets | I-234; `BodySetView.ts:123`, `sceneFrame.ts:327`, `slideClearance.ts:19` | **C** | blocking | **Issue (I-234 still open)**: `camera.near > gap` for radii `3.19–10.62 km` |
| A4 | Early plain orbit pose glides on frame 1 with panning off; explicit `startView` lands immediately | I-235; `sceneCamera.ts:305` | A, D | blocking | **pass** (exact 0.15.2 match; `startView` transition `[0,0,0]`) |
| A5 | Two-viewer right-drag menu isolation, own panel vs host page, middle-button habits on markers, detach | I-236; `scenePointer.ts:31-67` | A | blocking | **pass** (all event targets and timings verified) |
| A6 | Back to centre button fit & non-overlap at 701–1280 px with two, one and zero open panels | I-237; `areas.css:53-62`, `journey-slide.mjs:131`, `driver.mjs:2040` | F | blocking | **pass** (CSS math + real Chromium rectangles across 5 widths × 3 panel states) |
| A7 | Non-JSON malformed offsets through `setStartView`, `handle.setCamera`, React `camera` prop + recovery | I-238; `startView.ts:59`, `AstraeusScene.tsx:89` | E | blocking | **pass** (all 9 malformed inputs return field-named `bad-camera` on all 3 paths) |
| A8 | Overflowing / over-1e21 finite offsets refused; 1e21 boundary accepted with finite camera | I-239 + Decision 7; `startView.ts:57-76` | C, E | blocking | **pass** (all 5 over-bound refused; `[0,6e20,8e20]` and `[1e21,0,0]` finite) |
| A9 | Far-star visibility wait before stability; phone far drag, tap, return; persistent null fails | I-240; `journey-slide.mjs:188-209` | G, H | blocking | **pass** (deterministic driver probe + Chromium 13/13 exit 0, `slide` 48 s) |
| A10 | Docs, Design reconciliation, owner-approved size budget, all required gates & official health | SC6, SC7, `C-251` gates | G, H | blocking | **pass** (all gates green; budget 1,876,158 / 539,694 matches CHANGELOG) |
| A11 | Back-to-back distinct unserializable React `camera` props without valid prop in between | `AstraeusScene.tsx:92` fixed `"malformed"` key | none (adjacent note) | observation | **observation** (second render shares key `"malformed"`, does not re-emit `onError`) |

## Matrix Results (C-251 Frozen Cells A–H)

| Cell | Result and independent evidence |
|---|---|
| A | **Proven.** Early plain orbit pose glides identically to `c3b84e8d` (`I-235` proven). Two-root DOM probe confirmed sibling viewer B `contextmenu` stayed `false` before, +171 ms after A's release (with and without `pointerdown`) and later; host page stayed `false`; A's own panel suppressed release menu (`true`) and allowed an immediate new right press (`false`); middle `mousedown`/`auxclick` stopped on canvas and sibling marker inside `scene` (`[true, true]`), untouched on A's panel, B and host page (`[false, false]`); `detach()` cleared all listeners (`I-236` proven). Untouched default gesture tests pass in `npm test`. |
| B | **Proven.** `cameraSlide`, `slideGestures` and `slideButtonAndKeys` pass; independent probe confirmed visitor drag/nudge from an over-reach saved view (112.300 ER, reach 20) cannot push further out and can bring it back in (106.202 ER). |
| C | **Issue (`I-234` still open).** Ordinary spheres, far-from-bodies planes, centred baseline, `1e21` finite bound, hidden body sets, out-of-bounds (`!drawn`) body sets, and body-set radii `0.5–3 km` and `11–6371 km` passed. Independent radius sweep across a real synced `BodySetView` at true scale failed `camera.near < gap` for every radius in `3.19–10.62 km` (`3.5, 4.8, 6.2, 8.2, 9.5, 10.5 km`) due to the `Math.min(..., Math.max(MEMBER_MIN_DISTANCE, 1.6 * radius))` cap in `slideClearance.ts:19-20`. |
| D | **Proven.** Independent true-scale 600 px frame probes matched reopened link and `setCamera` poses to 0.00019 px on ArrowRight frame 1 (`-4.6130 px`), 0.00317 px on Home frame 1 (`-55.3870 px`), 0.000027 ER mid-glide from centred Earth to slid Moon, and 0.000032 ER mid-glide on held-slid `recentre` (`I-232` proven). Held moving Moon 10 days past reach 20 read 112.300 ER and reopened to 0.000033 ER by link and `setCamera`, while an unslid held view read without `offsetEarthRadii` (`I-233` proven under Decision 7). |
| E | **Proven.** Independent probes tested `[0,0,1n]`, circular array, `[0,0,Symbol]`, `[0,0,Object.create(null)]`, `1n`, `Symbol`, `Object.create(null)`, sparse `[0,,2]` and `[Number.MAX_VALUE,Number.MAX_VALUE,0]` through `setStartView`, `handle.setCamera` and React `<AstraeusScene camera>`, all returning `SceneError` `bad-camera` naming `offsetEarthRadii`, with immediate recovery on a valid pose (`I-238` proven). Over-`1e21` and overflowing vectors were refused across all paths and `?view=`; `[0,6e20,8e20]` and `[1e21,0,0]` opened with finite camera position and planes (`I-239` proven under Decision 7). |
| F | **Proven.** `onSlid` fires `[true, false]` on slide and `recentre` start while the pose still carries the glide back. `areas.css:53-62` puts `recentre` in its own row at `@container astraeus-viewer (max-width: 960px)` (with and without `tile`) and leaves ≥ 201 px in column 2 at ≥ 961 px. Real Chromium rectangles in `journey-slide.mjs` passed at 701, 760, 900, 961 and 1280 px with two, one and zero panels open (`I-237` proven). |
| G | **Proven.** `syntheticSlideScene.ts`, `README.md`, `CHANGELOG.md`, `.savepoint/Design.md`, `docs/architecture/viewer-interface.md`, `docs/BROWSER_CHECKS.md`, `api-surface.lock.json` and the owner-approved size budget (`1,876,158 / 539,694` vs `1,876,600 / 540,200`) all agree and reflect Decision 7 and the `I-232..I-240` changes. Chromium ran both desktop and phone legs of `slide` to completion (`I-240` proven). |
| H | **Proven.** All 13 diff-selected browser steps ran in one clean pass (`docs/evidence/browser-quick-20261227T230438Z`), exiting 0 with 0 error lines in 361 s (limit 550 s) and no timing warnings. Deterministic driver probe verified `waitUntil` + `waitUntilStable` for delayed visibility (4 nulls → `[180,420]`), persistent null timeout (named error), and flapping back to null. All workflow operations 1–6 verified; scratch probe files in `/tmp/check-o116-recheck` removed after the run, leaving zero edits in the checkout. |

## Findings

### I-234 (still open): `keepOut` cap clips the near surface of 3.2–10.6 km body-set balls

- **Violated:** `O-116-SC5` ("No clipping or jitter near a body or far from one"), `T-534` DW3 ("Near a body, inside a body's radius... no clipping"), `C-251` frozen Cell C (`visible body-set members, near/inside/far`, `near/far clipping`), `I-234` ("preserve its near surface", "check near plane and camera position"), `TEST-01`.
- **Smallest reproducible scenario:** True-scale Earth-centred scene with a visible, drawn `BodySetView` member of radius `6.2 km` (Deimos; `0.000973 ER`) at EQJ `[15 * 6371, 0, 0]` km. Focus Earth, azimuth 90°, elevation 0°, distance 12, slide the camera onto the member (`pan = [ball[0] - 12, ball[1], ball[2]]`, `offCentre = true`), run `stepAndPoseCamera`.
- **Expected:** Camera outside the sphere (`gap > 0`) and `camera.near < gap` so the near plane does not slice into the drawn ball.
- **Actual:** `clearDistance` stands the camera at `keepOut(0.000973) = 0.001557 ER`, giving surface clearance `gap = 0.000584 ER` (`3.72 km`), while `slidNear` floors `camera.near` at `MIN_NEAR = 0.001000 ER` (`6.37 km`). The near plane lies `0.000416 ER` (`2.65 km`, 43% of the radius) inside the sphere's front face. Across the sweep of radii, clipping occurs for every ball in `(0.0005, 0.001667)` ER (`3.19–10.62 km` at true scale): `3.5 km` (`gap 0.000951`), `4.8 km` Callirrhoe (`0.000747`), `6.2 km` Deimos (`0.000584`), `8.2 km` Adrastea (`0.000772`), `9.5 km` Ymir (`0.000895`), `10.5 km` Ferdinand (`0.000989`). Twenty-eight moons across Astraeus's own moon packages (`astraeus-data-{mars,pluto,jupiter,saturn,uranus}`) sit in this range. Radii `≤ 3 km` (`0.5, 1, 2, 3 km`) and `≥ 11 km` (`11, 15, 100, 1800, 6371 km`) pass.
- **Code evidence:** `packages/astraeus/src/app/slideClearance.ts:19-20`:
  `Math.min(Math.max(1.05 * radius, radius + 1.2 * MIN_NEAR), Math.max(MEMBER_MIN_DISTANCE, 1.6 * radius))` — the outer `Math.min` against `Math.max(0.0015, 1.6 * radius)` cuts below `radius + MIN_NEAR` whenever `0.0005 < radius < 0.001667`.
- **Missing test evidence:** `packages/astraeus/tests/cameraSlide.test.ts:296` tests only `6371 km` and `1 km`, leaving the capped intermediate range uncovered.

## Outcome Coverage

| Scope | Classification |
|---|---|
| O-116 SC1 | **Proven.** Default drag, centred planes, old 4/5-part addresses and early plain pose glide (`I-235`) match 0.15.2. |
| O-116 SC2 | **Proven.** Settled, mid-glide (`I-232`) and held-past-reach (`I-233`, Decision 7) poses and copied links reproduce the picture within pose rounding. |
| O-116 SC3 | **Proven.** Motion, moving focus, scale change, reduced motion, malformed non-JSON offsets (`I-238`) and refused over-`1e21` offsets (`I-239`, Decision 7) pass on synthetic scenes at small and light-year scales. |
| O-116 SC4 | **Proven.** Clicks/still touches select nothing, menu and middle-button isolation holds per viewer and over scene markers (`I-236`), desktop and phone far-star label taps line up and return (`I-240`). |
| O-116 SC5 | **Issue (`I-234`).** Ordinary spheres, rebasing, `≤ 3 km` and `≥ 11 km` body-set balls pass; `3.19–10.62 km` body-set balls are near-plane clipped by `slideClearance.ts:19-20`. |
| O-116 SC6 | **Proven.** Both embedding paths match, including non-JSON error handling (`I-238`); README, API lock/reference, address table, Design.md, viewer-interface.md and 0.15.3 CHANGELOG are consistent. |
| O-116 SC7 | **Issue.** Packed engine (`1,876,158 / 539,694`) is under the owner-approved limits (`1,876,600 / 540,200`) and matches CHANGELOG; Full Objective Check is `NEEDS WORK` on `I-234`. |
| T-534 | State, motion, limit/Decision 7, scale change, rebase and `I-235` **proven**; `T-534` DW3 has remaining `I-234` near-plane clipping on `3.19–10.62 km` balls. |
| T-535 | **Proven** (`I-236` and far touch pick in `I-240` verified). |
| T-537 | **Proven** (`I-232`, `I-233`, `I-238`, `I-239` verified against Decision 7). |
| T-538 | **Proven** (`I-237` verified across 701–1280 px in Chromium). |
| T-536 | **Proven** (`I-240` verified; docs, size budget and Design reconciliation verified; real-phone absence recorded). |

Guardrails: `ARCH-02`, `ARCH-03`, `ARCH-06`, `API-01..07`, `TEST-02..04` and `CODE-02` satisfied; `TEST-01` has the `I-234` intermediate-radius gap.

## Commands And Outcomes

All gates ran fresh and sequentially (each long gate alone) on `72784acc` with Node `v22.22.2` and npm `10.9.7` (2026-12-27 22:58–23:11 UTC). No earlier Task or Check run was reused.

| Command | Outcome |
|---|---|
| `git diff --check c3b84e8d 72784acc && git diff --check` | Pass (clean) |
| Independent Vitest scratch probes (`/tmp/check-o116-recheck`, Node + happy-dom, 2 files, 8 tests; deleted after run) | Pass on I-232, I-233, I-235, I-236, I-238, I-239, I-240; reproduced `I-234` near-plane clipping on 3.5–10.5 km radii |
| `npm run lint` | Pass (12.1 s) |
| `npm run typecheck` | Pass (16.2 s) |
| `npm run build` | Pass (3.7 s) |
| `npm test -- --reporter=default --reporter=junit --outputFile.junit=junit.xml` | Pass first run: 418 files, 6,511 passed, 2 skipped, 0 failed (47.82 s; 57.0 s wall) |
| `npm run check:engine-alone` | Pass first run: typecheck 1.4 s, lint 6.8 s, test 330 files, 5,250 passed, 1 skipped (50.2 s) |
| `npm run check:three-newest` | Pass: `three 0.187.0` / `@types/three 0.187.0`, 330 files, 5,250 passed, 1 skipped (56.4 s) |
| `npm run check:pack` | Pass (26.3 s): `1,876,158 B` raw (limit `1,876,600`), `539,694 B` gzip (limit `540,200`); `astraeus` unpacked `9.57 MB` (limit `9.6 MB`) |
| `npm run check:public-build` | Pass (4.7 s); `docs/evidence/public-build-20261227T230425Z` |
| `npm run check:browser -- --tier quick --step look-out --step views --step slide --step two-viewers --step meteor-shower --step synthetic-journey` | Pass: 13/13 steps exit 0, 0 error lines, 361 s (limit 550 s), no timing warnings; `slide` 48 s (limit 80 s). Evidence: `docs/evidence/browser-quick-20261227T230438Z` |
| `savepoint health check O-116` | Official snapshot `sha256:2982a4a1f529ae89d92a2bdf3691fe50d961a0f221e714631a97e3c6d99bda3b` (created, exit 0): **Code Health does not block clearance.** |

Code Health details (separate from Check findings): `tests` (0 failed, 6,513 total) and `coverage` (94.04% statements, last measured on `test:full`) are marked stale by the snapshot tool (optional instances; direct `npm test` above passed with 0 failures and no coverage run was requested). Fresh optional signals: complexity max CCN 199 (pre-existing `AstraeusShell.tsx`, beyond watch range), duplication 3.72% (watch), dependency vulnerabilities 2 medium (`semver` 6.3.1 / 7.8.5 `GHSA-rfgr-cjwv-66j6`, 0 high/critical, watch). No required command was blocked by the sandbox.

## Materiality

| Issue | Likelihood | Impact | Materiality | Recommendation |
|---|---|---|---|---|
| I-234 (`keepOut` clips 3.2–10.6 km body-set balls) | Medium in Mars, Pluto, Jupiter, Saturn or Uranus true-scale scenes with `panning: true` (28 real moons fall in this band) | Medium: sliding into any of those moons snaps the camera to a clipped distance where `camera.near` slices up to 43% of the front hemisphere | Medium | Fix now as the convergence limit's one narrow targeted remediation (`slideClearance.ts:19-20` + intermediate-radius case in `cameraSlide.test.ts`), then run a targeted re-check to close all nine Issues on `CLEAR`. |

## File Reality

All 92 files in `git diff --name-only c3b84e8d..72784acc` exist on disk, including `docs/evidence/browser-steps-20261227T221910Z`. Untracked `docs/research/` was left untouched.

## Prior Owner Decisions And Validation Still Needed

- Owner Decision 7 (`Objective.md`, "Open exactly as saved") and the size-limit raise to `1,876,600 / 540,200` (`engine-budget.mjs`, `publicBuild.test.ts`) were applied and verified.
- No structured `owner_validation.accepted_check` or `exception` record exists on `O-116` or `T-534..T-538`, so no `carried_forward` entry is due. All five Task Check waivers stand.
- `T-536` carries `owner_validation: {required: true}` with no `accepted_check` recorded yet; once the Check is `CLEAR`, owner acceptance and Objective close remain the owner's decisions.

## Not Verified

- Real physical phone (touch verified in Chromium mobile emulation only), Firefox, Safari, screen reader, native middle-button auto-scroll/paste, and a fresh `test:full` coverage run (not requested).

## Observations (non-blocking)

- In `packages/astraeus/src/api/AstraeusScene.tsx:92`, any two distinct unserializable `camera` props passed on consecutive renders with no valid prop in between (e.g. `[0,0,1n]` followed directly by a circular array) both hash to `"malformed"`, so the second render does not re-emit `onError` (recovery with a valid prop resets the key and works).
- `packages/astraeus` unpacked pack size is `9.57 MB` against its `9.6 MB` limit (about 30 KB headroom).
- Pre-existing `sceneFraming.ts:49` (`MEMBER_MIN_DISTANCE = 0.0015`) has the same `gap < MIN_NEAR` geometry when a centred camera zooms all the way to `focusLimits.min` on a 3.2–10.6 km body-set moon; the targeted `I-234` fix should decide whether to keep `keepOut` independent of that cap or raise `focusLimits` beside it.
- Health optional signals above (pre-existing complexity 199, 3.72% duplication, 2 medium `semver` advisories, stale JUnit/coverage timestamps in the snapshot) do not block.

## Code Style Review

- [x] STYLE-01 **One job per file**
- [x] STYLE-02 **One job per function**
- [ ] STYLE-03 **Test branches** — `packages/astraeus/tests/cameraSlide.test.ts:296` tests 1 km and 6371 km body-set balls only, missing the `Math.min` cap branch in `slideClearance.ts:19-20` for 3.2–10.6 km balls.
- [x] STYLE-04 **Types document intent**
- [x] STYLE-05 **Build only what is needed**
- [x] STYLE-06 **Handle errors at boundaries**
- [x] STYLE-07 **One source of truth**
- [x] STYLE-08 **Comments explain why**
- [x] STYLE-09 **Content lives in data**
- [x] STYLE-10 **Small diffs**
