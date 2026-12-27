// Scene frame: one frame of the scene as named stages over one frame context. The React component keeps refs and effects; the work is here.
import type { Camera, DirectionalLight, PerspectiveCamera } from "three";
import type { BodyId } from "../core/body";
import type { SimulationClock } from "../core/clock";
import type { ScalePolicy } from "../presentation/scalePolicy";
import type { BodyAsset, BodyCatalogue } from "../assets/catalogue";
import type { AnchorLabelLayer } from "./AnchorLabels";
import type { BodyParts } from "./BodyView";
import { drawnRadii } from "./bodyDraw";
import type { BodySetLabelLayer } from "./BodySetLabels";
import type { BodySetView } from "./BodySetView";
import { DEFAULT_BODY_SET_LOOK, familyColorOf, type BodySetLayer, type BodySetLook } from "./bodySet";
import { applyPacing, stepPacing } from "../presentation/pacing";
import { poseCamera, resolveCamera, type OrbitCameraState } from "./CameraController";
import { DEFAULT_CAMERA_FAR } from "./experienceDefinition";
import { DEFAULT_FEATURE_MIN_BODY_PX, type FeatureHost, type FeatureMarkerLayer } from "./FeatureMarkers";
import type { FloatingOrigin } from "./floatingOrigin";
import type { FixedPointsView } from "./FixedPointsView";
import type { PlacedAid } from "./aidContract";
import type { PathView } from "./PathView";
import type { RenderVector } from "./renderCoordinates";
import { cameraTargetAbsolute, rescaleCameraForPolicy, slideFromFocus, stepCameraTarget } from "./sceneCamera";
import type { SceneControls, SceneReadout, SceneRuntime } from "./AstraeusScene";
import {
  buildFrameReadout,
  publishBodyData,
  publishPathData,
  publishPointsData,
  publishSceneData,
  setDatum,
  recordFrameStats,
} from "./sceneDebug";
import { CAMERA_FOV_DEG, focusRadius, liveReach, lookOutFar, type SceneFrame } from "./sceneFraming";
import { bodyScreenReadouts, placeBodies, swapSmallBodiesToMarkers, type BodyRefs } from "./sceneBodies";
import { diagnosticsRequested } from "./diagnosticsFlag";
import { publishBodySets } from "./sceneBodySets";
import type { useSceneViews } from "./sceneHooks";
import { bodyAbsolute, placeComposition, type PlacedComposition, type ScenePlacement } from "./sceneLayout";
import { placeBodyLights } from "./sceneLights";
import {
  clampHoverBrightness,
  HOVER_BRIGHTNESS_DEFAULT,
  hoverTarget,
  pickCandidatesOf,
  type PickCandidate,
  type PickFrame,
  type SkyPickFigure,
} from "./scenePicking";
import type { SceneLabelLayer } from "./SceneLabels";
import { updateSky } from "./sceneSky";
import { HostLabelPlacer } from "./hostLabels";
import { focusAbsoluteOf, labelPositionOf, type SceneTargets } from "./sceneTargets";
import type { SolidBall } from "./slideClearance";
import type { StoryMarkerLayer } from "./StoryMarkers";
import { skyViewOf } from "./lookOut";
import { keepLast } from "./keepLast";
import { hiddenWithLookOut, hiddenWithShownSpans, type ViewHidden } from "./viewHiding";
import { viewFromAngles } from "./viewLink";
import { EQUATORIAL_UP } from "./viewUp";
import { prefersReducedMotion } from "./skyFigures";

/** Floating-origin rebase threshold in scaled units (Earth radii). */
const REBASE_THRESHOLD = 1;

/** What survives from one frame to the next. The component owns one and hands it to every frame. */
export interface FrameState {
  started: boolean;
  /** Told once, after the scene's first frame is drawn (the host link's `onFirstDraw`); absent when nobody listens. */
  readonly onFirstDraw: (() => void) | undefined;
  /** The composition's span of the previous frame, in scaled units. */
  spanScaled: number;
  lastPolicyId: ScalePolicy["id"];
  lastUp: RenderVector | null;
  /** Whether the last frame's view was slid off its object, as last told to `controls.onSlid`. */
  slid: boolean;
  /** What a tap can select this frame (see `scenePicking.ts`). */
  pickables: readonly PickCandidate[];
  /** The mouse's place over the canvas in CSS px while it hovers with no button down; null for touch, a drag or outside. */
  hoverPoint: { x: number; y: number } | null;
  /** The sky figures a tap can select (names and lines, screen px from the canvas); read by a tap only. */
  skyFigures: () => readonly SkyPickFigure[];
  /** Whether the renderer should draw this frame (`decideDraw`). True until the first frame has decided. */
  drawThisFrame: boolean;
  /** Frames the renderer has drawn since mount (`data-frames-drawn`). */
  framesDrawn: number;
  /** Lets go of the scene's hold on the clock (`holdForFirstDraw`); called once a frame is drawn (`frameDrawn`). */
  releaseClock?: () => void;
  /** Pictures asked for and still loading, a disc not yet rendered counted too (`PictureLoads`): before the first draw, nothing is drawn nor the first draw told until none is left. */
  picturesLoading: number;
  /** Bumped by anything that can change the picture without the clock, camera or controls moving (a finished load or a restored context). */
  wakes: number;
  /** Bumped by a picture that changes by itself in steps (a fixed-point set's rewrite or twinkle step): that one frame draws, without restarting the idle grace. */
  steps: number;
  /** What the last drawn frame looked like, for `decideDraw`. */
  readonly drawn: DrawnMemo;
  /** Whether the page asked for the browser-check readouts (`diagnosticsRequested`, read once at creation). */
  readonly diagnostics: boolean;
  /** The canvas's page top left, read once at the start of each frame (before any DOM write) for the names and the pick targets. */
  canvasBox: { readonly left: number; readonly top: number };
  /** Where the host's labels stand, made on the first frame that has labels and kept (it remembers the member each group label sits on). */
  hostPlacer?: HostLabelPlacer;
  /** The labels of the aids hidden this frame (`placeAids`, `app/aidStage.ts`), with the label-hidden set they were last merged into. Absent: every aid with labels shows. */
  aidLabelsOff?: { readonly ids: readonly string[]; base?: ReadonlySet<string>; merged?: ReadonlySet<string> };
}

