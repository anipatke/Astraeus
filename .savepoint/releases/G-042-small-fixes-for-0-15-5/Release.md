---
id: G-042
title: "Small fixes, for 0.15.5"
status: planned
---

## Outcome

0.15.5 refuses a date that does not exist, explains how a recorded path runs between its samples, and carries the fixes already on main since 0.15.4.

## Why

Owner, 2026-12-29: the two "do now" Issues of the triage of 20 (I-226, I-101), chosen as the next work after G-041 ("yes" to "Shall I start on the two small fixes for 0.15.5?").

## Success Conditions

- O-123 is done with a Full Objective Check CLEAR.
- 0.15.5 published only on the owner's separate go; data peers unchanged (`>=0.15.0 <0.16.0`).

## Boundaries

**In scope:** the two fixes, their tests and docs. Already on main: the Developer drawer fix (I-245) and the smaller download (O-120).

**Out of scope:** the Developer drawer warning I-101 calls optional, the runner image (I-243), changes in the apps' repos, publishing without the owner's go.
