---
id: C-235
scope: {kind: objective, id: O-107}
result: CLEAR
checked_by: {role: checker, session: check-o107-20261205}
executed_session: orchestrate-o107-20261205 (coordinator); T-493 and T-494 builders under the coordinator
checked_at: '2026-12-05T12:46:00Z'
health_snapshot: sha256:e5e252cc9f0bde1490137b7737d58840b7978d139d199e33900993136008c43b
reviewed:
  base_commit: 8e940b9d
  head_commit: ad78f809
  files: [packages/astraeus/src/app/App.tsx, packages/astraeus/src/shell/bar/Bar.tsx, packages/astraeus/src/shell/bar/bar.css, packages/astraeus/src/shell/bar/barItems.ts, packages/astraeus/tests/appScreenDom.test.ts, packages/astraeus/tests/barSelectGhost.test.ts, packages/astraeus/tests/hiddenSkyStarFile.test.ts, packages/astraeus/CHANGELOG.md, packages/astraeus-site/tests/publicBuild.test.ts, packages/astraeus-site/tools/validate/engine-budget.mjs, .savepoint/Design.md]
  dependencies: []
issues: []
supersedes: null
---

# C-235: O-107 Full Objective Check

This session (check-o107-20261205) is fresh: it did not plan, build or coordinate O-107. Full mode over `git diff main...HEAD` (base 8e940b9d, head ad78f809), every owned Task (T-493, T-494 with owner step-check waivers; T-495 at `audit`), the clusters bug reports (entries 3 and 4 of `/home/user/code/clusters/docs/astraeus-improvements.md`) and Design reconciliation.

**Result: CLEAR.** Both fixes hold end to end in a real browser, not only in unit tests: at 375x667 nothing in the bar passes x=375, the Menu button is fully on screen and the three panel buttons are in the Menu; with the sky hidden the viewer makes no request for `hyg-v42-naked-eye.json` (developer tools off and on), and showing the sky makes exactly one. All gates pass. SC4's merge and publish follow this Check under T-495 on the owner's word.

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

1. Criteria: O-107 Outcome 1 and 2, Success Conditions 1-3 and the Check part of SC4 (merge and publish follow under T-495); T-493 and T-494 Done When; T-495 "the Check confirms the whole-viewer star-file test and a phone-size bar check". Guardrails: ARCH-02, API-03, API-07, TEST-01..04, STYLE-07, STYLE-10. Gates: `quality_gates`, `test:full`, `check:engine-alone`, `check:pack` (owner-approved cap 1,860,000 / 533,900), `check:node-consumer`, one browser run, `git diff --check`.
2. Changed code and entry points: `switchItem` ghost (`shell/bar/barItems.ts`), the measuring row (`shell/bar/Bar.tsx`), the shared cap (`shell/bar/bar.css`); reached by `Scene.setPicker` (`display: "select"` and `"auto"` compact form) and `setViews({place: "top-bar"})` (compact form). `App.tsx` `starStatus` effect; reached by `mount`, `<AstraeusScene>`, `setLook({skyVisible})` and the `?sky=off` address.
3. Relied-on runtime: `useBarFit`/`fitBar` (unchanged), native `<select>` sizing, `loadStarCatalogue` module cache, the other two star-file callers (`assembleScene.ts` `starsOf` for figures naming a star; `sceneHooks.ts` `useSkyStars` on first shown frame), `withSkyObject` (lists the sky card only while shown).
4. Matrix axes: picker labels (current short/others long, current long/others short, all short under the cap, over the cap) x viewport (375x667, 1280x720); sky state (hidden at open, hidden then shown, shown-hidden-shown, shown at open, hidden with a starred figure) x driver (mount, React) x developer tools (off, on and opened). Not applicable: text classes beyond ASCII (no truncation logic added; the cap is CSS), serialization (no new persisted form), input-shape validation (no new public input).
5. Admission: a supported public path inside this diff, against a named criterion or gate.

## Coverage Matrix And Evidence