/** What `decideDraw` remembers from frame to frame. */
export interface DrawnMemo {
  timeUtcMs: number;
  /** Camera pose of the last frame the camera moved in: position, rotation, field of view and clipping planes. */
  pose: number[];
  size: string;
  controls: Map<string, unknown>;
  wakes: number;
  steps: number;
  mounted: number;
  /** Frames since anything last asked for a draw. */
  quietFrames: number;
}

export function createFrameState(policyId: ScalePolicy["id"], onFirstDraw?: () => void): FrameState {
  return {
    started: false,
    onFirstDraw,
    spanScaled: 6,
    lastPolicyId: policyId,
    lastUp: null,
    slid: false,
    pickables: [],
    hoverPoint: null,
    skyFigures: () => [],
    drawThisFrame: true,
    framesDrawn: 0,
    picturesLoading: 0,
    wakes: 0,
    steps: 0,
    drawn: {
      timeUtcMs: Number.NaN,
      pose: [],
      size: "",
      controls: new Map(),
      wakes: 0,
      steps: 0,
      mounted: -1,
      quietFrames: 0,
    },
    diagnostics: diagnosticsRequested(),
    canvasBox: { left: 0, top: 0 },
  };
}

/** The DOM layers the frame updates; each is absent until its host mounts it. */
export interface FrameLayers {
  readonly bodySetLabels: { current: BodySetLabelLayer[] };
  readonly anchorLabels: { current: AnchorLabelLayer | null };
  readonly sceneLabels: { current: SceneLabelLayer | null };
  readonly storyMarkers: { current: StoryMarkerLayer | null };
  readonly featureMarkers: { current: FeatureMarkerLayer | null };
}

/** Everything one frame reads: nothing here is React state. */
export interface FrameContext {
  readonly runtime: SceneRuntime;
  readonly controls: SceneControls;
  readonly readout: { current: SceneReadout | null };
  readonly catalogue: BodyCatalogue;
  readonly camera: PerspectiveCamera;
  readonly canvas: HTMLCanvasElement;
  readonly size: { readonly width: number; readonly height: number };
  readonly origin: FloatingOrigin;
  readonly orbit: OrbitCameraState;
  readonly state: FrameState;
  readonly delta: number;
  readonly assets: readonly BodyAsset[];
  readonly bodyRefs: BodyRefs;
  readonly lightRefs: ReadonlyMap<BodyId, DirectionalLight>;
  readonly placement: ScenePlacement;
  readonly views: ReturnType<typeof useSceneViews>;
  /** This viewer's fixed-point sets (`Scene.addFixedPoints`). Absent: none. */
  readonly fixedPoints?: readonly FixedPointsView[];
  /** This viewer's scene aids (`addParts` scene parts). Absent: none. */
  readonly aids?: readonly PlacedAid[];
  readonly layers: FrameLayers;
  readonly bodyFamilies: readonly { readonly layer: BodySetLayer; readonly body: string; readonly family: string }[];
  readonly bodyIdFor: (id: string) => BodyId | null;
  readonly readoutPair: { readonly parent: BodyId; readonly child: BodyId } | null;
  readonly pairLabels: { readonly parent: string; readonly child: string } | undefined;
}

/** What the stages after the placement need: the placed composition and where any body stands. */
export interface PlacedScene {
  readonly composed: PlacedComposition;
  readonly absoluteOf: (id: BodyId) => RenderVector;
  readonly span: number;
}

/** What the stages after the camera step need. */
export interface CameraStep {
  readonly targets: SceneTargets;
}

/** The render-frame up vector in force this frame. */
export function viewUpOf(ctx: Pick<FrameContext, "runtime" | "controls">): RenderVector {
  return ctx.controls.up ?? ctx.runtime.up ?? EQUATORIAL_UP;
}

/**
 * Time does not move before this viewer's first drawn frame: while its frame state has drawn none (`framesDrawn`, the count the first-draw tell reads), the scene holds the clock,
 * and its first drawn frame lets go (`frameDrawn`), however long the scene and its opening pictures take. One rule for a first mount, an effect replayed after its cleanup
 * (React StrictMode), a remount or a rebuild before that frame; once a frame is drawn, nothing holds. Returns the release, for an unmount before that frame.
 * `takeOpening`: takes the viewer's opening hold over (`openHeldClock`), so the first drawn frame lets that go too; the scene's own hold is taken first, and the opening hold
 * is never let go by an effect cleanup, so the clock stays held across a replayed effect.
 */
export function holdForFirstDraw(
  clock: SimulationClock,
  state: FrameState,
  takeOpening?: () => () => void,
): () => void {
  if (state.framesDrawn > 0) return () => {};
  const release = clock.hold();
  const opening = takeOpening?.();
  state.releaseClock =
    opening === undefined
      ? release
      : () => {
          release();
          opening();
        };
  return release;
}

