---
id: T-529
title: Check, land, release and verify 0.15.1
objective: O-113
status: done
check_waiver: {task: T-529, reason: 'Owner closed the published 0.15.1 work with "Approve, and close 0.15.1 (Recommended)" (2026-12-25) without requesting a Task Check; C-247 Full Objective re-check is CLEAR.', actor: {role: owner, session: plan-g038-20261225}, recorded_at: '2026-12-25T05:45:00Z'}
depends_on: [{task: T-525, requires: clear}, {task: T-526, requires: clear}, {task: T-527, requires: clear}, {task: T-528, requires: clear}]
owner_validation: {required: true}
planned_by: {role: planner, session: plan-g037-20261207}
---

# Check, land, release and verify 0.15.1

## Outcome

O-113's items pass one Full Objective Check, land on main, ship as 0.15.1 on the owner's go, and are re-verified from a scratch consumer installing 0.15.1 from npm.

## User Check

Before the Full Check, the owner looks on the preview (`npm run preview:owner`, localhost:5490) at the aid label at phone size, the phone Menu Display panel, and the flipping bar button. The owner says "go" before publishing.

## Done When

- Design.md and `docs/architecture/viewer-interface.md` reconciled from T-525..T-528 drift notes before the Check.
- First download measured (`npm run measure:example`); any limit raise asked of the owner with measured numbers (keep >= 300 B gzip headroom for the runner).
- Full Objective Check CLEAR (one repair round on NEEDS WORK, else ask).
- Merge ff to main; release prep (nine packages at 0.15.1, data peers stay `>=0.15.0 <0.16.0`, changelogs, `docs/release-notes-0.15.1.md`, "Breaking changes in 0.15.1: None", previous-surface fixture refreshed); gates, full browser tier and publish dry run pass.
- On the owner's go: `gh release create v0.15.1`, run watched, all nine packages at 0.15.1 on npm; scratch consumer re-verifies each item.

## Context Files

`docs/RELEASING.md`, `docs/agents/build.md`, `docs/agents/browser-policy.md`, `.savepoint/Design.md` under "Viewer interface", O-113 Task Drift Notes, `packages/astraeus/CHANGELOG.md` (top only).

## Design References

`.savepoint/Design.md` under "Viewer interface".

## Guardrails

API-01..07, TEST-01..04.

## Implementation Plan

1. Owner look; reconcile Design; measure.
2. Full Objective Check; one repair round on NEEDS WORK.
3. Merge, release prep, dry run, publish on go, verify from npm.

## Boundaries

Never `npm publish` ourselves; publish only on the owner's go.

## Technical Verification

The Full Objective Check per `docs/agents/verification.md`; the full browser tier at release.

## Technical Evidence

Pending execution.

## Drift Notes

None yet.

Coordinator, 2026-12-07: T-525..T-528 done (full npm test 412 files green; check:pack pass at the raised limits). Review page: /tmp/claude-1000/-home-user-code-Astraeus/719058b8-9aba-49df-a8d4-e11db049765b/scratchpad/review-0151 (start from the repo root: `npx vite --config <that dir>/vite.config.mjs`, port 5643; `?hidebar=0` shows Info and picker). Coordinator probe (scratchpad probe.mjs, launchBrowser): 1280x720 and 375x667 open with no console errors; fly button "Go to core" -> "Back to Sun" on press; picker absent; Tidal label box 1080-1262 at 1280 and 186-368 at 375 (inside the view); formatDistance(47 pc) = "153 light-years". Awaiting the owner's look.

Coordinator, 2026-12-07: owner "keep going" after the review page was offered (taken as go-ahead past the look to the Full Check; appearance points can still come back). Design reconciled from T-525..T-528 drift notes: Design.md "Viewer interface" (O-113 sentence), docs/architecture/viewer-interface.md section 4 (O-113 paragraph), docs/architecture/scale-aids.md "Ring labels stay in view". T-528's "not documented" drift was resolved in-step (barButton listed in addParts and bad-part docs).

## Repair for C-246

