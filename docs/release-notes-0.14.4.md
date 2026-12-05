# Astraeus 0.14.4

## astraeus 0.14.4 (2026-12-06)

Two follow-ups for an app that shows star clusters; additions only, defaults unchanged, and the `astraeus-data*` packages' `astraeus` peer stays `>=0.14.0 <0.15.0`.

First download of the packed example (`npm run measure:example`): 1,860,687 bytes raw, 534,051 bytes gzip, against 1,860,534 raw and 533,999 gzip at 0.14.3 (+153 raw, +52 gzip). The engine limit is now 1,861,500 raw and 534,600 gzip (owner: "Raise to 534,600 / 1,861,500 (Recommended)", O-109 T-502).

- Added (O-109 T-501): the address parameters `sunglowfalloff` (`fixed` or `distance`) and `sunglowmin` (0 to 400) set the looks `sunGlow.falloff` and `sunGlow.minPx` when `address` is on, like `sunglow`; a word the parameter does not allow, or a number outside its range, is ignored with a console warning.
- Docs (O-109 T-501): corrects the 0.14.3 tap wording: a drawn glow caps how far from the Sun a tap on the sky reaches, while a shown name stays a tap target. No behaviour change.

### Breaking changes in 0.14.4

- None: additions only (the address parameters `sunglowfalloff` and `sunglowmin`).

Full details: `packages/astraeus/CHANGELOG.md`.

## astraeus-data 0.14.4

Released with `astraeus` 0.14.4; no change to the data. Every `astraeus-data*` package's `astraeus` peer stays `>=0.14.0 <0.15.0`.
