---
id: O-112
title: Scale aids and switch toggles
status: in_progress
depends_on: [O-111]
release: G-036
priority: high
rank: 1
---

# O-112: Scale aids and switch toggles

## Outcome

As designed in docs/architecture/scale-aids.md: `switchToggles` (panel block bound both ways to live display switches); four switch ids `distanceShells`, `boundarySpheres`, `distanceReadout`, `floorGrid` whose state is a boolean look read from the address (`shells`, `boundary`, `distances`, `grid`); numeric looks `distanceShells.opacity`, `boundarySpheres.opacity`, `floorGrid.opacity`, `floorGrid.spacing` (params `shellsopacity`, `boundaryopacity`, `gridopacity`, `gridspacing`) drivable by `lookSliders`; four aid factories `distanceShells`, `boundarySphere`, `distanceReadout`, `floorGrid` added with `scene.addParts`, each lazily loaded; `KM_PER_PC` and `AidPlane` exported.

## Why

G-036; the clusters app's "Sizes, sky and scale" panel (owner board decision 2026-12-06: the 3D scale ideas become Astraeus display switches).

## Success Conditions

1. Per part: input checks (`bad-part`, `duplicate-id`), behaviour tests named in each Task, and a README example.
2. `switchToggles`: a press sets the switch; `handle.setSwitch` moves the toggle; a toggle for an unplaced switch is `bad-part` at build.
3. Each aid hides with its switch and (boundary sphere) with its set's view; distance shells and the grid read from inside (camera at the Sun) and outside; the readout updates as the camera moves and stays clear at 375x667 and 1280x720.
4. First-open bytes measured after the core steps; scenes without aids grow only by the shared machinery; any cap raise to the owner with numbers. check-shelf-split proves each aid loads only when imported.
5. API lock gains only the named additions; CHANGELOG `## 0.15.0`; data peers `>=0.15.0 <0.16.0`; Full Objective Check CLEAR with real-browser probes of each part at both sizes; 0.15.0 published (owner brief: "Then publish"); each part verified from npm.

## Architectural Considerations

docs/architecture/scale-aids.md (contract, files, risks). Guardrails: API-01..07, ARCH-02, ARCH-04, TEST-01..04, STYLE-05, STYLE-07, STYLE-10.

## Decisions

Owner, 2026-12-06: "Yes, build it as recommended (Recommended)" — camelCase switch ids; host-only switches placed "developer"; rings default, "globe" optional; readout as a tile; km + KM_PER_PC; colour as input; aids start on; Labels switch hides aid labels; grid spacing as a multiplier; size cap asked with measured numbers. Version 0.15.0 named in the brief. Standing orchestration rules (branch o112-scale-aids after 0.14.6 is published).

Owner review on the preview, 2026-12-06 (after the build, before publishing): "Drop the rings from 0.15.0" (rings round the Sun are pointless unless they relate the Sun and the cluster); "Drop it from 0.15.0" (floor grid: unclear on screen); boundary sphere "kinda interesting, lets leave that"; readout units "Light-years only (Recommended)", then "Drop it; use the existing tile (Recommended)" (the need is the fixed Sun-to-cluster distance, which the existing readoutTile or info panel shows); "Yes, trim, recheck, then ask me (Recommended)" (re-measure and lower the size limits where possible; owner go before publishing). 0.15.0 is now `boundarySphere` + `switchToggles` (+ the shared lazy aid stage and the opening-clock fix). Then, owner: "why not just the ability to draw a line between the sun and the centre of the cluster with disance in LY" -> "Yes, add it to 0.15.0 (Recommended)": a `distanceLine` aid (T-520). Owner on the review page: "todal radius needs a number too" -> the boundary sphere's label shows its radius in light-years by default ("Tidal radius · 33 light-years"; `units: "pc"` for parsecs), sharing the line's formatter. Owner: "also why isnt sizes sky and scale in the settings" -> "Yes, in 0.15.0": a panel's button may go in the bar's Menu (T-521). Owner: "1 display panel that projects can choose to display what to show and default toggles"; asked whether to drop switchToggles: "I dont need to have it in its own panel, just in a settings panel is fine with everything else" -> switchToggles is dropped (T-522); the aid switches sit in the existing Display panel (`setSwitches` place "panel", `on`, `label`). Then, shown the Developer drawer: "YES, this needs to go into the developer drawe" / "under its own heading is best" -> a "Scale aids" fold in the Developer drawer (T-523) with each present aid's on/off and strength. Owner: "and uesrs should be able to hide/remove individual controls/sections dependeing on whatthey are building" -> "In 0.15.0 (Recommended)": `developerTools: { hide: [...] }` naming drawer sections and single controls (T-524).

## Boundaries

**In scope:** the five parts, looks, switches, address params, README, CHANGELOG, Design reconciliation, Full Check, release, npm verification.

**Out of scope:** later candidates listed in G-036; clusters repo changes.
