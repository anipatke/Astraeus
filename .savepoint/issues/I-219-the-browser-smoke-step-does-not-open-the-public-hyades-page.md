---
id: I-219
title: The browser smoke step does not open the public Hyades page
type: verification
status: open
source:
  kind: check
  check: C-231
  actor: {role: checker, session: check-o105-20261205}
  at: '2026-12-05T02:40:00Z'
tasks: [T-483]
checks: [C-231]
guardrail_ids: [TEST-01]
severity: medium
history:
  - at: '2026-12-05T02:40:00Z'
    actor: {role: checker, session: check-o105-20261205}
    kind: observed
    note: 'C-231 browser run (`npm run check:browser -- --tier quick --step look-out --skip-examples`, docs/evidence/browser-quick-20261205T023408Z, logs /tmp/astraeus-check-logs-E87hF1): "smoke: 8 views (apollo11, planets, showers, showers-geminids, synthetic-probe, index-page, assets-page, components-page), 2 sizes". No step opens `app.html?experience=hyades`. A separate checker probe on a scratch public build loaded it with 0 page/console errors, so the page works today. What is missing is the regression check.'
    check: C-231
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
