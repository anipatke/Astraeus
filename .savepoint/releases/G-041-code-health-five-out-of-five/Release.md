---
id: G-041
title: "Code Health at 5 out of 5"
status: done
---

## Outcome

All five Code Health measures on the board read Good, from accurate readings, and checks keep them there.

## Why

Owner, 2026-12-29: "New goal, objective for each health measure, I want to get it to 5/5". The board read 2/5 on 0.15.4: tests and coverage Good; complexity, duplication and library warnings not.

## Success Conditions

- O-118 to O-122 are done, each with a Full Objective Check CLEAR.
- An official health snapshot reads Good on the value of all five measures: 5/5 on the board. The overall badge also needs fresh readings and three official checks after O-120.
- No reading becomes Good by leaving code out of the scan without the owner's decision.

## Decisions

Owner, 2026-12-29:

1. Complexity: "20 now, then trial 10 (Recommended)", after three independent analyses (Claude Opus, Fable, Gemini) that all advised against 10 everywhere, and told that the line moves from 10 to 20.
2. Plan: "approve the plan once both reviews are in" (Fable and Gemini, plan reviews of 2026-12-29; corrections from both applied).
3. Told that a newly announced library warning can lower the score with no code change.

4. Closure, after C-263 CLEAR with all five measures and the overall badge Good: "Close the goal and push (Recommended)" (owner, 2026-12-29).

## Boundaries

**In scope:** the five measures, their gates, and the code changes they need.

**Out of scope:** new engine features, changes in the apps' repos, publishing without the owner's go, complexity 10 outside `src/api/` (owner, 2026-12-29, after the trial).