/** The renderer has drawn a frame (`LayeredRender`): counts it, and the first lets go of the scene's hold on the clock, so playback runs on from the time that frame shows. */
export function frameDrawn(state: FrameState): void {
  state.framesDrawn += 1;
  state.releaseClock?.();
}

/** A frame is drawn only once every body's group and orientation node is mounted. */
export function bodiesMounted(runtime: SceneRuntime, refs: BodyRefs): boolean {
  return runtime.bodies.every((id) => refs.groups.has(id) && refs.orients.has(id));
}

/**
 * Stage 0: the time of this frame. While pacing is in charge the clock is first stepped through the frame's real time under the paced rate (so no frame passes over a slow-down); looping playback then wraps inside its window,
 * and other playback stops on the window's edge (a scene with a timeline bar). A wrap or stop lands on the paced rate for its new time at once.
 */
export function frameTime(
  runtime: SceneRuntime,
  controls: Pick<SceneControls, "loop" | "paceAuto" | "pace">,
  nowMs: number = performance.now(),
): number {
  const paced = controls.paceAuto === true && runtime.pacing !== undefined;
  if (paced && controls.pace !== undefined) stepPacing(runtime.clock, runtime.pacing!, controls.pace, nowMs);
  let moved = false;
  if (controls.loop === true && runtime.loopWindow !== undefined) moved = runtime.clock.wrapWithin(runtime.loopWindow);
  else if (runtime.stopAtWindow === true && runtime.loopWindow !== undefined)
    moved = runtime.clock.stopWithin(runtime.loopWindow);
  if (paced && (moved || controls.pace === undefined)) {
    if (controls.pace !== undefined) delete controls.pace.last;
    applyPacing(runtime.clock, runtime.pacing!, controls.pace, nowMs);
  }
  return runtime.clock.now();
}

/** Stage 1: brings every view to the time of the frame. Returns the live body-set look. */
export function syncViews(ctx: FrameContext, t: number): BodySetLook {
  const { controls, runtime, placement, views } = ctx;
  const policy = controls.policy;
  const setLook = controls.bodySetLook ?? DEFAULT_BODY_SET_LOOK;
  for (const view of views.groupViews) view.sync(t, placement, policy);
  for (const view of views.sunCentredViews) view.sync(t, placement, policy);
  for (const view of views.compositionPaths) {
    if (view.defaultLook !== null) view.setLook({ ...view.defaultLook, ...controls.orbitLook });
    const owned = ctx.bodyFamilies.find((entry) => `${entry.body}-orbit` === view.id);
    if (owned !== undefined)
      view.setColor(
        setLook.highlightFamily === owned.family
          ? setLook.highlightColor
          : familyColorOf(owned.layer, setLook, owned.family),
      );
    view.sync(t, placement, policy);
  }
  for (const view of views.bodySetViews) view.sync(t, placement, policy, runtime.resolver);
  for (const view of views.orbitSetViews) view.sync(t, placement, policy, setLook.orbitsOn);
  recordFrameStats(controls.frameStats, controls.groupFills, views.groupViews);
  return setLook;
}

/** Stage 2: places the composition about the scene centre and keeps the camera's framing when the scale policy changed. */
export function placeScene(ctx: FrameContext, t: number): PlacedScene {
  const { runtime, placement, state } = ctx;
  const policy = ctx.controls.policy;
  // Every drawn body, and the centre even when it is not drawn, measured from the scene centre.
  const composed = placeComposition(runtime.bodies, placement, policy, t);
  const absoluteOf = (id: BodyId): RenderVector =>
    composed.absolutes.get(id) ?? bodyAbsolute(runtime.resolver.stateOf(id, t, runtime.sceneCenter).positionKm, policy);
  const span = composed.span;
  if (policy.id !== state.lastPolicyId) {
    rescaleCameraForPolicy(ctx.orbit, runtime.sceneCenter, span / state.spanScaled);
    state.lastPolicyId = policy.id;
  }
  state.spanScaled = span;
  return { composed, absoluteOf, span };
}

/** Stage 2b: gives each fixed-point set its centre's place this frame (and maps its points again after a scale change), before the camera looks for a target. */
export function syncFixedPoints(ctx: Pick<FrameContext, "fixedPoints" | "controls">, placed: PlacedScene): void {
  for (const view of ctx.fixedPoints ?? []) view.sync(placed.absoluteOf(view.layer.center), ctx.controls.policy);
}

/** Stage 5c: writes each fixed-point set about the floating origin, sizes its points from the live looks, moves its wobble on and finds its selectable points on screen; a set that changed by itself draws that frame (a step, not a wake: a twinkle alone does not keep a still scene drawing every frame). */
export function placeFixedPoints(ctx: FrameContext): void {
  const { origin, camera, size, delta, state } = ctx;
  for (const view of ctx.fixedPoints ?? [])
    if (view.place(origin, camera, size.width, size.height, delta, prefersReducedMotion(), ctx.controls))
      state.steps += 1;
}

/** The drawn balls a slid camera keeps clear of: the scene's shown spheres, and the focused body-set member. */
function solidBalls(
  ctx: FrameContext,
  t: number,
  placed: PlacedScene,
  memberRadius: (id: string) => number | null,
  targets: SceneTargets,
): SolidBall[] {
  const hidden = hiddenOf(ctx, t)?.objects;
  const balls: SolidBall[] = [];
  for (const [id, at] of placed.composed.absolutes) {
    const radius = focusRadius(id, ctx.controls.policy, ctx.catalogue);
    if (radius > 0 && ctx.runtime.bodies.includes(id) && hidden?.has(id) !== true) balls.push({ at, radius });
  }
  const member = memberRadius(ctx.orbit.focus);
  if (member !== null) balls.push({ at: focusAbsoluteOf(targets, ctx.orbit.focus), radius: member });
  return balls;
}

