---
id: T-547
objective: O-122
title: Take a fresh coverage reading and keep it fresh
status: done
check_waiver: {task: T-547, reason: 'Owner chose "Close the goal and push (Recommended)" (2026-12-29), told that this skips the optional extra task check; C-263 Full Objective Check is CLEAR.', actor: {role: owner, session: check-o117-c254-20261229}, recorded_at: '2026-12-29T08:19:35Z'}
depends_on: []
owner_validation: {required: false}
planned_by: {role: planner, session: check-o117-c254-20261229}
---

# Take a fresh coverage reading and keep it fresh

## Outcome

O-122 outcome.

## User Check

After the Full Objective Check the board reads 5/5 and the coverage line is dated that day.

## Done When

- O-122 success conditions 1 to 3 met, each with a named result.

## Context Files

`docs/agents/verification.md`, `docs/agents/build.md`, `.savepoint/Design.md` (the paragraphs that name `test:full`).

## Design References

`.savepoint/Design.md`, the Code Health paragraph.

## Guardrails

TEST-01, STYLE-07, STYLE-10.

## Implementation Plan

1. Take a reading with `npm run test:full` and compare it with 7 December.
2. Settle with the owner how often it is refreshed; write that in the verification policy and the gates.
3. The Full Objective Check runs `test:full` last, then the official snapshot.

## Boundaries

As O-122: no new tests only to raise the number.

## Technical Verification

`quality_gates` with `test:full` in place of `npm test`. No browser step: records and documents only.

## Technical Evidence

Executor session check-o117-c254-20261229, 2026-12-29, branch `o122-coverage`, on f70bd455. The executor also planned this Task.

1. `npm run test:full` on f70bd455: 78 s, 421 files, 6540 passed, 2 skipped; statements 18,240 of 19,373, 94.15% (7 December: 17,700 of 18,821, 94.04%). The official snapshot is still to run, at the Full Objective Check.
2. Owner, 2026-12-29: "At every independent check (Recommended)", told that it adds about 10 to 25 seconds (78 s against 54 to 71 s for `npm test` the same day). Written in the verification policy, the project gates and Design.
3. The Goal snapshot is the Check's.

Limits: `quality_gates` in `.savepoint/config.yml` still names `npm test`, which is right for ordinary hand-offs; the policy names the replacement.

## Drift Notes

Reflected in `.savepoint/Design.md` (browser tiers paragraph and Code Health paragraph).
