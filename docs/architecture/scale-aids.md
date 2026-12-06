# Scale aids and switchToggles (O-112, release 0.15.0)

Planned design, confirmed by the owner on 2026-12-06 ("Yes, build it as recommended (Recommended)"; plan page https://claude.ai/artifact/8J5uuyckeZNLUpt5uB2DUN). Paths are relative to `packages/astraeus/src`. Design.md is reconciled from this note when the work lands.

## Shape

- Every aid is a shelf part: a factory exported from `astraeus`, added with `scene.addParts([...])`, checked at the call, whose drawing code loads by dynamic `import()` (like fixed points: `app/experienceDefinition.ts:286-290`, `api/assembleScene.ts:388-390`). A scene that never imports an aid factory bundles none of its code (viewer-interface.md §11 "pick by import").
- Each aid kind has one display switch whose state is a boolean look, exactly like the Milky Way (`milkyWay` look `onoff`, param `milkyway`, `app/look.ts:66`; start precedence address > setLook > setSwitches.on > default, `app/liveLook.ts:27`).
- Core additions are general: look rows, four switch ids, one generic aid frame stage, one build-time reference check, `ShelfRuntime.switches`, and a "shown while switch X is on" rule for tiles. A later aid costs ~0 B on first open.

## Public API

### switchToggles (panel block, `src/shelf/switchToggles/`)

```ts
export interface SwitchToggleInput { readonly switch: DisplaySwitchId; readonly label?: string } // label default: the switch's setSwitches label, else built-in
export interface SwitchTogglesInput { readonly id: string; readonly switches: readonly SwitchToggleInput[] } // non-empty, no repeats
export function switchToggles(input: SwitchTogglesInput): BlockPart<"switchToggles">; // @shelf
```

- Copies `lookSliders` (`shelf/lookSliders/factory.ts`, `View.tsx`); `PanelBlock` and `ControlFor` (`shelf/part.ts`) gain `switchToggles`.
- `ShelfRuntime` (`app/shelfContract.ts`) gains `switches?: { read(): Readonly<Record<string, boolean>>; set(id, on): void; subscribe(l): () => void }`, implemented in `app/useShelfLook.ts` and bound in App next to `shelfLook.bind`, reading/writing through `live.current.switches()` / `setSwitch` (`app/liveLook.ts`) — a press is exactly `handle.setSwitch`; `setSwitch` from code moves the toggle.
- View: one `<button aria-pressed>` row per switch with the existing `switch-panel-row ui-row` classes (`shell/DisplaySwitches.tsx`) — no new part.css. Marker class `shelf-switch-toggles` on the section.
- Checks: unknown id / empty / repeat → `bad-part` at the call; at build `PartPlan.checkSwitches` (next to `checkCameras`, `api/planParts.ts`) → `bad-part` when the switch was not placed with `setSwitches`. A switch with nothing to show draws no row.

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

Edge-lit sphere (alpha = opacity·(1−|n·v|)², both sides) + equator ring + one label; hidden when the view hides `set` (`applyViewVisibility`, `app/sceneFrame.ts`). Unknown set → `bad-part` at build.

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

One `LineSegments` grid in the plane basis; fragment fade `(1 − smoothstep(0.6R, R, |p−c|)) · (1 − smoothstep(0.5R, 2R, |p−cam|))`; spacing changes rescale a uniform.

`ScenePart<K>` is a new public descriptor type in `shelf/part.ts` (`{ kind: K; id: string }`); `scene.addParts` accepts `PanelPart | TilePart | ScenePart`. Errors: `bad-part`, `duplicate-id` (shared part namespace); no new codes.

## Drawing and cost

Generic aid contract in `app/aidContract.ts`: `SceneAidPart { kind: "sceneAid"; id; switch; follows?; refs; labels?; load(): Promise<() => SceneAidView> }`, `SceneAidView { group; frame(f): boolean; dispose() }`. Assembly checks refs and merges labels; `prepare` awaits `load()`; `useAidViews` mirrors `useFixedPointViews`; `placeAids` runs after `applyViewVisibility` (visible = look on && !hidden(follows) && !hidden panel id); labels hide with their aid. Geometry helpers in `src/shelf/aid.ts` (single file): km offsets mapped through `policy.mapPosition` on policy change and rebased about the floating origin in Float64 (as `FixedPointsView`); line shader with `depthWrite: false`, sky-figure settings, and the fixed points' clip clamp. check-shelf-split gains markers (`shelf-switch-toggles`, `aid-distance-shells`, `aid-boundary-sphere`, `aid-floor-grid`, `aid-distance-readout`) and "distanceReadout implies readoutTile". Estimated first-open cost for scenes without aids: ~450–600 B gzip (headroom 585 B at 0.14.6) — measure after the core steps; a cap raise goes to the owner with numbers.

## Decisions (owner-confirmed)

camelCase switch ids; place `"developer"` for host-only switches; rings by default, `globe` optional; readout as a tile; km + `KM_PER_PC`; colour as input; aids start on; the Labels switch hides aid labels too; grid spacing as a multiplier.

## Risks

Budget; inside reading of concentric shells (staggered labels); far plane and precision at 300 pc (clip clamp, Float64); one tile per view; set-middle bias (use `centerKm`); Labels switch hides ring numbers; App.tsx churn across steps (run sequentially); the engine reads but never writes the address params.
