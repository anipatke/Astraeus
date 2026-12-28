// Interaction adapted in spirit from planetary-explorer useGestures.ts / CameraController.tsx
// (drag-to-rotate, wheel and pinch zoom, tweened focus). Donor store and mesh rotation are not
// imported: gestures here change only the camera and its target.
import { PerspectiveCamera } from "three";
import type { FloatingOrigin } from "./floatingOrigin";
import type { RenderVector } from "./renderCoordinates";
import { TapTracker, type PickPointer } from "./scenePicking";
import { EQUATORIAL_UP, orbitBasis } from "./viewUp";
import { CAMERA_FOV_DEG } from "./sceneFraming";
import { clampFov, directionAt, LOOK_OUT_NEAR, panLookOut, zoomLookOut, type LookOutState } from "./lookOut";
import type { StartView } from "./viewLink";
import { easeSlideTo, NO_SLIDE, slideLength, slideView } from "./cameraSlide";
import { clearDistance, slidNear, type SolidBall } from "./slideClearance";
import { addZoom, stepZoom, type ZoomGlide } from "./zoomGlide";

/** The id of a catalogued body, or of any tracked trajectory body, group or path. */
export type FocusId = string;

/** Focus re-frames the target; follow keeps the current framing; overview frames Earth and Moon. */
export type CameraRequest =
  | { readonly kind: "focus" | "follow"; readonly target: FocusId }
  | { readonly kind: "overview" }
  /** Holds the camera where it is: its target becomes the point it looks at now, fixed in the scene frame; the pose is kept. A later focus, follow or overview request replaces it. */
  | { readonly kind: "hold" }
  /** Eases a slid view back to its object (or to the point a hold keeps), at the same angles and distance. */
  | { readonly kind: "recentre" }
  /**
   * Stands the camera at the centre of `body` looking out: the direction is a unit vector in EQJ or an object id to turn toward (absent: the direction already looked along, else right ascension 0, declination 0), and `fovDeg` (default: the current one, else 60) is the zoom.
   * Camera-only. A focus, follow, overview or pose request puts the orbit camera back; a hold is ignored while looking out.
   */
  | {
      readonly kind: "lookOut";
      readonly body: FocusId;
      readonly direction?: readonly [number, number, number] | FocusId;
      readonly fovDeg?: number;
    }
  /** Puts the camera back on a pose read earlier: it follows the pose's object and eases to its angles and distance (the offset is the object's own, so a moving object is followed from where it is now). */
  | { readonly kind: "pose"; readonly view: StartView };

/** A look-out request: what `setCamera`, a story panel camera and an opening look-out toward an id all run (`sceneCamera.ts` `applyLookOut`). */
export type LookOutRequest = Extract<CameraRequest, { readonly kind: "lookOut" }>;

export interface OrbitCameraState {
  azimuth: number;
  targetAzimuth: number;
  elevation: number;
  targetElevation: number;
  /** Camera-to-target distance in scaled units (Earth radii). */
  distance: number;
  targetDistance: number;
  focus: FocusId;
  /** Set by a `hold` request: the target stays at this scaled point (scene frame, render axes) whatever `focus` does, until a new focus request clears it. */
  fixedPoint: [number, number, number] | null;
  /** The visitor's slide: a lasting offset of the view's centre from the focus (or `fixedPoint`), scaled units, render axes. It follows a moving focus and stays put when the camera turns. */
  pan: [number, number, number];
  /** True from the first slide until the camera is back on its focus with no glide left: the clearance rules of a slid camera apply. */
  offCentre: boolean;
  /** Camera-to-target distance of the latest frame: `distance`, or more where a slid camera is kept out of a body. */
  shownDistance: number;
  /** Decaying offset that tweens the displayed target from the previous focus to the new one. */
  transition: [number, number, number];
  /** Set while the camera stands inside `focus` looking out: the field of view, with azimuth and elevation as the look direction. Null is the orbit camera. */
  lookOut: LookOutState | null;
  /** A look-out field of view the camera is easing toward; null when none is pending (a visitor's zoom clears it). */
  targetFovDeg: number | null;
  /** The wheel zoom still running, of the distance or, looking out, of the field of view; null when none is. Turning or sliding the view leaves it running; a new framing ends it. */
  zoomGlide: ZoomGlide | null;
  /** Scaled absolute camera/target positions (Float64, render axes) for the latest frame. */
  cameraAbsolute: [number, number, number];
  targetAbsolute: [number, number, number];
}

