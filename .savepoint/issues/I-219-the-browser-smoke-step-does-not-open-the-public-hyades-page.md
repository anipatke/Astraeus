---
id: I-219
title: The browser smoke step does not open the public Hyades page
type: verification
status: resolved
source:
  kind: check
  check: C-231
  actor: {role: checker, session: check-o105-20261205}
  at: '2026-12-05T02:40:00Z'
tasks: [T-483]
checks: [C-231, C-232]
guardrail_ids: [TEST-01]
severity: medium
resolution:
  disposition: verified
  check: C-232
  actor: {role: checker, session: check-o105-recheck-20261205}
  at: '2026-12-05T03:50:00Z'
  reason: 'Smoke opens every DEMOS key, Hyades included; C-232 CLEAR.'
history:
  - at: '2026-12-05T02:40:00Z'
    actor: {role: checker, session: check-o105-20261205}
    kind: observed
    note: 'C-231 browser run (`npm run check:browser -- --tier quick --step look-out --skip-examples`, docs/evidence/browser-quick-20261205T023408Z, logs /tmp/astraeus-check-logs-E87hF1): "smoke: 8 views (apollo11, planets, showers, showers-geminids, synthetic-probe, index-page, assets-page, components-page), 2 sizes". No step opens `app.html?experience=hyades`. A separate checker probe on a scratch public build loaded it with 0 page/console errors, so the page works today. What is missing is the regression check.'
    check: C-231
  - at: '2026-12-05T02:52:27Z'
    actor: {role: executor, session: repair-i218-i219-20261205}
    kind: repair_attempted
    note: 'Smoke now opens every DEMOS key (`tools/validate/public-demos.mjs` `demoKeys`, also used by publicPageSets.test.ts), so `app.html?experience=hyades` is opened at both sizes; new `tests/smokeDemoViews.test.ts` fails on a planted DEMOS key the smoke views would not open. Driver `waitForShell` now waits for the shell root and skips the timeline when the shell sets `data-timeline-hidden` (Hyades uses setTimeline none; run 1 timed out on it, docs/evidence/browser-steps-20261205T024704Z). Run 2 (docs/evidence/browser-steps-20261205T025059Z, 70 s vs 65 s limit): hyades FAILS both sizes with "the scene shows no body, dot or path in view" ({bodies 0, dots 0, paths 0}); the engine''s FixedPointsView reports no screen readout to `data-points`, so addFixedPoints dots are invisible to the check. Not resolved: needs an engine readout for fixed points (or a decision on what smoke asserts for a fixed-points scene). Stopped at two failed runs (time box).'
  - at: '2026-12-05T02:56:35Z'
    actor: {role: executor, session: repair-i218-i219-20261205}
    kind: repair_attempted
    note: 'Owner decision "Engine reports them (Recommended)": `FixedPointsView.screenReadout(camera)` reports every point in view to the `data-points` readout (diagnostics only), passed with the body sets in `placeViews` (sceneFrame.ts); `placeFixedPoints` now runs before `placeViews` so the readout is this frame''s. New `packages/astraeus/tests/fixedPointsReadout.test.ts` (made-up set): in-view count, none when looking away or hidden, and present in the frame''s `data-points`. Engine first open 1,854,692/531,993 -> 1,854,711/531,997 B (raw/gzip; caps 1,855,000/532,100); `npm run check:pack` pass. `npm run check:browser -- --step smoke` (docs/evidence/browser-steps-20261205T025540Z): 18/18 loads pass, hyades ok at desktop and phone, step 47 s (limit 65 s). `npm run check:public-build` passed (docs/evidence/public-build-20261205T025536Z). Design.md updated (Verification in tiers, Fixed points, Hyades demo, package map).'
  - at: '2026-12-05T03:50:00Z'
    actor: {role: checker, session: check-o105-recheck-20261205}
    kind: rechecked
    note: 'C-232 browser run (docs/evidence/browser-quick-20261205T034146Z): smoke 9 views including hyades, 18 loads, 0 failed; hyades ok at desktop (512 dots) and phone (503 dots); smoke 47 s within 65 s. Smoke views come from main.tsx DEMOS keys via public-demos.mjs; smokeDemoViews.test.ts fails on a planted key.'
    check: C-232
---

# I-219: The browser smoke step does not open the public Hyades page

## Summary

`docs/BROWSER_CHECKS.md` says the `smoke` step opens "every public page and demo view ... without a page or console error, with the shell up and a body, path or dot in view". `discoverViews()` in `packages/astraeus-site/tools/validate/browser-smoke.mjs:32-38` hard-codes the public experiences (`apollo11`, then `["planets", "showers"]`) and the shower files. O-105 made `app.html?experience=hyades` a public page, but the smoke list was not extended. No browser step opens the Hyades demo (a grep of `tools/validate/*.mjs` finds `hyades` only in `load-budget.mjs` and `public-addresses.mjs`). T-483's Done When says "Every check that lists public pages names it (lesson O-079: if `check:browser`'s driver lists public addresses, add it there too)". The Task evidence records that the browser driver "does not list hyades and was not changed". The smoke view list is such a list.

## Evidence

- `packages/astraeus-site/tools/validate/browser-smoke.mjs:37-38`: `views = [{ id: "apollo11", ... }]`, then `for (const name of ["planets", "showers"])`.
- C-231 run summary: smoke 8 views, none Hyades.
- `docs/BROWSER_CHECKS.md` lines 48 and 56: the smoke promise "every public page and demo view".

Expected: smoke opens `?experience=hyades` at desktop and phone size, with the error and in-view checks the other demos get. Actual: nothing in `check:browser` loads the page, so a regression that breaks it (a chunk error, a throw in `buildHyadesScene`) would pass every gate.

## Proof Needed

- Smoke opens `app.html?experience=hyades` at both sizes, and its results.json lists the view as passing (one `npm run check:browser -- --step smoke` run).
- General fix (prefer-strategic-fixes): smoke's public views come from the same source as the public experience list (for example the `DEMOS` keys that `tests/publicPageSets.test.ts` reads), or a fast test fails when a public experience has no smoke view. A planted public key proves it fails.
- The smoke time stays within its 65 s limit, or the new time goes to the owner.
