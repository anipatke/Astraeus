---
id: C-243
scope: {kind: objective, id: O-111}
result: CLEAR
checked_by: {role: checker, session: recheck-o111-i225-20261206}
executed_session: repair-i225-20261206
checked_at: '2026-12-06T05:09:06Z'
reviewed:
  base_commit: 0f7eb5a0
  head_commit: fe655e92
  files: [packages/astraeus/CHANGELOG.md, docs/release-notes-0.14.6.md]
  dependencies: []
issues: []
supersedes: C-242
---

# C-243: O-111 recheck after the I-225 size-line correction

This session (recheck-o111-i225-20261206) is fresh. It did not plan, build, repair or coordinate any O-111 work, and it did not write C-239 to C-242. It re-checks C-242, which was NEEDS WORK only on I-225, under C-242's frozen scope and matrix.

**Result: CLEAR.** The two 0.14.6 size lines now state what `npm run measure:example` prints, with the deltas recomputed. The correction is metadata-only, so C-242's full-gate and browser results are reused under `docs/agents/verification.md` (metadata-only reuse rule). I-225 and I-224 close as `verified`.

## Scope Of The Repair (metadata-only proof)

The I-225 repair is commit `fe655e92` ("O-111: C-242 NEEDS WORK (I-225 size line); I-225 repair: 0.14.6 notes state 1,862,145 raw"), the child of C-242's head `0f7eb5a0`. It landed while this session was starting. The session first read the same edits as uncommitted working-tree changes, then re-read the commit. `git diff 0f7eb5a0 fe655e92 --stat` lists 22 files:

- `packages/astraeus/CHANGELOG.md`: 1 line (line 9)
- `docs/release-notes-0.14.6.md`: 1 line (line 7)
- records: C-242, its health snapshot `8dc989fe…`, I-224 (C-242's history entry) and I-225
- C-242's full-tier browser evidence: `docs/evidence/browser-20261206T045758Z/` (17 result files)

A path-limited diff over `packages` (excluding `*.md`), `scripts`, `tools`, `examples`, `package.json`, `package-lock.json` and `.savepoint/config.yml` is empty. So code, tests, fixtures, dependencies and gate definitions are unchanged since C-242's gate run. The working tree beyond HEAD holds only this Check's record edits, untracked evidence folders and `docs/research/`. The coordinator mentioned a leftover `packages/astraeus/tsconfig.build.tmp.json`. It is not in the tree at this check (`ls` finds no such file), and it is not part of the repair. `git diff --check` is clean.

Both changed lines differ only in two numbers: `1,862,137` → `1,862,145` raw and `-23 raw` → `-15 raw`. The gzip figure (534,580), the 0.14.5 baseline (1,862,160 / 534,440), `+140 gzip` and the limits (1,862,500 / 535,000) are unchanged.

## I-225 Proof Needed

1. **Both lines state the measured size.** `npm run measure:example`, run once in this session (05:08:36-05:08:40Z, on a tree whose content equals fe655e92's for every tracked file), printed `first-open total 1862145 534580`. `CHANGELOG.md:9` and `release-notes-0.14.6.md:7` both say "1,862,145 bytes raw, 534,580 bytes gzip". They match.
2. **Deltas recomputed.** 1,862,145 − 1,862,160 = −15 raw, and 534,580 − 534,440 = +140 gzip. Both lines say "(-15 raw, +140 gzip)". They match.
3. **Metadata-only reuse** is shown above.

## Reused Evidence (from C-242, not re-run)

All of these come from C-242 at HEAD 0f7eb5a0, on Node 22.22.2, session recheck-o111-i224-20261206:

| Gate | Time (UTC) | Result |
|---|---|---|
| `npm run lint` / `typecheck` / `build` | 04:49:16-04:49:46 | pass |
| `npm run test:full` | 04:49:46-04:50:57 | 399 files, 6154 passed, 2 skipped |
| `check:engine-alone`, `check:pack`, `check:node-consumer`, `check:react-consumer`, `check:three-newest` | 04:50:57-04:53:06 | pass; pack 1,862,145 / 534,580 |
| packed examples ×3 (`check:browser --step hello-scene/hello-react/hello-planets/hello-sky`) | 04:55:06-04:57:58 | exit 0; `docs/evidence/browser-steps-20261206T045506Z`, `…T045607Z`, `…T045701Z` |
| `npm run check:browser` (full tier) | 04:57:58-05:03:58 | 15/15 exit 0, 359 s; `docs/evidence/browser-20261206T045758Z` |
| `savepoint health check O-111` | 05:04:08 | `sha256:8dc989fe…290669d`, does not block clearance |
| I-224 red-first, mutation and StrictMode browser probe | 04:53-05:05:54 | Proof met (C-242, I-224 Proof Needed) |

The evidence folders listed above exist on disk. This session ran no new health snapshot, because the code did not change. C-242's snapshot remains the official snapshot for this code.

## Closure Map Of Prior Issues

| Issue | State after this run |
|---|---|
| I-225 | `verified` (proof above) |
| I-224 | `verified`. C-242 met its proof. `sceneFrame.ts`, `AstraeusScene.tsx` and the clock-hold tests are unchanged since then (diff above), so the proof stands without re-proving, as C-242 stated |

## Observations (non-blocking)

- The I-225 repair has no `repair_attempted` entry in the Issue's history. The evidence here does not depend on one.
- `fe655e92` contains the two corrected lines. The release must be cut from it or from a later commit with the same code.

## Closure Notes

CLEAR. Every Issue linked to the O-111 Checks is now resolved. T-510 declares `owner_validation.required`, so the owner's acceptance and `status: done` are still the owner's decisions. After that, O-111 may close. No owner acceptance or exception exists on O-111 to carry forward.

## Code Style Review

No code changed since C-242. Its STYLE-01 to STYLE-10 review stands.
