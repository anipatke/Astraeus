---
id: T-506
title: Check, land, release and verify 0.14.5
objective: O-110
status: done
check_waiver: {task: T-506, reason: 'Owner brief 2026-12-06 "Please plan and release an Astraeus 0.14.5 patch" with the three item choices, running O-110 like O-109: standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: plan-g034-20261206}, recorded_at: '2026-12-06T01:17:01Z'}
depends_on: [{task: T-503, requires: clear}, {task: T-504, requires: clear}, {task: T-505, requires: clear}]
owner_validation: {required: true, accepted_check: C-238, accepted_by: {role: owner, session: plan-g035-20261206}}
planned_by: {role: planner, session: plan-g034-20261206}
---

# Check, land, release and verify 0.14.5

## Outcome

Design reconciled from the drift notes; a Full Objective Check of O-110 CLEAR; merged to main and pushed; 0.14.5 prepared and published (owner brief 2026-12-06: "publish 0.14.5 to npm"); each item re-verified against the published package from a fresh scratch consumer installing `astraeus@0.14.5` from npm.

## User Check

The owner reads the version, names and post-publish verification results.

## Done When

- First-download size measured; any cap raise asked with numbers (keep >=300 B gzip headroom for the runner; move the pin in `packages/astraeus-site/tests/publicBuild.test.ts` with `ENGINE_LIMIT`).
- Full Check CLEAR with real-browser probes: a card with a list fact draws one line per entry; `setCamera({ focus: "sun", distance: 65 pc })`, tap the Sun, after 3 s distance unchanged and a tap 120 px away fires no `onSelect`; a clusters-like scene makes no `sun-*.jpg` request until the Sun disc is drawn.
- Release per `docs/RELEASING.md`: nine packages at 0.14.5, data peers unchanged `>=0.14.0 <0.15.0`, changelogs, `docs/release-notes-0.14.5.md`, gates, full browser tier, publish dry run; `gh release create v0.14.5`; the run passes; all nine at 0.14.5 on npm.
- Scratch consumer from npm: the same three probes against `astraeus@0.14.5`; results recorded here.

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
- Size: `npm run measure:example` 1,862,160 raw / 534,440 gzip (0.14.4: 1,860,687 / 534,051). Owner: "Raise to 1,862,500 / 535,000 (Recommended)"; `ENGINE_LIMIT` and its `publicBuild.test.ts` pin moved together; check:pack passes.
- Design reconciled from the T-503 and T-505 drift notes ("Viewer interface").
- Full Objective Check C-238 CLEAR (full browser tier 364 s; probes of all three items incl. a held and a 404 Earth picture); health snapshot sha256:6b42d7d7…2970. CHANGELOG gained the C-238 note on the widened read types (TypeScript `typeof` check).
- Merged ff to main; release prep 8a9d7318 (nine packages at 0.14.5, data peers unchanged, changelogs, `docs/release-notes-0.14.5.md`, previous-surface fixture refreshed, NOT_BREAKING emptied). Local gates pass; full browser tier 360 s / 450 s; publish dry run pass.
- `gh release create v0.14.5`; publish run 47597035000 passed first time: runner 1,862,325 / 534,694 (limit 1,862,500 / 535,000; the old 534,600 cap would have failed); all nine '+ name@0.14.5'.
- From npm (fresh Vite consumer, astraeus@0.14.5 from the registry): list fact draws two lines in one tile on body and fixed-point cards, string unchanged, duplicate labels both show with no key warning, bad lists refused (bad-body / bad-fixed-points); Sun framed at 65.0009 pc: tap selects "sun", distance change 0 over 3 s, taps 120 px right / 80 / 150 px below select nothing; 375x667 with openCardOnTap opens the card, no camera move; Moon tap still flies to the Moon; no sun-*.jpg until the disc is drawn (then exactly one, not re-fetched); Earth's picture requested at load and the first drawn frame textured. No console errors. Scratch: scratchpad/verify-npm-0145/.

## Drift Notes

None yet.

Owner, 2026-12-06T02:37:54Z: "Yes, close 0.14.5 (Recommended)"; recorded as acceptance against C-238.
