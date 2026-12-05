---
id: T-502
title: Check, land, release and verify 0.14.4
objective: O-109
status: in_progress
stage: build
check_waiver: {task: T-502, reason: 'Owner said "Yes: sunglowmin / sunglowfalloff, 0.14.4 (Recommended)" (2026-12-06), running O-109 like O-108: standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: plan-g033-20261206}, recorded_at: '2026-12-05T23:29:03Z'}
depends_on: [{task: T-501, requires: clear}]
owner_validation: {required: true}
planned_by: {role: planner, session: plan-g033-20261206}
---

# Check, land, release and verify 0.14.4

## Outcome

Design reconciled from the drift notes; a Full Objective Check of O-109 CLEAR; merged to main and pushed; 0.14.4 prepared and published (owner: "Yes: sunglowmin / sunglowfalloff, 0.14.4 (Recommended)"); each item re-verified against the published package from a fresh scratch consumer installing `astraeus@0.14.4` from npm.

## User Check

The owner reads the version, names and post-publish verification results.

## Done When

- First-download size measured; any cap raise asked with numbers (keep >=300 B gzip headroom for the runner; move the pin in `packages/astraeus-site/tests/publicBuild.test.ts` with `ENGINE_LIMIT`).
- Full Check CLEAR with a real-browser probe: `address: true` at `?sunglowmin=8&sunglowfalloff=distance` draws the Sun 8 px wide from 65 pc and `handle.look.sunGlow` reads them; a bad value behaves like a bad `sunglow`.
- Release per `docs/RELEASING.md`: nine packages at 0.14.4, data peers unchanged `>=0.14.0 <0.15.0`, changelogs, `docs/release-notes-0.14.4.md`, gates, full browser tier, publish dry run; `gh release create v0.14.4`; the run passes; all nine at 0.14.4 on npm.
- Scratch consumer from npm: the same address probe against `astraeus@0.14.4`; results recorded here.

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
- Size: `npm run measure:example` 1,860,687 raw / 534,051 gzip (0.14.3: 1,860,534 / 533,999). Owner: "Raise to 534,600 / 1,861,500 (Recommended)"; `ENGINE_LIMIT` and its `publicBuild.test.ts` pin moved together; check:pack passes.
- Design reconciled from T-501's drift note.

## Drift Notes

None yet.
