# Astraeus 0.14.1

## astraeus 0.14.1 (2026-12-05)

Controls for scenes made of fixed-point sets, asked for by an app that shows star clusters: a live brightness look, a ready-made sliders block, a picker that can always be a drop-down, views that show and hide fixed-point sets, a frame-rate report for hosts, and no sky star download while the sky is hidden. Everything is optional and every default is unchanged; the `astraeus-data*` packages' `astraeus` peer stays `>=0.14.0 <0.15.0` (owner: "0.14.1"). The type-level notes below matter only to code that builds whole handle or look objects itself, or switches exhaustively over part kinds.

First download of the packed example (`npm run measure:example`): 1,859,037 bytes raw, 533,441 bytes gzip, against 1,854,711 raw and 531,997 gzip at 0.14.0 (+4,326 raw, +1,444 gzip). The engine limit is now 1,859,500 raw and 533,800 gzip (owner: "Raise to 1,859,500 / 533,800 (Recommended)", O-106 T-492).

- Added (O-106 T-486): the look `pointBrightness`, 0 to 2, default 1, which scales every fixed-point set's brightness, glow layers included. Live through `setLook` and `look`, the page address (`pointbrightness`) and a "Point brightness" slider; the default draws exactly as 0.14.0. `LookInput` and `LookRead` gain the field.
- Fixed (O-106 T-486): the Developer drawer's "Largest point (px)" and "Smallest point (px)" sliders, which 0.14.0 listed as shown for any scene with a fixed-point set, hid in a scene whose sky was off and that held no body, orbit path or story. They now sit in their own "Points" fold, shown whenever the scene holds at least one fixed-point set.
- Added (O-106 T-491): `lookSliders({ id, sliders? })`, a shelf block for a panel: live sliders bound to numeric looks. Without `sliders` it shows `pointMaxPx`, `pointMinPx` and `pointBrightness` as "Largest point", "Smallest point" and "Point brightness"; each entry `{ look, label?, low?, high? }` renames or re-ranges one (any look that takes a number in a range; a look outside the ranges, a non-numeric look or a missing label is `bad-part`). A move sets the look as `setLook` does, live with no rebuild, and a `setLook` from code, the page address or the Developer drawer moves the slider. New types `LookSlidersInput` and `LookSliderInput`; `handle.part(lookSliders)` gives an empty object. The Developer drawer's Points fold and the part share the sliders' steps.
- Added (O-106 T-487): `PickerInput.display`, `"auto" | "buttons" | "select"`. `"select"` always draws the compact drop-down, on every width, in the bar and the phone drawer; `"buttons"` never collapses to it (the bar fits by its other steps); `"auto"`, and no field, keeps the fit rule. Any other value throws `bad-picker`. A press on the drop-down reports `onPick` as a button press does.
- Added (O-106 T-488): `setViews` `objects` may name fixed-point set ids (`addFixedPoints`), listed or not. A set shows only in the views that name it; a hidden set is not drawn, not tappable and its label is hidden. An unknown id still throws `bad-view`. A view with no `camera` leaves the camera where it is (unchanged; now covered through the frame stages). The README shows a Main/All example beside a `display: "select"` picker.
- Added (O-106 T-489): `ViewerHandle.onFrameStats(fn)` and the `<AstraeusScene onFrameStats>` prop. About once a second `fn` gets `FrameStatsReading { fps, frameMs, drawnFrames, skippedFrames }` from the same counter the Developer drawer's frame section reads; frames are counted only while a listener or that section is open. Returns a stop function; no callbacks after `unmount`.
- Changed (O-106 T-490): the sky's star file (`hyg-v42-naked-eye.json`, about 141 kB gzip) is fetched the first time the sky is shown, not when the sky view is built. A scene that opens with `skyVisible: false` and never shows its sky never fetches it; showing it later (`setLook`, the drawer) fetches once and the stars appear. A sky that opens shown fetches as in 0.14.0. No new name.

### Type-level changes (with migration)

- `PanelBlock` and `ControlFor` gain the part `lookSliders`, and the doc of `SceneErrorCode`'s `bad-part` names it. Migration: code that only passes parts to `panel` needs nothing; an exhaustive `switch` over a block's `kind`, or a map keyed by the part kinds, adds a `lookSliders` case.

- `LookRead` and `LookInput` have a new member, `pointBrightness`. Migration: code that only reads `handle.look` or passes `setLook` objects needs nothing; code that builds a whole `LookRead` (a test stand-in) adds `pointBrightness: 1`.

- `ViewerHandle` gains the member `onFrameStats`, and `AstraeusScene`'s props gain the optional `onFrameStats`. Migration: code that only calls the handle or renders the component needs nothing; code that builds a whole `ViewerHandle` (a test stand-in) adds `onFrameStats: () => () => undefined`.

Full details: `packages/astraeus/CHANGELOG.md`.

## astraeus-data 0.14.1

Released with `astraeus` 0.14.1; no change to the data. Every `astraeus-data*` package's `astraeus` peer stays `>=0.14.0 <0.15.0`.
