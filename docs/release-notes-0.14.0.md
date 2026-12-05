# Astraeus 0.14.0

## astraeus 0.14.0 (2026-12-05)

Fixed-point sets become public: `scene.addFixedPoints` draws catalogues of stars, clusters or any points at fixed places, each with its own colour and size. A minor bump: new public members, and one new error code that an exhaustive `switch` over `SceneErrorCode` must handle (below, with its migration); the `astraeus-data*` packages' `astraeus` peer moves to `>=0.14.0 <0.15.0`.

First download of the packed example (`npm run measure:example`): 1,854,711 bytes raw, 531,997 bytes gzip (code and styles loaded on first open), against 1,849,338 raw and 530,472 gzip at 0.13.0 (+5,373 raw, +1,525 gzip; the owner raised the engine caps to 1,855,000 raw / 532,500 gzip for this release). The drawing code loads only for a scene that holds a set.

- Added: `scene.addFixedPoints(input)` with the types `FixedPointsInput` and `FixedPointInput`: points at fixed places about a body (EQJ km), each with its own sRGB colour and a size in CSS px (`sizesPx`) or from 0 to 1 (`sizeWeights`), `sizeScale`, a host `picture`, `blending: "additive"`, `flicker` (off under reduced motion; a still scene asks for 12 frames a second, not 60) and `listed: false` to keep a set out of the Object menu. A set is a menu item and a focus target, `selectable` points answer a tap with a card that takes a body-set member's card fields, and the camera's reach widens to cover it. No longer marked experimental.
- Added: looks `pointMaxPx` (weight 1, default 6) and `pointMinPx` (weight 0, default 1), each 0 to 32 px, live through `setLook`, the page address (`pointmax`, `pointmin`) and two Developer drawer sliders; `LookRead` has the two new fields.
- Changed: fixed points report to the diagnostics readout; size checks accept only finite, ordered sizes; the small input checks shared by many calls live in one place (errors and messages unchanged).

### Breaking changes (with migration)

- `SceneErrorCode` has a new code, `bad-fixed-points` (bad input to `addFixedPoints`). Migration: a `switch` over `SceneErrorCode` needs the case; code that does not switch on codes needs nothing.

Full details: `packages/astraeus/CHANGELOG.md`.

## astraeus-data 0.14.0

Released with `astraeus` 0.14.0; no change to the data. Every `astraeus-data*` package's `astraeus` peer moves to `>=0.14.0 <0.15.0`.
