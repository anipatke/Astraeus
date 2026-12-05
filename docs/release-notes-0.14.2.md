# Astraeus 0.14.2

## astraeus 0.14.2 (2026-12-05)

Two fixes found by an app that shows star clusters; no public API change, defaults unchanged, and the `astraeus-data*` packages' `astraeus` peer stays `>=0.14.0 <0.15.0`.

First download of the packed example (`npm run measure:example`): 1,859,406 bytes raw, 533,521 bytes gzip, against 1,859,037 raw and 533,441 gzip at 0.14.1 (+369 raw, +80 gzip). The engine limit is now 1,860,000 raw and 533,900 gzip (owner: "Yes, raw to 1,860,000 (Recommended)", "Raise to 533,900 (Recommended)", O-107 T-495).

- Fixed (O-107 T-493): a drop-down picker (`display: "select"`, or an `"auto"` picker in its compact form) is now measured by its widest option label, capped at the same width as the drawn select, so the bar no longer keeps a button it has no room for and pushes the Menu button off a 375 px screen.
- Fixed (O-107 T-494): a viewer opened with `setLook({ skyVisible: false })` no longer downloads the sky star file (`hyg-v42-naked-eye.json`, about 141 kB gzip) at mount. 0.14.1 made only the sky view wait; the viewer's star status still fetched the file on every load, contrary to the 0.14.1 note. The file is now requested the first time the sky is shown, or when a sky figure names a star.

### Breaking changes in 0.14.2

- None: no public name or type changed.

Full details: `packages/astraeus/CHANGELOG.md`.

## astraeus-data 0.14.2

Released with `astraeus` 0.14.2; no change to the data. Every `astraeus-data*` package's `astraeus` peer stays `>=0.14.0 <0.15.0`.
