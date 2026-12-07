---
id: C-247
scope: {kind: objective, id: O-113}
result: CLEAR
checked_by: {role: checker, session: check-o113-r2-20261207}
executed_session: orchestrate-o113-20261207
checked_at: '2026-12-07T10:59:00Z'
health_snapshot: 'sha256:39e14ae5ab05fe36969884b2ce77fc8208ff08450aeb85fab338317b8db6ccb3'
reviewed:
  base_commit: 74f8733e
  head_commit: c62c9d45
  files: [packages/astraeus/src/app/SceneLabels.ts, packages/astraeus/src/app/ringAnchor.ts, packages/astraeus/tests/ringLabelCompeting.test.ts, tools/check-shelf-split.mjs, packages/astraeus-site/tools/validate/engine-budget.mjs, packages/astraeus-site/tests/publicBuild.test.ts, packages/astraeus/README.md, packages/astraeus/CHANGELOG.md, docs/architecture/scale-aids.md, docs/agents/build.md, .savepoint/Design.md]
  dependencies: []
issues: []
supersedes: C-246
---

# C-247: O-113 Full Objective re-check (aid labels, bar options, bar buttons; 0.15.1)

This session (check-o113-r2-20261207) is fresh. It did not plan, build, repair or coordinate any O-113 work. It re-checks under C-246's frozen scope lock. Under the owner's rule (2026-12-07, "this is meant to be a code review") it is lean: a code review of the repair diff `git diff 74f8733e..HEAD` (repair f748ba8a and the owner-approved size raise c62c9d45), the gates, one policy browser run, and one time-boxed I-230 probe.

**Result: CLEAR.** Both Issues are repaired and proven. Every gate passes. Desktop label placement still matches 0.15.0 to the pixel. At 375x667 every pose where 0.15.0's label ran off screen now shows it inside the view and clear of the focused set's label.

## Closure map of prior Issues

