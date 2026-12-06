---
id: I-228
title: The four aid switches never apply in a mounted viewer, so toggles, setSwitch and the readout's switch do nothing
type: defect
status: open
source:
  kind: check
  check: C-244
  actor: {role: checker, session: check-o112-20261206}
  at: '2026-12-06T07:50:11Z'
tasks: [T-511, T-512, T-513, T-516]
checks: [C-244]
guardrail_ids: [TEST-01]
severity: high
history:
  - at: '2026-12-06T07:50:11Z'
    actor: {role: checker, session: check-o112-20261206}
    kind: observed
    note: 'Found by the O-112 Full Objective Check real-browser probe (1280x720 and 375x667).'
    check: C-244
---

# I-228: The four aid switches never apply in a mounted viewer, so toggles, setSwitch and the readout's switch do nothing

## Summary

`packages/astraeus/src/app/App.tsx:998-999` binds the aid switches with `aids: { present: new Set(), // no aid parts exist yet in this step ... }`, a T-511 placeholder that later steps never replaced with the aid kinds the scene actually added. `displaySwitchItems` (`app/displaySwitches.ts:159`, `:182`) therefore marks `distanceShells`, `boundarySpheres`, `distanceReadout` and `floorGrid` as not applying in every scene, and drops them from the switch items that everything else reads.

Effects, all in a scene that added all four aids and placed their switches (`"developer"`, as the README example does):

- `handle.switches` is `{"labels":true}`: no aid switch is listed.
- `handle.setSwitch("floorGrid", false)` throws `SceneError: setSwitch: "floorGrid" is not a switch the scene placed (labels)`.
- The `switchToggles` block with four aid toggles draws its `.shelf-switch-toggles` section with no buttons at all (`[]` at both sizes). Its catalogue example shows only its Labels row; `journey-catalogue.mjs` checks only that the panel's words are there.
- With `setLook({ distanceReadout: { on: false } })` the readout tile stays shown (`useShelfTile` reads `runtime.switches.read()`, which lacks the id, so `on[switch] !== false` stays true), although the scene half stops writing. The tile is therefore never hidden by its switch.
- A switch placed `"top-bar"` or `"panel"` draws no button.

The aids themselves do hide through `setLook({ <id>: { on: false } })` and the address (`?shells=off`). Only the switch path is broken.

Violates O-112 Success Conditions 2 and 3 and the Outcome (`switchToggles` bound both ways to live display switches; each aid a display switch; readout hidden while its switch is off), and scale-aids.md "switchToggles" and "Switch ids".

## Evidence

- Probe app: scratch `check-o112/app` (engine source by alias), `p1.cjs` and `p2.cjs`/`p3.cjs`/`p4.cjs` at 1280x720 and 375x667, recorded in C-244.
- Unit tests pass because `displaySwitches.test.ts` feeds `present` directly, and `switchToggles.test.ts` covers only `labels`. Its `floorGrid` case is a scene *without* a grid ("a placed switch with nothing to show draws no row"). No test mounts a scene that holds an aid and reads its switch.

## Proof Needed

- App binds `present` from the scene's aids (each `SceneAidPart.switch` in the definition, the readout tile's aid included).
- A mounted-viewer test, one table over all four aid kinds: with the aid added and its switch placed `"developer"`, `handle.switches` lists it, a `switchToggles` row shows and pressing it sets the switch (the aid's look `on` follows), `handle.setSwitch` moves the row, and for `distanceReadout` the tile hides while the switch is off. A switch placed `"top-bar"` draws its bar button.
- The `catalogue` browser step asserts the `switchToggles` example's Grid row is present and toggles.
