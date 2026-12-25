---
id: C-248
scope: {kind: objective, id: O-114}
result: NEEDS WORK
checked_by: {role: checker, session: check-o114-20261225}
executed_session: plan-g038-20261225
checked_at: '2026-12-25T06:22:47Z'
health_snapshot: 'sha256:60ba3ec1822709518d8f9bd90866cb19d16545308bb33f92b06524e84a3672d5'
reviewed:
  base_commit: ed441d28
  files: [packages/astraeus/src/app/SceneLabels.ts, packages/astraeus/src/app/keepLast.ts, packages/astraeus/src/app/viewHiding.ts, packages/astraeus/src/app/sceneFrame.ts, packages/astraeus/src/app/displaySwitches.ts, packages/astraeus/src/app/App.tsx, packages/astraeus/src/app/AstraeusScene.tsx, packages/astraeus/src/app/DeveloperSettings.tsx, packages/astraeus/src/api/fixedPoints.ts, packages/astraeus/tests/hiddenLabelCost.test.ts, packages/astraeus/tests/displaySwitches.test.ts, packages/astraeus/tests/appScreenDom.test.ts, packages/astraeus/tests/cameraChoices.test.ts, packages/astraeus-site/tests/publicBuild.test.ts, packages/astraeus-site/tools/validate/engine-budget.mjs, packages/astraeus/README.md, packages/astraeus/CHANGELOG.md, docs/architecture/viewer-interface.md, .savepoint/Design.md]
  dependencies: []
issues: [I-231]
supersedes: null
---

# C-248: O-114 Full Objective Check (fast tappable points; 0.15.2)

This session (check-o114-20261225) is fresh: it did not plan or build O-114. The change is uncommitted on branch o114-tappable-stars over ed441d28.

**Result: NEEDS WORK, for one reason outside the change.** The code of T-530 and T-531 has no defect found, every configured gate and the browser run pass, and both outcomes are proven. The official Code Health snapshot says "blocks clearance" because Vite 8.3.5, a development tool this Objective did not touch, has a critical advisory published 2026-12-16 (I-231). A blocking health verdict prevents `CLEAR` (check-full.md, Collect Code Health Evidence, step 4); C-228 and I-215 are the precedent.

## Full Check Progress Checklist

- [x] Establish Scope
- [x] Freeze The Check Scope
- [x] Turn Acceptance Into Invariants
- [x] Build The Mandatory Coverage Matrix
- [x] Finite External-Boundary Matrix (not applicable: the change calls no server, subprocess or provider)
- [x] Workflow And Side-Effect Check Lock (not applicable: no persistence, external write or multi-step command)
- [x] Matrix Completion Lock
- [x] Parallel Planning Advice (not a feature of this scope)
- [x] Perform The Adversarial Pass
- [x] Re-check After Remediation (first Check of O-114: none)
- [x] Verify File Reality
- [x] Verify Evidence And Gates
- [x] Collect Code Health Evidence
- [x] Complete The Issues Pass
- [x] Summarize Materiality
- [x] Review Code Style

## Scope lock

1. O-114 outcomes 1 to 3 and success conditions 1 to 5; guardrails ARCH-02, ARCH-03, API-01, API-03, API-07, TEST-01 to TEST-04; `quality_gates`, `check:pack`, one browser run, Code Health.
2. The files in `reviewed`. Entry points: `SceneLabelLayer`, `hiddenOf`, `shownUnderView`, `hiddenWithShownSpans`, `hiddenWithLookOut`, `labelsOn`, the Labels switch (bar, panel, `setSwitch`), `setSwitches`, `?labels=`, the Developer drawer.
3. Relied on: `aidStage.ts` (`withAidLabels`), `hostLabels.ts`, `hiddenByView`, `pickCandidatesOf`.
4. Axes and cells: the matrix below.
5. An Issue needs a wrong label, tap, switch state or repeated per-frame cost on a supported path, or a failed release gate.