/** Stage 3: steps the camera's target, moves the origin, places the bodies and poses the camera. The first frame uses the start view and hides the boot loader. */
export function stepAndPoseCamera(ctx: FrameContext, t: number, placed: PlacedScene): CameraStep {
  const { runtime, controls, camera, orbit, state, catalogue, views } = ctx;
  const policy = controls.policy;
  const viewUp = viewUpOf(ctx);
  const memberRadius = (id: string): number | null => {
    for (const view of views.bodySetViews) {
      const r = view.memberRadiusUnits(id);
      if (r !== null) return r;
    }
    return null;
  };
  const frame: SceneFrame = { centre: runtime.sceneCenter, span: placed.span, bodies: catalogue, memberRadius };
  const hostLabels = hostPlacerOf(state, controls.hostLabels);
  const targets: SceneTargets = {
    ...(hostLabels === undefined ? {} : { hostLabels }),
    bodyIdFor: ctx.bodyIdFor,
    placed: placed.composed.absolutes,
    absoluteOf: placed.absoluteOf,
    groupViews: views.groupViews,
    sunCentredViews: views.sunCentredViews,
    trackedViews: views.trackedViews,
    bodySetViews: views.bodySetViews,
    fixedPointViews: ctx.fixedPoints ?? [],
    timeUtcMs: t,
    policy,
    placement: ctx.placement,
  };
  const firstFrame = !state.started;
  state.started = true;
  const reach = liveReach(runtime.cameraReach, policy, camera.aspect);
  const focusBody = stepCameraTarget({
    camState: orbit,
    controls,
    targets,
    frame,
    catalogue,
    reach,
    fovDeg: orbit.lookOut === null ? camera.fov : CAMERA_FOV_DEG,
    viewUp,
    firstFrame,
    previousUp: state.lastUp,
  });
  state.lastUp = viewUp;
  const balls = orbit.offCentre ? solidBalls(ctx, t, placed, memberRadius, targets) : [];
  resolveCamera(
    orbit,
    cameraTargetAbsolute(orbit, targets),
    ctx.origin,
    ctx.delta,
    REBASE_THRESHOLD,
    viewUp,
    prefersReducedMotion(),
    balls,
  );
  placeBodies(ctx.assets, placed.composed.states, ctx.bodyRefs, policy, ctx.origin);
  const baseFar = reach.far ?? DEFAULT_CAMERA_FAR;
  // Looking out, the camera stands at a body, so a far plane sized for orbit framing could cut off the Sun or any body beyond it: reach everything placed.
  const far = orbit.lookOut === null ? baseFar : lookOutFar(baseFar, orbit.cameraAbsolute, placed.composed.absolutes);
  poseCamera(camera, orbit, focusRadius(focusBody, policy, catalogue), ctx.origin, far, viewUp, balls);
  if (firstFrame && state.onFirstDraw !== undefined) {
    const told = state.onFirstDraw;
    const whenPictured = () => (state.picturesLoading > 0 ? requestAnimationFrame(whenPictured) : told());
    requestAnimationFrame(whenPictured);
  }
  // Looking out, the angles are the way the camera looks, not an offset from a target: a sky reading, never orbit values.
  controls.viewReadout =
    orbit.lookOut === null
      ? viewFromAngles(orbit.focus, orbit.azimuth, orbit.elevation, orbit.distance, slideFromFocus(orbit, targets))
      : skyViewOf(orbit.focus, orbit.azimuth, orbit.elevation, viewUp, orbit.lookOut.fovDeg);
  const slid = "focus" in controls.viewReadout && controls.viewReadout.offsetEarthRadii !== undefined;
  if (slid !== state.slid) {
    state.slid = slid;
    controls.onSlid?.(slid);
  }
  return { targets };
}

/** Diagnostic for the browser checks: how far the first orbit arc's head is from its body's drawn position, as a share of the orbit's size (`data-orbit-head-gap`) and its longest segment as a share of the same (`data-orbit-arc-segment`). */
export function publishOrbitHeadGap(
  canvas: HTMLCanvasElement,
  views: readonly PathView[],
  absoluteOf: (id: BodyId) => RenderVector,
  policy: ScalePolicy,
): void {
  const view = views.find((candidate) => candidate.arcHeadAbsolute() !== null);
  const head = view?.arcHeadAbsolute() ?? null;
  if (view === undefined || head === null) return;
  const body = absoluteOf(view.layer.source.body as BodyId);
  const extent = view.extentUnits(policy);
  canvas.dataset.orbitArcSegment = String(extent > 0 ? view.arcLongestSegment() / extent : 0);
  canvas.dataset.orbitHeadGap = String(
    extent > 0 ? Math.hypot(head[0] - body[0], head[1] - body[1], head[2] - body[2]) / extent : 0,
  );
}

