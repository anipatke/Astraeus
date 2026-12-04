---
id: T-474
objective: O-103
title: Build the speed-test page and matched pictures
status: done
check_waiver: {task: T-474, reason: 'Owner said "orchestrate O103" (G-029, 2026-12-04): standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: orchestrate-o103-20261204}, recorded_at: '2026-12-04T07:20:29Z'}
depends_on: []
owner_validation: {required: true, accepted_check: C-229, accepted_by: {role: owner, session: morning-o103-20261205}}
planned_by: {role: planner, session: plan-g029-20261204}
---

# Build the speed-test page and matched pictures

## Outcome

A benchmark mode of the Hyades entry on the local preview runs one fixed camera path for each cell: the Earth view held for a fixed time, then one orbit through the core. The viewport and pixel ratio are fixed (`devicePixelRatio` capped to one stated value, and the canvas size reported). The cells are variant A, B, C off and C at the ceiling × the real 927 and seeded 1k, 2k, 5k and (as a stretch) 10k. Each cell reports median and p95 frame time, draw calls (`renderer.info`), label count, device and browser, with warm-up frames discarded. The page shows a results table with a copy button. The owner runs it on a real phone and desktop. Matched captures (Earth view and mid-orbit) are made headlessly from the same path for visuals only.

## User Check

The owner opens the benchmark address on their desktop and on their phone (over Wi-Fi to this machine; the builder gives the exact steps, including any WSL or Windows port setting), lets it run, and pastes the table back. This takes about 5–10 minutes per device.

**Steps (builder, 2026-12-04; full version in `packages/astraeus-demo-hyades/BENCH.md`).** A run is 22 cells of about 14 s each, so about 5–6 minutes. The 10k stretch cells run last and may take longer on a phone.
- **Desktop:** with `npm run preview:owner` running, open `http://localhost:5490/app.html?experience=hyades&bench=1`. Leave the tab in front. At the end, press **Copy results**; if that fails, copy the text in the box under the table.
- **Phone** (this PC runs WSL2 with mirrored networking, so there is no port forwarding to set up):
  1. In WSL, run `npm run preview:owner -- --lan`. Without the flag it stays localhost-only. It prints the addresses it listens on; the PC's is `192.168.86.203`, which `ipconfig` on Windows also shows.
  2. One time only, in PowerShell as Administrator, allow the port through WSL's Hyper-V firewall (it blocks incoming connections by default):
     `New-NetFirewallHyperVRule -Name Astraeus5490 -DisplayName "Astraeus preview 5490" -Direction Inbound -VMCreatorId '{40E0AC32-46A5-438A-A0B2-2B479E8F2E90}' -Protocol TCP -LocalPorts 5490`
  3. On the phone, on the same Wi-Fi, open `http://192.168.86.203:5490/app.html?experience=hyades&bench=1`. Keep the screen on until the table shows. On an `http://` page the clipboard is often blocked, so select the text box by hand if Copy fails.
  4. Afterwards, rerun `npm run preview:owner` without `--lan`.
- To run only some cells, add `&cells=`, for example `&cells=1k,main` or `&cells=A-10k`.

## Done When

- The camera path, seed, cluster volume and exposure are identical across variants; a test proves the path is deterministic.
- Captures of every variant from both poses are saved under `docs/evidence/hyades-<utc>/`, with the viewport and pixel ratio recorded. Only one browser job runs at a time.
- The tests that couldn't be run are named (for example, a 10k cell that didn't finish on the phone).
- Owner validation records the pasted tables.

## Context Files

The Hyades scene and variant files, the stress generator, `docs/agents/browser-policy.md`, and `tools/validate/driver.mjs` (capture helpers only).

## Design References

`.savepoint/Design.md` under `Verification in tiers (O-086)`.

## Guardrails

TEST-01, API-03.

## Implementation Plan

1. Add the benchmark mode and frame timing.
2. Build the results table and copy button.
3. Write the capture script.
4. Write the phone-access steps for the owner.

## Boundaries

No new browser-tier step in the shared gates; the timings are owner evidence, not a gate.

## Technical Verification

Demo tests; configured gates at handoff.

## Technical Evidence

**Status: `stage: audit`.** Owner validation is pending: the owner runs the bench on a phone and a desktop and pastes both tables back. Step checks are waived (`check_waiver`), and the mandatory Full Objective Check covers this diff.

**Done When → evidence.**

