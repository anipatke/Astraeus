---
id: T-500
title: Check, land, release and verify 0.14.3
objective: O-108
status: in_progress
stage: build
check_waiver: {task: T-500, reason: 'Owner said "Yes, build and publish it (Recommended)" (2026-12-06), running O-108 like O-107: standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: plan-g032-20261206}, recorded_at: '2026-12-05T20:34:51Z'}
depends_on: [{task: T-496, requires: clear}, {task: T-497, requires: clear}, {task: T-498, requires: clear}, {task: T-499, requires: clear}]
owner_validation: {required: true}
planned_by: {role: planner, session: plan-g032-20261206}
---

# Check, land, release and verify 0.14.3

## Outcome

Design reconciled from the drift notes; a Full Objective Check of O-108 CLEAR; merged to main and pushed; 0.14.3 prepared and published (owner: "Yes, build and publish it (Recommended)"); each item re-verified against the published package from a fresh scratch consumer installing `astraeus@0.14.3` from npm.

## User Check

The owner reads the version, names and post-publish verification results.

## Done When

- First-download size measured; any cap raise asked with numbers (keep >=300 B gzip headroom for the runner; move the pin in `packages/astraeus-site/tests/publicBuild.test.ts` with `ENGINE_LIMIT`).
- Full Check CLEAR with real-browser probes of each item (glow width at 0.5/30/300 pc, tap beside a small Sun, setSelected on a hidden-set point, phone first tap with the option).
- Release per `docs/RELEASING.md`: nine packages at 0.14.3, data peers unchanged `>=0.14.0 <0.15.0`, changelogs, `docs/release-notes-0.14.3.md`, gates, full browser tier, publish dry run; `gh release create v0.14.3`; the run passes; all nine at 0.14.3 on npm.
- Scratch consumer from npm: a script per item exercising the public API (the falloff sizes and `handle.look.sunGlow`, `lookSliders` with `sunGlow.sizePx`, `bad-selection` for a hidden-set point, `openCardOnTap` accepted and a phone first tap opening the card, tap beside a small Sun); results recorded here.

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
- Size: `npm run measure:example` first open 1,860,534 B raw / 533,999 B gzip (0.14.2: 1,859,406 / 533,521), over the 1,860,000 / 533,900 cap. Owner: "Raise to 1,861,000 / 534,300 (Recommended)"; `ENGINE_LIMIT` and its pin in `publicBuild.test.ts` moved together. `npm run check:pack` passes.
- Design reconciled: T-496 -> "Headless use and looks as settings"; T-497 same paragraph; T-498 -> "Views of one scene"; T-499 -> "Viewer interface".

## Drift Notes

None yet.
