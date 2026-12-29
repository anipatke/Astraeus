---
id: O-118
title: Tests that pass every time
status: done
depends_on: []
release: G-041
priority: medium
rank: 1
last_check: C-256
---

# O-118: Tests that pass every time

## Outcome

The test suite gives the same answer every time, here and on GitHub.

## Why

The measure reads Good, but "two viewers on a page keep their own" failed on main in CI runs 52204299247 and 52415697741 while the same commits passed on their tag runs (I-244). It runs before publishing, so it can stop a release.

## Success Conditions

1. The cause of I-244 is reproduced and named: the test, or the engine.
2. A reproduction that fails before the repair (a 60 to 120 ms busy wait around the second mount: 13 of 150 runs failed in review) passes 150 of 150 after it. The test still fails when two viewers really share the option.
3. Other tests that read the latest drawn scene of several viewers are searched for the same fault and repaired.
4. All `quality_gates` pass and the tests measure reads Good. GitHub CI on Node 22 and 24 is confirmed at the next push the owner asks for.

## Architectural Considerations

- Cause, reproduced in the plan review of 2026-12-29: `controls()` returns whichever viewer drew last, and the first viewer redraws on its 100 ms clock timer (`App.tsx`) after the second has drawn. The engine does not share the option. The repair reads each viewer's own controls.
- If the engine is at fault, it is repaired there, with a regression test (TEST-02).

## Decisions

1. Closure, after C-256 CLEAR: "Close it and push (Recommended)" (owner, 2026-12-29), told that GitHub's confirmation comes with the push.
2. Condition 4, the part owed at the push: CI run 52429237206 on 2935acaf passed on Node 22 and 24, 2026-12-29.

## Boundaries

**In scope:** I-244 and tests with the same fault.

**Out of scope:** new test coverage; the runner image (I-243).
