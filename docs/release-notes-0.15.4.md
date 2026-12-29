# Astraeus 0.15.4

## astraeus 0.15.4 (2026-12-29)

Smooth wheel zoom (O-117). Every `astraeus-data*` package keeps its `astraeus` peer `>=0.15.0 <0.16.0`.

First download of the packed example (`npm run measure:example`): 1,877,112 bytes raw, 540,005 bytes gzip (+925 raw, +299 gzip against 0.15.3). The engine limit is 1,877,500 raw and 540,500 gzip.

- Changed (O-117 T-539, I-241): the mouse wheel (and a trackpad's scroll or pinch) zooms in a smooth glide instead of a jump per click, orbiting and looking out alike. Clicks made during the glide add up, and the total zoom per click is as before. Clicks that take back most of a fast zoom let it run slightly past its end and ease back, rather than stop dead (I-242). A pinch on a touch screen still follows the fingers, and a visitor who asks for reduced motion still gets the zoom at once. No option to set and no public name changes; `handle.camera` read during the glide is the view of that moment.

### Breaking changes in 0.15.4

- No public name or type changes. One behaviour changes: a wheel zoom takes about a third of a second to arrive. Migration: none; code that sends its own wheel events to the canvas and reads `handle.camera` straight after waits for the glide.

Full details: `packages/astraeus/CHANGELOG.md`.

## astraeus-data 0.15.4

Released with `astraeus` 0.15.4; no change to the data. Every `astraeus-data*` package keeps its `astraeus` peer `>=0.15.0 <0.16.0`.
