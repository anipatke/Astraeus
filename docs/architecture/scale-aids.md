# Scale aids and switchToggles (O-112, release 0.15.0)

Design confirmed by the owner on 2026-12-06 ("Yes, build it as recommended (Recommended)"; plan page https://claude.ai/artifact/8J5uuyckeZNLUpt5uB2DUN), reconciled with the code as built by T-511..T-517 (the "As built" section at the end lists every departure from the plan; where a section below and "As built" differ, "As built" holds). Paths are relative to `packages/astraeus/src`. Design.md is reconciled from this note before the Full Objective Check.

## Shape

- Every aid is a shelf part: a factory exported from `astraeus`, added with `scene.addParts([...])`, checked at the call, whose drawing code loads by dynamic `import()` (like fixed points: `app/experienceDefinition.ts:286-290`, `api/assembleScene.ts:388-390`). A scene that never imports an aid factory bundles none of its code (viewer-interface.md §11 "pick by import").
- Each aid kind has one display switch whose state is a boolean look, exactly like the Milky Way (`milkyWay` look `onoff`, param `milkyway`, `app/look.ts:66`; start precedence address > setLook > setSwitches.on > default, `app/liveLook.ts:27`).
- Core additions are general: look rows, four switch ids, `ScenePart` in `addParts`, `ShelfRuntime.switches`, and a "shown while switch X is on" rule for tiles. The aid frame stage and the build-time aid checks are one lazy module (`app/aidStage.ts`) that loads only with an aid. A later aid costs ~0 B on first open.

## Public API

### switchToggles (panel block, `src/shelf/switchToggles/`)

```ts
export interface SwitchToggleInput { readonly switch: DisplaySwitchId; readonly label?: string } // label default: the switch's setSwitches label, else built-in
export interface SwitchTogglesInput { readonly id: string; readonly switches: readonly SwitchToggleInput[] } // non-empty, no repeats
export function switchToggles(input: SwitchTogglesInput): BlockPart<"switchToggles">; // @shelf
```

- Copies `lookSliders` (`shelf/lookSliders/factory.ts`, `View.tsx`); `PanelBlock` and `ControlFor` (`shelf/part.ts`) gain `switchToggles`.
- `ShelfRuntime` (`app/shelfContract.ts`) gains `switches?: { read(): Readonly<Record<string, boolean>>; labelOf(id): string | undefined; set(id, on): void; subscribe(l): () => void }` (`read()` returns one cached object until a switch changes, for `useSyncExternalStore`), implemented in `app/useShelfLook.ts` and bound in App next to `shelfLook.bind`, reading/writing through `live.current.switches()` / `setSwitch` (`app/liveLook.ts`) — a press is exactly `handle.setSwitch`; `setSwitch` from code moves the toggle.
- View: one `<button aria-pressed>` row per switch with the existing `switch-panel-row ui-row` classes (`shell/DisplaySwitches.tsx`) — no new part.css. Marker class `shelf-switch-toggles` on the section.
- Checks: unknown id / empty / repeat → `bad-part` at the call; at build `PartPlan.checkSwitches(viewPlan.placedSwitches())` (next to `checkCameras`, `api/planParts.ts`) → `bad-part` when the switch was not placed with `setSwitches`. A switch with nothing to show draws no row.

### Switch ids (`app/displaySwitches.ts`)

Add `distanceShells`, `boundarySpheres`, `distanceReadout`, `floorGrid` (labels "Distance rings", "Boundary spheres", "Distances", "Floor grid"). One switch per aid kind; applies when the scene added at least one aid of that kind; starts on (absent `on`), hosts pass `on: false`. To keep a switch out of the bar, hosts place it `"developer"` (doc reworded: "no viewer control of its own; reachable by the host (`switchToggles`, `setSwitch`) and the Developer drawer").

### Looks (`app/look.ts` LOOK_FIELDS; types in `api/look.ts`)

| Look | Kind / range | Default | Param |
|---|---|---|---|
| `distanceShells.on` | onoff | switch start | `shells` |
| `distanceShells.opacity` | 0–1 | 0.35 | `shellsopacity` |
| `boundarySpheres.on` | onoff | switch start | `boundary` |
| `boundarySpheres.opacity` | 0–1 | 0.25 | `boundaryopacity` |
| `distanceReadout.on` | onoff | switch start | `distances` |
| `floorGrid.on` | onoff | switch start | `grid` |
| `floorGrid.opacity` | 0–1 | 0.3 | `gridopacity` |
| `floorGrid.spacing` | 0.25–4 (× host `spacingKm`) | 1 | `gridspacing` |

`POINT_LOOK_STEPS` becomes `LOOK_STEPS` with `"floorGrid.spacing": 0.25`. `LookRead` gains the four groups, filled in. Colour is an input field (`color`, CSS hex), not a look. If the measured first-open cost is too high, the lean variant drops the address params for `*.opacity` and `floorGrid.spacing` (they stay looks with sliders).

### Shared inputs

Units are km (`radiusKm`, `spacingKm`), as `positionsKm`, `semiMajorAxisKm`. Export `KM_PER_PC` (`core/constants.ts`). `type AidPlane = "galactic" | "ecliptic" | "equatorial"` (galactic axes `assets/sky.ts` `galacticAxes()`, ecliptic as `app/viewUp.ts`, equatorial EQJ z).

### distanceShells (`src/shelf/distanceShells/`)

```ts
export interface DistanceShellsInput { readonly id: string; readonly center?: BodyRef | BodyId; // default scene centre
  readonly shells: readonly { readonly radiusKm: number; readonly label: string }[]; // 1..12, > 0, strictly increasing
  readonly plane?: AidPlane; readonly form?: "ring" | "globe"; readonly color?: string } // plane "equatorial", form "ring", color "#8fb4ff"
export function distanceShells(input: DistanceShellsInput): ScenePart<"distanceShells">;
```

`ring`: one great circle per radius in `plane`; `globe`: three great circles. Labels are host labels (the one name layout), each repeated at 4 points 90° apart, each shell's set turned by i × 22.5°, so every distance reads from inside.

### boundarySphere (`src/shelf/boundarySphere/`)

```ts
export interface BoundarySphereInput { readonly id: string; readonly set: string; readonly radiusKm: number; readonly label?: string;
  readonly centerKm?: readonly [number, number, number]; // EQJ km about the set's center body; default the set's middle
  readonly plane?: AidPlane; readonly color?: string }
export function boundarySphere(input: BoundarySphereInput): ScenePart<"boundarySpheres">;
```

Edge-lit sphere (alpha = opacity·(1−|n·v|)², both sides) + equator ring + one label; hidden when the view hides `set` (the aid `follows` the set). A `set` that is not one of the scene's fixed-point sets (unknown, or a body or body set) → `bad-part` at build (`SceneAidPart.sets`, checked in `prepare`).

### distanceReadout (tile, `src/shelf/distanceReadout/`)

```ts
export interface DistanceReadoutInput { readonly id: string; readonly label?: string; // default "Distance"
  readonly targets: readonly { readonly id: string; readonly label: string }[]; // 1..3
  readonly units?: "pc-ly" | "pc" | "ly" } // default "pc-ly"
export function distanceReadout(input: DistanceReadoutInput): TilePart; // kind "readoutTile"
```

Reuses `ReadoutTileView/Strip/Live` (`shelf/readoutTile/View.tsx`): value "27 pc · 88 ly from the core", facts for the other targets, au below 0.01 pc, "—" when the scale is not linear. A scene-side half computes |camera − target| ÷ `policy.linearUnitsPerKm` each frame and writes the cell (`ShelfControl.cell`) only when the rounded text changes, at most 10 Hz. `ShelfTile.switch?: string`; `useShelfTile` skips a tile whose switch is off. Targets must be scene object ids (`bad-part` at build). One tile per view still holds (`checkTiles`).

### floorGrid (`src/shelf/floorGrid/`)

```ts
export interface FloorGridInput { readonly id: string; readonly plane?: AidPlane;
  readonly center?: { readonly body: BodyId } | { readonly set: string } | { readonly positionKm: readonly [number, number, number]; readonly plane: "EQJ"; readonly center?: BodyId };
  readonly spacingKm: number; readonly cells?: number; readonly color?: string } // cells 4..80, default 24
export function floorGrid(input: FloorGridInput): ScenePart<"floorGrid">;
```

A `center: { set }` that is not a fixed-point set is `bad-part` at build, as for `boundarySphere`. One `LineSegments` grid in the plane basis; fragment fade `(1 − smoothstep(0.6R, R, |p−c|)) · (1 − smoothstep(0.5R, 2R, |p−cam|))`; spacing changes rescale a uniform.

`ScenePart<K>` is a new public descriptor type in `shelf/part.ts` (`{ kind: K; id: string }`); `scene.addParts` accepts `PanelPart | TilePart | ScenePart`. Errors: `bad-part`, `duplicate-id` (shared part namespace); no new codes.

## Drawing and cost

Generic aid contract in `app/aidContract.ts`: `SceneAidPart { kind: "sceneAid"; id; switch; follows?; refs; sets?; labels?; labelsAt?; load(): Promise<() => SceneAidView>; stage }`, `SceneAidView { group; frame(f): boolean; dispose() }`. `prepare` loads the stage (`app/aidStage.ts` `loadAids`), which checks refs, follows and sets (`bad-part`) and aid label ids (`duplicate-id`) and awaits each `load()`; assembly merges the labels; `useAidViews` shares `useOwnViews` with `useFixedPointViews`; `placeAids` runs after view visibility (visible = look on && !hidden(follows) && !hidden panel id); labels hide with their aid. Geometry helpers in `src/shelf/aid.ts` (lazy) and `src/shelf/aidPart.ts` (the light helpers the factories need at the call): km offsets mapped through `policy.mapPosition` on policy change and rebased about the floating origin in Float64 (as `FixedPointsView`); line shader with `depthWrite: false`, sky-figure settings, and the fixed points' clip clamp. check-shelf-split gains markers (`shelf-switch-toggles`, `aid-distance-shells`, `aid-boundary-sphere`, `aid-floor-grid`, `aid-distance-readout`) and "distanceReadout implies readoutTile". Estimated first-open cost for scenes without aids: ~450–600 B gzip (headroom 585 B at 0.14.6) — measure after the core steps; a cap raise goes to the owner with numbers.

## Decisions (owner-confirmed)

camelCase switch ids; place `"developer"` for host-only switches; rings by default, `globe` optional; readout as a tile; km + `KM_PER_PC`; colour as input; aids start on; the Labels switch hides aid labels too; grid spacing as a multiplier.

## Risks

Budget; inside reading of concentric shells (staggered labels); far plane and precision at 300 pc (clip clamp, Float64); one tile per view; set-middle bias (use `centerKm`); Labels switch hides ring numbers; App.tsx churn across steps (run sequentially); the engine reads but never writes the address params.

## As built (T-511..T-517)

Reconciliation input for Design.md, from the Tasks' drift notes. Each line is a departure from, or a detail missing in, the sections above.

- **Looks and switches (T-511).** The aid looks live in `controls.aidLook` (`AID_LOOK_DEFAULTS`, `AID_IDS`, `aidLookOf` in `app/look.ts`); `POINT_LOOK_STEPS` is now `LOOK_STEPS`. `opacity`, `spacing` and `cells` are on the API-04 unitless list (owner). All eight address params shipped (the lean variant was not needed).
- **switchToggles (T-512).** `ShelfRuntime.switches` also has `labelOf(id)` (the `setSwitches` label default) and `read()` is cached; `useShelfLook` returns `switches` too. `PartPlan.checkSwitches` is fed by `ViewPlan.placedSwitches()`. The site catalogue has a `switchToggles` entry (T-517: the example is one panel with toggles for the labels and a `floorGrid`, and `lookSliders` for the grid's looks).
- **Descriptor and lazy stage (T-513).** A `ScenePart` is `{ kind, id, aid }` made by `scenePart(kind, aid)`, which lives in `shelf/aidPart.ts` (re-exported by `app/aidContract.ts` and `shelf/aid.ts`, so the first-open graph never reaches `aidContract.ts` or `aid.ts`; `firstOpenGraph.test.ts`) and adds the `stage: () => import("./aidStage")` loader. The frame stage `placeAids`, the label merge `withAidLabels` and `loadAids` are in `app/aidStage.ts`, not `sceneFrame.ts`/`PartPlan`; `sceneFrame.ts` calls them through `runtime.aids?.stage`. `definition.aids` / `runtime.aids` are `{ makers, stage? }`; a `PlacedAid` has `dispose()`. `FrameState.aidLabelsOff` holds the hidden aids' label ids. `AidPlane` is declared in `app/aidContract.ts`; `api/` may import that file for types only (`apiImports.test.ts`).
- **Checks moved into prepare (T-513, T-517).** The refs/follows/sets `bad-part` and the aid label `duplicate-id` checks fire in `prepare` (mount's `ready` rejects, as for an unknown sky-figure star), not in the synchronous definition build. Aid label ids are checked against objects, aids and labels there, not in the `addParts` namespace. T-517 added `SceneAidPart.sets`: a `boundarySphere` `set` or a `floorGrid` `center.set` that is not a fixed-point set (before, a body or body set id passed and the aid stood about the scene's centre) is `bad-part`, with the message `"<id>" is not a fixed-point set in the scene`.
- **AidFrame (T-513, T-514, T-516).** `{ timeUtcMs, origin, camera, policy, absoluteOf, centre, fixedSet(id), look, widthPx, heightPx, up, cell?(id) }`: `centre` is `runtime.sceneCenter`, `fixedSet` a fixed-point set's layer, `cell` a shelf block's cell for the viewer (from `SceneControls.shelfCell`, set by App from `shelf.control.cell`).
- **Labels (T-514, T-515).** `SceneAidPart.labels` takes `LabelInput` (a fixed point without `center` stands about the scene's centre; assembly resolves them with `resolvedLabel` from `planLabels.ts`). `labelsAt(set layer)` places labels that need the set's centre body and middle, known only at assembly; assembly prefers it to `labels`, which still gives the ids. Ring labels are `<id>-<ring>-<1..4>`, the sphere's `<id>-label`; priority 30, the aid's colour.
- **Geometry (T-514, T-515).** `planeBasis`, `onRing`, `meanKm` (a set's middle is the mean of its points) and the shared input checks are in `shelf/aidPart.ts`; `aid.ts` adds `centreAt`, `AidLines` and `AID_CLIP_CLAMP`. The grid is a `ShaderMaterial` with logdepth chunks holding geometry in cell units (uniforms `uU`, `uV`, `uOffset`, `uScale`, `uOpacity`, `uHalf`, `uRadius`), so a spacing change sets `uScale` only. The sphere is a unit `SphereGeometry` scaled to the mapped radius plus an `AidLines` equator ring whose opacity is twice the sphere's (capped at 1). `distanceShells` and `floorGrid` set no `follows`; `boundarySphere` follows its set (`refs` empty). Positions are exact under linear scale policies (offsets are mapped about the centre).
- **Readout tile (T-516).** The tile is the readout tile's own descriptor with `switch: "distanceReadout"` and an `aid` sharing its id (`sceneAidOf` in `shelf/aidPart.ts`). `PartPlan.add` puts a tile that carries an aid in both lists (ids de-duplicated); `placeAids` hides the aid in a view that does not list the tile. `ShelfTile.switch?` and `.aid?`; `useShelfTile` shows the tile while `on[switch] !== false`. Text: value `"<pc> pc · <ly> ly from <label>"`, the other targets as facts; figures 0 decimals from 10, 1 from 1, 2 below; au under 0.01 pc; "—" alone with no `linearUnitsPerKm`. Writes at most every 100 ms (`performance.now()`), only when the text changes. T-517 tagged `distanceReadout` `@shelf`: it has a catalogue entry and example; the three scene aids are not `@shelf` (no catalogue entry) but appear on `api/shelf.html` (every export under `src/shelf/`).
- **Aid switches bound from the definition (I-228 repair).** Assembly records `definition.aidSwitches`, each aid part's `switch` (a readout tile's scene half included), and App binds the switches' `aids.present` from it; that is the one list, so a scene's aid switches are listed, toggled and set. `tests/aidSwitchesMounted.test.ts` mounts a viewer per aid kind. The viewer's opening clock hold is taken over by the scene's first-draw hold (`openHeldClock().takeOver`, `holdForFirstDraw(clock, state, takeOpening)`) and let go by the first drawn frame, so a StrictMode effect replay never leaves the clock unheld.
- **check-shelf-split.** Markers `shelf-switch-toggles`, `aid-distance-shells`, `aid-floor-grid`, `aid-boundary-sphere` (the views' group names) and `aid-distance-readout`; "distanceReadout implies readoutTile".
- **Cost.** Eager first-open cost of the whole Objective for a scene without aids, `npm run measure:example`: from 534,580 B gzip (0.14.6) to the T-517 figure in the Task evidence (T-511 +424, T-512 +235, T-513 +272, T-514 +7, T-515 +24, T-516 +110). The caps were raised with the owner's approval (2026-12-06, "Raise all as proposed (Recommended)" and "Raise to 10.0 MB (Recommended)"): engine 1,866,000 raw / 536,200 gzip (from 1,862,500 / 535,000), api/index.html gzip 50,000 (from 48,800), api/shelf.html 46,000 raw / 9,500 gzip (from 35,000 / 8,000), and the astraeus package 10 MB unpacked (from 9.5 MB).
