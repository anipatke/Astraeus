---
id: G-037
title: "Clusters asks, for 0.15.1"
status: planned
---

## Outcome

Astraeus 0.15.1 answers the clusters app's six asks on 0.15.0 (`/home/user/code/clusters`, public API only) with general, opt-in additions and two layout fixes: a scale aid's label stays on screen; the phone Menu's display panel no longer covers the drawer handle; `KM_PER_LY` and `formatDistance` are public; a host can hide the bar's Info button and object picker; a new `barButton` part gives a host a bar button that reports presses and whose label the host changes at run time.

## Why

Clusters app brief, pasted by the owner 2026-12-07 (session plan-g037-20261207). Owner chose "All four (Recommended)" (items 1-5) and "Include it" (item 6, the two-state button wish).

## Success Conditions

- O-113 is done: each item with a test that would have caught its absence, README notes, CHANGELOG 0.15.1 entries, Full Objective Check CLEAR.
- 0.15.1 published on the owner's go; data peers unchanged (`>=0.15.0 <0.16.0`); each item re-verified from a scratch consumer installing 0.15.1 from npm.

## Boundaries

**In scope:** the six items, their tests, docs, release and post-publish verification.

**Out of scope:** changes in the clusters repo; a public read of an aid's label text (the exported formatter covers it); other bar or label behaviour.