| Done When | Evidence |
|---|---|
| The camera path, seed, cluster volume and exposure are identical across variants; a test proves the path is deterministic. | `tests/hyadesBench.test.ts`: <br>• "the camera path › is a pure function of time": 200 times map to equal targets; Earth view before 3 s; azimuth 0/90/180/270/0 at 0, ¼, ½, ¾ and 1 turn; focus, elevation and distance fixed at the Fly-to-core pose. <br>• "at %i draw the same seeded points…" for 1k, 2k, 5k and 10k: A, B, C0 and Cmax have identical positions (same `STRESS_SEED`, same volume from `makeSyntheticStressSet`) and identical sizes (`DEFAULT_SIZES` 6/1 px, compared at float32); C0 equals A; Cmax has 50/100/250/500 rich stars; B glows on every star. <br>The page fixes the viewport and pixel ratio by drawing at the engine's R3F default `min(devicePixelRatio, 2)`, and reports the actual canvas CSS size, backing size and ratio. |
| Captures of every variant from both poses are saved under `docs/evidence/hyades-<utc>/`, with the viewport and pixel ratio recorded. Only one browser job runs at a time. | `docs/evidence/hyades-bench-20261204T094459Z/`: 12 PNGs (A-main, B-main, C-main, A-2k, B-2k, Cmax-2k, each at `earth` and `mid`) and `capture.json` (1280x720, pixel ratio 1, reduced motion on, chromium 147 headless swiftshader, the addresses, and the script path `packages/astraeus-demo-hyades/tools/capture-bench.mjs`). Command: `node packages/astraeus-demo-hyades/tools/capture-bench.mjs`, one run, 48 s, nothing else running. C0 (C off) has no captures because its sets equal A's (test above). The folder name follows the brief's `hyades-bench-<utc>`. |
| The tests that couldn't be run are named. | The page lists every cell that has no numbers in its table: "not run (stopped)", "stopped during the cell", or "failed: <message>" (test "writes tab-separated text… a skipped cell named"). The owner's phone and desktop runs are not done yet (owner validation). |
| Owner validation records the pasted tables. | Pending: the owner pastes the tables (User Check steps above). |

**Bench page.** `app.html?experience=hyades&bench=1`. `&cells=` takes cell ids or columns. `&pose=earth|mid` holds one cell at a pose for captures.
- **Cells (22):** {A, B, C0, Cmax} × {1k, 2k, 5k}; {A, B, C} × {main 459, all 927}, where C uses the scene's own rule (22 and 42 rich); then {A, B, C0, Cmax} × 10k as a stretch, last.
- **Per cell:** mount, then the first drawn frame; 1.5 s warm-up discarded; Earth view held 3 s; then one orbit over 8 s. The orbit is driven by `handle.setCamera(benchCameraAt(t))` every frame, a public call, with the "Fly to core" pose and azimuth 0→360.
- **Columns:** median and p95 frame time (rAF deltas) overall and for the orbit alone; draw calls; labels.
- **Draw calls:** the median per frame. The engine has no public renderer stats, so the page re-reads the canvas's existing WebGL context (`canvas.getContext("webgl2")` returns the engine's own) and wraps its `drawArrays`, `drawElements`, `*Instanced` and `drawRangeElements` methods on that instance. This counts every GL draw in a frame, which equals the sum of `renderer.info.render.calls` over all of the frame's render passes. Dev-only, in the demo page; no engine change.
- **Labels:** the most visible `[data-label-id]` elements, sampled every 250 ms.
- **Device lines:** UA; GPU via `WEBGL_debug_renderer_info` (else `RENDERER`); canvas CSS and device px; pixel ratio; devicePixelRatio; reduced motion.
- **Results panel:** the table, a Copy results button (clipboard API, falling back to select plus `execCommand("copy")`) and a read-only selectable text box. There is also a Stop button and a progress strip, fixed at the bottom so the canvas size does not change.

**Headless smoke (NOT evidence; software rendering).** `cells=A-1k,Cmax-1k,C-main` on localhost:5490 (scratch script, 44 s) completed and printed the table. Every cell read 16.7 ms (vsync-capped swiftshader). Draw calls: A-1k 2, Cmax-1k 5, C-main 10. Labels: C-main 7.