| Item / criterion | Cells | Evidence | Result |
|---|---|---|---|
| O1 / SC1 table: ghost = widest option, capped | 4 label rows | `barSelectGhost.test.ts` (stubbed widths model the CSS); **browser probe P1** real widths below | Proven |
| O1 / SC1 375x667 bar: nothing off screen, Menu on screen, panel buttons in Menu | 10 cluster labels, current M7 / M39 / Coma Berenices / Pleiades; 4 short labels, current M7 / Pleiades | **P1**: every case 0 items past x=375; Menu 316-360; drawer opens with Fly to core, Fly to Sun, Moon first; row = title, drop-down, Main, All, Menu | Proven |
| O1 1280x720 | same 6 label cases | **P1**: no Menu needed, all three panel buttons and both full view labels in the row, 0 off screen | Proven |
| O1 drawn vs measured width | capped and uncapped | **P1**: 10 labels: select 128 px, ghost 128 px (all 8 cases); 4 short labels: 375: select 101 / ghost 100.2; 1280: select 97 / ghost 96.1 | Proven (sub-pixel shortfall, observation 1) |
| O1 one source for the cap (STYLE-07) | CSS | `bar.css:32-33` one rule for `.switch-compact` and `.bar-ghost-compact`; test pins it | Proven |
| O1 `"auto"` compact form and top-bar views compact form | code path | `switchItem` passes `options` to the one `select` ghost used by every compact form; `fitBar`/`pickerDisplay` tests unchanged and green | Proven |
| O2 / SC2 hidden sky: no request, whole viewer | mount, dev tools off, 375 and 1280; dev tools on and opened at 1280 | **P2**: 0 fetches of the star file after 6 s (and 3 s after opening developer tools); `hiddenSkyStarFile.test.ts` (mount and React, real App) 0 reads | Proven |
| O2 show later: exactly one | same 3 runs | **P2**: 1 fetch after `setLook({skyVisible:true})`; still 1 after hide and show again | Proven |
| O2 shown at open; status card | mount; App | `hiddenSkyStarFile.test.ts` 1 read; `appScreenDom.test.ts` card says "2 stars of magnitude 6.5 or brighter" | Proven |
| O2 hidden sky with a figure naming a star | mount | `hiddenSkyStarFile.test.ts` 1 read, `ready` resolves; skyFigures suites green | Proven |
| O2 "status place opened" | code | `withSkyObject` (`skyModel.ts:83-86`) lists the sky card only while shown, so gating on `skyVisible` covers it | Proven |
| SC3 CHANGELOG / lock | top section | `## 0.14.2` with both Fixed lines, empty breaking list; `git diff main...HEAD -- packages/astraeus/api-surface.lock.json packages/astraeus/src/api` empty | Proven |
| Size cap (owner-approved) | check:pack | 1,859,406 B raw / 533,521 B gzip vs 1,860,000 / 533,900; pin in `publicBuild.test.ts` moved with `ENGINE_LIMIT` | Proven |
| Design reconciliation | T-493, T-494 drift notes | Design.md "Viewer interface" (drop-down ghost stacks every option under the shared cap) and "The sky view" (star status loads only while shown, whole-viewer test named) | Proven |

Before the fix, clusters entry 4 measured Menu at x 346-390 for M7 and M39 on the same kind of bar (old ghost 63/72 px vs drawn 128 px); entry 3 measured one star-file request on every load. The probes ran the same scenes on the fixed source.

## Browser Probes

Scratch page `packages/astraeus-site/o107-probe.html` + `o107-probe.ts` (copied in from the session scratchpad, served by `npx vite --port 5497 --strictPort` from `packages/astraeus-site`, deleted afterwards; `git status --short packages/` clean). Scene: `Scene().addBody(sun)`, two `addFixedPoints` sets (illustrative provenance), `setViews([Main members/Main, All members/All], {place: "top-bar"})`, three `panel()` parts (Fly to core/Core, Fly to Sun/Sun, Moon), `setPicker({id: "cluster", ..., display: "select"})` with options Hyades, Coma Berenices, Pleiades, IC 2391, IC 2602, Alpha Persei, UPK 640, NGC 2451A, M39, M7 (or `?labels=M7,M39,IC 2391,Pleiades`), `?skyhidden=1` adds `setLook({skyVisible: false})`, `?dev=1` mounts with `developerTools: true`. Driver: scratch `run-probe.mjs` using the repo's `launchBrowser` (harness.mjs, software-rendering flags), `node run-probe.mjs http://localhost:5497`, 12:39:04-12:40:48 UTC, exit 0, 0 page errors.