| Issue | State | Evidence |
|---|---|---|
| I-229 (check:shelf-split fails: barButton has no marker) | **closed, verified** | The rule was changed, not just this case. The `MARKERS` comment now covers a part with no view of its own: its marker is a string literal that only its factory holds. `barButton: "BarButtonControl.setLabel"` was added. The unmarked-folder guard (`MARKERS` versus the `src/shelf` folders) is unchanged, so a new folder still fails until someone gives it a marker. Results: `npm run check:shelf-split` exit 0. Self-proof `--import filterChips,explainer --allow filterChips` exits 1 (FAIL explainer). `--import filterChips,barButton --allow filterChips` exits 1 (FAIL barButton, marker found), so the marker is live and the default pass is not vacuous. |
| I-230 (ring label hidden by the focused set's label) | **closed, verified** | Rule: the placement loop tries `first` and then `more()`, the ring's other fitting points with the nearest to the centre first, using the same padding and reappear margin. It hides only when no fitting ring point is clear. The new `tests/ringLabelCompeting.test.ts` covers both sizes: shown and clear, hidden when every point is covered, and the frame after a hidden frame (gap >= padding + margin). The fresh suite passes. Real browser, below: the 5 poses that C-246 found hidden are now shown. All 12 phone poses where 0.15.0 ran off screen are inside the view and at least 7 px clear of the set label (padding 6). Desktop 24/24 matches. |

## Full Check Progress Checklist

- [x] Establish Scope
- [x] Freeze The Check Scope (C-246's lock reused unchanged)
- [x] Turn Acceptance Into Invariants
- [x] Build The Mandatory Coverage Matrix (C-246 cells, re-run where the repair touches them)
- [x] Finite External-Boundary Matrix (probe vite servers :5646 HEAD and :5645 0.15.0 source tree, both started fresh and stopped after; no network cells)
- [x] Workflow And Side-Effect Check Lock (unchanged from C-246; the repair does not touch the bar or barButton flow)
- [x] Matrix Completion Lock
- [x] Parallel Planning Advice (not a feature of this scope)
- [x] Perform The Adversarial Pass (code review below)
- [x] Re-check After Remediation
- [x] Verify File Reality
- [x] Verify Evidence And Gates
- [x] Collect Code Health Evidence
- [x] Complete The Issues Pass
- [x] Summarize Materiality
- [x] Review Code Style

## Admission ledger (re-check)

| Item | Prior Issue / claim | Frozen cell | Allowed result |
|---|---|---|---|
| shelf-split default and self-proof | I-229 | Required gate `check:shelf-split` (scope lock 1) | pass and self-proof fail, or Issue |
| new-folder guard still fails | I-229 Proof Needed | the same gate | code review |
| phone ring label with the focused set's label | I-230 | Outcome 1, axis "view size x label alone vs competing label" at 375x667 | shown inside the view and clear, or Issue |
| desktop unchanged | I-230 Proof Needed, Outcome 1 | 1280x720 versus 0.15.0 | identical, or Issue |
| reappear-margin frame | I-230 Proof Needed | the same axis | unit test |
| docs wording | I-230 | SC6 / docs claim | true to the code |
| size limit raise | owner "Raise to 1,867,600 / 537,000 (Recommended)" | release gate `check:pack` | pass |

## Code review of the repair (`git diff 74f8733e..HEAD`)

- `SceneLabels.ts`: `#onRing` returns `{ first, more? }`. `first` is the same point as before: the own point while it fits, else the nearest-centre fitting point. That leaves `#local` where the distance test reads it, as before. `more` is lazy and only projects when the first point's three places are all taken. The placement loop is a labelled `for…of` over a generator. Non-ring labels have no `more`, so their placement is byte-for-byte the same path. `more()` mutates `#local` during placement, but nothing reads `#local` after the candidate pass, so this is safe.
- `ringAnchor.ts`: `fittingAngles` sorts by distance. `Array.prototype.sort` is stable, so ties stay in angle order. `nearestFittingAngle` is kept as `[0] ?? null`.
- `check-shelf-split.mjs`: the marker plus a `calls.barButton` entry, so `--import barButton` works. The guard code is untouched.
- Size: `ENGINE_LIMIT` is 1,867,600 / 537,000 in `engine-budget.mjs` and pinned in `publicBuild.test.ts`, with history kept, matching the owner's words. The measured engine is 1,867,222 / 536,622, which leaves 378 B raw and 378 B gzip. The publish runner has run about 190 raw / 256 gzip worse, so that leaves about 188 / 122 B on the runner.
- Docs: README, CHANGELOG 0.15.1, scale-aids.md, Design.md and build.md now describe the new rule ("hides only when no ring point on screen is clear"), and that is true to the code.
- No existing test's setup was changed. Only the new test file and the size pin moved, and the pin is the owner-approved raise.

### Behaviour change: a label whose own point fits but is blocked

A ring label whose own point fits the view, but whose three places beside that point are all taken, now moves to a clear ring point instead of hiding. Judged against Outcome 1 ("stands at its fixed ring point while that point is on screen ... Desktop opening views unchanged"):

- It is consistent. Whenever a place at the own point is clear, the label still stands there, because the own point's places are tried first and unchanged. The change affects only a label that was previously hidden by an overlap, and the Outcome's intent is "aid labels stay on screen".
- Desktop opening views are unchanged: in the probe, 24/24 desktop poses match 0.15.0 to the pixel.
- What the owner may notice: in a crowded view, a ring label that used to vanish may now show at another point on its ring, away from its usual spot. That is a matter of looks to judge on the preview, not a breach of an acceptance rule.

## Gates (2026-12-07, HEAD c62c9d45; logs in scratchpad `recheck-o113/`)

| Gate | Result |
|---|---|
| `git diff --check 74f8733e..HEAD` | clean |
| `npm run lint` | pass (14 s) |
| `npm run typecheck` | pass (9 s) |
| `npm run build` | pass (3 s) |
| `npm test` (junit) | pass, 6377 passed, 2 skipped, 0 failures (54 s) |
| `npm run check:pack` | pass; engine 1,867,222 raw / 536,622 gzip against 1,867,600 / 537,000 (20 s) |
| `npm run check:shelf-split` | pass (exit 0) |
| self-proof `--no-build --import filterChips,explainer --allow filterChips` | exit 1 as designed (FAIL explainer) |
| live-marker proof `--no-build --import filterChips,barButton --allow filterChips` | exit 1 as designed (FAIL barButton) |
| `npm run check:public-build` | pass; evidence `docs/evidence/public-build-20261207T104914Z` |
| Browser, `npm run check:browser -- --tier quick --step look-out --step group-labels --skip-examples` | pass, 5 steps all exit 0 with 0 error lines (smoke 42 s, smoke-public-showers 3 s, planets-phone 8 s, look-out 70 s, group-labels 7 s), total 134 s (limit 296 s); `docs/evidence/browser-quick-20261207T104938Z`. Step choice: the repair touches `SceneLabels.ts` (group-labels) and no layout, packaging, examples or public API path, so `--skip-examples`; look-out is included as the coordinator asked. |
| `savepoint health check O-113` | snapshot `sha256:39e14ae5…6ccb3` (created), "Code Health does not block clearance"; complexity, duplication and vulnerabilities report no finding; tests and coverage are reported stale (coverage refreshes only at release `test:full`). Observation only. |

C-246's `check:node-consumer` and the API-surface lock are not re-run: the repair does not touch exports, a `package.json` or the lock.

## I-230 real-browser probe (time-boxed, 10:52-10:57Z)

This re-uses C-246's probe page (scratchpad `check-o113/probe/src/main.ts`: an 80-point set "grp" focused and selected, a `boundarySphere` "Edge" of 9 pc, the camera 40 pc away) and its two servers: HEAD on :5646 and a 0.15.0 source tree (de1212dc) on :5645. The script is `recheck-o113/probe2.mjs`, which adds the set label's box and the gap to it. Poses: azimuth 0-330 in steps of 30, at elevations 10 and 60. Neither side logged a console error.

- **375x667**: there are 12 poses where 0.15.0's label ran off screen (az0/10, 0/60, 30/10, 30/60, 60/10, 60/60, 210/10, 240/10, 300/10, 300/60, 330/10, 330/60). This includes the 9 that C-246 counted and the 5 it found hidden on the old HEAD. In every one of them, HEAD now shows the ring label inside the view and clear of the set label "grp" at [196,250]x[320,347], with gaps of 7-133 px. The previously hidden poses: 0/10 at 13 px, 0/60 at 107 px, 30/10 at 16 px, 300/10 at 23 px, 330/10 at 11 px. The other 12 poses are inside the view on both versions. All 24 phone poses are shown.
- **1280x720**: in 24/24 poses the label box is identical to 0.15.0 (0 px difference). The transform strings differ by at most 0.002 px in 5 poses, which is camera-settle float noise.

## Outcome coverage (re-check)

| # | Criterion | Class | Evidence |
|---|---|---|---|
| 1 | Ring label stays on screen; desktop unchanged | Proven | Probe above; `ringLabelCompeting.test.ts`; existing `ringLabelAnchor.test.ts` unchanged and green |
| 2-5 | Menu pop-ups, helpers, `bar.hide`, `barButton` | Proven (as C-246; unaffected by the repair) | The repair diff does not touch these paths; the suite is green; the browser run is green |
| SC1 | Table test of the label rule | Proven | `ringLabelAnchor.test.ts` (single label) plus `ringLabelCompeting.test.ts` (competing selected label, both sizes, hidden case, reappear frame) |
| SC6 | Lock, CHANGELOG, README, Full Check CLEAR | Proven for this Check; publish and npm re-verify follow (T-529) | Wording point below for the owner |

## Prior owner decisions

The O-113 Tasks carry no structured `exception` and no recorded `owner_validation` acceptance, so no `carried_forward` entries are due. The T-525..T-528 `check_waiver`s and the owner's size raise are unchanged by the repair and still stand.

## Issues

None. No materiality actions are required.

## Owner validation still needed

- T-525, T-526, T-528 and T-529 have `owner_validation.required`. The owner judges on the preview, including whether the relocated ring label looks right in crowded views.
- Release-notes wording, carried from C-246: the Objective asks for "Breaking changes in 0.15.1: None", but the CHANGELOG lists the type widenings with "Migration: none" (required by `releaseBreaks.test.ts`). Confirm before publishing.
- Size: about 188 B raw / 122 B gzip of margin is left after the usual runner difference.

## Observations (non-blocking)

- `nearestFittingAngle` no longer has a caller in `src`. It is kept only for the unchanged `ringLabelAnchor.test.ts`, so it is a small dead export inside the internal module, not the public API.
- In the own-point-fits case, `more()` includes the own point (angle 0) again, so its three places are retried once. This is harmless and costs a little only when the label is blocked.
- A blocked ring label projects 72 ring points per frame, which is bounded and small.

## Code Style Review

- [x] STYLE-01 **One job per file**
- [x] STYLE-02 **One job per function**
- [x] STYLE-03 **Test branches** (the competing-label branch now has `ringLabelCompeting.test.ts`)
- [x] STYLE-04 **Types document intent**
- [ ] STYLE-05 **Build only what is needed**: `nearestFittingAngle` in `app/ringAnchor.ts` is kept only for an existing test.
- [x] STYLE-06 **Handle errors at boundaries**
- [x] STYLE-07 **One source of truth**
- [x] STYLE-08 **Comments explain why**
- [x] STYLE-09 **Content lives in data**
- [x] STYLE-10 **Small diffs** (repair: 2 source files, 1 tool, 1 new test, docs)