/** Diagnostic for the browser checks (`data-orbit-line-gap`, JSON): for each Sun-centred orbit line, the screen distance from its body's drawn centre to the line, as a share of the view's height (T-446). */
export function publishOrbitLineGaps(
  canvas: HTMLCanvasElement,
  views: readonly PathView[],
  absoluteOf: (id: BodyId) => RenderVector,
  origin: FloatingOrigin,
  camera: Camera,
): void {
  const [ox, oy, oz] = origin.scaledCameraOrigin;
  const gaps: Record<string, number | null> = {};
  for (const view of views) {
    if (view.layer.kind !== "orbit") continue;
    const body = absoluteOf(view.layer.source.body as BodyId);
    gaps[view.id] = view.screenGapTo(camera, [body[0] - ox, body[1] - oy, body[2] - oz]);
  }
  canvas.dataset.orbitLineGap = JSON.stringify(gaps);
}

/** Stage 4: swaps small bodies for markers, publishes the scene's canvas readouts and updates the sky. */
export function publishCanvasReadouts(ctx: FrameContext): void {
  const { controls, camera, canvas, size, views } = ctx;
  const markerBodies = swapSmallBodiesToMarkers(
    ctx.assets,
    ctx.bodyRefs,
    camera,
    camera.fov,
    size.height,
    controls.policy,
    controls.bodyMarker,
  );
  if (ctx.state.diagnostics)
    publishSceneData(canvas, {
      markerBodies,
      viewUp: viewUpOf(ctx),
      markerMinSpherePx: controls.bodyMarker.minSpherePx,
    });
  if (views.skyView !== null) {
    if (controls.skyVisible !== undefined) views.skyView.group.visible = controls.skyVisible;
    if (controls.skyVisible !== false) updateSky(views.skyView, camera, canvas, controls, controls.frameStats !== null);
  }
}

/** Stage 4a: asks a hidden-but-live sky for its stars the first frame it is shown (the star file is not fetched before); a single check per frame, and the sky does the rest once. */
export function requestSkyStars(ctx: FrameContext): void {
  const { views, controls } = ctx;
  if (views.skyView !== null && controls.skyVisible !== false) views.skyView.requestStars();
}

/** Stage 4b: stands the sky figures, outlines and reference circles on the camera and shows the kinds the switches say. Looks only at the camera's orientation and the switches (ARCH-02). */
export function placeSkyFigures(ctx: FrameContext): void {
  const { controls, camera, canvas, views } = ctx;
  views.skyFiguresView.place(camera, controls.skyLines, controls.skyColours, controls.selectedObjectId);
  setDatum(canvas, "skyLines", views.skyFiguresView.shown.join(","));
}

/** Stage 4c: starts the traces and removes the ones the host asked for since the last frame (in call order) and moves every trace on by this frame's real time; a moving trace wakes the draw rule. Wall time only (CODE-02, ARCH-02). */
export function advanceSkyTraces(ctx: FrameContext): void {
  const { controls, state, views, delta } = ctx;
  for (const request of controls.skyTraces.splice(0)) {
    if ("after" in request) views.skyFiguresView.startTrace(request);
    else if (views.skyFiguresView.clearTrace(request)) state.wakes += 1;
  }
  if (views.skyFiguresView.advanceTraces(delta, controls.skyColours, controls.skyLines, controls.selectedObjectId))
    state.wakes += 1;
  if (
    views.skyFiguresView.advanceFadeIn(delta, prefersReducedMotion() ? 0 : controls.skyFadeInSeconds, controls.skyLines)
  )
    state.wakes += 1;
}

/** Stage 5a: gives each point group the colour and dot size the host set (`setGroupLook`) and its label the colour; a change wakes the draw rule, so a paused viewer draws it. Presentation only (ARCH-02): no fill, geometry or State is touched. */
export function applyGroupLooks(ctx: Pick<FrameContext, "controls" | "views" | "state" | "layers">): void {
  const looks = ctx.controls.groupLooks;
  if (looks === undefined || looks.size === 0) return;
  for (const view of ctx.views.groupViews) {
    const look = looks.get(view.id);
    if (look !== undefined && view.setLook(look)) ctx.state.wakes += 1;
  }
  const labels = ctx.layers.sceneLabels.current;
  if (labels !== null) for (const [id, look] of looks) labels.setColor(id, look.color);
}

/** Stage 5: places every view about the floating origin and publishes the views' readouts. Returns the hover brightness gain. */
export function placeViews(ctx: FrameContext, t: number, placed: PlacedScene, setLook: BodySetLook): number {
  const { controls, camera, canvas, size, views, origin } = ctx;
  const policy = controls.policy;
  for (const view of views.trackedViews) view.update(t, policy, origin, camera, ctx.placement);
  applyGroupLooks(ctx);
  for (const view of views.groupViews) view.place(origin);
  for (const view of views.sunCentredViews) view.place(origin);
  for (const view of views.compositionPaths) view.place(origin, { fovDeg: camera.fov, viewportHeightPx: size.height });
  if (ctx.state.diagnostics) publishOrbitHeadGap(canvas, views.compositionPaths, placed.absoluteOf, policy);
  if (ctx.state.diagnostics) publishOrbitLineGaps(canvas, views.sunCentredViews, placed.absoluteOf, origin, camera);
  const trueScale = policy.id === "true-scale";
  for (const view of views.bodySetViews) view.place(origin, camera, size.width, size.height, setLook, trueScale);
  for (const view of views.orbitSetViews) view.place(origin, setLook, trueScale);
  const hoverGain = clampHoverBrightness(controls.hoverBrightness ?? HOVER_BRIGHTNESS_DEFAULT);
  for (const layer of ctx.layers.bodySetLabels.current) layer.update(setLook, hoverGain);
  if (ctx.state.diagnostics) {
    publishBodySets(canvas, views.bodySetViews, views.orbitSetViews, setLook, camera, size.width, size.height);
    publishPathData(canvas, [...views.sunCentredViews, ...views.compositionPaths, ...views.trackedViews], camera);
    publishPointsData(canvas, views.groupViews, camera, [...views.bodySetViews, ...(ctx.fixedPoints ?? [])]);
  }
  return hoverGain;
}

