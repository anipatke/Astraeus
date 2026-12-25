---
id: G-038
title: "Fast tappable stars, for 0.15.2"
status: planned
---

## Outcome

A scene can make thousands of fixed points tappable without slowing down: names that are off, or hidden behind other names, cost almost nothing per frame, and the Labels switch leaves out points that never asked for a name.

## Why

The visible app (`/home/user/code/visible`) wants all 8,714 stars tappable; 0.15.1 manages 8 frames a second with them in the app's test (brief: `/home/user/code/visible/docs/engine-fixes/tappable-stars.md`, 2026-12-25).

## Success Conditions

- O-114 is done with a Full Objective Check CLEAR.
- 0.15.2 published only on the owner's separate go; data peers unchanged (`>=0.15.0 <0.16.0`).

## Boundaries

**In scope:** the engine change, its tests and docs.

**Out of scope:** changes in the visible repo; finding tapped points only on a tap or hover; publishing without the owner's go.
