# Astraeus 0.15.0

## astraeus 0.15.0 (2026-12-07)

Scale aids (O-112): opt-in parts drawn in the scene to show size and distance. Every `astraeus-data*` package's `astraeus` peer moves to `>=0.15.0 <0.16.0`.

First download of the packed example (`npm run measure:example`): 1,864,959 bytes raw, 535,690 bytes gzip, against 1,862,145 raw and 534,580 gzip at 0.14.6 (+2,814 raw, +1,110 gzip, from the shared aid machinery; the aids' own code loads only when a scene adds one). The engine limit is 1,865,500 raw and 536,300 gzip.

- Added (O-112 T-511): the display switch `boundarySpheres` ("Boundary spheres"), with its look (`on`, `opacity`) in `LookInput` and `LookRead` (`AidLookInput`, `BoundarySpheresLook`) and page address parameters `boundary` and `boundaryopacity`. The switch shows only when the scene has a boundary sphere, so nothing changes for existing scenes.
- Added (O-112 T-513): the shared stage that draws scale aids. `scene.addParts` also takes a `ScenePart` (a part drawn in the scene itself, made by an aid factory such as `boundarySphere`), shown while its display switch is on and hidden with the object it follows or when the showing view hides its id; its drawing code loads only for a scene that adds one. `AidPlane` (`"galactic"`, `"ecliptic"`, `"equatorial"`) names the plane an aid lies in, and `KM_PER_PC` (km in one parsec) is exported.
- Added (O-112 T-515): the `boundarySphere` aid, an edge-lit sphere with an equator ring and a name showing its radius (`label` then the radius, such as "Tidal radius · 33 light-years"; `units: "pc"` for parsecs) round a fixed-point set (centred on the set's middle, or `centerKm`), added with `scene.addParts`. It hides in any view that hides the set; a `set` that is not one of the scene's fixed-point sets (unknown, or a body) is `bad-part` at build.
- Added (O-112 T-520): the `distanceLine` aid, a faint straight line between two places (a body, or a fixed-point set at its middle or `centerKm`; `from` defaults to the scene's centre body) with their distance at its middle, in light-years or `units: "pc"`, added with `scene.addParts`. New types `AidEnd`, `DistanceLineInput`; the display switch `distanceLines` ("Distance line") with its look (`on`, `opacity`) and address parameters `lines`, `linesopacity`. It hides in a view that hides either end's set; ends about different bodies are `bad-part`.
- Added (O-112 T-521): `panel`'s `button.place`, `"bar"` (the default, as before) or `"menu"`: a `"menu"` panel's button is an item in the bar's Menu at every width (under "This story"), opening the same panel in the same place, and the Menu button shows whenever the Menu holds one. Any other value is `bad-part`.
- Added (O-112 T-523): the Developer drawer's "Scale aids" fold, shown only when the scene holds an aid: each aid's on/off and opacity slider, the same live switches and looks as `setSwitch`, `setLook` and the address.
- Added (O-112 T-524): `developerTools: { hide: [...] }` (`mount` and `<AstraeusScene>`; new `DeveloperToolsOptions`) turns the Developer tools on without the drawer sections (`DEVELOPER_SECTIONS`, type `DeveloperSection`) and single controls (a look name such as `"sunGlow.scale"`, or a display switch id such as `"milkyWay"`) named there; a section whose controls are all hidden goes too. An unknown name is `bad-look` (`ready` rejects; `onError` for the component) naming it and listing the known names. `true` is unchanged.
- Fixed (O-112): the opening clock is held from before it plays until the scene's first drawn frame, with no gap when React replays the mount (StrictMode).
- Added (O-112 T-517, T-522): the README "Scale aids" section shows a boundary sphere and a distance line, their switches in the Display panel (one starting off) and their strengths set as looks (the example is compiled and built by the tests).

### Breaking changes in 0.15.0

- `Scene.addParts` takes `readonly (PanelPart | TilePart | ScenePart)[]` (wider). Migration: none for callers; code that wraps or re-declares `addParts` widens its parameter.
- `PanelInput.button` gains the optional `place?: "bar" | "menu"` (wider). Migration: none for callers; code that reads a panel input's `button` and copies it field by field keeps or passes on `place`.
- `MountOptions.developerTools` and `AstraeusSceneProps.developerTools` take `boolean | DeveloperToolsOptions` (wider). Migration: none for callers; code that reads the option and expects a boolean handles the object (it means on).

Full details: `packages/astraeus/CHANGELOG.md`.

## astraeus-data 0.15.0

Released with `astraeus` 0.15.0; no change to the data. Every `astraeus-data*` package's `astraeus` peer moves to `>=0.15.0 <0.16.0`.
