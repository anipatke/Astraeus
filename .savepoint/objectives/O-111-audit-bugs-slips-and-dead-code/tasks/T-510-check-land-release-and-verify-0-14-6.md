---
id: T-510
title: Check, land, release and verify 0.14.6
objective: O-111
status: planned
check_waiver: {task: T-510, reason: 'Owner said "Also fix minor bugs and remove dead code as part of 0.14.6" (2026-12-06), running O-111 like O-110: standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: plan-g035-20261206}, recorded_at: '2026-12-06T02:38:19Z'}
depends_on: [{task: T-507, requires: clear}, {task: T-508, requires: clear}, {task: T-509, requires: clear}]
owner_validation: {required: true}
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

Pending execution.

## Drift Notes

None yet.
