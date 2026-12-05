---
id: G-032
title: "Four clusters items, for 0.14.3"
status: planned
---

## Outcome

Astraeus 0.14.3 gives the clusters app (/home/user/code/clusters) four opt-in items through the public API, with defaults unchanged: a Sun glow that can shrink with camera distance to a floor; an option that opens a card on the first tap on phones; a host selection that refuses a point whose fixed-point set the view hides; a Sun tap area no larger than its drawn glow. A `lookSliders` Sun size slider already works and is pinned by a test.

## Why

Owner brief, 2026-12-06 (pasted in session plan-g032-20261206): "Please plan and release an Astraeus 0.14.3 patch for the "clusters" app (/home/user/code/clusters). Rules: Public API only. Defaults unchanged. Each item is optional for hosts." Main request: in a Sun-plus-fixed-points scene the Sun's glow never gets smaller than `sunGlow.sizePx`, wherever the camera is.

## Success Conditions

- O-108 is done: each item with a test that would have caught its absence, README notes, CHANGELOG 0.14.3 entries.
- 0.14.3 published; data peers unchanged (`>=0.14.0 <0.15.0`); each item re-verified against the published package from a fresh scratch consumer.

## Boundaries

**In scope:** the four items, their tests, docs, drawer controls, release, post-publish verification.

**Out of scope:** changes in the clusters repo; a magnitude scale for fixed points; other tap or selection behaviour.
