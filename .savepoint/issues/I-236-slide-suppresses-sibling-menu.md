---
id: I-236
title: "One viewer cancels a second viewer’s context menu"
type: defect
status: resolved
source:
  kind: check
  check: C-251
  actor: {role: checker, session: check-o116-20261228}
  at: '2026-12-27T22:09:40Z'
tasks: [T-535]
checks: [C-251, C-252, C-253]
guardrail_ids: [API-03]
severity: medium
resolution:
  disposition: verified
  check: C-253
  actor: {role: checker, session: recheck-o116-c253-20261228}
  at: '2026-12-27T23:37:00Z'
  reason: 'C-253 CLEAR: independently verified on b80a2036; two-root DOM probe confirmed sibling viewer B and host page context menus are never prevented after A''s right drag, A''s panel suppresses release menu only and clears on new press, middle button stops on A''s scene only, detach restores all, and all fresh gates passed.'
history:
  - at: '2026-12-27T22:09:40Z'
    actor: {role: checker, session: check-o116-20261228}
    kind: observed
    check: C-251
    note: 'Independently reproduced while checking O-116 at 0436475c.'
  - at: '2026-12-27T22:25:38Z'
    actor: {role: executor, session: plan-g039-20261228}
    kind: repair_attempted
    note: 'Owner 2026-12-28: "Fix all nine (Recommended)". A drag''s claim on a menu ends at any new press on the page and reaches only its own viewer; a menu over the host''s page is left alone. Middle-button habits are now also stopped on the scene''s own markers. slideGestures.test.ts I-236 covers a sibling viewer, the host''s page, the viewer''s own panel, and a new press inside the 500 ms. Red on 0436475c source, green after. Gates on the repaired tree: lint, typecheck, npm test (418 files, 6511 passed, 2 skipped), check:pack (1,876,158 / 539,694; limits raised by the owner to 1,876,600 / 540,200); build and check:public-build before the limit numbers changed; browser steps slide, views, look-out and two-viewers, docs/evidence/browser-steps-20261227T221910Z. Not run: the full tier, a real phone, Firefox, Safari.'
  - at: '2026-12-27T23:12:14Z'
    actor: {role: checker, session: recheck-o116-20261228}
    kind: rechecked
    check: C-252
    note: 'C-252 recheck at 72784acc: Proof Needed met. Independent two-root DOM probe confirmed sibling viewer B contextmenu defaultPrevented stayed false before, +171 ms after A release (with and without pointerdown on B) and later; host page stayed false; A''s own panel release was true and new press on A''s panel was false; middle mousedown/auxclick stopped on A''s canvas and sibling marker inside scene and untouched on A''s panel, B and host page; detach restored all. Stays open only because C-252 is NEEDS WORK on I-234; the next CLEAR Check closes this Issue as verified unless its files change.'
  - at: '2026-12-27T23:37:00Z'
    actor: {role: checker, session: recheck-o116-c253-20261228}
    kind: rechecked
    check: C-253
    note: 'C-253 CLEAR at b80a2036: Proof Needed independently re-verified via two-root DOM probe (sibling viewer, host page, own panel release vs new press, middle button on canvas/marker, detach; all fresh gates green); closed verified.'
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
