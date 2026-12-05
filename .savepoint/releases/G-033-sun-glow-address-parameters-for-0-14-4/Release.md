---
id: G-033
title: "Sun glow address parameters, for 0.14.4"
status: planned
---

## Outcome

Astraeus 0.14.4 reads the two 0.14.3 Sun glow looks from the page address (`sunglowmin`, `sunglowfalloff`, alongside `sunglow`), and its docs say plainly that a drawn glow caps the Sun's own tap reach while its shown name stays a tap target.

## Why

Owner brief, 2026-12-06 (session plan-g033-20261206), two follow-ups from the clusters app on 0.14.3 (/home/user/code/clusters/docs/astraeus-improvements.md entry 6, and a tap report). Diagnosis of the tap report (browser repro on the clusters scene): hits 8–49 px right of the Sun are its name label (a tap target by design since O-022); hits at 120/150 px were an artefact (misses keep the Sun's default selection); the glow cap works as built. Owner: "Keep names tappable, fix the wording (Recommended)"; "Yes: sunglowmin / sunglowfalloff, 0.14.4 (Recommended)".

## Success Conditions

- O-109 done: both parameters with tests, README/CHANGELOG wording corrected.
- 0.14.4 published; data peers unchanged (`>=0.14.0 <0.15.0`); the parameters re-verified from npm.

## Boundaries

**In scope:** the two address parameters, the wording fix, release.

**Out of scope:** label tap behaviour, other looks, clusters repo changes.
