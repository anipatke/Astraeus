# Astraeus 0.14.3

## astraeus 0.14.3 (2026-12-06)

Four opt-in items for an app that shows star clusters; additions only, defaults unchanged, and the `astraeus-data*` packages' `astraeus` peer stays `>=0.14.0 <0.15.0`.

First download of the packed example (`npm run measure:example`): 1,860,534 bytes raw, 533,999 bytes gzip, against 1,859,406 raw and 533,521 gzip at 0.14.2 (+1,128 raw, +478 gzip). The engine limit is now 1,861,000 raw and 534,300 gzip (owner: "Raise to 1,861,000 / 534,300 (Recommended)", O-108 T-500).

- Added (O-108 T-496): the looks `sunGlow.falloff` (`"fixed"`, the default, or `"distance"`) and `sunGlow.minPx` (0 to 400, default 4) make the Sun's glow shrink with the camera's distance past 1 parsec, down to `minPx`; defaults unchanged, no address parameter. `handle.look.sunGlow` reads both, the Developer drawer has a "Shrink with distance" switch and a "Smallest Sun" slider, and `lookSliders` can drive `sunGlow.sizePx`, `sunGlow.brightness`, `sunGlow.scale` and `sunGlow.minPx`.
- Added (O-108 T-499): `openCardOnTap?: boolean` on `MountOptions` and `AstraeusScene` (default false): on the phone layout a tap on a body, selectable point or sky figure opens its card at once, as on a wide screen; story-panel selections still keep the card closed. Wide screens are unchanged.
- Fixed (O-108 T-497): a body whose glow is drawn can be tapped only within its glow, so a tap on empty sky beside a small Sun glow selects nothing (the tap area is the larger of the disc and the smaller of the pointer's reach and the glow's radius); bodies without a glow, or with the glow off, are unchanged.
- Fixed (O-108 T-498): a selectable fixed point whose set the showing view hides is hidden too: `setSelected` and `setCamera({ focus })` on it throw `bad-selection` and `bad-camera` as their docs say, and a view switch that hides the selected point drops the selection.

### Breaking changes in 0.14.3

- None: additions only (`SunGlowLook.falloff`, `SunGlowLook.minPx`, the two extra fields `handle.look.sunGlow` reads, `MountOptions.openCardOnTap`, `AstraeusSceneProps.openCardOnTap`).

Full details: `packages/astraeus/CHANGELOG.md`.

## astraeus-data 0.14.3

Released with `astraeus` 0.14.3; no change to the data. Every `astraeus-data*` package's `astraeus` peer stays `>=0.14.0 <0.15.0`.