/** What this frame hides: the view's hidden ids, the objects not shown at clock time `t` (`shownDuring`; none when `t` is not given), and the body the camera stands inside while looking out (the one hidden-set path, read by the visibility, label and tap stages). */
export function hiddenOf(ctx: Pick<FrameContext, "controls" | "orbit">, t?: number): ViewHidden | undefined {
  return hiddenWithLookOut(
    hiddenWithShownSpans(ctx.controls.viewHidden, ctx.controls.labelObjects, t),
    ctx.orbit.lookOut === null ? null : ctx.orbit.focus,
  );
}

/** Stage 5b: shows or hides each drawn group by the current view's hidden ids (bodies, paths, point groups, body sets, fixed-point sets). One set, read here; nothing is rebuilt. */
export function applyViewVisibility(ctx: FrameContext, t?: number): void {
  const hidden = hiddenOf(ctx, t)?.objects;
  const { views, bodyRefs } = ctx;
  const show = (id: string, group: { visible: boolean }) => {
    group.visible = hidden?.has(id) !== true;
  };
  for (const [id, group] of bodyRefs.groups) show(id, group);
  for (const view of views.trackedViews) show(view.body.id, view.group);
  for (const view of views.groupViews) show(view.id, view.group);
  for (const view of views.sunCentredViews) show(view.id, view.group);
  // A line follows the body or set it belongs to (the link the line already carries), so a view never names orbit lines.
  const showOwned = (id: string, owner: string, group: { visible: boolean }) => {
    group.visible = hidden?.has(id) !== true && hidden?.has(owner) !== true;
  };
  for (const view of views.compositionPaths) showOwned(view.id, String(view.layer.source.body), view.group);
  for (const view of views.bodySetViews) show(view.id, view.group);
  for (const view of views.orbitSetViews) showOwned(view.id, view.layer.id, view.group);
  // A fixed-point set follows its own id, listed or not; its tappable points read the group's visibility in stage 5c.
  for (const view of ctx.fixedPoints ?? []) show(view.id, view.group);
}

/** The label-hidden set with the hidden scene aids' labels added (`app/aidStage.ts`, loaded with the aids); `base` itself for a scene without aids. */
const withAidLabels = (ctx: FrameContext, base: ReadonlySet<string> | undefined) =>
  ctx.runtime?.aids?.stage?.withAidLabels(ctx.state, base) ?? base;

/** A mounted body's drawn sphere and radius for the feature markers, or null when the body is not drawn as a sphere. */
export function featureHostOf(
  assets: readonly BodyAsset[],
  parts: ReadonlyMap<BodyId, BodyParts>,
  id: string,
  policy: ScalePolicy,
): FeatureHost | null {
  const sphere = parts.get(id as BodyId)?.sphere;
  const asset = assets.find((candidate) => candidate.definition.id === id);
  return sphere === undefined || asset === undefined
    ? null
    : { sphere, radius: drawnRadii(asset.definition, policy).equatorial };
}

const underView = keepLast<{
  readonly objects: SceneControls["labelObjects"];
  readonly hiddenLabels: ReadonlySet<string>;
}>();

/** What the labels and taps see under the current view: the objects and body sets it shows, and the label-hidden ids with the view's own and the hidden aids' labels added. The object list and the merged set are made again only when what they come from changes. */
export function shownUnderView(ctx: FrameContext, t?: number) {
  const { controls, views } = ctx;
  const hidden = hiddenOf(ctx, t)?.objects;
  if (hidden === undefined || hidden.size === 0)
    return {
      objects: controls.labelObjects,
      bodySetViews: views.bodySetViews,
      hiddenLabels: withAidLabels(ctx, controls.hiddenLabels),
    };
  const { labelObjects, hiddenLabels } = controls;
  const kept = underView(hidden, [labelObjects, hiddenLabels], () => ({
    objects: labelObjects.filter((object) => !hidden.has(object.id)),
    hiddenLabels: new Set([...(hiddenLabels ?? []), ...hidden]),
  }));
  return {
    objects: kept.objects,
    bodySetViews: views.bodySetViews.filter((view) => !hidden.has(view.id)),
    hiddenLabels: withAidLabels(ctx, kept.hiddenLabels),
  };
}

/** The placer of the host's labels (kept on the frame state while the labels are the same ones); undefined when the scene has none. */
function hostPlacerOf(state: FrameState, labels: SceneControls["hostLabels"]): HostLabelPlacer | undefined {
  if (labels === undefined || labels.length === 0) return undefined;
  if (state.hostPlacer?.labels !== labels) state.hostPlacer = new HostLabelPlacer(labels);
  return state.hostPlacer;
}

/** What a tap can land on among the batched sets: the shown body sets and this viewer's fixed-point sets. */
function tapSets(ctx: FrameContext, bodySets: readonly BodySetView[]): PickFrame["pointSets"] {
  return ctx.fixedPoints?.length ? [...bodySets, ...ctx.fixedPoints] : bodySets;
}