**Phone access.**
- WSL here runs `networkingMode=mirrored` (read from `C:\Users\*\.wslconfig`), so the PC's LAN IP `192.168.86.203` is WSL's too, and no portproxy is needed.
- Read-only PowerShell showed the Hyper-V firewall for WSL (`{40E0AC32-…}`) has `DefaultInboundAction Block` and no rule for 5490. The network profile is Private (Ethernet).
- `tools/owner-preview.mjs` gained an opt-in `--lan` flag (vite `--host 0.0.0.0`, and it prints the LAN addresses). The default is unchanged.
- **Flag test:** a scratch copy with ROOT fixed, port 5597 and a stub in place of vite (so the owner's preview and the vite deps cache are untouched; `TMPDIR` pointed at scratch so it did not stop the running preview). Without the flag: args had no `--host`; it listened on `127.0.0.1:5597`; LAN curl failed. With `--lan`: args ended `--host 0.0.0.0`; it listened on `0.0.0.0:5597`; `curl http://192.168.86.203:5597/` returned ok.
- Not tested from a phone: whether the Hyper-V rule alone admits Wi-Fi traffic. The owner's run is the test.
- An earlier attempt used real vite on 5491. It failed at once: 5491 is held by a Windows process. That vite printed "Forced re-optimization of dependencies". Afterwards the owner preview still served `/node_modules/.vite/deps/react.js` and `react-dom_client.js` with 200, and still listened on `127.0.0.1:5490`.

**Gates (focused, rule 7).**
- `npm run typecheck`: clean.
- eslint (`use-typescript6.cjs`) on `src/bench.ts`, `src/experiences/hyades/benchPage.ts`, `tests/hyadesBench.test.ts`, `tools/capture-bench.mjs`, `packages/astraeus-site/src/main.tsx` and `tools/owner-preview.mjs`: clean.
- `npx prettier --check` on those files and `BENCH.md`: clean.
- `npx vitest run packages/astraeus-demo-hyades/tests packages/astraeus-site/tests/publicBuild.test.ts packages/astraeus-site/tests/packageBoundaries.test.ts packages/astraeus-site/tests/apiTypeLint.test.ts packages/astraeus-site/tests/browserDriverGuard.test.ts`: 12 files, 132 tests, all passed.
- **Public build check** (`npm run check:public-build`), because `main.tsx` is the site entry:
  - It FAILED both with my change and with HEAD's `main.tsx` swapped in (`docs/evidence/public-build-20261204T095216Z/` mine, `…T095235Z/` HEAD), on the same load-budget problems: `assets/api-*.js imports assets/jsx-runtime-*.js / address-*.js, which the page set does not list`.
  - So the failure is already on the branch and not caused by T-474. The coordinator should look at it before the Full Check.
  - **Note (2026-12-04, repair builder after C-228):** the cause is T-470's lazy `FixedPointsView` chunk (first bad commit 59aa6cbd), not anything on main: main passes (C-228). Recorded as I-214.
  - My change adds 44 bytes raw to the public entry. The bench is behind `__PUBLIC_BUILD__ ? undefined : …` (the SYNTHETIC pattern), so its code is not in the public build.

**Files changed.**
- New: `packages/astraeus-demo-hyades/src/bench.ts`, `src/experiences/hyades/benchPage.ts`, `tests/hyadesBench.test.ts`, `tools/capture-bench.mjs`, `BENCH.md`.
- Edited: `packages/astraeus-site/src/main.tsx` (the bench start, dev only) and `tools/owner-preview.mjs` (`--lan`).
- Evidence: `docs/evidence/hyades-bench-20261204T094459Z/`, plus the two public-build folders above.

**Files read beyond Context Files** (logged; reason):
- `packages/astraeus/src/api/viewerHandle.ts` and `viewerLink.ts` (setCamera, poses, onFirstDraw): the public camera calls.
- `packages/astraeus/src/app/CameraController.tsx` `resolveCamera`: how per-frame setCamera eases (exponential, shortest angle) so the orbit path is sound.
- `packages/astraeus/src/app/AstraeusScene.tsx` `<Canvas>`: no `dpr`, so R3F's default `[1, 2]` applies.
- `packages/astraeus/src/app/SceneLabels.ts`: the label elements.
- `packages/astraeus/src/core/provenance.ts`: Provenance fields.
- `packages/astraeus-site/src/main.tsx` and `bootCover.ts`, `tools/owner-preview.mjs`, `packages/astraeus-site/vite.config.ts` (head): the site entry and preview.
- `packages/astraeus-site/tests/publicBuild.test.ts` and `packageBoundaries.test.ts` (hyades lines): import rules.
- `vitest.config.ts`: projects.
- `tools/check-public-build.mjs` (head): how to run it.
- The Hyades scene, bar, sizes, membership and variant files, and `stress.ts`, `starGlow.ts`, `starMapping.ts` (Context Files).

**Limitations.**
- **No real-device numbers yet.** The owner's phone and desktop tables are the evidence.
- **Frame times are rAF intervals,** so they are capped at the display refresh rate.
- **The camera trails the scripted path.** The engine eases each `setCamera` (rate 5/s), so the actual camera runs about 0.2 s behind; this is the same in every cell. Captures run with reduced motion, so they sit exactly on the path's pose.
- **Stress and real scenes are not built alike.** Stress cells are a minimal scene: Earth, the stress sets, no sky, frozen time, the Earth view, and no bar, marker or Aldebaran. Real cells are the scene the site shows (bar, Earth marker, Aldebaran, Moon off). Compare variants within a column, not across stress and real.
- **A user setting changes the numbers.** If reduced motion is on, the twinkle and camera easing are off; the device line says so.
- **Label count is read from the DOM** (`[data-label-id]`), not from an engine API.

### Owner desktop results (pasted 2026-12-04T10:26:55Z run)

Owner said "desktop" and pasted the table. The machine was Chrome 158 on Windows, ANGLE D3D11 with an AMD Radeon RX 7900 XTX, canvas 1718x1270 at pixel ratio 1, a 100 Hz display, and reduced motion off.

Every one of the 22 cells gave median 10.0 ms and p95 10.1 ms, with the same figures for the orbit alone. That is the display's refresh cap: no variant dropped frames at any count up to the 10k stretch.

| Draw calls (median) | A | B | C0 | Cmax | C |
|---|---|---|---|---|---|
| Stress cells | 2 | 4 | 2 | 5 | – |
| Real main cluster (459) and all candidates (927) | 4 | 8 | – | – | 10 |

Labels on screen: 7 for the main cluster, 6 for all candidates, 0 in the stress cells.

Limitation: frame times are capped at refresh, so the desktop cannot rank the variants. The phone run is the discriminating test.

### Owner phone results (pasted 2026-12-04T10:34:01Z run)

The owner said "looks all smooth" and pasted the table. The phone was Android 10 ("K"), Chrome 158 Mobile, ANGLE OpenGL ES 3.2 on an ARM Mali-G715, canvas 448x867 CSS px (896x1734 device px), pixel ratio 2 (devicePixelRatio 3 capped at 2), a 60 Hz display, and reduced motion off.

Every one of the 22 cells gave median 16.7 ms and p95 16.8 ms, with the same figures for the orbit alone. That is the 60 Hz refresh cap: no variant dropped frames at any count up to the 10k stretch.

Frames per cell were 654–660 against about 660 expected. The A and C0 cells counted 654–658 and the B and Cmax cells 660. That is within jitter, and no p95 shows it.

Draw calls match the desktop. Labels: 7 for the main cluster, and 5, 4 and 5 (A, B, C) for all candidates.

Limitations:
- The Mali-G715 is a recent high-end phone GPU, so a mid- or low-end phone was not tested.
- Frame times cap at refresh, so the phone shows no headroom difference between variants. GPU time per frame was not measured; the engine exposes no timer query.
- Both devices ran a single run each.

### Owner acceptance (2026-12-04T20:00:46Z)

Owner, 2026-12-05: chose "C: dots + glow on the brightest (Recommended)" as the stellar renderer, and answered "Accept all four (Recommended)" to signing off T-473 (the look, including the Moon button), T-474 (the phone and desktop bench tables), T-476 (the scale check verdict) and T-475 (the review and the C choice). This is recorded against C-229 (CLEAR) and marked done by the coordinator on the owner's instruction.

## Drift Notes

For Design.md `Core layers and demos`, deferred to the integration Task T-475:
- The Hyades entry takes `&bench=1` (`&cells=`, `&pose=earth|mid`), dev only. It mounts each cell's scene in turn (`astraeus-demo-hyades/src/bench.ts` and `experiences/hyades/benchPage.ts`).
- Matched captures come from `astraeus-demo-hyades/tools/capture-bench.mjs`. It sits outside `tools/validate`, which never takes pictures.
- `npm run preview:owner -- --lan` serves on the LAN for phone runs. It is opt-in; localhost stays the default.

For the Verification in tiers section, nothing changes: the bench is owner evidence, not a gate, and adds no browser step.

Engine follow-up for a renderer decision, not made here: a public read of renderer stats (draw calls, triangles) per frame would replace the bench's wrap of the WebGL context.
