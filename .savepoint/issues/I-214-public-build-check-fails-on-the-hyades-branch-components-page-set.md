---
id: I-214
title: Public build check fails on the Hyades branch (components page set)
type: defect
status: open
source:
  kind: check
  check: C-228
  actor: {role: checker, session: check-o103-20261204}
  at: '2026-12-04T10:55:00Z'
tasks: [T-470]
checks: [C-228]
guardrail_ids: []
severity: medium
history:
  - at: '2026-12-04T10:55:00Z'
    actor: {role: checker, session: check-o103-20261204}
    kind: observed
    note: 'Branch o103-hyades-renderer-spike fails npm run check:public-build; main passes in an identical worktree; first bad commit 59aa6cbd (T-470).'
    check: C-228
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
