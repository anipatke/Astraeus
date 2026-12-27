---
id: I-236
title: "One viewer cancels a second viewer’s context menu"
type: defect
status: open
source:
  kind: check
  check: C-251
  actor: {role: checker, session: check-o116-20261228}
  at: '2026-12-27T22:09:40Z'
tasks: [T-535]
checks: [C-251]
guardrail_ids: [API-03]
severity: medium
history:
  - at: '2026-12-27T22:09:40Z'
    actor: {role: checker, session: check-o116-20261228}
    kind: observed
    check: C-251
    note: 'Independently reproduced while checking O-116 at 0436475c.'
---

# I-236 — One viewer cancels a second viewer’s context menu

## Summary

C-251 matrix A; O-116-SC1/4, T-535 per-viewer defaults.

## Evidence

Mount two adjacent viewers with panning enabled only on A. Right-click A, release, then right-click B within 500 ms. A separate context-menu event on B before the first click or after 500 ms is a control.

B should retain its native menu. In the two-root DOM probe the default-prevented flags for B before, 171 ms after A’s release, and later were false, true, false.

packages/astraeus/src/app/scenePointer.ts:43 treats every document target in that time window as belonging to A. The document listener has no test for an unrelated new press or for containment in A’s own viewer.

## Proof Needed

Exercise an actual new right press in a sibling viewer and a host-page element within the grace interval, alongside release over A’s own panel. slideGestures.test.ts:235 explicitly expects suppression on an outside element used as a stand-in for that panel.
