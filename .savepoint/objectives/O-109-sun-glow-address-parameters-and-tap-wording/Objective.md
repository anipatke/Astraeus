---
id: O-109
title: Sun glow address parameters and tap wording
status: in_progress
depends_on: []
release: G-033
priority: critical
rank: 1
---

# O-109: Sun glow address parameters and tap wording

## Outcome

1. The page address (when `address` is on) reads `sunglowmin` (number 0 to 400 → `sunGlow.minPx`) and `sunglowfalloff` (`fixed` or `distance` → `sunGlow.falloff`) like `sunglow`, with the same precedence (address, then `setLook`… as the look table defines), and writes them where the viewer writes its other look parameters (e.g. a copied view link), if it writes `sunglow`.
2. README "Page address" table lists them in the `sunglow` row family; the paragraph saying they have no address parameter goes. The 0.14.3 tap wording is corrected: a drawn glow caps the reach of a tap around the Sun, while a shown name stays a tap target (README where taps/labels are described, and the 0.14.4 CHANGELOG notes the clarification).

## Why

G-033. clusters entry 6: its "Distant Sun size" slider (on `sunGlow.minPx`) resets on a reload or cluster switch because the engine reads no parameter for it.

## Success Conditions

1. A table test over the address parser: `?sunglowmin=8` → minPx 8; `0`, `400` accepted; `-1`, `401`, `abc` handled as other bad range params are (same rule as `sunglow`); `?sunglowfalloff=distance`/`fixed` accepted; another word handled as other bad choice params are. The look table's mapping test covers the two new params.
2. A mount-level test: a viewer with `address: true` opened at `?sunglowmin=8&sunglowfalloff=distance` reads `handle.look.sunGlow` `{ falloff: "distance", minPx: 8 }`.
3. API lock unchanged (no public type change) unless `LookParam` is public, then additions only; CHANGELOG `## 0.14.4` with an empty breaking list.
4. Full Objective Check CLEAR; 0.14.4 published (owner: "Yes: sunglowmin / sunglowfalloff, 0.14.4 (Recommended)"); the params re-verified from npm.

## Architectural Considerations

- One look table (`app/look.ts` `LOOK_FIELDS`, `LookParam`); a `choice` field with an address parameter may need the address reader to support choice values — reuse whatever parses `on`/`off`-style params rather than a special case.
- Engine gzip headroom on the runner was ~47 B at 0.14.3; any cap raise goes to the owner with measured numbers.
- Guardrails: API-03, API-07, ARCH-02, TEST-01..04, STYLE-07, STYLE-10.

## Decisions

Owner, 2026-12-06: "Keep names tappable, fix the wording (Recommended)"; "Yes: sunglowmin / sunglowfalloff, 0.14.4 (Recommended)" (names, version, release routine as 0.14.3, size asked with numbers). Run under the standing orchestration rules (branch o109-sun-glow-address).

## Boundaries

**In scope:**
- Two address parameters, wording fix, tests, Full Check, merge, release, npm verification.

**Out of scope:**
- Label tap behaviour; `setLook` merge semantics (it replaces the whole look, as documented); clusters changes.