Owner decisions taken as settled: the switch leaves out unnamed selectable points; the engine limit is 1,868,600 raw / 537,700 gzip.

## Coverage matrix

Old means ed441d28. The two random comparisons were run in a scratch clone holding both sources.

| Row | Cells | Result |
|---|---|---|
| Label layout, old against new | 250 random scenes x 25 frames, with and without a ResizeObserver: names starting on, off and unset, hidden set replaced or absent, no place, out of reach, overlap, priority, selection, sky figures and outlines (opacity, colour look, switches), host labels, covered groups, live colour, hover, camera moves | Pass: the same labels shown, at the same place, with the same style and tap rectangles, in every frame |
| The same with ring labels | as above, with ring labels switched among objects | Differs in one case only: old measured a ring label while it was hidden and kept a size of 0 x 0; new measures it shown and gets the true size. With that one line changed in old, all frames agree. An improvement, not a defect |
| Hidden sets, object lists and aid labels, old against new | 400 random runs x 40 frames over three viewers taking turns, some sharing one scene's objects: spans, `partOf` chains, look-out body changes, view changes, absent sets, absent time, aid labels off | Pass: equal in every frame |
| Inputs edited in place | every reader and writer of `hiddenLabels`, `viewHidden` and `labelObjects` in `packages/*/src` | Pass: all are replaced. The Developer drawer, the one place that edited in place, now builds a new set |
| Consumers of kept answers | `HostLabelPlacer.hide`, `pickCandidatesOf`, `withAidLabels`, story markers, `App` camera checks | Pass: none edits what it is given |
| Two viewers | answers keyed by each viewer's own set, inputs compared on each ask | Pass: random comparison above, `two-viewers` browser step |
| Labels switch | on, off, off with a hand-named point, scene with nothing to name, host labels, anchor labels | Pass: code read, `displaySwitches.test.ts`, real browser |
| Starting state | switch absent, on, off; with `?labels=` on and off | Pass: `appScreenDom.test.ts`. `hiddenLabelsFrom` takes any id the address names, so `earth:off` still works with the shorter starting list |
| Demo pages in a real browser, old build against new | 11 pages at 1280x720 and 390x844 | Pass: 22 of 22 show the same names in the same colours, none more than 1.4 px apart; no page errors. The clock was not frozen, so moving pages differ slightly by time |

## Outcome coverage

| # | Criterion | Class | Evidence |
|---|---|---|---|
| Outcome 1, SC1 | Hidden names cost no page write per frame; a name that starts off has no element until it may show | Proven | `hiddenLabelCost.test.ts`: 9 pass on the change; on old source 6 fail and 3 pass, as the Task states. Real browser, app copy with 8,714 points: 23 elements made against 8,742 |
| Outcome 2, SC2 | Sets and lists kept until an input changes, spans and look-out included | Proven | The same file; the random comparison |
| Outcome 3, SC3 | The switch and its starting state leave out unnamed points; bodies and groups still switch on; off hides everything | Proven | `displaySwitches.test.ts`, `appScreenDom.test.ts`. App copy: switch off 0 shown, on 1 shown ("stars"), off 0, on 1 |
| SC4 | Measured before and after with all 8,714 points | Proven | Rebuilt here from old and new engine output, 5 s slider move, 800x500, headless Chromium 1217: full speed 8 before, 59 after; slowed 4x 2 before, 53 after; Labels on, slowed 4x, 51. The Task's figures (9 and 58; 2 and 53 to 54; 54) hold. The health check may have overlapped part of this measurement |
| SC5 | Limit raised by the owner with measured numbers; CHANGELOG and docs updated; Check CLEAR | Partly met | Limit, docs and CHANGELOG are right. `CLEAR` is withheld for I-231 |

## Gates (2026-12-25, working tree over ed441d28)

