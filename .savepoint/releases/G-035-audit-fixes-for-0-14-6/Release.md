---
id: G-035
title: "Audit fixes, for 0.14.6"
status: planned
---

## Outcome

Astraeus 0.14.6 fixes the three host-reachable defects and the small slips found by the 2026-12-06 code audit, and removes its confirmed dead code. No public API change beyond fixes; defaults unchanged.

## Why

Owner, 2026-12-06: "Also fix minor bugs and remove dead code as part of 0.14.6", after the Gemini 4 Neon audit (Antigravity CLI), verified finding by finding: https://claude.ai/artifact/FFvLbNcDn1GPUuHidDcJ8H. Owner scope: "The 3 real bugs", "Dead code removal", "Small slips" (not the look-slider root refactor).

## Success Conditions

- O-111 done: each bug with a test that fails on 0.14.5; dead code gone with the full gate green.
- 0.14.6 published; data peers unchanged; fixes re-verified from npm.

## Boundaries

**In scope:** audit items 1.1, 1.3, 1.4, 1.5a, 1.5b, 1.7c, 1.10c, 3.3b, 1.11a-e.

**Out of scope:** the look-slider root refactor (1.10b / 3.2), structural refactors, duplicates and naming.