export function createOrbitCameraState(distance: number, focus: FocusId): OrbitCameraState {
  return {
    azimuth: Math.PI * 1.2,
    targetAzimuth: Math.PI * 1.2,
    elevation: 0.25,
    targetElevation: 0.25,
    distance,
    targetDistance: distance,
    focus,
    fixedPoint: null,
    pan: [0, 0, 0],
    offCentre: false,
    shownDistance: distance,
    transition: [0, 0, 0],
    lookOut: null,
    targetFovDeg: null,
    zoomGlide: null,
    cameraAbsolute: [0, 0, 0],
    targetAbsolute: [0, 0, 0],
  };
}

const MAX_ELEVATION = Math.PI * 0.47;
const DRAG_SENSITIVITY = 1.6;
const TOUCH_DRAG_SENSITIVITY = 0.95;
const WHEEL_SENSITIVITY = 0.0012;
const PINCH_SENSITIVITY = 0.006;
const TRANSITION_RATE_PER_S = 5;

export interface DistanceLimits {
  readonly min: number;
  readonly max: number;
}

export function clampDistance(distance: number, limits: DistanceLimits): number {
  return Math.min(limits.max, Math.max(limits.min, distance));
}

/** Read at event time: the up direction in force while the visitor may slide the view, null while they may not (`panning`). */
export type SlideGestures = () => RenderVector | null;

/** A press of the middle or right mouse button slides the view; any other turns it. */
const slidesView = (button: number): boolean => button === 1 || button === 2;

/**
 * Pointer, wheel and pinch handlers: camera-only. `limits` is read at event time. `onTap` hears a press that was a tap and not a drag or pinch
 * (the shared `TapTracker` rule), with its position in CSS px from the element's top left.
 * With `slide` giving an up direction, a middle or right drag and the movement of two fingers slide the view; else every drag turns it and two fingers only pinch.
 */
export function attachOrbitGestures(
  element: HTMLElement,
  state: OrbitCameraState,
  getLimits: () => DistanceLimits,
  onTap?: (x: number, y: number, pointer: PickPointer) => void,
  slide: SlideGestures = () => null,
): () => void {
  const pointers = new Map<number, { x: number; y: number; readonly button: number }>();
  const taps = new TapTracker();
  let pinchDistance: number | null = null;
  const pointerKind = (event: PointerEvent): PickPointer => (event.pointerType === "mouse" ? "mouse" : "touch");
  const at = (event: PointerEvent) => {
    const box = element.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  };

  /** Slides by a movement in CSS px; false when sliding is off or the camera looks out. */
  const slideBy = (dx: number, dy: number): boolean => {
    const up = slide();
    if (up === null || state.lookOut !== null) return false;
    slideView(state, dx, dy, element.getBoundingClientRect().height, up, getLimits().max);
    cancelCameraTransition(state);
    return true;
  };

  const onPointerDown = (event: PointerEvent) => {
    element.setPointerCapture(event.pointerId);
    // Only the main mouse button can tap: a secondary press starts at NaN, which no release is ever within the slop of.
    const { x, y } = at(event);
    const primary = event.pointerType !== "mouse" || event.button === 0;
    taps.down(event.pointerId, primary ? x : Number.NaN, primary ? y : Number.NaN, pointerKind(event));
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY, button: event.button });
    if (pointers.size === 2) pinchDistance = pointerSpread(pointers);
  };

  const onPointerMove = (event: PointerEvent) => {
    taps.move(event.pointerId, at(event).x, at(event).y);
    const previous = pointers.get(event.pointerId);
    if (!previous) return;
    // The first button of a press fixes what its drag does.
    const next = { x: event.clientX, y: event.clientY, button: previous.button };
    const middle = pointers.size >= 2 ? pointerMiddle(pointers) : null;
    pointers.set(event.pointerId, next);
    if (middle !== null) {
      const now = pointerMiddle(pointers);
      slideBy(now.x - middle.x, now.y - middle.y);
      const spread = pointerSpread(pointers);
      if (pinchDistance !== null) {
        zoomBy(state, Math.exp(-(spread - pinchDistance) * PINCH_SENSITIVITY), getLimits(), false);
      }
      pinchDistance = spread;
      return;
    }
    if (state.lookOut !== null) {
      panLookOut(state, state.lookOut.fovDeg, next.x - previous.x, next.y - previous.y, window.innerHeight);
      cancelCameraTransition(state);
      return;
    }
    if (slidesView(next.button) && slideBy(next.x - previous.x, next.y - previous.y)) return;
    const sensitivity = event.pointerType === "touch" ? TOUCH_DRAG_SENSITIVITY : DRAG_SENSITIVITY;
    state.azimuth -= ((next.x - previous.x) / window.innerWidth) * Math.PI * 2 * sensitivity;
    state.elevation = Math.max(
      -MAX_ELEVATION,
      Math.min(MAX_ELEVATION, state.elevation + ((next.y - previous.y) / window.innerHeight) * Math.PI * sensitivity),
    );
    cancelCameraTransition(state);
  };

  const onPointerEnd = (event: PointerEvent) => {
    pointers.delete(event.pointerId);
    if (pointers.size < 2) pinchDistance = null;
  };
  const onPointerUp = (event: PointerEvent) => {
    const { x, y } = at(event);
    const tap = taps.up(event.pointerId, x, y);
    onPointerEnd(event);
    if (tap !== null) onTap?.(tap.x, tap.y, pointerKind(event));
  };
  const onPointerCancel = (event: PointerEvent) => {
    taps.cancel(event.pointerId);
    onPointerEnd(event);
  };

  const onWheel = (event: WheelEvent) => {
    event.preventDefault();
    zoomBy(state, Math.exp(event.deltaY * WHEEL_SENSITIVITY), getLimits(), true);
  };

  element.addEventListener("pointerdown", onPointerDown);
  element.addEventListener("pointermove", onPointerMove);
  element.addEventListener("pointerup", onPointerUp);
  element.addEventListener("pointercancel", onPointerCancel);
  element.addEventListener("wheel", onWheel, { passive: false });
  return () => {
    element.removeEventListener("pointerdown", onPointerDown);
    element.removeEventListener("pointermove", onPointerMove);
    element.removeEventListener("pointerup", onPointerUp);
    element.removeEventListener("pointercancel", onPointerCancel);
    element.removeEventListener("wheel", onWheel);
  };
}