| Gate | Result |
|---|---|
| `git diff --check ed441d28` | clean (tracked files) |
| `npm run lint` | pass (10 s) |
| `npm run typecheck` | pass (11 s) |
| `npm run build` | pass (4 s) |
| `npm test` (junit) | pass first time: 414 files, 6,393 passed, 2 skipped, 0 failed (45 s). The `lifecycle.test.ts` failure the Task reports did not recur in this one run |
| `npm run check:pack` | pass (25 s): engine 1,868,111 B raw, 536,981 B gzip against 1,868,600 / 537,700 |
| `npm run check:browser -- --tier quick --step look-out --step group-labels --step two-viewers --step views --skip-examples` | pass: 7 steps, all exit 0, 0 error lines, 159 s (limit 341 s). `docs/evidence/browser-quick-20261225T061129Z` |
| `savepoint health check O-114` | snapshot in the frontmatter, **"Code Health blocks clearance"**: 1 critical dependency advisory (I-231). Complexity and duplication: no finding. Tests and coverage are reported stale, a collection note |

Lint, typecheck and build ran side by side, then the tests, then `check:pack`; light reading and scratch work went on beside those. The browser run had the machine to itself. Browser steps: `SceneLabels.ts` calls for `group-labels` and `AstraeusScene.tsx` for `two-viewers`; `look-out` and `views` were added because the look-out and view hidden sets changed though their files are not on the policy's lists. No public export, lock, packaging or example path changed, so `--skip-examples`.

Size claim: in a scratch clone, new measures 1,868,228 / 537,221 and old 1,867,382 / 536,872, exactly the CHANGELOG's figures and its +846 / +349. The main checkout gives about 0.1 kB less raw for the same source.

## Issues and materiality

| Issue | Likelihood | Impact | Materiality | Recommendation |
|---|---|---|---|---|
| I-231 Vite 8.3.5 critical advisory (pre-existing, not from O-114) | Low: only a dev server opened to the network, here `preview:owner -- --lan` | High: code could run on the owner's computer | Medium | Owner chooses: a narrow Vite update to 8.3.7 or later and a re-check, or an explicit `accepted` resolution |

- Violated gate: Code Health blocker (check-full.md, Collect Code Health Evidence, step 4). Lines: `package.json:57`, `examples/*/package.json:16`, `tools/owner-preview.mjs:16` and `:43`.
- Not tried: an attack on a running server.

## Not verified

- No real phone. No frame-rate figure for 0.15.1 with 389 tappable points was re-measured.
- The Task's `lifecycle.test.ts` failure was not reproduced or explained; one clean run does not prove it harmless.

## Observations (non-blocking)

- `keepLast.ts` answers live for the page. `viewHiding.ts` keys some on the shared `NOTHING` set, so after a viewer with `shownDuring` objects is taken down, its last object list stays in memory until another viewer asks. Read from the code, not measured; at most one list, and no wrong answer.
- `docs/evidence/o114-tappable-points/fps.mjs`, named in T-530, is git-ignored (`.gitignore:11`), so it will not be in the commit.
- The `setSwitches` comment (`api/switches.ts:11`) describes `labels` without the new exception. `FixedPointInput.showLabel`, the README and the CHANGELOG do state it.
- `semver` 7.8.5 and 6.3.1 have a moderate advisory (in I-231); it does not block.

## Owner steps still open

- Decide I-231.
- T-530 and T-531 have no Task Check. Before they close, each needs one or a recorded owner waiver (TEST-04). Neither needs owner validation.
- Publishing 0.15.2 needs the owner's separate go.

## Code Style Review

- [x] STYLE-01 **One job per file**
- [x] STYLE-02 **One job per function**
- [x] STYLE-03 **Test branches**
- [x] STYLE-04 **Types document intent** (`hiddenLabels` is now a `ReadonlySet`)
- [x] STYLE-05 **Build only what is needed**
- [x] STYLE-06 **Handle errors at boundaries** (no new boundary)
- [x] STYLE-07 **One source of truth** (one `keepLast` helper, one `unnamedPointIds` rule)
- [x] STYLE-08 **Comments explain why**
- [x] STYLE-09 **Content lives in data**
- [x] STYLE-10 **Small diffs**
