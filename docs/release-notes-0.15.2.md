# Astraeus 0.15.2

## astraeus 0.15.2 (2026-12-25)

Fast tappable points and a smooth first move, from the visible app (O-114, O-115). Every `astraeus-data*` package keeps its `astraeus` peer `>=0.15.0 <0.16.0`.

First download of the packed example (`npm run measure:example`): 1,868,410 bytes raw, 537,274 bytes gzip (+1,028 raw, +402 gzip on the same machine; 96 and 31 of it from building with Vite 8.3.7). The engine limit is 1,868,900 raw and 537,700 gzip.

- Fixed (O-114 T-530): thousands of `selectable` fixed points no longer slow every frame. A name that stays hidden (switched off, out of reach or behind another name) is no longer hidden again on each frame, a name that starts off (`showLabel: false`) gets its page element only when it is first shown, and the lists of what a view, a `shownDuring` span or a look-out hides are made again only when they change.
- Changed (O-114 T-531): the Labels switch, and `labels: { on: true }` in `setSwitches`, no longer name a fixed-point set's `selectable` points that did not ask for a name. Bodies and groups with `showLabel: false` still switch on as before. Give a point `showLabel: true` to have the switch name it; `?labels=<id>:on` still names one point.
- Fixed (O-115 T-532): the first move away from a body the camera stands inside (`lookOut`) no longer freezes while that body's picture goes to the graphics card; every body's picture goes there when it lands, so a body near enough to be drawn as a disc but outside the view takes its graphics memory at once.
- Changed (O-115 T-533): the Developer drawer's Labels section has no button for a `selectable` point without `showLabel: true`, so a scene with thousands opens it at once.

### Breaking changes in 0.15.2

- No public name or type changes. One behaviour changes: the Labels switch no longer names `selectable` points without `showLabel: true`. Migration: set `showLabel: true` on each point the switch should name; such a point's name also starts on.

Full details: `packages/astraeus/CHANGELOG.md`.

## astraeus-data 0.15.2

Released with `astraeus` 0.15.2; no change to the data. Every `astraeus-data*` package keeps its `astraeus` peer `>=0.15.0 <0.16.0`.
