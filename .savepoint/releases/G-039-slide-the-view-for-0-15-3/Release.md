---
id: G-039
title: "Slide the view, for 0.15.3"
status: planned
---

## Outcome

An app can let its visitors slide (pan) the orbit camera away from its object, by mouse, touch or keyboard, and get back to centre easily. Off by default.

## Why

In The Visible Stars (astraeus 0.15.2, public API only) every drag turns the camera round its focus object, and the app cannot work around it: an orbit pose must name an object and `setCamera` cannot centre on empty space.

## Success Conditions

- O-116 is done with a Full Objective Check CLEAR.
- 0.15.3 published only on the owner's separate go; data peers unchanged (`>=0.15.0 <0.16.0`).

## Boundaries

**In scope:** the engine change, its tests and docs.

**Out of scope:** look-out mode, free flight, camera roll, changes in the visible repo, publishing without the owner's go.
