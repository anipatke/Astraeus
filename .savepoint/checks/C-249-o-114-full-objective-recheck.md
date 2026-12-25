---
id: C-249
scope: {kind: objective, id: O-114}
result: CLEAR
checked_by: {role: checker, session: check-o114-20261225}
executed_session: plan-g038-20261225
checked_at: '2026-12-25T06:33:09Z'
health_snapshot: 'sha256:86a664a15954556b67ea4c135701f1d7c413a1afcdb4f393eb9b45aa250c57f0'
reviewed:
  base_commit: ed441d28
  files: [package.json, package-lock.json, examples/hello-scene/package.json, examples/hello-react/package.json, examples/hello-planets/package.json, examples/hello-sky/package.json, packages/astraeus/src/api/switches.ts, packages/astraeus/CHANGELOG.md, docs/evidence/o114-tappable-points/fps.mjs.txt]
  dependencies: [vite@8.3.7, rolldown@1.2.19, postcss@8.5.35, source-map-js@1.3.0]
issues: []
supersedes: C-248
---

# C-249: O-114 Full Objective re-check (fast tappable points; 0.15.2)

Run by the session that wrote C-248, which did not plan, build or repair O-114. C-248's scope lock is reused unchanged. The change is still uncommitted on branch o114-tappable-stars over ed441d28.

**Result: CLEAR.** The one Issue, I-231, is repaired and proven. All gates pass on the updated tree and the health verdict no longer blocks.

## Closure map

| Issue | State | Evidence |
|---|---|---|
| I-231 Vite 8.3.5 critical advisory | **closed, verified** | Each part of its Proof Needed is met: Vite 8.3.7 in the root, the lock and the four examples (and installed in all five); gates green below; official snapshot with "dependency_vulnerabilities: no finding" and "Code Health does not block clearance" |

## Admission ledger

| Item | Prior Issue or claim | Frozen cell | Result |
|---|---|---|---|
| Vite update and health verdict | I-231 | Release gate: Code Health | pass |
| Gates on the new build tool | I-231 Proof Needed | Release gates: `quality_gates`, `check:pack`, browser run | pass |
| `switches.ts` comment, CHANGELOG sizes | C-248 observations | SC5: docs and measured numbers | pass |
| Evidence script renamed | C-248 observation | File reality | pass |
| Engine source otherwise unchanged | C-248's outcome proof | All behaviour cells | pass: carried |

## What changed since C-248

- **Engine source:** compared file by file with the copy C-248 tested. The only difference is one comment line in `api/switches.ts`, and it is true to the code. The tests, README and size limit are identical. C-248's behaviour comparison and speed measurements therefore carry over and were not re-run.
- **`package.json` and the four examples:** one line each, `vite` 8.3.5 to 8.3.7.
- **`package-lock.json`:**
  - Moved: vite 8.3.7, rolldown and its platform builds 1.2.19, `@rolldown/pluginutils` 1.1.2, `@oxc-project/types` 0.156.0, postcss 8.5.35, source-map-js 1.3.0.
  - Added: 7 packages that come with rolldown's optional WebAssembly build. Nothing was removed.
  - All 28 changed or added entries carry the checksum the npm registry gives. The `libc` fields equal those at ed441d28. `npm ci --dry-run` accepts the lock.
  - Nothing here is a dependency of the published engine.
- **CHANGELOG:** 1,868,324 / 537,252 is what `check:pack` measured here. The +942 / +380, and the 96 / 31 put down to Vite, follow from C-248's figures (1,867,382 / 536,872 old; 1,868,228 / 537,221 new on 8.3.5).
- **`fps.mjs.txt`:** exists, is no longer git-ignored, and T-530 cites the new name.

## Full Check Progress Checklist

