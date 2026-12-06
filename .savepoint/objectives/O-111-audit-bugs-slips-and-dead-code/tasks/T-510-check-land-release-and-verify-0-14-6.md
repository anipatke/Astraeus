---
id: T-510
title: Check, land, release and verify 0.14.6
objective: O-111
status: done
check_waiver: {task: T-510, reason: 'Owner said "Also fix minor bugs and remove dead code as part of 0.14.6" (2026-12-06), running O-111 like O-110: standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: plan-g035-20261206}, recorded_at: '2026-12-06T02:38:19Z'}
depends_on: [{task: T-507, requires: clear}, {task: T-508, requires: clear}, {task: T-509, requires: clear}]
owner_validation: {required: true, accepted_check: C-243, accepted_by: {role: owner, session: plan-g036-20261206}}
planned_by: {role: planner, session: plan-g035-20261206}
---

# Check, land, release and verify 0.14.6

## Outcome

Design reconciled from the drift notes; a Full Objective Check of O-111 CLEAR; merged to main and pushed; 0.14.6 prepared and published (owner: "fix minor bugs and remove dead code as part of 0.14.6"); each item re-verified against the published package from a fresh scratch consumer installing `astraeus@0.14.6` from npm.

## User Check

The owner reads the version, names and post-publish verification results.

## Done When

- First-download size measured; any cap raise asked with numbers (keep >=300 B gzip headroom for the runner; move the pin in `packages/astraeus-site/tests/publicBuild.test.ts` with `ENGINE_LIMIT`).
- Full Check CLEAR with probes of the three bugs through the public API (panels/views read with a fixed-point id; date-only and offset epochs in addBodyFromElements and 1e16 refused with the element code; `<AstraeusScene>` under React StrictMode in dev keeps its sky figures).
- Release per `docs/RELEASING.md`: nine packages at 0.14.6, data peers unchanged `>=0.14.0 <0.15.0`, changelogs, `docs/release-notes-0.14.6.md`, gates, full browser tier, publish dry run; `gh release create v0.14.6`; the run passes; all nine at 0.14.6 on npm.
- Scratch consumer from npm: the same three bug probes against `astraeus@0.14.6`; results recorded here.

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
- Size: `npm run measure:example` 1,861,573 raw / 534,358 gzip (0.14.5: 1,862,160 / 534,440; smaller after the dead-code removal); under the 1,862,500 / 535,000 cap with ~640 B gzip local headroom; no cap change. check:pack passes.
- Design: no drift notes name Design.md headings (T-509 repointed doc paths in docs/; reconciliation-history kept as history).
- After the I-223 repair: 1,861,688 raw / 534,415 gzip (C-240), cap unchanged. C-239 NEEDS WORK (I-223) -> repair -> C-240 CLEAR, I-223 verified.

## Drift Notes

None yet.

Coordinator, 2026-12-06 (publish attempt): release v0.14.6 run 47603572854 failed twice at "Check the four packed examples in a browser" (hello-react, then also hello-scene locally): `check-hello-scene.mjs` "the scene opens at the time setTime gave". Reproduced locally in the workflow's order. Root cause (repair builder, measured): the clock (`core/clock.ts`) runs on real time from App mount; since T-505 the first draw comes later, so at rate 600 the first frame opened up to ~28 min of scene time past `setTime`. Fix: `Clock.hold()`; App holds at open, the scene holds until its first frame is drawn (`frameDrawn` in LayeredRender/sceneFrame), pacing does not step a held clock; `tests/clockHold.test.ts` (4 of 5 red before). Browser sequence passed 3/3. First open now 1,862,137 / 534,580 (cap 1,862,500 / 535,000). Nothing was published; the GitHub release/tag v0.14.6 will be recreated on the fixed commit after an independent check.

Repair builder, 2026-12-06 (I-224 from C-241): under React StrictMode the replayed scene effect took no hold, because `holdForFirstDraw` held only while App's opening hold was on. It now holds whenever the scene's frame state has drawn no frame (`framesDrawn === 0`, the count the first-draw tell reads), so a first mount, a StrictMode replay, a remount or a rebuild before the first draw all hold, and nothing holds after it. New `tests/clockHoldStrictMode.test.ts` and two `clockHold` cases (3 of 8 red at 13f6c13f). One `clockHold` case's intent was restated (same setup): a scene mounted after the opening hold is gone now holds until its first draw. StrictMode probe: onFirstDraw at 00:00:00.360Z (was 00:23:01.980Z). Evidence is in I-224's history.

Owner, 2026-12-06T05:22:44Z: "Yes, close 0.14.6 (Recommended)"; recorded as acceptance against C-243. Published by run 47611732527 (release and tag recreated on 66e2b9df after the clock fix; runner 1,862,332 / 534,788).
