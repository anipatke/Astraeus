---
id: T-469
objective: O-103
title: Check stars hold up 150 light-years out
status: in_progress
stage: audit
check_waiver: {task: T-469, reason: 'Owner said "orchestrate O103" (G-029, 2026-12-04): standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: orchestrate-o103-20261204}, recorded_at: '2026-12-04T07:20:29Z'}
depends_on: []
owner_validation: {required: false}
planned_by: {role: planner, session: plan-g029-20261204}
---

# Check stars hold up 150 light-years out

## Outcome

A recorded decision on whether a scene can draw fixed points at 27–112 pc and how, measured on a throwaway made-up scene with no Hyades data. The decision covers: the camera standing at Earth looking at the points; orbiting through their core; depth order and float32 jitter; the camera reach and far plane; and the scale policy. It also records the experimental layer's exact shape: the scene method name and input (positions in km in EQJ about the scene centre, colour and size per point, an optional sprite picture and blending, a selectable subset with cards) and how picking and labels attach.

## User Check

None. This is an internal technical decision; the owner sees its result in the plan's later steps.

## Done When

- A spike (a test or a scratch scene, not shipped) places points around 1.45e15 km from Earth and reports screen positions stable to under 0.5 px across frames in the Earth view and on an orbit through the core, with correct depth order between near and far members.
- Any limit found (reach, far plane, scale policy, precision) is named with its numbers, and the fix fits inside the generic layer without touching the existing paths. If it doesn't, return REPLAN REQUIRED.
- Drift Notes hold the layer decision: the method signature, `@experimental` marking, the files it will add, and the named existing tests that must stay unchanged (the groups, body-set, sky and `PointsView` suites).

## Context Files

`packages/astraeus/src/app/PointsView.ts` (class header and constructor), `packages/astraeus/src/app/dotMaterial.ts`, `packages/astraeus/src/app/floatingOrigin.ts`, `packages/astraeus/src/app/sceneFraming.ts`, `packages/astraeus/src/app/SkyView.ts` (star shaders only), `packages/astraeus/src/api/scene.ts` (`addGroup`, `setTimeline`), `packages/astraeus/src/api/look.ts` (`sky`).

## Design References

`.savepoint/Design.md` under `Core layers and demos`, `The sky view`, `Units, constants and layers (O-093)`; `docs/architecture/groups-and-time.md` under `Groups and the points layer (O-009)`.

## Guardrails

ARCH-01, ARCH-02, ARCH-04, API-01, CODE-02, STYLE-05.

## Implementation Plan

1. Build the smallest made-up scene with points at stellar distance and the camera at Earth.
2. Measure jitter and depth on the Earth view and the orbit, and find each limit.
3. Write the layer decision in Drift Notes; keep or delete the scratch code.

## Boundaries

No layer implementation, no Hyades data, no change to existing drawing paths.

## Technical Verification

Focused vitest for any measurement test; no browser run (software rendering is fine for geometry, not timing).

## Technical Evidence

**Result: the engine holds points at 27–112 pc without changing any existing path. No REPLAN.** Two limits were found (far plane, and 32-bit storage when the camera is flown to one point); both are fixed inside the new layer or through an existing rule. Numbers below come from `packages/astraeus/tests/farPointsReach.test.ts` (kept: 14 node cases, ~3 s; `ASTRAEUS_REACH_REPORT=1 npx vitest run packages/astraeus/tests/farPointsReach.test.ts --silent=false` prints the tables).

**Method.** A seeded made-up cloud (900 points: a 3 pc core at 47 pc, a halo spread 27–112 pc along one made-up direction; no catalogue data) in EQJ km about the scene centre goes through the real `trueScale`/`readableScale`, `eqjToRenderVector`, `FloatingOrigin`, `resolveCamera` and `poseCamera` (rebase threshold 1 unit, as `sceneFrame.ts`), and the real far rules (`DEFAULT_CAMERA_FAR`, `lookOutFar`, `liveReach` with `cover`). Each vertex then goes through an emulated GPU vertex stage (attributes, modelView and projection narrowed to float32; every product and sum rounded with `Math.fround`) and three's log-depth formula (`log2(1+w) * 2/log2(far+1) * 0.5`, quantised to 24 bits), against the same projection in float64. Jitter = largest frame-to-frame change of the 32-bit error. Viewports in device px: phone 1125x2001 (375x667 CSS at ratio 3) and desktop 1280x720. Paths: (1) Earth view: look-out from Earth placed 1 AU from the scene centre, fov 40°, panning 0.0004/0.0002 rad a frame, 120 frames; (2) orbit through the core: about the cloud centre, closing from 20 pc to 0.3 pc while turning 0.02 rad a frame, 120 frames; (3) flown to one point at the engine's point-target default distance (`TRACKED_DEFAULT_DISTANCE` 0.3 units), orbiting, 60 frames. Three storages compared: 32-bit positions about the scene centre; about an anchor (the cloud mean) with the anchor as the object offset (PointsView's pattern); about the floating origin, rewritten from float64 when the origin moves.

| Storage, scale, viewport | Earth view max err / jitter (px) | Through core max err / jitter (px) | Depth pairs (≤4 px apart) wrong |
|---|---|---|---|
| origin, true, phone | 2.9e-4 / 3.4e-4 | 2.5e-4 / 2.9e-4 | 0 of 2472 / 0 of 38 |
| origin, true, desktop | 1.0e-4 / 1.2e-4 | 1.8e-4 / 2.4e-4 | 0 of 16706 / 0 of 296 |
| origin, readable, phone | 3.1e-4 / 3.5e-4 | 2.5e-4 / 3.2e-4 | 0 / 0 |
| origin, readable, desktop | 1.2e-4 / 1.3e-4 | 2.9e-4 / 2.4e-4 | 0 / 0 |
| anchor (all four) | ≤2.7e-4 / ≤3.7e-4 | ≤2.9e-4 / ≤3.2e-4 | 0 / 0 |
| scene-centre (all four) | ≤2.9e-4 / ≤3.9e-4 | ≤1.3e-2 / ≤1.6e-2 | 0 / 0 |
| flown to one point (true, phone) | origin 2.1e-4 px; anchor and scene-centre: point lost (drawn behind or far off the camera) | | |

**Limits, with numbers.**

1. *Far plane.* `DEFAULT_CAMERA_FAR` is 5,000 units (3.2e7 km under true scale); the points are at 2.3e11 units (47 pc, true) and up to 5.4e11 (112 pc). With the default far, 900 of 900 in-view points are beyond it in the Earth view; `lookOutFar` only widens for placed bodies. With the far the existing `cover` rule (I-114, `liveReach`) gives for a farthest distance of 112 pc (cover = 2 × 112 pc), far = 7.80e12 units (true) / 7.80e11 (readable) and 0 points are cut. Fix: the layer feeds its farthest distance into the scene's `cover` function (`pathCover` in `api/assembleScene.ts`); `sceneFraming.ts` and `sceneFrame.ts` stay as they are, and a host `camera.setReach` still wins.
2. *Depth (log depth at that far).* 24-bit log-depth step: log2(7.8e12) = 42.8 → a relative depth step of 1.8e-6, i.e. ~17 AU at 47 pc (16 AU under readable). Neighbouring points in a cluster are ≳0.1 pc (≈20,000 AU) apart, so order holds: 0 wrong of 19,000+ overlapping pairs. Note: points draw with the stock log-depth chunks (`logDepth.test.ts` requires them).
3. *32-bit storage at stellar range.* float32 spacing at 2.3e11 units is 16,384 units (1.0e8 km, 0.7 AU); at 5.4e11, 32,768 units (1.4 AU). Seen from Earth or from parsecs away this is ≤3e-4 px. It fails only when the camera is flown to one point (tap → focus at 0.3 units): with fixed storage (scene-centre or anchor) the point sits up to ~8,000 units from where the camera looks and is lost. Fix inside the layer: keep positions in float64 and rewrite the 32-bit buffer relative to the floating origin whenever the origin moves (a named frame stage, CODE-02). Measured cost of the rewrite: 0.016 ms per 10,000 points in Node (plus a 120 KB buffer upload for 10k); with time frozen the origin moves only during a focus change.
4. *Near plane in the orbit camera.* `poseCamera` sets near = 0.1 × focus distance, so a point nearer the camera than a tenth of the focus distance is clipped. On the measured path the nearest in-view point stayed at 2.6–3.7 × near (none cut), but a closer pass would cut points. Fix inside the layer (decided below): the layer's vertex shader keeps an in-front vertex inside the clip volume (`gl_Position.z` clamped to ±`gl_Position.w` when `w > 0`); with log depth the stored depth comes from `w`, so order is unchanged.
5. *Scale policy.* Both linear policies (true, readable) hold (table). `solarSystemScale` maps positions exactly as true scale. No non-linear policy exists (`linearUnitsPerKm` present on all three). The camera tween (`transition` decaying at 5/s) takes ~5 s of frames to settle a 2.3e11-unit focus change below 1 unit, rebasing each frame meanwhile — harmless with the origin rewrite above.
6. *Camera reach.* Zoom limits for a point focus come from `focusLimits` (min `TRACKED_MIN_DISTANCE` 0.002, max from reach); with cover the farthest zoom-out becomes 3.1e12 units (true), enough to orbit the whole set. Opening pose: `scene.camera.lookOut("earth", { direction: { raDeg, decDeg }, fovDeg })` exists already.

**Done When → evidence.**

| Done When | Evidence |
|---|---|
| Spike places points ~1.45e15 km out; < 0.5 px across frames in the Earth view and through the core; correct depth order | `farPointsReach.test.ts`, 12 cases "… under 0.5 px jitter and correct depth order …" (3 storages × 2 scales × 2 viewports): worst jitter 1.6e-2 px (scene-centre), 3.5e-4 px for the chosen origin storage; 0 wrong depth pairs. Green. |
| Every limit named with numbers; fix fits inside the generic layer without touching existing paths | Limits 1–6 above; case "the default far plane draws none of them; the far the existing cover rule gives…" and case "flown to one member, only positions rewritten about the floating origin…" prove limits 1 and 3 and their fixes. No existing path changes (see Drift Notes). |
| Drift Notes hold the layer decision: signature, `@experimental`, files, named unchanged tests | Drift Notes below. |

**Commands run (all green).** `npm run typecheck` (tsc --noEmit, clean); `node --require ./tools/lint/use-typescript6.cjs node_modules/eslint/bin/eslint.js packages/astraeus/tests/farPointsReach.test.ts` (0 problems); `npx prettier --check packages/astraeus/tests/farPointsReach.test.ts` (clean); `npx vitest run packages/astraeus/tests/farPointsReach.test.ts` (14 passed). No source changed, so no existing suite was rerun; no browser run.

**Files changed.** Added `packages/astraeus/tests/farPointsReach.test.ts` (kept as the reach guard T-470 extends). Task and Objective frontmatter (T-469 `in_progress`/`audit`; O-103 `planned` → `in_progress`).

**Reads.** Context Files as listed (PointsView header/constructor, dotMaterial, floatingOrigin, sceneFraming, SkyView star shaders, scene.ts addGroup/addBodySet/setTimeline, api/look.ts sky keys); Design.md headings named; Guardrails ARCH-01..04, API-01, CODE-02, STYLE-05. Extra reads (all needed to project through the real camera, find the far rules and shape the layer): `src/app/CameraController.tsx` (`OrbitCameraState`, `createOrbitCameraState`, `resolveCamera`, `poseCamera`: near/far rule); `src/presentation/scalePolicy.ts` (whole, 108 lines: the policies); `src/app/renderCoordinates.ts` (EQJ→render); `src/app/lookOut.ts` (`LOOK_OUT_NEAR`, `directionAt`); `src/app/viewUp.ts` (`orbitBasis`); `src/presentation/startView.ts` (`eqjUnitVector`); `src/app/experienceDefinition.ts` (`CameraReach`, `DEFAULT_CAMERA_FAR`); `src/app/AstraeusScene.tsx` and `LayeredRender.tsx` (grep: log depth on); `src/app/sceneFrame.ts` lines 280–296 (far chosen per frame) and `REBASE_THRESHOLD`; `src/api/planCamera.ts` (`lookOut`, `setReach`, `viewEntries` cover); `src/api/assembleScene.ts` (grep: `pathCover` call); `src/app/sceneTargets.ts` (focus/label/framing lookups); `src/app/scenePicking.ts` header (`PickCandidate`); `src/app/BodySetLabels.ts` header (`pickMember`); `src/app/catalogueItem.ts` header (card item shape); `tests/logDepth.test.ts` and `tests/lookOut.test.ts` headers (test setup pattern); `tools/api-surface.mjs` header and `api-surface.lock.json` head (lock format; no experimental notion); grep `@experimental` in src (none).

**Limitations.** Geometry only: no WebGL run, no frame timing (T-473 benchmarks). The GPU is emulated by rounding each operation to float32; real GPUs may fuse multiply-adds (more exact, not less). Depth checked by formula with a 24-bit buffer; point sprites larger than 1 px overlapping across depth were not rasterised. Picking, labels and cards were not exercised (layer not built). The in-layer near-plane clamp is a decision, not measured.

## Drift Notes

**Layer decision for T-470** (reconcile into Design.md under `Core layers and demos` before the Full Check, per the Deferred Design reconciliation rule; this note names T-470 as the integration Task).

- **Method.** `scene.addFixedPoints(input: FixedPointsInput): this`, JSDoc tagged `@experimental` (first use of the tag in `src/`), in `src/api/scene.ts`; read back as `scene.fixedPoints: readonly SceneFixedPointsRead[]` (id, label, count, selectable count) only if a test or the demo needs it (STYLE-05). Errors: a new `SceneErrorCode` `"bad-fixed-points"`; a repeated id `duplicate-id` (shares the scene id namespace, `#has`).
- **Input** (no star, orbit, meteor or catalogue words, ARCH-01):
  ```ts
  interface FixedPointsInput {
    readonly id: string;                 // the set: one menu item, a focus target framed by its extent (like a group)
    readonly label: string;
    readonly plane: "EQJ";               // required, as addGroup; EQJ only for now
    readonly center?: BodyId;            // positions are about this body (default: the scene centre), fixed relative to it
    readonly positionsKm: Float64Array | readonly number[];  // x, y, z per point, km
    readonly colors: Float32Array | readonly number[];       // r, g, b per point, sRGB 0..1
    readonly sizesPx: Float32Array | readonly number[];      // per point, CSS px (times pixel ratio in the shader)
    readonly picture?: string;           // host sprite (URL or data URL); absent: dotMaterial's round dot
    readonly blending?: "normal" | "additive";               // default normal; additive turns depth write off
    readonly flicker?: { readonly amount: number; readonly periodSeconds: number }; // optional per-point brightness wobble, off under reduced motion (for variant B's twinkle)
    readonly selectable?: readonly { readonly index: number; readonly id: string; readonly label: string;
      readonly description?: string; readonly showLabel?: boolean }[];  // tappable subset: each id a focus target with the usual card; showLabel puts it in the one label layer
    readonly provenance: Provenance;     // shown on the set's and members' cards
  }
  ```
  Several calls make several batched draws (B's core/halo/spikes are three calls, each one draw), never one object per point.
- **Drawing.** New `src/app/FixedPointsView.ts`: one `THREE.Points` per call. 32-bit positions are rewritten from the float64 copy relative to the floating origin whenever the origin moves (limit 3), in a named stage in `sceneFrame.ts` with a node test in `tests/sceneFrame.test.ts` (CODE-02). Material: `dotMaterial` patched through `onBeforeCompile` (as PointsView does) for per-point size/colour attributes, so the stock log-depth chunks stay (`logDepth.test.ts`); a host picture replaces the disc map. Vertex shader keeps in-front vertices inside the clip volume (limit 4).
- **Reach.** The set's farthest distance from the scene centre feeds the existing `cover` function (`pathCover` call in `api/assembleScene.ts`: the max of paths and fixed-point sets), so the default zoom-out and far plane widen through the I-114 rule (limit 1). No change to `sceneFraming.ts`, `sceneFrame.ts`'s far rule or `CameraController.tsx`.
- **Picking, focus, labels, cards.** Each frame the selectable subset only (not every point) is projected to `PickCandidate`s for `scenePicking.ts`; `sceneTargets.ts` gains a `fixedPointViews` list consulted after body sets in `focusAbsoluteOf`, `labelPositionOf` and `framedViewOf` (new branches; existing branches unchanged); cards are `ExperienceObject` items built from the subset entry and the set's provenance.
- **First download.** Engine headroom is ~470 B gzip. `FixedPointsView.ts` (and its shader text) loads by dynamic `import()` only when the definition holds a fixed-point set, as on-demand chunks already do; the main bundle gets only the scene method, its input check and the targets/picking branches. T-470 measures `npm run measure:example` before and after; if the main-bundle share exceeds the headroom it moves the full input check into the chunk too, and if it still does not fit it stops and asks the owner (no budget raise by a builder).
- **API lock.** `tools/api-surface.mjs` has no notion of experimental: the new method, input and read type appear in `api-surface.lock.json` like any member, and the CHANGELOG line (this branch only) says experimental. Whether the lock should record the tag is left to T-470 (not required by O-103).
- **Files T-470 will add:** `src/app/FixedPointsView.ts`, `src/api/fixedPoints.ts` (input check and plan), `tests/fixedPoints.test.ts` (made-up configuration, ARCH-03), and extends `tests/farPointsReach.test.ts`. **Files it edits additively:** `src/api/scene.ts`, `src/api/assembleScene.ts`, `src/app/experienceDefinition.ts` (definition field), `src/app/sceneTargets.ts`, `src/app/sceneFrame.ts` (one stage), `api-surface.lock.json`, CHANGELOG.
- **Tests that must stay unchanged and green:** groups (`orbitGroup.test.ts`, `listedOrbitGroup.test.ts`, `publicApiGroup.test.ts`, `groupLookRender.test.ts`, `groupLookHandle.test.ts`, `groupLabelPoint.test.ts`, `groupSetSelection.test.ts`, `groupShowLabel.test.ts`); `PointsView` (`pointsGpuBlend.test.ts`, `pointsKepler.test.ts`, `pointsLookAhead.test.ts`, `patchedShaders.test.ts`, `dotMaterial.test.ts`); body sets (`bodySet.test.ts`, `sceneBodySets.test.ts`); sky (`sky.test.ts`, `skyPicture.test.ts`, `skyLooks.test.ts`); and `logDepth.test.ts`, `sceneTargets.test.ts`, `lookOut.test.ts`.
- **Brief correction.** The look key that hides the sky is `skyVisible: false` (`api/look.ts`), not `sky: false`; T-472's scene uses `setLook({ skyVisible: false })`.
