# Scale aids and switchToggles (O-112, release 0.15.0)

Design confirmed by the owner on 2026-12-06 ("Yes, build it as recommended (Recommended)"; plan page https://claude.ai/artifact/8J5uuyckeZNLUpt5uB2DUN), reconciled with the code as built by T-511..T-517 (the "As built" section at the end lists every departure from the plan; where a section below and "As built" differ, "As built" holds). Paths are relative to `packages/astraeus/src`. Design.md is reconciled from this note before the Full Objective Check.

## Dropped before release (owner, 2026-12-06, T-519)

After looking at the build on the preview, the owner dropped three of the four aids from 0.15.0, and T-519 took them out of the code, tests, docs and catalogue: `distanceShells` ("Drop the rings from 0.15.0": rings round the Sun say little unless they relate the Sun and the cluster), `floorGrid` ("Drop it from 0.15.0": unclear on screen) and `distanceReadout` ("Drop it; use the existing tile": the need is the fixed Sun-to-cluster distance, which a `readoutTile` or the info panel already shows). 0.15.0 ships `boundarySphere`, `distanceLine` (owner, 2026-12-06: "the ability to draw a line between the sun and the centre of the cluster with disance in LY"; T-520) and `switchToggles`, the shared lazy aid stage, `ScenePart`, `AidPlane`, `KM_PER_PC` and the opening-clock fix. Their looks, switch ids, address params (`shells`, `shellsopacity`, `grid`, `gridopacity`, `gridspacing`, `distances`), the `floorGrid.spacing` slider step, the unitless entries `spacing` and `cells`, and the parts the readout alone needed (`ShelfTile.switch`/`.aid`, `AidFrame.cell`, `SceneControls.shelfCell`, `sceneAidOf`, the tile-with-aid path in `PartPlan.add`, `SceneAidPart.refs`) went with them. The sections below keep only what ships.

## Shape

- Every aid is a shelf part: a factory exported from `astraeus`, added with `scene.addParts([...])`, checked at the call, whose drawing code loads by dynamic `import()` (like fixed points: `app/experienceDefinition.ts:286-290`, `api/assembleScene.ts:388-390`). A scene that never imports an aid factory bundles none of its code (viewer-interface.md §11 "pick by import").
- Each aid kind has one display switch whose state is a boolean look, exactly like the Milky Way (`milkyWay` look `onoff`, param `milkyway`, `app/look.ts:66`; start precedence address > setLook > setSwitches.on > default, `app/liveLook.ts:27`).
- Core additions are general: look rows, a switch id per aid kind, `ScenePart` in `addParts` and `ShelfRuntime.switches`. The aid frame stage and the build-time aid checks are one lazy module (`app/aidStage.ts`) that loads only with an aid. A later aid costs ~0 B on first open.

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

Add `boundarySpheres` (label "Boundary spheres"). One switch per aid kind; applies when the scene added at least one aid of that kind; starts on (absent `on`), hosts pass `on: false`. To keep a switch out of the bar, hosts place it `"developer"` (doc reworded: "no viewer control of its own; reachable by the host (`switchToggles`, `setSwitch`) and the Developer drawer").

### Looks (`app/look.ts` LOOK_FIELDS; types in `api/look.ts`)

| Look | Kind / range | Default | Param |
|---|---|---|---|
| `boundarySpheres.on` | onoff | switch start | `boundary` |
| `boundarySpheres.opacity` | 0–1 | 0.25 | `boundaryopacity` |

`LookRead` gains the group, filled in. Colour is an input field (`color`, CSS hex), not a look.

### Shared inputs

Units are km (`radiusKm`), as `positionsKm`, `semiMajorAxisKm`. Export `KM_PER_PC` (`core/constants.ts`). `type AidPlane = "galactic" | "ecliptic" | "equatorial"` (galactic axes `assets/sky.ts` `galacticAxes()`, ecliptic as `app/viewUp.ts`, equatorial EQJ z).

### boundarySphere (`src/shelf/boundarySphere/`)

```ts
export interface BoundarySphereInput { readonly id: string; readonly set: string; readonly radiusKm: number; readonly label?: string;
  readonly centerKm?: readonly [number, number, number]; // EQJ km about the set's center body; default the set's middle
  readonly plane?: AidPlane; readonly color?: string }
export function boundarySphere(input: BoundarySphereInput): ScenePart<"boundarySpheres">;
```

Edge-lit sphere (alpha = opacity·(1−|n·v|)², both sides) + equator ring + one label; hidden when the view hides `set` (the aid `follows` the set). A `set` that is not one of the scene's fixed-point sets (unknown, or a body or body set) → `bad-part` at build (`SceneAidPart.sets`, checked in `prepare`).

`ScenePart<K>` is a new public descriptor type in `shelf/part.ts` (`{ kind: K; id: string }`); `scene.addParts` accepts `PanelPart | TilePart | ScenePart`. Errors: `bad-part`, `duplicate-id` (shared part namespace); no new codes.

## Drawing and cost

Generic aid contract in `app/aidContract.ts`: `SceneAidPart { kind: "sceneAid"; id; switch; follows?; sets?; labels?; labelsAt?; load(): Promise<() => SceneAidView>; stage }`, `SceneAidView { group; frame(f): boolean; dispose() }`. `prepare` loads the stage (`app/aidStage.ts` `loadAids`), which checks follows and sets (`bad-part`) and aid label ids (`duplicate-id`) and awaits each `load()`; assembly merges the labels; `useAidViews` shares `useOwnViews` with `useFixedPointViews`; `placeAids` runs after view visibility (visible = look on && !hidden(follows) && !hidden panel id); labels hide with their aid. Geometry helpers in `src/shelf/aid.ts` (lazy) and `src/shelf/aidPart.ts` (the light helpers the factories need at the call): km offsets mapped through `policy.mapPosition` on policy change and rebased about the floating origin in Float64 (as `FixedPointsView`); line shader with `depthWrite: false`, sky-figure settings, and the fixed points' clip clamp. check-shelf-split gains markers (`shelf-switch-toggles`, `aid-boundary-sphere`). Estimated first-open cost for scenes without aids: ~450–600 B gzip (headroom 585 B at 0.14.6) — measure after the core steps; a cap raise goes to the owner with numbers.

### distanceLine (`src/shelf/distanceLine/`, T-520)

```ts
export type AidEnd = BodyId | { readonly set: string; readonly centerKm?: readonly [number, number, number] };
export interface DistanceLineInput { id; from?: AidEnd /* default the scene's centre body */; to: AidEnd; label?; units?: "ly" | "pc"; color? }
export function distanceLine(input: DistanceLineInput): ScenePart<"distanceLines">;
```

Switch `distanceLines` ("Distance line"); looks `distanceLines.on` (`lines`) and `distanceLines.opacity` (0.6, `linesopacity`). A set end stands at its centre body plus `centerKm` or the mean of its points. The distance is the true separation in km (`KM_PER_LY` in `core/constants.ts`, internal), text "153 light-years" (whole at 10 or more, one decimal below, singular for 1) or "47 parsecs"; the label (`<id>-label`, priority 30) stands at the midpoint about the ends' body. Both ends must stand about the same body (a time-varying midpoint cannot be a fixed label anchor): otherwise `bad-part` at assembly. The line is an `AidLines` of the two offsets about that body, so it joins the ends' drawn places under any scale policy. `SceneAidPart.follows` may now list several ids (hidden when any is hidden) and `labelsAt(setOf, centre)` takes a set lookup and the scene's centre body (the sphere adapted).

## Decisions (owner-confirmed)

camelCase switch ids; place `"developer"` for host-only switches; km + `KM_PER_PC`; colour as input; aids start on; the Labels switch hides aid labels too. (The rings, readout and grid decisions went with those aids, T-519.)

## Risks

Budget; far plane and precision at 300 pc (clip clamp, Float64); set-middle bias (use `centerKm`); Labels switch hides the sphere's name; App.tsx churn across steps (run sequentially); the engine reads but never writes the address params.

## As built (T-511..T-517)

Reconciliation input for Design.md, from the Tasks' drift notes. Each line is a departure from, or a detail missing in, the sections above; T-519 pruned the lines about the three dropped aids.

- **Looks and switches (T-511).** The aid looks live in `controls.aidLook` (`AID_LOOK_DEFAULTS`, `AID_IDS`, `aidLookOf` in `app/look.ts`). `opacity` is on the API-04 unitless list (owner). Both address params ship.
- **switchToggles (T-512).** `ShelfRuntime.switches` also has `labelOf(id)` (the `setSwitches` label default) and `read()` is cached; `useShelfLook` returns `switches` too. `PartPlan.checkSwitches` is fed by `ViewPlan.placedSwitches()`. The site catalogue has a `switchToggles` entry (T-519: one panel with a toggle for the labels, labelled "Names").
- **Descriptor and lazy stage (T-513).** A `ScenePart` is `{ kind, id, aid }` made by `scenePart(kind, aid)`, which lives in `shelf/aidPart.ts` (re-exported by `app/aidContract.ts` and `shelf/aid.ts`, so the first-open graph never reaches `aidContract.ts` or `aid.ts`; `firstOpenGraph.test.ts`) and adds the `stage: () => import("./aidStage")` loader. The frame stage `placeAids`, the label merge `withAidLabels` and `loadAids` are in `app/aidStage.ts`, not `sceneFrame.ts`/`PartPlan`; `sceneFrame.ts` calls them through `runtime.aids?.stage`. `definition.aids` / `runtime.aids` are `{ makers, stage? }`; a `PlacedAid` has `dispose()`. `FrameState.aidLabelsOff` holds the hidden aids' label ids. `AidPlane` is declared in `app/aidContract.ts`; `api/` may import that file for types only (`apiImports.test.ts`).
- **Checks moved into prepare (T-513, T-517).** The follows/sets `bad-part` and the aid label `duplicate-id` checks fire in `prepare` (mount's `ready` rejects, as for an unknown sky-figure star), not in the synchronous definition build. Aid label ids are checked against objects, aids and labels there, not in the `addParts` namespace. T-517 added `SceneAidPart.sets`: a `boundarySphere` `set` that is not a fixed-point set (before, a body or body set id passed and the aid stood about the scene's centre) is `bad-part`, with the message `"<id>" is not a fixed-point set in the scene`.
- **AidFrame (T-513, T-515).** `{ timeUtcMs, origin, camera, policy, absoluteOf, centre, fixedSet(id), look, widthPx, heightPx, up }`: `centre` is `runtime.sceneCenter`, `fixedSet` a fixed-point set's layer.
- **Labels (T-515).** `SceneAidPart.labels` takes `LabelInput` (a fixed point without `center` stands about the scene's centre; assembly resolves them with `resolvedLabel` from `planLabels.ts`). `labelsAt(set layer)` places labels that need the set's centre body and middle, known only at assembly; assembly prefers it to `labels`, which still gives the ids. The sphere's label is `<id>-label`; priority 30, the aid's colour.
- **Geometry (T-515).** `planeBasis`, `onRing`, `meanKm` (a set's middle is the mean of its points) and the shared input checks are in `shelf/aidPart.ts`; `aid.ts` adds `ringKm`, `centreAt`, `AidLines`, `aidLineMaterial` and `AID_CLIP_CLAMP`. The sphere is a unit `SphereGeometry` scaled to the mapped radius plus an `AidLines` equator ring whose opacity is twice the sphere's (capped at 1). `boundarySphere` follows its set. Positions are exact under linear scale policies (offsets are mapped about the centre).
- **Aid switches bound from the definition (I-228 repair).** Assembly records `definition.aidSwitches`, each aid part's `switch`, and App binds the switches' `aids.present` from it; that is the one list, so a scene's aid switches are listed, toggled and set. `tests/aidSwitchesMounted.test.ts` mounts a viewer per aid kind (a table, `boundarySpheres` only since T-519). The viewer's opening clock hold is taken over by the scene's first-draw hold (`openHeldClock().takeOver`, `holdForFirstDraw(clock, state, takeOpening)`) and let go by the first drawn frame, so a StrictMode effect replay never leaves the clock unheld.
- **check-shelf-split.** Markers `shelf-switch-toggles` and `aid-boundary-sphere` (the view's group name).
- **Cost.** Eager first-open cost of the whole Objective for a scene without aids, `npm run measure:example`: from 534,580 B gzip (0.14.6) to the T-517 figure in the Task evidence (T-511 +424, T-512 +235, T-513 +272, T-514 +7, T-515 +24, T-516 +110). The caps were raised with the owner's approval (2026-12-06, "Raise all as proposed (Recommended)" and "Raise to 10.0 MB (Recommended)"): engine 1,866,000 raw / 536,200 gzip (from 1,862,500 / 535,000), api/index.html gzip 50,000 (from 48,800), api/shelf.html 46,000 raw / 9,500 gzip (from 35,000 / 8,000), and the astraeus package 10 MB unpacked (from 9.5 MB). T-519 lowered them again after the three aids were dropped (owner, "lower the size limits back where possible"); the new limits and the measurements are in T-519's evidence and the limit comments.
