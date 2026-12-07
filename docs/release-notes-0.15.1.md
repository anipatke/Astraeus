# Astraeus 0.15.1

## astraeus 0.15.1 (2026-12-07)

Requests from the clusters app (O-113): scale-aid labels stay on screen, a phone Menu fix, and three opt-in additions. Additions only: every `astraeus-data*` package keeps its `astraeus` peer `>=0.15.0 <0.16.0`.

First download of the packed example (`npm run measure:example`): 1,867,222 bytes raw, 536,621 bytes gzip, against 1,864,959 raw and 535,690 gzip at 0.15.0 (+2,263 raw, +931 gzip, mostly the ring-label rule). The engine limit is 1,867,600 raw and 537,000 gzip.

- Fixed (O-113 T-525): a scale aid's ring label ("Tidal radius · 33 light-years") stays on screen. It stands at its usual ring point while its whole box fits the view; otherwise it slides to the on-screen point of the ring nearest the view's centre, or, when another name already stands there (such as the selected set's own), to the next ring point that fits the view and is clear of it. It hides only when no ring point on screen is clear. Always on, no new option.
- Fixed (O-113 T-526): on a phone, opening Display inside the Menu no longer covers the drawer's "Hide controls" handle. Every pop-up opened inside the Menu (Display, the scale menu and its explanation) opens as a full row in the menu list, and a long list scrolls inside the drawer, so the handle always stays below, tappable.
- Added (O-113 T-527): `bar: { hide: ["info", "picker"] }` (`mount` and `<AstraeusScene>`; new `BarOptions`, `BarItemName`, `BAR_HIDEABLE`) leaves the Info button and the "Select object" list out of the bar and the phone Menu; the bar's fit rule reserves nothing for them. An unknown name is refused with `SceneError` `bad-look` naming it and the known names. Also exports `KM_PER_LY` (beside `KM_PER_PC`) and `formatDistance(km, "ly" | "pc")`, the text a `boundarySphere` shows for its radius ("153 light-years").
- Added (O-113 T-528): `barButton({ id, label, shortLabel?, place? })`, a plain bar (or Menu) button that opens nothing. `handle.part(button)` gives `onPress(listener)` (returns the stop function) and `setLabel(label, shortLabel?)`; the host decides what a press does, such as `setCamera` and a relabel ("Go to core" / "Back to Sun"). `scene.addParts` takes it.

### Breaking changes in 0.15.1

- `SceneErrorCode` changes only in a doc comment (the `bad-part` text names `barButton`); no code changes. Migration: none.
- `AnyPart` and `ControlFor` widen to take the new `barButton` part (`BlockPart<"barButton">`, `BarButtonControl`); code that switches over every kind of `AnyPart` adds the case. Migration: none for callers.
- `MountOptions` and `AstraeusSceneProps` gain the optional `bar?: BarOptions`, so the `AstraeusScene` component's destructured props list gains `bar` (wider). Migration: none for callers; code that re-declares the options or copies them field by field passes on `bar`.

Full details: `packages/astraeus/CHANGELOG.md`.

## astraeus-data 0.15.1

Released with `astraeus` 0.15.1; no change to the data. Every `astraeus-data*` package keeps its `astraeus` peer `>=0.15.0 <0.16.0`.
