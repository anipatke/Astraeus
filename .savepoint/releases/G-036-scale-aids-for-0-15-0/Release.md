---
id: G-036
title: "Scale aids, for 0.15.0"
status: planned
---

## Outcome

Astraeus 0.15.0 adds four opt-in scale aids (distance rings, boundary sphere, live distance readout, floor grid) as shelf parts with display switches, and a `switchToggles` panel block so a host puts the aids' on/off in its own settings panel beside `lookSliders`. Existing scenes unchanged; every aid absent unless added.

## Why

Owner brief, 2026-12-06 (session plan-g036-20261206), for the clusters app (/home/user/code/clusters; sketches on https://claude.ai/artifact/F5dRyFUr2jwKiGyaEjn9xt "Sketches"). Minor version because it adds public API. Design: docs/architecture/scale-aids.md, plan page https://claude.ai/artifact/8J5uuyckeZNLUpt5uB2DUN, owner "Yes, build it as recommended (Recommended)".

## Success Conditions

- O-112 done: each aid and switchToggles with tests, README "Scale aids" section with toggles and sliders in one panel, phone layout checked at 375x667 and 1280x720.
- 0.15.0 published; data peers move to `>=0.15.0 <0.16.0`; each part verified from npm.

## Boundaries

**In scope:** the five parts, their switches, looks and address params, docs, release.

**Out of scope:** measured line with ticks, depth cues, minimap, powers-of-ten path, a pc/ly unit setting, clusters repo changes.
