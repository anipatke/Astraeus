// Keeps a slid camera's picture whole: out of solid bodies, and with a near plane in front of the closest one. Pure geometry.
import type { RenderVector } from "./renderCoordinates";
import { MEMBER_MIN_DISTANCE } from "./sceneFraming";

/** A drawn ball the camera must stay outside, in scaled absolute render axes. */
export interface SolidBall {
  readonly at: RenderVector;
  readonly radius: number;
}

/** The near plane as a share of the open space ahead, and its floor in scaled units: the centred camera's own rule (`poseCamera`). */
const NEAR_SHARE = 0.1;
const MIN_NEAR = 1e-3;

/**
 * How near a ball's centre the camera may stand: just outside it, and far enough from a small one (a 1 km moon) that the near plane need not come closer than its floor,
 * but never farther than a body-set member's own closest zoom, so a slide that starts there moves nothing (between those, `slidNear` brings the plane closer).
 */
const keepOut = (radius: number): number =>
  Math.min(Math.max(1.05 * radius, radius + 1.2 * MIN_NEAR), Math.max(MEMBER_MIN_DISTANCE, 1.6 * radius));

/**
 * The distance from `target` along the unit vector `back` at which the camera stands clear of every ball: `distance` itself when it already does,
 * else just past the ball it would be inside (and past the next, when that one overlaps).
 */
export function clearDistance(
  target: RenderVector,
  back: RenderVector,
  distance: number,
  balls: readonly SolidBall[],
): number {
  let clear = distance;
  // Each pass can only move out past one more ball, so as many passes as balls is enough.
  for (let pass = 0; pass < balls.length; pass += 1) {
    const before = clear;
    for (const { at, radius } of balls) {
      const to = [at[0] - target[0], at[1] - target[1], at[2] - target[2]];
      const along = to[0] * back[0] + to[1] * back[1] + to[2] * back[2];
      const keep = keepOut(radius);
      // The miss distance from its own parts, not as a difference of squares: that would drown a radius at light-year distances.
      const miss = Math.hypot(to[0] - along * back[0], to[1] - along * back[1], to[2] - along * back[2]);
      if (miss >= keep) continue;
      const half = Math.sqrt(keep * keep - miss * miss);
      if (clear > along - half && clear < along + half) clear = along + half;
    }
    if (clear === before) break;
  }
  return clear;
}

/** The near plane of a slid camera: a tenth of the way to the view's centre or to the closest ball's surface, whichever is nearer. Its floor gives way to half the open space, so it never cuts into a ball. */
export function slidNear(camera: RenderVector, distance: number, balls: readonly SolidBall[]): number {
  let open = distance;
  for (const { at, radius } of balls)
    open = Math.min(open, Math.hypot(at[0] - camera[0], at[1] - camera[1], at[2] - camera[2]) - radius);
  const floor = open > 0 ? Math.min(MIN_NEAR, open / 2) : MIN_NEAR;
  return Math.max(floor, NEAR_SHARE * open);
}
