---
id: T-518
title: Check, land, release and verify 0.15.0
objective: O-112
status: in_progress
stage: build
check_waiver: {task: T-518, reason: 'Owner said "Yes, build it as recommended (Recommended)" for 0.15.0 (2026-12-06), running O-112 like O-111: standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: plan-g036-20261206}, recorded_at: '2026-12-06T04:03:45Z'}
depends_on: [{task: T-517, requires: clear}, {task: T-519, requires: clear}, {task: T-520, requires: clear}, {task: T-521, requires: clear}, {task: T-522, requires: clear}, {task: T-523, requires: clear}, {task: T-524, requires: clear}]
owner_validation: {required: true}
planned_by: {role: planner, session: plan-g036-20261206}
---

# Check, land, release and verify 0.15.0

## Outcome

Design reconciled from the drift notes; a Full Objective Check of O-112 CLEAR; merged to main and pushed; 0.15.0 prepared and published (owner brief: "Then publish"); each item re-verified against the published package from a fresh scratch consumer installing `astraeus@0.15.0` from npm.

## User Check

The owner reads the version, names and post-publish verification results.

## Done When

- First-download size measured; any cap raise asked with numbers (keep >=300 B gzip headroom for the runner; move the pin in `packages/astraeus-site/tests/publicBuild.test.ts` with `ENGINE_LIMIT`).
- Full Check CLEAR with real-browser probes of each part at 1280x720 and 375x667: switchToggles in a host panel moves each aid switch and setSwitch moves the toggle; distance rings readable with the camera at the Sun and from outside; boundary sphere hides with its set; readout updates as the camera moves and clears bar and panels; grid fades with distance; address params carry the switches and looks across a reload.
- Release per `docs/RELEASING.md`: nine packages at 0.15.0, data peers move to `>=0.15.0 <0.16.0` (minor bump), changelogs, `docs/release-notes-0.15.0.md`, gates, full browser tier, publish dry run; `gh release create v0.15.0`; the run passes; all nine at 0.15.0 on npm.
- Scratch consumer from npm: the same probes against `astraeus@0.15.0`; results recorded here.

## Context Files

`docs/RELEASING.md`, `.savepoint/Design.md` (headings named by the drift notes), `packages/astraeus/CHANGELOG.md` (top only).

## Design References

`.savepoint/Design.md` under Current Technical State.

## Guardrails

API-07, TEST-01..04.

## Implementation Plan

1. Measure; reconcile Design.
2. Full Objective Check; one repair round on NEEDS WORK.
3. Merge, release prep, dry run, publish, verify from npm.

## Boundaries

Never `npm publish` or `tools/publish-packages.mjs` without `--dry-run`; the GitHub release publishes.

## Technical Verification

Full Objective Check under `docs/agents/verification.md` and `agent-skills/references/check-method.md`.

## Technical Evidence

Coordinator, 2026-12-06:
- Size: `npm run measure:example` 1,865,389 raw / 535,687 gzip (0.14.6: 1,862,145 / 534,580; +3,244 raw / +1,107 gzip from the shared machinery; the aids themselves load only when used). Owner: "Raise all as proposed (Recommended)" — engine 1,866,000 / 536,200, api/index.html gzip 50,000, api/shelf.html 46,000 / 9,500; "Raise to 10.0 MB (Recommended)" — astraeus unpacked 10 MB (measured 9.53 MB). `ENGINE_LIMIT` and its `publicBuild.test.ts` pin moved together; check:pack passes.
- Design reconciled ("Viewer interface" paragraph; docs/architecture/scale-aids.md as built).

## Drift Notes

None yet.

Coordinator, 2026-12-06 (pause for a session reset): scope changed during the owner's review (Objective Decisions): ships `boundarySphere` (radius label, ly default), `distanceLine` (Sun to cluster, ly), the aid switches/looks, the Developer drawer "Scale aids" fold (T-523), `developerTools: { hide }` (T-524), `panel` button `place: "menu"` (T-521), the shared lazy aid stage, `KM_PER_PC`, the opening-clock fix; dropped: distanceShells, floorGrid, distanceReadout, switchToggles. Still to do here, in order: (1) owner look on the review page — scratch app at /tmp/claude-1000/-home-user-code-Astraeus/c99413ae-0498-4fec-94dc-3e845206ec36/scratchpad/review-0150 (start: `npx vite --config <that dir>/vite.config.mjs` from the repo root, port 5641; it mounts with developerTools true; update it to show `developerTools: { hide: [...] }` with a couple of sections hidden, and drop its leftover `switchToggles` destructure); (2) a fresh Full Objective re-check superseding C-244 that verifies I-228 (aid switches in a mounted viewer, now via the Display panel and the drawer fold) and probes every shipped part at 1280x720 and 375x667; (3) only on the owner's explicit go: merge, release prep, publish 0.15.0 (data peers to >=0.15.0 <0.16.0), verify from npm. Note: api/shelf.html and engine gzip margins are small — check the publish runner headroom (runner ~+210 gzip) before releasing and ask the owner with numbers if needed.
T-524 landed (developerTools { hide }); the unknown-name check is lazy (ready rejects with bad-look) to keep first-open small — the owner has not yet confirmed that deviation; ask at the review. Margins are now nearly zero: engine first-open 1,864,959 raw vs 1,865,000 (the runner adds ~190 raw, so the publish WILL fail the raw cap) and api/index.html gzip 49,868 vs 49,900. Before any publish, ask the owner for cap raises with these numbers. Known limitation to judge at the re-check: a non-boolean, non-object `developerTools` (e.g. a string from plain JS) turns the drawer on.
Coordinator, 2026-12-06 (resumed): owner confirmed the T-524 deviation — "Keep the slight delay (Recommended)": an unknown `developerTools.hide` name is reported when `ready` rejects (`bad-look`), not synchronously at mount. Review page updated: `switchToggles` destructure dropped; mounts with `developerTools: { hide: ["camera", "timeline", "sunGlow.minPx"] }` (`?hide=0` shows the full drawer); running on port 5641, opens with no console errors. Awaiting the owner's look, then step (2).
Coordinator, 2026-12-06: Full Objective re-check C-245 CLEAR (supersedes C-244; I-228 verified; no Issues). Remaining, in order: owner look on the review page (port 5641); size decision before publish — engine first-open 1,864,959 / 535,691 vs 1,865,000 / 535,900 (runner +~190 raw / +~210 gzip → publish would fail raw by ~149 B), api/index.html gzip 49,868 vs 49,900; owner's explicit go; then merge, release prep, publish, verify from npm. Owner choices offered from C-245 observations: `developerTools` non-boolean values turn the drawer on (one rule for boolean mount options), `hide` given as a string reports the wrong message, Objective Outcome text still describes the four-aid design, scale-aids.md Cost line names old limits.
Coordinator, 2026-12-07: review page rebuilt (old scratchpad cleared) at /tmp/claude-1000/-home-user-code-Astraeus/df2ac8fd-66b7-48ad-b67d-3c4123f96c65/scratchpad/review-0150, same content, port 5641.
Coordinator, 2026-12-07: owner on the review page "good"; size raise "approved"; release "go". Limits: engine 1,865,500 / 536,300 (was 1,865,000 / 535,900; ENGINE_LIMIT and publicBuild pin together), api/index.html gzip 50,200 (was 49,900).