/**
 * A wheel or pinch step: the distance in orbit, the field of view while looking out. A wheel turn glides there over the next frames (`resolveCamera`), adding to a glide still running;
 * a pinch ends that glide and zooms at once, so the picture stays under the fingers.
 */
function zoomBy(state: OrbitCameraState, factor: number, limits: DistanceLimits, glides: boolean): void {
  if (!glides) state.zoomGlide = null;
  aimZoom(state, factor, limits);
  if (state.lookOut !== null) state.targetFovDeg = null;
  if (!glides) stepZoomGlide(state, 0, true);
  cancelCameraTransition(state);
}

/** Adds `factor` to the zoom still to come, kept within `limits` or, looking out, the field of view's own range. */
function aimZoom(state: OrbitCameraState, factor: number, limits: DistanceLimits): void {
  state.zoomGlide =
    state.lookOut !== null
      ? addZoom(state.zoomGlide, state.lookOut.fovDeg, factor, clampFov)
      : addZoom(state.zoomGlide, state.distance, factor, (distance) => clampDistance(distance, limits));
}

/** One frame of the zoom glide; the distance tween rests on it meanwhile. */
function stepZoomGlide(state: OrbitCameraState, deltaSeconds: number, atOnce: boolean): void {
  if (state.zoomGlide === null) return;
  const factor = stepZoom(state.zoomGlide, deltaSeconds, atOnce);
  if (state.zoomGlide.remaining === 0) state.zoomGlide = null;
  if (state.lookOut !== null) zoomLookOut(state.lookOut, factor);
  else state.targetDistance = state.distance *= factor;
}

/** Keeps the camera, its distance tween and a running zoom glide within `limits`. */
export function limitDistance(state: OrbitCameraState, limits: DistanceLimits): void {
  state.distance = clampDistance(state.distance, limits);
  state.targetDistance = clampDistance(state.targetDistance, limits);
  if (state.zoomGlide !== null) aimZoom(state, 1, limits);
}

/** Stops any scripted framing while keeping the viewer's current manual pose; the viewer's own zoom glide runs on. */
export function cancelCameraTransition(state: OrbitCameraState): void {
  state.transition.fill(0);
  state.targetDistance = state.distance;
  state.targetAzimuth = state.azimuth;
  state.targetElevation = state.elevation;
}

