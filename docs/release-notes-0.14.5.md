# Astraeus 0.14.5

## astraeus 0.14.5 (2026-12-06)

Two fixes and one addition for an app that shows star clusters; defaults unchanged apart from the fixes, and the `astraeus-data*` packages' `astraeus` peer stays `>=0.14.0 <0.15.0`.

First download of the packed example (`npm run measure:example`): 1,862,160 bytes raw, 534,440 bytes gzip, against 1,860,687 raw and 534,051 gzip at 0.14.4 (+1,473 raw, +389 gzip). The engine limit is now 1,862,500 raw and 535,000 gzip (owner: "Raise to 1,862,500 / 535,000 (Recommended)", O-110 T-506).

- Added (O-110 T-503): `CardFactInput.value` may be a non-empty list of non-empty texts, drawn as one line per entry in one fact tile; a text value looks as before, and an empty list or a bad entry throws the same error as a bad text. Fact rows are keyed by position, so two facts may share a label.
- Fixed (O-110 T-504): a tap or click on the body the camera already focuses or follows selects it (its card opens as the tap rule says) and leaves the camera where it is, instead of flying in to the default close framing; a tap on any other body still flies to it, and the object menu's Focus still re-frames.
- Fixed (O-110 T-505): a body's surface picture is fetched only once the body is first drawn as a disc (above the marker swap size) and kept after, instead of at load for every body; a scene where the Sun stays a glow no longer downloads the Sun's ~822 kB `sun-2k.jpg`. A body drawn as a disc at open still fetches at open, and the first draw and `onFirstDraw` still wait for its picture; a body that becomes a disc later draws in its flat colour until its picture lands.

### Breaking changes in 0.14.5

- None: additions only (`CardFactInput.value` also takes a list of texts).

Full details: `packages/astraeus/CHANGELOG.md`.

## astraeus-data 0.14.5

Released with `astraeus` 0.14.5; no change to the data. Every `astraeus-data*` package's `astraeus` peer stays `>=0.14.0 <0.15.0`.