/** Stage 6: updates the overlay layers (names, story and feature markers) and rebuilds what a tap or hover can pick. */
export function updateOverlays(ctx: FrameContext, t: number, step: CameraStep, hoverGain: number): void {
  const { controls, camera, canvas, size, origin, state, layers, views } = ctx;
  const bodyScreens = bodyScreenReadouts(
    ctx.assets,
    ctx.bodyRefs,
    camera,
    camera.fov,
    size.height,
    controls.policy,
    controls.glowLook,
  );
  if (state.diagnostics) publishBodyData(canvas, bodyScreens);
  layers.anchorLabels.current?.update(controls.showAnchorLabels, camera, size.width, size.height);
  const positionFor = (id: string): RenderVector | null => labelPositionOf(step.targets, id);
  const shown = shownUnderView(ctx, t);
  step.targets.hostLabels?.hide(hiddenOf(ctx, t)?.objects);
  layers.sceneLabels.current?.update(
    positionFor,
    camera,
    size.width,
    size.height,
    origin,
    controls.selectedObjectId,
    shown.hiddenLabels,
    {
      on: controls.skyLines,
      labelColor: controls.skyColours.label,
      selectedColor: controls.skyColours.selected,
      opacity: (id) => ctx.views.skyFiguresView.labelOpacity(id),
      distance: 0.5 * (camera.near + camera.far),
    },
    state.canvasBox,
    (id) => step.targets.hostLabels?.ringOf(step.targets, id) ?? null,
  );
  state.pickables = pickCandidatesOf({
    objects: shown.objects,
    bodyIdFor: ctx.bodyIdFor,
    bodyScreens,
    widthPx: size.width,
    heightPx: size.height,
    labelRects: layers.sceneLabels.current?.shownRects,
    labelTargets: step.targets.hostLabels?.tapTargets,
    canvas: { getBoundingClientRect: () => state.canvasBox },
    pointSets: tapSets(ctx, shown.bodySetViews),
  });
  // Sky figures are projected only when a tap asks, from this frame's camera and shown names (no per-frame work).
  state.skyFigures = () =>
    views.skyFiguresView.screenFigures(
      camera,
      size.width,
      size.height,
      controls.skyLines,
      layers.sceneLabels.current?.shownRects,
      canvas.getBoundingClientRect(),
    );
  const hover =
    state.hoverPoint === null ? null : hoverTarget(state.pickables, state.hoverPoint.x, state.hoverPoint.y, "mouse");
  const cursor = hover === null ? "" : "pointer";
  if (canvas.style.cursor !== cursor) canvas.style.cursor = cursor;
  setDatum(canvas, "pickHover", hover ?? "");
  layers.sceneLabels.current?.setHover(hover, hoverGain);
  layers.storyMarkers.current?.update(
    positionFor,
    camera,
    size.width,
    size.height,
    origin,
    controls.openStoryPanelId ?? null,
    t,
    hiddenOf(ctx, t),
  );
  const featureReadout = layers.featureMarkers.current?.update(
    (id) => featureHostOf(ctx.assets, ctx.bodyRefs.parts, id, controls.policy),
    camera,
    camera.fov,
    size.width,
    size.height,
    controls.openFeatureKey ?? null,
    controls.featureMinBodyPx ?? DEFAULT_FEATURE_MIN_BODY_PX,
    state.diagnostics,
  );
  if (featureReadout !== null && featureReadout !== undefined)
    canvas.dataset.featureMarkers = JSON.stringify(featureReadout);
}

/** Stage 7: places each body's light and builds the frame readout the shell reads. */
export function placeLightsAndReadout(ctx: FrameContext, t: number, placed: PlacedScene): void {
  const { runtime, controls } = ctx;
  const { camera, origin } = ctx;
  placeBodyLights(ctx.assets, ctx.lightRefs, runtime.resolver, t, {
    illuminateAll: controls.illuminateAll,
    cameraLocal: [camera.position.x, camera.position.y, camera.position.z],
    bodyLocalOf: (id) => origin.toLocal(placed.absoluteOf(id)),
  });
  ctx.readout.current = buildFrameReadout({
    pair: ctx.readoutPair,
    pairLabels: ctx.pairLabels,
    clock: runtime.clock,
    resolver: runtime.resolver,
    absoluteOf: placed.absoluteOf,
    timeUtcMs: t,
    policy: controls.policy,
    origin: ctx.origin,
  });
}

/** Frames the scene keeps drawing after the last thing that moved: slow loads, a late React render and fades settle inside it. About half a second at 60 fps. */
export const IDLE_GRACE_FRAMES = 30;
/** The camera counts as still when it is within this of the last drawn pose (far below a pixel) and its tweens are within it of their targets. */
const POSE_TOLERANCE = 1e-6;
/** Controls fields that change every frame by themselves and say nothing about the picture. */
const CONTROLS_IGNORED = new Set(["viewReadout"]);

/** The plain facts `shouldDrawFrame` decides from. */
export interface DrawInputs {
  /** The clock is playing: time moves every frame. */
  readonly clockPlaying: boolean;
  /** The clock now reads a different time than at the last frame (a seek or a step). */
  readonly timeChanged: boolean;
  /** The camera moved since the last drawn pose, or is still tweening to its target (a flight, damping). */
  readonly cameraMoving: boolean;
  /** A setting, a size, a body mount or a wake changed since the last frame. */
  readonly inputChanged: boolean;
  /** Frames since any of the above was last true. */
  readonly quietFrames: number;
  /** A picture that changes by itself took a step since the last frame (`FrameState.steps`): this frame draws, and `quietFrames` runs on. */
  readonly stepped?: boolean;
}

/** The rule: draw while anything moves or changed, and for a short grace after, and on a frame a self-changing picture stepped; stop only when paused and idle. */
export function shouldDrawFrame(inputs: DrawInputs): boolean {
  const active = inputs.clockPlaying || inputs.timeChanged || inputs.cameraMoving || inputs.inputChanged;
  return active || inputs.stepped === true || inputs.quietFrames < IDLE_GRACE_FRAMES;
}

