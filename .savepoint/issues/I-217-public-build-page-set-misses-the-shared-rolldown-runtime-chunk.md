---
id: I-217
title: Public build page set misses the shared rolldown-runtime chunk
type: defect
status: open
source:
  kind: report
  actor: {role: planner, session: orchestrate-o104-20261205}
  at: '2026-12-04T21:47:50Z'
tasks: [T-479, T-480]
history:
  - at: '2026-12-04T21:47:50Z'
    actor: {role: planner, session: orchestrate-o104-20261205}
    kind: observed
    note: 'T-480 builder found check:public-build red; the T-478 builder had run it green, and a clean git archive of adc5eb30 (T-479) is red, so the regression arrived with T-479.'
---

# I-217: Public build page set misses the shared rolldown-runtime chunk

## Summary

Since T-479 (adc5eb30: look settings, App/DeveloperDrawer/liveLook wiring), `npm run check:public-build` fails in public-build-assets. The bundler now emits a shared `rolldown-runtime-*.js` chunk that `api-*.js` and `jsx-runtime-*.js` import, and the load-budget page set for the components and api pages does not list it.

## Evidence

- docs/evidence/public-build-20261204T214551Z/public-build-assets-results.json: "assets/api-C6kHbPwB.js imports assets/rolldown-runtime-XKyaHtl9.js, which the page set does not list" and the same for jsx-runtime, on several pages.
- docs/evidence/public-build-20261204T210842Z (before T-479) is green. The T-478 builder recorded check:public-build passing at 8a965a2c.

## Proof Needed

- `npm run check:public-build` is green on the O-104 branch.
- The cause is named: what made the bundler split out the runtime chunk at T-479.
- The fix is general (prefer-strategic-fixes). Either the page-set rule covers bundler runtime chunks for every page, with a test that fails when a listed page imports an unlisted chunk, or the build no longer splits the runtime. Not a one-off hash entry.
- The engine first download and api page sizes are recorded before and after the fix.
