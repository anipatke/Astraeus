---
id: G-030
title: "What the clusters app needs, for 0.14.1"
status: planned
---

## Outcome

Astraeus 0.14.1 gives a host whose scene is the Sun plus fixed-point sets (the clusters app at /home/user/code/clusters) everything that app needs before its stage three (cluster bar, sliders and cards), through the public API only. Point-size sliders appear for fixed-point scenes. The picker can always be a drop-down. A live `pointBrightness` look exists, with a ready-made `lookSliders` panel block. Top-bar views can show and hide fixed-point sets. Hosts get a frame-rate report. The sky star file is fetched only once the sky is shown. Every addition is optional, its default unchanged, and documented in the README, the CHANGELOG and the API reference, with tests.

## Why

The owner's brief, 2026-12-05 (pasted in session plan-g030-20261205): "Plan an Astraeus release (after 0.14.0) that covers what the "clusters" app needs before its stage three". The app's gap write-ups are entries 1 and 2 of /home/user/code/clusters/docs/astraeus-improvements.md. Owner decisions that day, asked one at a time:

1. Brightness is one look setting for every fixed-point set ("One brightness setting (Recommended)"), not a per-set call.
2. The Hyades demo's Sizes panel becomes a ready-made engine part any host can put in its bar ("I like the brightest and dimmest sliders in the demo, letrs just expose that"; confirmed "Yes, ready-made panel part (Recommended)").
3. Main/All works by teaching views about fixed-point sets ("Teach views about star sets (Recommended)"), not a second picker.
4. Version 0.14.1 ("0.14.1"), so the data packages' peer range `>=0.14.0 <0.15.0` stays valid.
5. Plan confirmed ("Confirm the plan (Recommended)"): https://claude.ai/artifact/Vz6KPzoopfF2pnaG576HTK

## Success Conditions

- O-106 is done: each item has its public name, README, CHANGELOG and API reference entry, and tests, as its Objective lists.
- The release is prepared as 0.14.1 (additions only, data peers unchanged); publishing happens only on the owner's yes, through a GitHub release.
- The owner is told the version and the exact API name for each item, so clusters can upgrade and close its two improvement entries.

## Boundaries

**In scope:** engine additions to `packages/astraeus`, the Hyades demo adopting `lookSliders`, docs, tests, release prep.

**Out of scope:** any change in the clusters repo, a per-set look call, a second bar picker, new demos, changed defaults, breaking changes.
