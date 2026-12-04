# Hyades renderer benchmark (O-103 T-474)

Local preview only; a public build leaves it out.

## Run it

- Desktop: start `npm run preview:owner`, then open
  `http://localhost:5490/app.html?experience=hyades&bench=1`.
- Leave the tab in front and don't touch it. A strip at the bottom shows which cell is running. **Stop** ends the run early; the cells it skips are listed as "not run".
- It takes about **5–6 minutes**: 22 cells of about 14 s each. The 10k cells may take longer on a phone.
- At the end, a table appears. Press **Copy results** and paste the text back. If copying fails (on a phone, an `http://` page often can't use the clipboard), select the text in the box under the table and copy it by hand.
- To run some cells only, add `&cells=` with cell ids or whole columns. Examples: `&cells=1k,main` or `&cells=A-5k,Cmax-5k`.

## Cells

Each cell is one variant drawing one set of stars:

- **Stress counts 1k, 2k and 5k:** variants A, B, C0 (C with no highlights) and Cmax (C at its ceiling: 50, 100 or 250 highlighted stars).
- **Real Hyades:** the main cluster (459 stars) and all members (927), each in variants A, B and C. C uses its own rule: G ≤ 6, capped at 5%.
- **10k:** variants A, B, C0 and Cmax (500 highlighted), run last as a stretch. These cells are not a gate.

Within one count, every cell uses the same seeded points in the same cluster volume (`src/stress.ts`) and the same star sizes (6 px / 1 px).

## What a cell does

1. Opens on the Earth view and runs 1.5 s of warm-up frames, which are not counted.
2. Holds the Earth view for 3 s.
3. Makes one orbit of the cluster core over 8 s. The orbit uses the "Fly to core" pose (10 pc out, 20° up) with its azimuth turned from 0 to 360°.

The camera at any moment depends only on the time (`benchCameraAt` in `src/bench.ts`).

## What the table reports

Each row gives the median and p95 frame time for the whole cell and for the orbit alone. It also gives the WebGL draw calls per frame (median) and the largest number of labels on screen.

The header lines give:

- the browser
- the GPU, read through `WEBGL_debug_renderer_info` where the browser allows it
- the canvas size and its pixel ratio
- whether reduced motion was on

Notes on the numbers:

- **Frame times stop at the screen's refresh rate.** On a 60 Hz screen, a median of 16.7 ms means the device kept up. Look at p95 to see dropped frames.
- **Pixel ratio:** the viewer draws at the engine's usual `min(devicePixelRatio, 2)`, and the table reports the actual figure.
- **Draw calls are counted outside the engine.** The engine has no public renderer stats, so the page wraps the draw methods of the canvas's own WebGL context. The count is every draw call in the frame.
- **Headless runs are not evidence.** Software rendering gives meaningless numbers.

## Phone (Windows PC with WSL2, phone on the same Wi-Fi)

This PC's WSL uses mirrored networking (`networkingMode=mirrored` in `%UserProfile%\.wslconfig`), so WSL shares the PC's own network address. There is no port forwarding to set up.

1. In WSL, start the preview so the network can reach it:
   `npm run preview:owner -- --lan`
   The plain command stays localhost-only. The `--lan` line prints the addresses it listens on. Use the `192.168.…` one. Today that is `192.168.86.203`; `ipconfig` in Windows also shows it, as the IPv4 address of the Ethernet or Wi-Fi adapter.
2. One time only: allow port 5490 through the WSL (Hyper-V) firewall. It blocks incoming connections by default. Run this in **PowerShell as Administrator**:
   ```powershell
   New-NetFirewallHyperVRule -Name Astraeus5490 -DisplayName "Astraeus preview 5490" -Direction Inbound -VMCreatorId '{40E0AC32-46A5-438A-A0B2-2B479E8F2E90}' -Protocol TCP -LocalPorts 5490
   ```
   To remove the rule later: `Remove-NetFirewallHyperVRule -Name Astraeus5490`.
3. On the phone, connected to the same Wi-Fi, open
   `http://192.168.86.203:5490/app.html?experience=hyades&bench=1`.
   Keep the screen on and the browser in front until the table appears.
4. When finished, stop the preview and run `npm run preview:owner` without `--lan` to go back to localhost only.

If the phone can't connect, check two things:

- The PC's network is set to **Private** in Windows. It is today.
- The phone is not on a guest Wi-Fi network that is kept apart from the PC's network.

## Matched captures

The captures are for comparing looks only, not timing. To make them, run:

`node packages/astraeus-demo-hyades/tools/capture-bench.mjs [base-url]`

The script runs headless Chromium on software rendering at 1280x720, pixel ratio 1, with reduced motion on. It saves pictures of A, B and C for the main cluster and the 2k stress set, each at the Earth view and halfway round the orbit (`&pose=earth|mid`). The pictures go to `docs/evidence/hyades-bench-<utc>/`, with a `capture.json` file.
