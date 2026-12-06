---
id: G-034
title: "Three clusters fixes, for 0.14.5"
status: planned
---

## Outcome

Astraeus 0.14.5, public API only, defaults unchanged except pure fixes: a card fact's value may be a list of lines (rows keyed by position); a tap on the body the camera already frames selects it without moving the camera; a body's surface picture is downloaded only when the body is first drawn as a visible disc.

## Why

Owner brief, 2026-12-06 (session plan-g034-20261206): clusters entries 7 and 8 (/home/user/code/clusters/docs/astraeus-improvements.md) plus the Sun picture download (sun-2k.jpg ~822 kB on every load). Entry 7 diagnosed in a browser: the first tap on the Sun runs `activatePreset(focusPresetFor(...))` (shell/AstraeusShell.tsx ~654-656), re-framing it at the default close distance and throwing away the host's 65 pc framing; later "stray" taps are real hits on a Sun that now fills the screen.

## Success Conditions

- O-110 done: each item with a test that fails on 0.14.4, README/CHANGELOG notes.
- 0.14.5 published; data peers unchanged (`>=0.14.0 <0.15.0`); each item re-verified from npm.

## Boundaries

**In scope:** the three items, tests, docs, release.

**Out of scope:** tap-to-fly for other bodies, a camera opt-out option, clusters repo changes.