- [x] Establish Scope
- [x] Freeze The Check Scope (C-248's lock)
- [x] Turn Acceptance Into Invariants
- [x] Build The Mandatory Coverage Matrix (C-248's; behaviour cells carried, gate cells re-run)
- [x] Finite External-Boundary Matrix (not applicable, as C-248)
- [x] Workflow And Side-Effect Check Lock (not applicable, as C-248)
- [x] Matrix Completion Lock
- [x] Parallel Planning Advice (not a feature of this scope)
- [x] Perform The Adversarial Pass (lock review above)
- [x] Re-check After Remediation
- [x] Verify File Reality
- [x] Verify Evidence And Gates
- [x] Collect Code Health Evidence
- [x] Complete The Issues Pass
- [x] Summarize Materiality
- [x] Review Code Style

## Gates (2026-12-25, 06:25 to 06:33Z)

| Gate | Result |
|---|---|
| `git diff --check ed441d28` | clean |
| `npm run lint` | pass (12 s) |
| `npm run typecheck` | pass (13 s) |
| `npm run build` | pass (7 s) |
| `npm test` (junit) | pass first time: 414 files, 6,393 passed, 2 skipped, 0 failed (46 s) |
| `npm run check:pack` | pass (23 s): 1,868,324 B raw, 537,252 B gzip against 1,868,600 / 537,700 |
| `npm run check:public-build` | pass (4 s); `docs/evidence/public-build-20261225T062731Z` |
| `npm run check:node-consumer` | pass (7 s) |
| `npm run check:react-consumer` | pass (6 s): React 19.3.1, three 0.187.0 |
| `npm run check:engine-alone` | pass (40.1 s, limit 40 s; a lock check was running beside it). Run because a `package.json` changed (build.md) |
| `npm run check:browser -- --tier quick --step look-out --step group-labels --step two-viewers --step views` | pass: 11 steps, all exit 0, 0 error lines, 216 s (limit 341 s); `docs/evidence/browser-quick-20261225T062846Z` |
| `savepoint health check O-114` | "Code Health does not block clearance". Complexity, duplication and vulnerabilities: no finding. Tests and coverage are reported stale, a collection note |

Browser choice: `examples/` is on the policy's Packaging list, so `--skip-examples` was left out and the four packed examples ran, each built with Vite 8.3.7. The earlier run could not be reused because the build tool changed. This run had the machine to itself.

## Outcome coverage

| # | Class | Evidence |
|---|---|---|
| Outcomes 1 to 3, SC1 to SC4 | Proven | C-248's evidence, engine code unchanged; fresh suite and browser run |
| SC5 | Proven | Owner-approved limit holds with 276 B raw and 448 B gzip to spare; docs and CHANGELOG right; this Check |

## Prior owner decisions

O-114 and its Tasks hold no structured acceptance or exception, so no `carried_forward` entry is due. The owner's choices on the Labels switch, the size limit and "Update it and re-check (Recommended)" stand.

## Issues and materiality

None opened. No materiality actions are required.

## Not verified

- No real phone, and no re-measure of 0.15.1 with 389 tappable points (as C-248).
- The `lifecycle.test.ts` failure T-530 reports has not recurred in two full runs here; its cause is still unknown.
- The advisory was not attacked, before or after. The fix rests on the installed version and the advisory's fixed-in version.

## Observations (non-blocking)

- Raw size has 276 B to spare. The limit's own note puts the publish runner about 190 B higher, so about 86 B would be left there.
- `semver` 7.8.5 and 6.3.1 keep a moderate advisory, left alone on purpose. It does not block.
- One object list can stay in memory after a viewer with `shownDuring` objects goes (C-248), left alone on purpose.
- `npm ls --all` exits 1 over the TypeScript version typescript-eslint asks for. That mismatch is the deliberate override described in build.md.

## Owner steps still open

- T-530 and T-531 each need a Task Check or a recorded owner waiver (TEST-04), then the owner closes them and O-114.
- Publishing 0.15.2 needs the owner's separate go.

## Code Style Review

- [x] STYLE-01 **One job per file**
- [x] STYLE-02 **One job per function**
- [x] STYLE-03 **Test branches**
- [x] STYLE-04 **Types document intent**
- [x] STYLE-05 **Build only what is needed**
- [x] STYLE-06 **Handle errors at boundaries**
- [x] STYLE-07 **One source of truth**
- [x] STYLE-08 **Comments explain why**
- [x] STYLE-09 **Content lives in data**
- [x] STYLE-10 **Small diffs**
