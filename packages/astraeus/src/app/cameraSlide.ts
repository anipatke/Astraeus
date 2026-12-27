// The orbit camera's slide (pan): a lasting offset of the view's centre from the focus. Camera state only (ARCH-02).
import type { OrbitCameraState } from "./CameraController";
import type { RenderVector } from "./renderCoordinates";
import { CAMERA_FOV_DEG } from "./sceneFraming";
import { directionAt } from "./lookOut";
import { orbitBasis } from "./viewUp";

export const NO_SLIDE: RenderVector = [0, 0, 0];

/** How far the view's centre rests from the focus, scaled units; 0 when the camera is centred. */
export function slideLength(state: OrbitCameraState): number {
  return Math.hypot(state.pan[0], state.pan[1], state.pan[2]);
}

/** Changes the slide without moving the picture: the glide (`transition`) takes up the difference and eases it away. */
export function easeSlideTo(state: OrbitCameraState, pan: RenderVector): void {
  if (pan.every((v, i) => v === state.pan[i])) return;
  for (let i = 0; i < 3; i += 1) {
    state.transition[i] += state.pan[i] - pan[i];
    state.pan[i] = pan[i];
  }
  state.offCentre = true;
}

/** Eases a slide that is longer than `limit` back to it (the limit shrank: a new focus, scale or canvas shape). */
export function limitSlide(state: OrbitCameraState, limit: number): void {
  const length = slideLength(state);
  // The margin is for rounding: a slide stopped at the limit must not count as past it and glide for ever.
  if (length > limit * (1 + 1e-9)) easeSlideTo(state, scaled(state.pan, limit / length));
}

/**
 * Slides the view by a pointer's movement in CSS px (right and down positive), so a point at the depth of the view's centre stays under the pointer.
 * `heightPx` is the canvas's own height. It starts from the picture as shown, so a glide still running is taken over, not jumped; the slide stops at
 * `limit` from the focus. Nothing happens while looking out.
 */
export function slideView(
  state: OrbitCameraState,
  dxPx: number,
  dyPx: number,
  heightPx: number,
  up: RenderVector,
  limit: number,
): void {
  if (state.lookOut !== null || !(heightPx > 0)) return;
  const from: RenderVector = [0, 1, 2].map((i) => state.pan[i] + state.transition[i]) as unknown as RenderVector;
  // A slide already past the limit (taken over from a glide) may come back in but not go further out.
  const pan = movedView(state, from, -dxPx / heightPx, -dyPx / heightPx, up, Math.max(limit, Math.hypot(...from)));
  for (let i = 0; i < 3; i += 1) state.pan[i] = pan[i];
  state.transition.fill(0);
  state.offCentre = true;
}

/** Moves the view by shares of its height (right and down positive) in a glide, stopping at `limit` from the focus: a key press. Presses made during the glide add up. */
export function nudgeView(state: OrbitCameraState, right: number, down: number, up: RenderVector, limit: number): void {
  if (state.lookOut !== null) return;
  easeSlideTo(state, movedView(state, state.pan, right, down, up, limit));
}

/** `from` moved by shares of the view's height at the depth of its centre, along the camera's own right and down, and kept within `limit` of the focus. */
function movedView(
  state: OrbitCameraState,
  from: RenderVector,
  right: number,
  down: number,
  up: RenderVector,
  limit: number,
): RenderVector {
  const { east, south } = orbitBasis(up);
  const back = directionAt(state.azimuth, state.elevation, east, south, up);
  const rightward = unit(cross(up, back));
  const upward = cross(back, rightward);
  const height = 2 * state.shownDistance * Math.tan((CAMERA_FOV_DEG * Math.PI) / 360);
  const to = from.map((v, i) => v + height * (right * rightward[i] - down * upward[i])) as unknown as RenderVector;
  const length = Math.hypot(...to);
  return length > limit ? scaled(to, limit / length) : to;
}

const scaled = (v: RenderVector, factor: number): RenderVector => [v[0] * factor, v[1] * factor, v[2] * factor];
const unit = (v: RenderVector): RenderVector => scaled(v, 1 / Math.hypot(v[0], v[1], v[2]));
const cross = (a: RenderVector, b: RenderVector): RenderVector => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