function pointerSpread(pointers: Map<number, { x: number; y: number }>): number {
  const [a, b] = [...pointers.values()];
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/** The point midway between the first two pointers (the two the pinch measures). */
function pointerMiddle(pointers: Map<number, { x: number; y: number }>): { x: number; y: number } {
  const [a, b] = [...pointers.values()];
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

/** Starts a tween from the currently displayed target to a new focus, slid by `pan` from it (centred when omitted), without moving the camera. The same focus again only eases the slide. */
export function switchFocus(
  state: OrbitCameraState,
  focus: FocusId,
  newTargetAbsolute: RenderVector,
  pan: RenderVector = NO_SLIDE,
): void {
  if (focus === state.focus && state.fixedPoint === null) return easeSlideTo(state, pan);
  // The displayed target already holds the old slide.
  for (let i = 0; i < 3; i += 1) {
    state.transition[i] = state.targetAbsolute[i] - newTargetAbsolute[i] - pan[i];
    state.pan[i] = pan[i];
  }
  if (slideLength(state) > 0) state.offCentre = true;
  state.focus = focus;
  state.fixedPoint = null;
}

/**
 * Step 1 (before bodies are placed): computes the absolute target/camera in Float64 render axes
 * and rebases the floating origin when the target drifts away from it, so bodies and camera
 * always use the same origin within a frame. Scientific state is never read or written here.
 * A camera that is off its focus stays clear of `balls`.
 * With `reducedMotion` the distance, angles, wheel zoom and focus tween land on their targets in one frame.
 */
export function resolveCamera(
  state: OrbitCameraState,
  focusAbsolute: RenderVector,
  origin: FloatingOrigin,
  deltaSeconds: number,
  rebaseThreshold: number,
  up: RenderVector = EQUATORIAL_UP,
  reducedMotion = false,
  balls: readonly SolidBall[] = [],
): void {
  // Reduced motion: every eased move arrives within this frame (decay 0, blend 1).
  const decay = reducedMotion ? 0 : Math.exp(-TRANSITION_RATE_PER_S * deltaSeconds);
  const blend = 1 - decay;
  stepZoomGlide(state, deltaSeconds, reducedMotion);
  state.distance += (state.targetDistance - state.distance) * blend;
  if (Math.abs(state.targetDistance - state.distance) < 1e-9) state.distance = state.targetDistance;
  state.azimuth += shortestAngleDelta(state.azimuth, state.targetAzimuth) * blend;
  state.elevation += (state.targetElevation - state.elevation) * blend;
  if (state.lookOut !== null && state.targetFovDeg !== null) {
    state.lookOut.fovDeg += (state.targetFovDeg - state.lookOut.fovDeg) * blend;
    if (Math.abs(state.targetFovDeg - state.lookOut.fovDeg) < 1e-6) {
      state.lookOut.fovDeg = state.targetFovDeg;
      state.targetFovDeg = null;
    }
  }
  for (let i = 0; i < 3; i += 1) {
    state.transition[i] *= decay;
    if (Math.abs(state.transition[i]) < 1e-9) state.transition[i] = 0;
    state.targetAbsolute[i] = focusAbsolute[i] + state.pan[i] + state.transition[i];
  }
  if (state.offCentre && [...state.pan, ...state.transition].every((v) => v === 0)) state.offCentre = false;
  const { east, south } = orbitBasis(up);
  const direction = directionAt(state.azimuth, state.elevation, east, south, up);
  if (state.lookOut !== null) {
    placeLookOut(state, focusAbsolute, direction);
    origin.rebaseIfFar(state.cameraAbsolute, rebaseThreshold);
    return;
  }
  state.shownDistance = state.offCentre
    ? clearDistance(state.targetAbsolute, direction, state.distance, balls)
    : state.distance;
  for (let i = 0; i < 3; i += 1) state.cameraAbsolute[i] = state.targetAbsolute[i] + state.shownDistance * direction[i];
  origin.rebaseIfFar(state.targetAbsolute, rebaseThreshold);
}

/** Looking out: the camera is at the body's centre and its target one unit along the look direction (a point to aim at, not a place). */
function placeLookOut(state: OrbitCameraState, bodyAbsolute: RenderVector, direction: RenderVector): void {
  for (let i = 0; i < 3; i += 1) {
    state.cameraAbsolute[i] = bodyAbsolute[i];
    state.targetAbsolute[i] = bodyAbsolute[i] + direction[i];
  }
}

function shortestAngleDelta(from: number, to: number): number {
  return Math.atan2(Math.sin(to - from), Math.cos(to - from));
}

/** Step 2: writes the origin-relative camera pose and clipping planes. Off its focus, the near plane goes by the closest of `balls` and the far plane reaches as much further as the view has slid. */
export function poseCamera(
  camera: PerspectiveCamera,
  state: OrbitCameraState,
  focusRadius: number,
  origin: FloatingOrigin,
  far = 5_000,
  up: RenderVector = EQUATORIAL_UP,
  balls: readonly SolidBall[] = [],
): void {
  const [cx, cy, cz] = origin.toLocal(state.cameraAbsolute);
  const [tx, ty, tz] = origin.toLocal(state.targetAbsolute);
  camera.position.set(cx, cy, cz);
  camera.up.set(up[0], up[1], up[2]);
  camera.lookAt(tx, ty, tz);
  const slid = state.lookOut === null && state.offCentre;
  if (state.lookOut !== null) camera.near = LOOK_OUT_NEAR;
  else if (slid) camera.near = slidNear(state.cameraAbsolute, state.shownDistance, balls);
  else camera.near = Math.max(1e-3, 0.1 * (state.distance - focusRadius));
  camera.fov = state.lookOut?.fovDeg ?? CAMERA_FOV_DEG;
  camera.far = slid ? far + Math.hypot(...state.pan.map((v, i) => v + state.transition[i])) : far;
  camera.updateProjectionMatrix();
}
