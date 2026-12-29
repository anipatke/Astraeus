# Astraeus 0.15.5

## astraeus 0.15.5 (2026-12-29)

Small fixes (O-123, I-245). Every `astraeus-data*` package keeps its `astraeus` peer `>=0.15.0 <0.16.0`.

First download of the packed example (`npm run measure:example`): 1,874,289 bytes raw, 540,042 bytes gzip (-2,823 raw, +37 gzip against 0.15.4). The engine limit is 1,877,500 raw and 540,500 gzip.

- Fixed (I-245): the Developer drawer stays open when it is reopened in the instant it is still closing; it could shut itself again.
- Fixed (O-123, I-226): text that names a day which does not exist, such as `"2026-02-30"` or `"2026-04-31T00:00:00Z"`, is refused with the error that call gives for a bad time. It was read as a later day (2 March, 1 May).
- Changed (O-120): the checks on what an app passes in are rewritten and answer as before; the code is 2.8 kB smaller before compression and the same size after.
- Docs (O-123, I-101): the README says how a recorded path runs between its samples and how close together they must be for a flyby.

### Breaking changes in 0.15.5

- No public name or type changes. One behaviour changes: a time with a day that does not exist now throws (`bad-time`, or the code the call uses for a bad time); in a page address it is ignored, like any other time that cannot be read. Migration: correct the date.

Full details: `packages/astraeus/CHANGELOG.md`.

## astraeus-data 0.15.5

Released with `astraeus` 0.15.5; no change to the data. Every `astraeus-data*` package keeps its `astraeus` peer `>=0.15.0 <0.16.0`.
