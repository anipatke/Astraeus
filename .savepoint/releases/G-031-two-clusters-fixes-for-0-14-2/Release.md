---
id: G-031
title: "Two clusters fixes, for 0.14.2"
status: planned
---

## Outcome

Astraeus 0.14.2 fixes two 0.14.1 bugs the clusters app found (/home/user/code/clusters/docs/astraeus-improvements.md entries 3 and 4): the top bar measures a drop-down picker as it is drawn, so nothing is pushed off screen at 375x667; and a scene whose sky stays hidden never downloads the sky star file. No new public API, defaults unchanged, released as a patch.

## Why

Owner brief, 2026-12-05 (pasted in session plan-g031-20261205): "Please plan and release an Astraeus 0.14.2 patch with two fixes the "clusters" app found in 0.14.1". The bar fix is urgent: M7 and M39 lose their Menu button on phones. The download is a CHANGELOG mismatch with 0.14.1 (O-106 T-490). Owner confirmed the plan and asked to run it through: "Yes, plan and run it (Recommended)".

## Success Conditions

- O-107 is done: both fixes with tests that would have caught them, CHANGELOG 0.14.2 entries.
- 0.14.2 published on the owner's yes; data peers unchanged (`>=0.14.0 <0.15.0`).

## Boundaries

**In scope:** the two fixes, their tests, docs, release.

**Out of scope:** new public API, changes in the clusters repo, other bar or sky behaviour.