Repair builder, 2026-12-07 (branch o113-clusters-0-15-1, no commits). Issues I-229 and I-230 (both still open; closing them is the Check's).

### I-229: check:shelf-split and barButton

Decision: `barButton` gets a real marker. It has no view of its own (it draws through the shell's `StoryButton`, `view: () => null`), so no class marks it; its marker is the string literal `"BarButtonControl.setLabel"`, which only `shelf/barButton/factory.ts` holds (grep of `packages/astraeus/src`: no other occurrence; the shell's `"barButton"` kind strings are core and could not serve). The `MARKERS` comment now states the rule for every part: the view's class, or for a part with no view of its own, a string literal only its factory holds. The unmarked-folder guard is unchanged.

| Proof Needed | Evidence |
|---|---|
| Rule changed, not one case; a new shelf folder still fails until someone decides its marker | `MARKERS` doc comment in `tools/check-shelf-split.mjs` (rule for parts with no view); `barButton` entry and a `calls.barButton` so `--import barButton` works. Probe: `mkdir src/shelf/zzProbe` then `node tools/check-shelf-split.mjs --no-build` -> `Error: ... no marker for: zzProbe`, exit 1 (folder removed). |
| `npm run check:shelf-split` exits 0 | Run at the end (with build): `imported filterChips; ... ok, no other part's marker class in the emitted JS`, exit 0. |
| Self-proof still fails as designed | `--no-build --import filterChips,explainer --allow filterChips` -> `FAIL explainer (marker "shelf-explainer")`, exit 1. |
| A page importing only `filterChips` does not contain the barButton factory's code | Default run above passes with the `barButton` marker checked (exit 0). Marker is live: `--import filterChips,barButton --allow filterChips` -> `FAIL barButton (marker "BarButtonControl.setLabel") is in assets/index-*.js`, exit 1; `--import barButton` -> ok, exit 0 (the marker is found when imported, so the check is not vacuous). |

### I-230: ring label beside the selected set's label

Rule change (owner chose "Fix it (Recommended)"): `SceneLabelLayer.#onRing` now returns the first point (own point while it fits the view, else the fitting ring point nearest the view centre, as before) plus `more`, the ring's other fitting points nearest the view centre first (`fittingAngles` in `app/ringAnchor.ts`; `nearestFittingAngle` kept as its first element). The placement loop tries each point's three places in turn, with the same padding including `LABEL_REAPPEAR_MARGIN_PX` for a label hidden by overlap last frame, and hides only when no fitting ring point is clear. `more` projects only when called (a label whose first place is clear costs no extra projection). Non-ring labels have no `more`, so their placement is unchanged. Note: a ring label whose own point fits the view but whose three places are all taken now moves to a clear ring point instead of hiding (same rule; previously hidden).

| Proof Needed | Evidence |
|---|---|
| Rule: when the preferred point is taken, a ring point that fits the view and clears placed labels is chosen; hidden only when none does | `packages/astraeus/tests/ringLabelCompeting.test.ts` (new): selected set "grp" label at the set centre (priority `SELECTED_PRIORITY`), ring label "edge" (priority 30) on a ring round it, own point off screen, nearest-centre point on the set's label. Phone 375x667 and desktop 1280x720: shown, inside the view, gap to the set's label >= `LABEL_PADDING_PX`. Hidden case: set label covering every fitting point -> hidden at both sizes. |
| Frame after a hidden frame (reappear margin) | Same file: frame 1 ring 5 px round the set centre -> hidden by overlap; frame 2 ring 100 px -> shown, inside the view, gap >= `LABEL_PADDING_PX + LABEL_REAPPEAR_MARGIN_PX` (20 px), both sizes. |
| Red first | With HEAD's `SceneLabels.ts` and `ringAnchor.ts` copied in (then restored): 4 failed (the two "shows at another point" and the two reappear cases), 3 passed (hidden cases, desktop own-point case). With the fix: 7 passed. |
| Existing label tests unchanged; desktop opening placement unchanged | No existing test edited. `ringLabelAnchor.test.ts` (incl. "desktop, its point on screen: stays"), `sceneLabelsLayout.test.ts`, `sceneLabelsHysteresis.test.ts`, `hostLabels.test.ts` and other label tests pass. New case "desktop: its own point fits and one place beside it is clear, so it keeps that point": rect right edge = own point - 8 px. A label whose first point is clear takes the same place as before (the first point's places are tried first, unchanged). |
| Wording true | `packages/astraeus/README.md` (boundarySphere paragraph), `packages/astraeus/CHANGELOG.md` 0.15.1 T-525 line, `docs/architecture/scale-aids.md` "Ring labels stay in view", `.savepoint/Design.md` Viewer interface O-113 sentence: now say it moves to the next fitting ring point clear of a name already there and hides only when no on-screen ring point is clear. `readmeScaleAids.test.ts` passes. |

### Files changed

`tools/check-shelf-split.mjs`, `docs/agents/build.md` (Shelf split check line: no-view parts marked by a factory string; every folder needs a marker), `packages/astraeus/src/app/SceneLabels.ts`, `packages/astraeus/src/app/ringAnchor.ts`, `packages/astraeus/tests/ringLabelCompeting.test.ts` (new), `packages/astraeus/README.md`, `packages/astraeus/CHANGELOG.md`, `docs/architecture/scale-aids.md`, `.savepoint/Design.md`.

### Gates

- `npm run typecheck`: pass, 0 errors.
- eslint (`node --require ./tools/lint/use-typescript6.cjs node_modules/eslint/bin/eslint.js`) on `SceneLabels.ts`, `ringAnchor.ts`, `ringLabelCompeting.test.ts`, `tools/check-shelf-split.mjs`: pass (a first run flagged complexity 24 > 20 in the candidates arrow; fixed by `#onRing` always returning `{ first, more? }`).
- `npx prettier --check` on all nine changed files: pass.
- `npx vitest run` from the repo root on `packages/astraeus/tests/{ringLabelCompeting,ringLabelAnchor,sceneLabelsLayout,sceneLabelsHysteresis,hostLabels,groupLookRender,skyFigures,skyLooks,overlayLayers,skyFigureSelect,publicApiPathLabels,boundarySphere,readmeScaleAids}.test.ts` and `packages/astraeus-site/tests/{apiRules,releaseBreaks,gateLimits}.test.ts`: 16 files, 247 tests passed.
- `npm run check:shelf-split`: exit 0; self-proof exit 1 as designed.
- `npm run check:pack`: exit 0; engine budget 1,867,222 B raw (limit 1,867,300; 78 B headroom), 536,622 B gzip (limit 536,800; 178 B headroom). Limits unchanged.
- No browser runs (owner: checks lean); the real-browser 375x667 probe of C-246 was not rerun.

Drift Notes (repair): Design.md and scale-aids.md updated in this repair (ring rule I-230); docs/agents/build.md shelf-split line updated (I-229). Nothing deferred.

Coordinator, 2026-12-07: C-247 Full Objective re-check CLEAR (supersedes C-246; I-229, I-230 verified). Owner: "we stop for the night after the check, push and merge tomorrow". Remaining, in order: merge ff to main and push; release prep (nine packages 0.15.1, data peers unchanged >=0.15.0 <0.16.0, changelogs, release notes — Breaking list names the type widenings with "Migration: none" as releaseBreaks requires; confirm wording with the owner), gates, full browser tier, publish dry run; publish only on the owner's go; verify from npm. Engine runner headroom thin (~188 raw / ~122 gzip after the usual runner difference).

Coordinator, 2026-12-07 11:13Z: owner "keep going, publish if clean" then "i need to turn this PC off". Local release gates all pass (lint, typecheck, build, npm test, check:engine-alone, check:pack, check:public-build; full browser tier 355 s, evidence docs/evidence/browser-20261207T110345Z). Release prep 9c4f9675 pushed to main. Dry run 47807316726 started; release v0.15.1 created (publish run 47807881624, which re-runs every gate before sending anything to npm). Morning: confirm the run passed and all nine packages show 0.15.1 on npm (`npm view astraeus version`), else re-run failed jobs / fix the cause; then scratch-consumer verify, owner closes T-525..T-529, O-113, G-037.

Coordinator, 2026-12-08: publish run 47807881624 (release v0.15.1) passed, 10m37s; dry run 47807316726 passed. All nine packages at 0.15.1 on npm. Scratch consumer (astraeus@0.15.1 from npm, strict tsc + vite build): `barButton` + `handle.part(...).onPress/setLabel`, `mount(..., { bar: { hide: ["info","picker"] } })`, `formatDistance`, `KM_PER_LY`, `BAR_HIDEABLE` type-check and build. Remaining: owner look (optional) and owner closure of T-525..T-529, O-113, G-037.

Owner, 2026-12-25: "Approve, and close 0.15.1 (Recommended)", told that the optional look at the screens had not been taken. T-529, O-113 and G-037 closed on that instruction (recorded by session plan-g038-20261225).
