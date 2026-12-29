---
id: O-119
title: No known library warnings
status: in_progress
depends_on: []
release: G-041
priority: medium
rank: 2
---

# O-119: No known library warnings

## Outcome

No library in use has a known security warning.

## Why

Two copies of the development-only library semver (6.3.1 and 7.8.5) have advisory GHSA-rfgr-cjwv-66j6, medium. Fixed versions 6.3.2 and 7.8.6 exist.

## Success Conditions

1. `npm audit` and the official health snapshot report no known warnings.
2. Only the lockfile, and `package.json` where needed, change; no published package gains a dependency. The lockfile diff touches only the three semver entries.
3. All `quality_gates` pass.

## Architectural Considerations

- Compatible updates within the present major versions; no forced upgrades.

## Boundaries

**In scope:** the semver update.

**Out of scope:** general dependency upgrades; Playwright and the runner image (I-243).
