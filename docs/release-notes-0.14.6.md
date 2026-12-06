# Astraeus 0.14.6

## astraeus 0.14.6 (2026-12-06)

Fixes from a code audit, plus dead-code removal (O-111); no public type or default changes, and the `astraeus-data*` packages' `astraeus` peer stays `>=0.14.0 <0.15.0`.

First download of the packed example (`npm run measure:example`): 1,862,137 bytes raw, 534,580 bytes gzip, against 1,862,160 raw and 534,440 gzip at 0.14.5 (-23 raw, +140 gzip). The engine limit stays 1,862,500 raw and 535,000 gzip.

- Fixed (O-111 T-507): `Scene.panels` and `Scene.views` no longer throw `bad-panels` when a panel names a fixed-point set or point id; `mount` and the reads now share one list of the ids a panel may name.
- Fixed (O-111 T-507): `addBodyFromElements` reads its validity moments as `TimeInput` allows (date-only and offset ISO text, as well as `Z` text), and a moment outside the Date range (for example `1e16`) throws `bad-element` naming the field instead of a raw `RangeError`.
- Fixed (O-111 T-507, I-223): an `addBodyFromElements` validity moment must fall in years 0000-9999 UTC; one inside the Date range but outside those years (for example `8.64e15`) throws `bad-element` naming the field instead of an uncoded error.
- Fixed (O-111 T-507): a Symbol given as a time throws `bad-time` instead of a raw `TypeError`.
- Fixed (O-111 T-507): under React StrictMode (development), the sky lines (ecliptic, celestial equator) are drawn again after the view is freed and reused, instead of vanishing.
- Fixed (O-111 T-508): `scene.look.interface` is frozen like the other parts of the look (every object-valued part is now frozen, whatever it is called).
- Fixed (O-111 T-508): `<AstraeusScene onReady>` that throws reports the error to `onError` (or `console.error` without one) instead of an unhandled promise rejection.
- Fixed (O-111 T-508): the loaded-from time of a body's recent path is null past the end of the data, where it used to answer from the last chunk.
- Fixed (O-111 T-510): the viewer's clock now stays at the opening time (`setTime`, or the timeline start) until the first frame is drawn, then plays from there. Since 0.14.5 the first frame waits for the pictures of bodies drawn as discs, and the clock ran during that wait, so a fast-playing scene's first frame could open minutes past its start. A host `setTime`, pause or rate change before the first draw still lands.
- Internal (O-111 T-509): dead code removed (unused moon-system compositions, discrepancy helpers, a Jupiter-moon install alias, a test-only helper); no public change.

### Breaking changes in 0.14.6

- None.

Full details: `packages/astraeus/CHANGELOG.md`.

## astraeus-data 0.14.6

Released with `astraeus` 0.14.6; no change to the data. Every `astraeus-data*` package's `astraeus` peer stays `>=0.14.0 <0.15.0`.
