---
id: I-217
title: Public build page set misses the shared rolldown-runtime chunk
type: defect
status: resolved
source:
  kind: report
  actor: {role: planner, session: orchestrate-o104-20261205}
  at: '2026-12-04T21:47:50Z'
tasks: [T-479, T-480]
checks: [C-230]
resolution:
  disposition: verified
  check: C-230
  actor: {role: checker, session: check-o104-20261205}
  at: '2026-12-04T22:30:22Z'
  reason: 'C-230 CLEAR: npm run check:public-build green on 5e10b9fa (docs/evidence/public-build-20261204T222259Z); cause named; general rule (engine-share runtime bytes, runtime-only chunks followed on every page, no hash entry); independent checkLoadBudget probe: runtime-only followed, runtime plus one library or site byte, a runtime chunk importing a site or library-only chunk, a table without runtime and an empty chunk all fail as unlisted; sizes recorded.'
history:
  - at: '2026-12-04T21:47:50Z'
    actor: {role: planner, session: orchestrate-o104-20261205}
    kind: observed
    note: 'T-480 builder found check:public-build red; the T-478 builder had run it green, and a clean git archive of adc5eb30 (T-479) is red, so the regression arrived with T-479.'
  - at: '2026-12-04T21:53:26Z'
    actor: {role: executor, session: repair-i217-20261205}
    kind: repair_attempted
    note: 'Cause (public builds of 8a965a2c in a separate worktree with its own npm ci, and of the branch, compared): T-479 made the lazy DeveloperDrawer chunk import POINT_PX_LIMIT from app/look.ts, so look.ts moved into the shared React chunk jsx-runtime (its engine share 10,327 -> 20,287 rendered B; address -6,017, api -3,035); rolldown 1.2.15 (vite 8.3.5) then stopped hosting its runtime helpers (__toESM, __commonJS, __exportAll) in that chunk, where they lived at T-478, and split them into rolldown-runtime-*.js (1,419 rendered B, library-only in engine-share.json), which api, jsx-runtime, DeveloperDrawer, Collapsible and MoonFamilyPanel import. The I-214 rule follows engine-side chunks only, so this library-only chunk had to be listed. Fix (general, no hash entry): the engine-share table (vite.config.ts) now records `runtime`, the bytes from \0rolldown/ and \0vite/ modules, and load-budget.mjs followEngineChunks also follows a chunk the table says is runtime helpers alone, on every page; its bytes count as the page''s own. Proofs runtimeChunk (followed) and runtimeLibraryChunk (one library byte besides: still fails as unlisted) added to proveLoadBudgetFails, the public-build-assets self-proof and tests/publicBuild.test.ts; unlistedImport and libraryChunk still fail. check:public-build green (docs/evidence/public-build-20261204T215230Z). Sizes before -> after: engine first download (measure:example) 1,854,690 raw / 531,993 gzip, unchanged (build output unchanged; only engine-share.json gains a field); api/index.html 217,763 / 48,105 and api/shelf.html 32,926 / 6,952 unchanged; components.html now counts the runtime chunk, 1,913,784 / 549,630 -> 1,914,510 / 550,059 (own 1,327,862 / 365,496, within its limit). Gates: typecheck, eslint, prettier on changed files, vitest publicBuild/shelfCatalogue/apiReference (82) green.'
  - at: '2026-12-04T22:30:22Z'
    actor: {role: checker, session: check-o104-20261205}
    kind: rechecked
    note: 'Verified by the Full Objective Check C-230 (CLEAR).'
    check: C-230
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
