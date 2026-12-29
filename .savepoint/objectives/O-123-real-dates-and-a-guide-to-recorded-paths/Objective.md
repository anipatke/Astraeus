---
id: O-123
title: Real dates, and a guide to recorded paths
status: done
depends_on: []
release: G-042
priority: medium
rank: 1
last_check: C-264
---

# O-123: Real dates, and a guide to recorded paths

## Outcome

A time that names a day which does not exist is refused, and an app author can tell from the README how close together a path's samples must be.

## Why

I-226: "2026-02-30" is read as 2 March. I-101: the voyagers app gave daily samples through Voyager 1's Jupiter flyby and showed 180,300 km instead of 348,436 km. A two-body model of that flyby with daily samples and velocities gives 181,000 km, so the spacing explains it.

## Success Conditions

1. Text naming a day that does not exist, alone or with a time, is refused everywhere a moment is read, with the error that entry already gives for a bad moment. Real edge days (29 February in leap years, year 0000 included) are still read, to the same instant as before.
2. No other time input changes.
3. The README says how a position between samples is found, with and without `velocityKmS`, that the line itself runs straight from sample to sample, and how close samples must be for a close flyby, with figures a test holds.
4. CHANGELOG names the first as a change of behaviour. The public API is unchanged and the engine size limit holds.

## Architectural Considerations

- `timeInputMs` in `core/timeInput.ts` is the one conversion every moment goes through (its own comment), so the rule lives there.
- Guardrails: ARCH-03, API-01, API-05, TEST-01 to TEST-03, STYLE-05, STYLE-07.

## Decisions

1. Told in the triage that such dates "would give an error" after the fix (owner, 2026-12-29). None of the owner's apps holds one (searched voyagers, neo, belt, clusters, zodiac, visible, showers and Kids-Tutor).

2. Closure, after C-264 CLEAR: "if it's clear, close it and prepare 0.15.5" (owner, 2026-12-29).

## Boundaries

**In scope:** I-226, I-101's documentation.

**Out of scope:** a warning for sparse samples; drawing the line along the curve.
