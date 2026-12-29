---
id: O-120
title: Complexity measured accurately, at 20
status: done
depends_on: [O-118]
release: G-041
priority: medium
rank: 3
last_check: C-260
---

# O-120: Complexity measured accurately, at 20

## Outcome

The board reads complexity from the checker the project already enforces, with the Good line at 20, and the functions that gain from it are simpler.

## Why

The board showed 199 for a function of a few lines (`MoonsSheet`): lizard misreads five of its nine readings above 20 and misses about 100 functions above 10 that ESLint finds.

## Success Conditions

1. The complexity reading comes from ESLint through a small converter with tests. It runs with the limit at 0, so every function is listed, and covers every file lizard covered (hooks, examples and root configs included). The instance is named `eslint`, so the report says so.
2. Good and Watch are both 20, matching Guardrail CODE-01, and the change is recorded as an owner decision.
3. No function exceeds 20 (true at planning: 12 sit at exactly 20). Those 12 are reviewed; one is simplified only where it then reads better, and per-frame ones are left unless measured. The reason for each one left is recorded.
4. Trial of 10 on the input checks in `packages/astraeus/src/api/`: 5 to 8 of the 56 functions above 10 there, reported with functions changed, bytes added, faults found and whether the code reads better. The owner then decides whether to go further.
5. After the trial, the other 47 functions above 10 in `packages/astraeus/src/api/` are brought to 10 or less in batches, each compared with the old source; one that a split would make harder to read is left with its reason.
6. Behaviour, public API and speed are unchanged. `check:pack` stays inside the engine size limit, or only the owner raises it with measured numbers.

## Architectural Considerations

- Savepoint accepts only the `lizard-csv` provider, but any executable may write that format. The converter must not pass its numbers off as lizard readings; the snapshot still stores the provider key `lizard-csv`.
- No new allocations in per-frame code. Error codes and their order stay the same.
- Changing the tool restarts the health history; Good on the overall badge needs three official checks.

## Decisions

1. Trial of 10 (T-544), owner, 2026-12-29: "Keep them and go further", told that it starts with the other 47 input and setup functions, needs several batches and a higher size limit, with fewer clear gains in readability. The limit is raised only when the owner sees the measured size.

2. Closure, after C-260 CLEAR: "Close, push, start copy-paste (Recommended)" (owner, 2026-12-29), told that this accepts the trial of 10 and that no real phone, Firefox or Safari was tried.

## Boundaries

**In scope:** the converter, the thresholds, the review of the 12, the trial, the rest of `src/api/`.

**Out of scope:** complexity 10 outside `src/api/`; leaving tests or tools out of the scan.
