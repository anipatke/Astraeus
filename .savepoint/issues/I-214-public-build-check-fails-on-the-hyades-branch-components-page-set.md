---
id: I-214
title: Public build check fails on the Hyades branch (components page set)
type: defect
status: resolved
source:
  kind: check
  check: C-228
  actor: {role: checker, session: check-o103-20261204}
  at: '2026-12-04T10:55:00Z'
tasks: [T-470]
checks: [C-228, C-229]
guardrail_ids: []
severity: medium
resolution:
  disposition: verified
  check: C-229
  actor: {role: checker, session: recheck-o103-20261204}
  at: '2026-12-04T11:25:00Z'
  reason: 'C-229 CLEAR: npm run check:public-build exit 0 on 8361ff66 (docs/evidence/public-build-20261204T111004Z; components.html 14 files, own 1,327,108 B raw / 364,302 B gzip within the unchanged 1,380,000 / 390,000); the two split chunks (jsx-runtime, address) are engine+library only and are now measured in the page''s first load; independent probe on a real public build: one site/demo byte in either chunk, or a table without library bytes, still fails; page limits unchanged.'
history:
  - at: '2026-12-04T10:55:00Z'
    actor: {role: checker, session: check-o103-20261204}
    kind: observed
    note: 'Branch o103-hyades-renderer-spike fails npm run check:public-build; main passes in an identical worktree; first bad commit 59aa6cbd (T-470).'
    check: C-228
  - at: '2026-12-04T11:08:00Z'
    actor: {role: executor, session: repair-o103-20261204}
    kind: repair_attempted
    note: 'Repair, not verified. Cause: the lazy import() of FixedPointsView makes rolldown split the shared api chunk; the two new chunks are engine code plus libraries only (jsx-runtime: engine 10,056 + node_modules 1,134,697 + rolldown runtime 1,419 of 1,146,172 B; address: engine 92,514 + @lizard-isana/orb, no site or demo source). Strategic fix, extending I-136: the engine-share sidecar (vite.config.ts) now also records library bytes (node_modules and the bundler runtime \0rolldown/ or \0vite/), and load-budget.mjs follows an unlisted static import whose chunk has engine code and no site or demo source (engine + library == total, engine > 0); its engine bytes count as engine share and its library bytes as the page''s own, so the page limit still holds them. Library-only chunks, one site/demo byte, and chunks the table does not name still fail: new self-proof cases engineLibraryChunk (passes), libraryChunk and engineLibrarySiteChunk (fail) in proveLoadBudgetFails, asserted in publicBuild.test.ts and in the public-build-assets self-proof; the I-136 engineChunk/mixedChunk cases are unchanged. No page set and no limit changed. Evidence (main checkout, branch, 2026-12-04): npm run check:public-build exit 0, docs/evidence/public-build-20261204T110505Z (loadBudget.ok true; components.html 14 files, own 1,327,108 B raw / 364,302 B gzip within 1,380,000 / 390,000; app.html Apollo 11 own 4,145,845 / 2,742,196 within 4,240,000 / 2,850,000). check:pack engine 1,854,551 / 531,744 within the branch cap 1,854,800 / 531,820 (unchanged); measure:example, check:node-consumer pass; lint, typecheck, build pass; npm test 375 files, 5941 passed, 2 skipped. Not run: check:browser (its public-build-assets step uses the same build and checks; left to the recheck). T-474/T-475 evidence corrected with a dated note (main passes).'
  - at: '2026-12-04T11:25:00Z'
    actor: {role: checker, session: recheck-o103-20261204}
    kind: rechecked
    note: 'C-229: Proof Needed met; closed as verified. Fresh check:public-build pass on HEAD 8361ff66; probe (scratchpad probe-build.mjs) on a real public build: followed chunks address {engine 92,514, library 39,971} and jsx-runtime {engine 10,056, library 1,136,116}, both in the Run preload list; mutating either to carry one site byte fails with ''which the page set does not list''; the pre-repair table shape fails with the original two problems; npm test 5941 passed.'
    check: C-229
---

# I-214: Public build check fails on the Hyades branch (components page set)

## Summary

`npm run check:public-build` (a release gate, `docs/agents/build.md`) fails on branch `o103-hyades-renderer-spike`. The `components.html` page set in `packages/astraeus-site/tools/validate/load-budget.mjs` does not list chunks the public build now splits out:

- `assets/api-*.js imports assets/jsx-runtime-*.js, which the page set does not list`
- `assets/api-*.js imports assets/address-*.js, which the page set does not list`

The cause is T-470's engine change: the dynamic `import()` of `FixedPointsView` makes rolldown re-split the shared engine chunks (T-470 recorded the same effect on the first download). The components page's engine share changed shape (main: 12 files, engine 599,150 B raw; branch: 12 files, engine 526,385 B raw plus unlisted chunks).

T-474 and T-475 recorded that the failure also happens on main. That is not so: main passes.

## Evidence

- Branch HEAD 0fb3166d: `docs/evidence/public-build-20261204T104638Z` (FAILED, `loadBudget.ok: false`, problems on `components.html` only); a clean detached worktree of 0fb3166d with linked dependencies also fails.
- main f53f8577, same worktree setup: passes (`public-build-assets | passed`).
- Bisection: 02bd654e (T-469) passes; 59aa6cbd (T-470, `addFixedPoints` layer) fails.
- The synthetic-leak, licence and other page checks pass on the branch: Hyades data is not in the public build.
- Possible reason for the earlier "fails on main" result: a worktree whose whole `node_modules` is a symlink to the main checkout's resolves the workspace links (`../packages/*`) to the branch's packages.

## Proof Needed

`npm run check:public-build` passes on the branch, with the components page set matching the files a browser fetches (or an engine chunking that leaves the page set's files unchanged), and the load-budget limits unchanged unless the owner decides otherwise. If the owner chooses not to adopt the layer, closing the branch unmerged resolves this Issue as well (record that as an owner decision).
