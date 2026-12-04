---
id: G-029
title: "Hyades: three ways to draw stars, compared"
status: planned
---

## Outcome

An internal, local-only Hyades demo draws the same real 927-member snapshot three switchable ways: A, Astraeus's own points; B, Star Explorer's core, halo and spike treatment; C, Astraeus points with the rich look on at most 5% of stars. The owner gets matched visuals and device timings at 1,000, 2,000 and 5,000 stars to choose a stellar renderer. This Goal is a spike: it ends at a review checkpoint, and the choice is the owner's.

Reopened 2026-12-05 (owner: "Reopen G-029") for the outcome of the comparison. The chosen renderer, C, lands on main as a lean public `addFixedPoints` API with live star-size settings, and the Hyades demo moves to main in C only (O-104). Then the Hyades demo goes on the public site as the landing page's fourth demo, and both land on main in one merge (O-105; owner: "lets hold off merge until we put it up on the public site"). A separate Pleiades project then tests whether that API is enough.

## Why

Owner brief, 2026-12-04 (pasted in session plan-g029-20261204): "choose an approach based on visual quality and measured performance, not to commit to a renderer upfront". A later, separate Pleiades project will consume the chosen approach. Owner decisions that day, asked one at a time:

1. Run it as a tracked experiment Goal on its own branch, never merged until the owner decides. This is an explicit exception to the 2026-10-24 "no more demos" rule, for this internal demo only.
2. The owner runs the speed tests on a real phone and desktop through a benchmark page on the local preview. This machine's headless browser draws in software, so its timings aren't representative.
3. The background star sky is off in the Hyades scene (existing `sky: false` look). The cluster and Aldebaran are drawn alone, with no doubled bright members.
4. Plan confirmed as presented (https://claude.ai/artifact/15ieZczYEy27CuLTebxSKf): seven steps, an experimental fixed-position points layer, all 927 members frozen at J2016.0, and the 42 members with G ≤ 6 as C's rich subset.

## Success Conditions

- One Hyades scene with a quick A/B/C switch, opening in the Earth view, time frozen with `setTimeline({ none: true, at: J2016.0 })`, and Astraeus panels and info cards.
- The real snapshot (source, epoch, units, frame, membership and depths documented) is kept apart from the seeded stress points, and both are kept out of the engine bundle.
- The owner's benchmark table (device, browser, median and 95th-percentile frame time, draw calls, labels) covers 1k, 2k and 5k for A, B, C off and C at the 5% ceiling (50, 100 and 250 rich), with 10k as a stretch. Tests that couldn't run are named.
- Matched captures from the Earth view and the same orbit through the core. Existing Sun, planet lighting, belt and meteor behaviour shown unchanged.
- A review page with what was reused or extracted, the visuals, the table and a recommendation, with the owner's decision still open.

- O-104 (added on reopening): `addFixedPoints` is a documented public call on main. It has body-set card fields and keeps twinkle without stopping the scene from idling. The brightest and faintest point sizes are look settings with live sliders. The repeated api input checks are shared. The Hyades demo is local-only on main, in C only. The engine's first download fits main's limit as raised to the measured size with the owner's approval.

## Boundaries

**In scope:** a generic, experimental, undocumented fixed-position points layer in the engine; the internal Hyades demo package; local-only site registration; the benchmark page; the review page.

**Out of scope:** the Pleiades project, merging or pushing the branch (a pushed branch builds a Vercel preview), any release or npm publish, a stable public API for the layer, changes to Sun visuals, Solar System lighting or time controls, and Star Explorer's palette, layout, type, controls or preview cards.