- **P1 bar** (2.5 s after `.top-bar` appears): 375x667, 10 labels, current M7 / M39 / Coma Berenices / Pleiades: row `i`(title) 15-32.8, drop-down 38.8-166.8, Main 172.8-232.3, All 238.3-281.6, Menu 316-360; off screen 0; Menu opens a drawer starting Fly to core, Fly to Sun, Moon. 4 short labels: title "Sun" 15-63.5, drop-down 69.5-170.5, Main, All, Menu 316-360; off screen 0. 1280x720: drop-down 19-147 (short labels 19-116), Main members, All members, Fly to core, Fly to Sun, Moon in the row, object picker and engine buttons to 1261; no Menu; off screen 0. Widths as in the matrix.
- **P2 star file** (request listener on URLs containing `hyg-v42-naked-eye`; the dev server's `?import&url` module request, resourceType `script`, is the URL import and not the file, so only non-script requests count): dev off 375x720: hidden 6 s → 0; show → 1; hide, show → 1. Dev off 1280x720: 0 / 1 / 1. Dev on 1280x720 with the Developer mode button pressed while hidden: 0 after 6 s, 0 3 s after opening, 1 after show, 1 after hide and show. (A first attempt pressed the button at 375, where it sits in the drawer; Playwright refused the click, so the dev case ran at 1280.)

## External Boundaries And Workflow

The star file is one module-cached `fetch` (`loadStarCatalogue`), unchanged; the change only decides when the status effect calls it. Workflow: effect runs when `skyVisible` turns true → cached request → `cancelled` guard on hide or unmount; a failed read is forgotten by the loader so a later show retries (unchanged). Native select sizing is the browser's; the probe measured it in Chromium. Other cells (redirects, timeouts, secret output) n/a: no network or failure code changed.

## Adversarial Pass

- Bypass: other star-file callers checked: only `assembleScene.ts` (figures naming a star) and `sceneHooks.ts` (first shown frame); no other mount-time caller (grep `loadStarCatalogue`, `naked-eye`). Developer tools opened while hidden fetch nothing (P2).
- Transitions: hidden → shown → hidden → shown makes one request (cache), proven in the browser.
- Representation switch: `"auto"` pickers and top-bar views use the same compact ghost; the object picker (`ObjectControls.tsx`, own cap `size-12`) keeps its own ghost without `options`, so it is not narrowed to 128.
- Boundary: widest label under the cap (97-101 px) and over it (capped at 128) both measured in the browser.

## Commands And Results

| Command | Time (UTC) | Result |
|---|---|---|
| `npm run lint` | 12:32:25 | pass (8 s) |
| `npm run typecheck` | 12:32:33 | pass (13 s) |
| `npm run build` | 12:32:46 | pass (4 s) |
| `npm test -- --reporter=default --reporter=junit --outputFile.junit=junit.xml` | 12:32:50 | pass: 389 files, 6,028 passed, 2 skipped (47 s) |
| `npm run test:full` | 12:33:37 | pass: 389 files, 6,028 passed, 2 skipped; statements 93.82% (68 s) |
| `npm run check:engine-alone` | 12:34:45 | pass (41 s) |
| `npm run check:pack` | 12:35:26 | pass: engine budget 1,859,406 B raw (limit 1,860,000), 533,521 B gzip (limit 533,900) (23 s) |
| `npm run check:node-consumer` | 12:35:49 | pass (6 s) |
| `git diff --check main...HEAD` | 12:35:55 | clean |
| probes P1/P2 (above) | 12:36-12:40 | pass |
| `npm run check:browser -- --tier quick --step look-out --step synthetic-journey --skip-examples` | 12:41:03-12:44:31 | pass: smoke 49 s, synthetic-journey 68 s, smoke-public-showers 5 s, planets-phone 8 s, look-out 71 s; 0 error lines; total 208 s (limit 395 s). Evidence `docs/evidence/browser-quick-20261205T124103Z`, logs `/tmp/astraeus-check-logs-JQrV9N` |
| `savepoint health check O-107 .` | 12:44:34 | snapshot sha256:e5e252cc…c43b (created): does not block clearance |

Browser steps chosen from the diff: `shell/bar/*` and `bar.css` (Layout) → look-out; `shell/` → synthetic-journey (phone shell). No public API, packaging or `examples/` change → `--skip-examples`. App.tsx is on no step's path list. Probes ran before the browser gate, never alongside it.

## Code Health

Snapshot sha256:e5e252cc9f0bde1490137b7737d58840b7978d139d199e33900993136008c43b: does not block clearance. Complexity, duplication and dependency vulnerabilities: no finding. Tests and coverage: reported as stale (collection freshness, not a test failure; both test runs above passed). Nothing is admitted as an Issue.

## Issues And Materiality

No Issues; no materiality actions are required.

## Owner Validation

T-495 has `owner_validation.required: true` (merge and publish approval). This Check records no acceptance. T-493 and T-494 carry owner step-check waivers; this Check covers them as the Objective integration Check.

## Observations (non-blocking)

1. Below the cap the measuring ghost reads about 0.8-0.9 px narrower than the drawn select (100.2 vs 101; 96.1 vs 97), likely the native select's sub-pixel rounding. The fit can be off by under 1 px; at 375 the row had 30+ px spare. Not worth a change unless a bar is found at that exact edge.
2. `barSelectGhost.test.ts`'s "375x667" case uses `phone: false`, one switch and three display buttons in place of top-bar views and panel buttons, with stubbed widths; it does not run the Objective's exact scene. The browser probe here covers that scene; a browser-tier bar step at phone size would keep it covered after this Check (strategic-fix rule), at a browser-time cost the owner weighs.
3. Health reports the test and coverage evidence as stale even though both runs above passed in this session; a collection-freshness question, not a code finding.

## Code Style Review

- [x] STYLE-01 **One job per file**
- [x] STYLE-02 **One job per function**
- [x] STYLE-03 **Test branches**
- [x] STYLE-04 **Types document intent**
- [x] STYLE-05 **Build only what is needed**
- [x] STYLE-06 **Handle errors at boundaries**
- [x] STYLE-07 **One source of truth** — one CSS rule holds the cap for both the select and its ghost.
- [x] STYLE-08 **Comments explain why**
- [x] STYLE-09 **Content lives in data**
- [x] STYLE-10 **Small diffs** — four source files, about 30 changed lines.
