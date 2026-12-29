---
id: I-243
title: "Publishing depends on an older GitHub runner image"
type: other
status: open
source:
  kind: report
  actor: {role: planner, session: check-o117-c254-20261229}
  at: '2026-12-29T00:41:07Z'
severity: medium
history:
  - at: '2026-12-29T00:41:07Z'
    actor: {role: planner, session: check-o117-c254-20261229}
    kind: observed
    note: 'Found while reviewing I-085 on 2026-12-29.'
---

# I-243: Publishing depends on an older GitHub runner image

## Summary

`.github/workflows/publish.yml:18` and `ci.yml:19` pin `ubuntu-24.04` because Playwright 1.59.1 (`playwright-core` in `package.json`) cannot install Chromium on Ubuntu 26.04. When GitHub retires the 24.04 image, checks and releases stop.

## Evidence

The comment on both pins names the failed v0.10.0 publish run 44997982002.

## Proof Needed

Playwright is upgraded to a version that supports the current Ubuntu image, the pins are moved, the browser steps pass, and a manual dry run of the publish workflow passes.