/** Whether the camera's tweens have reached their targets. */
export function cameraSettled(orbit: OrbitCameraState): boolean {
  const turn = Math.atan2(Math.sin(orbit.targetAzimuth - orbit.azimuth), Math.cos(orbit.targetAzimuth - orbit.azimuth));
  return (
    Math.abs(orbit.targetDistance - orbit.distance) <= POSE_TOLERANCE * Math.max(1, orbit.distance) &&
    Math.abs(orbit.targetElevation - orbit.elevation) <= POSE_TOLERANCE &&
    Math.abs(turn) <= POSE_TOLERANCE &&
    orbit.transition.every((v) => Math.abs(v) <= POSE_TOLERANCE)
  );
}

function poseOf(camera: PerspectiveCamera): number[] {
  const { position: p, quaternion: q } = camera;
  return [p.x, p.y, p.z, q.x, q.y, q.z, q.w, camera.fov, camera.near, camera.far];
}

function poseMoved(from: readonly number[], to: readonly number[]): boolean {
  return (
    from.length !== to.length || to.some((v, i) => Math.abs(v - from[i]) > POSE_TOLERANCE * Math.max(1, Math.abs(v)))
  );
}

/** A flat settings object (a look) is read by value, because the Developer panel edits some in place; everything else by identity. */
function isFlatObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && Object.getPrototypeOf(value) === Object.prototype;
}

function shallowEqual(a: Record<string, unknown>, b: Record<string, unknown>): boolean {
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((key) => a[key] === b[key]);
}

/** Whether any control differs from the last frame; remembers the new values. */
function controlsChanged(controls: SceneControls, seen: Map<string, unknown>): boolean {
  let changed = false;
  const live = controls as unknown as Record<string, unknown>;
  for (const key in live) {
    if (CONTROLS_IGNORED.has(key)) continue;
    const value = live[key];
    const before = seen.get(key);
    if (isFlatObject(value) && isFlatObject(before) && shallowEqual(value, before)) continue;
    if (!isFlatObject(value) && before === value && seen.has(key)) continue;
    seen.set(key, isFlatObject(value) ? { ...value } : value);
    changed = true;
  }
  return changed;
}

/** Stage 8: reads the plain inputs of the draw rule from this frame and updates what is remembered. */
export function readDrawInputs(ctx: FrameContext, t: number): DrawInputs {
  const { state, camera, orbit, controls } = ctx;
  const memo = state.drawn;
  const pose = poseOf(camera);
  const cameraMoving = !cameraSettled(orbit) || poseMoved(memo.pose, pose);
  if (cameraMoving) memo.pose = pose;
  const size = `${ctx.size.width}x${ctx.size.height}@${globalThis.devicePixelRatio ?? 1}`;
  const mounted = ctx.bodyRefs.parts.size;
  const inputChanged =
    controlsChanged(controls, memo.controls) ||
    size !== memo.size ||
    state.wakes !== memo.wakes ||
    mounted !== memo.mounted;
  memo.size = size;
  memo.wakes = state.wakes;
  const stepped = state.steps !== memo.steps;
  memo.steps = state.steps;
  memo.mounted = mounted;
  const timeChanged = t !== memo.timeUtcMs;
  memo.timeUtcMs = t;
  const clockPlaying = ctx.runtime.clock.playing;
  const active = clockPlaying || timeChanged || cameraMoving || inputChanged;
  memo.quietFrames = active ? 0 : memo.quietFrames + 1;
  return { clockPlaying, timeChanged, cameraMoving, inputChanged, quietFrames: memo.quietFrames, stepped };
}

/** Stage 8: decides whether the renderer draws this frame. */
export function decideDraw(ctx: FrameContext, t: number): boolean {
  return shouldDrawFrame(readDrawInputs(ctx, t));
}

/** Stage 9: while a counter is held (the Developer drawer or a host's `onFrameStats`), counts this frame as drawn or skipped; nothing runs otherwise. */
export function countDrawnFrame(ctx: Pick<FrameContext, "controls" | "state">): void {
  ctx.controls.frameStats?.countDraw(ctx.state.drawThisFrame);
}

/** One frame, in order. The caller has checked `bodiesMounted`. */
export function runFrame(ctx: FrameContext): void {
  ctx.state.canvasBox = ctx.canvas.getBoundingClientRect(); // the frame's one layout read, before its first write
  const t = frameTime(ctx.runtime, ctx.controls);
  const setLook = syncViews(ctx, t);
  const placed = placeScene(ctx, t);
  syncFixedPoints(ctx, placed);
  const step = stepAndPoseCamera(ctx, t, placed);
  publishCanvasReadouts(ctx);
  requestSkyStars(ctx);
  placeSkyFigures(ctx);
  advanceSkyTraces(ctx);
  applyViewVisibility(ctx, t);
  ctx.runtime.aids?.stage?.placeAids(ctx, t, placed); // the aid stage loads with the aids (`app/aidStage.ts`)
  placeFixedPoints(ctx); // before the views publish their readouts, so the fixed points are read where this frame draws them
  const hoverGain = placeViews(ctx, t, placed, setLook);
  updateOverlays(ctx, t, step, hoverGain);
  placeLightsAndReadout(ctx, t, placed);
  ctx.state.drawThisFrame = decideDraw(ctx, t) && (ctx.state.framesDrawn > 0 || ctx.state.picturesLoading === 0);
  countDrawnFrame(ctx);
}
