---
id: O-121
title: Copy-paste at 3 percent or less
status: done
depends_on: [O-120]
release: G-041
priority: medium
rank: 4
last_check: C-262
---

# O-121: Copy-paste at 3 percent or less

## Outcome

Repeated code is 3% or less and a gate keeps it there.

## Why

It reads 3.7% (6,969 of 186,894 lines), up from 0.87% in nine weeks. Product code alone is about 1%; most repeats are in tests, made-up scenes, release notes and duplicate hook files.

## Success Conditions

1. The official snapshot reads 3% or less (at least 1,405 fewer repeated lines; 2.8% is the target, for headroom), by sharing code and not by narrowing the scan. If that would make tests worse, stop and ask the owner about the 882 lines that sharing cannot remove (release notes and the generated API lock file).
2. Shared test helpers keep each test readable on its own; no assertion is lost.
3. A named command (jscpd pinned as a development dependency, with the health config's ignore list) fails above 3% and runs in CI.

## Architectural Considerations

- The engine tests must still run alone (`check:engine-alone`), so helpers they use stay inside the package.
- `.claude/hooks/*.js` are Savepoint-managed (its manifest lists them) and cannot run here because the root is `type: module`; `.claude/settings.json` runs the `*.cjs` copies. They guard the owner's rules, so the owner approves any change to them.
- The mirrored made-up scenes stay separate unless the package boundary tests allow sharing them.

## Decisions

1. Closure, after C-262 CLEAR: "Close, push, read coverage (Recommended)" (owner, 2026-12-29).

## Boundaries

**In scope:** test helpers, the gate, and the hook copies if the owner approves.

**Out of scope:** rewriting product code only to lower the number; excluding generated files without the owner.
