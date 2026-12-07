// Where an aid label on a ring stands (T-525). Job: pick the ring angle at which the label stays on screen. It must not touch the DOM or three: the label layer owns projection and sizes.

/** A screen point, px. */
export interface ScreenPoint {
  readonly x: number;
  readonly y: number;
}

/** The ring is sampled at this many angles when its fixed point (angle 0) does not keep the label on screen. */
export const RING_STEPS = 72;

/**
 * The angle of the ring point nearest `centre` among those where `screenAt` is on screen and `fits` holds (the label's box inside the view), or null when none is.
 * Angle 0 is the label's own place: the caller keeps it while it fits, so this only runs for a label that would leave the view.
 */
export function nearestFittingAngle(
  screenAt: (angle: number) => ScreenPoint | null,
  fits: (at: ScreenPoint) => boolean,
  centre: ScreenPoint,
): number | null {
  let best: number | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;
  for (let step = 0; step < RING_STEPS; step += 1) {
    const angle = (step / RING_STEPS) * 2 * Math.PI;
    const at = screenAt(angle);
    if (at === null || !fits(at)) continue;
    const distance = Math.hypot(at.x - centre.x, at.y - centre.y);
    if (distance < bestDistance) {
      best = angle;
      bestDistance = distance;
    }
  }
  return best;
}
