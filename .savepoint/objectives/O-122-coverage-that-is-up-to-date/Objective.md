---
id: O-122
title: Coverage that is up to date
status: done
depends_on: [O-118, O-119, O-120, O-121]
release: G-041
priority: medium
rank: 5
last_check: C-263
---

# O-122: Coverage that is up to date

## Outcome

The coverage reading is recent and stays at 80% or more.

## Why

It reads 94% but dates from 7 December, because the full coverage run happens only at release or on request.

## Success Conditions

1. After O-118 to O-121 and the policy edit below, `npm run test:full` followed at once by the official snapshot gives 80% or more and reads as current (any later file change makes it stale).
2. It is settled with the owner when coverage is refreshed from then on, and `docs/agents/verification.md` says so.
3. The Goal snapshot reads Good on the value of all five measures.

## Architectural Considerations

- The coverage run takes about 80 s; O-094 took it out of every Objective Check to save time, so putting it back is the owner decision.

## Decisions

1. Refresh, owner, 2026-12-29: "At every independent check (Recommended)", told that each check takes about 10 to 25 seconds longer.

2. Closure, after C-263 CLEAR: "Close the goal and push (Recommended)" (owner, 2026-12-29).

## Boundaries

**In scope:** the refresh, the policy, the final reading.

**Out of scope:** new tests only to raise the number.
