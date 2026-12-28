// The wheel's zoom glide: wheel clicks add up to a zoom still to come, which the camera eases through frame by frame. Camera state only (ARCH-02).

/** A wheel zoom still running, in natural-log units of the zoom (distance or field of view), so it feels the same at every scale and survives a change of scale. */
export interface ZoomGlide {
  /** The log factor still to apply. */
  remaining: number;
  /** Log factor applied per second at the latest frame. */
  speed: number;
}

/** How quickly the glide catches up with the wheel: a click is about 90% done in 0.28 s. */
const GLIDE_RATE_PER_S = 14;
/** A zoom this close to done (far below a pixel) lands. */
const LANDED = 1e-6;

/** Adds a wheel turn (`factor`) to `glide`, or starts one, so that zooming `from` ends at a value `clamp` allows. Null when nothing is left to zoom. */
export function addZoom(
  glide: ZoomGlide | null,
  from: number,
  factor: number,
  clamp: (value: number) => number,
): ZoomGlide | null {
  const wanted = from * Math.exp(glide?.remaining ?? 0) * factor;
  const end = clamp(wanted);
  const remaining = Math.log(end / from);
  let speed = glide?.speed ?? 0;
  // An end held at a limit may not be passed: no faster than a glide that stops there.
  if (end !== wanted) {
    const most = GLIDE_RATE_PER_S * remaining;
    speed = end < wanted ? Math.min(speed, most) : Math.max(speed, most);
  }
  return remaining === 0 && speed === 0 ? null : { remaining, speed };
}

/**
 * Moves the glide on by one frame and returns the factor to zoom by now; nothing remains once it has landed. A critically damped spring, solved exactly so the path
 * does not depend on the frame rate: it starts and stops softly. Wheel clicks that take back most of a fast glide let it run a little past its end and ease back, rather than stop dead (I-242).
 * `atOnce` (reduced motion, a pinch) lands in this step.
 */
export function stepZoom(glide: ZoomGlide, deltaSeconds: number, atOnce: boolean): number {
  const before = glide.remaining;
  const decay = Math.exp(-GLIDE_RATE_PER_S * deltaSeconds);
  const pull = GLIDE_RATE_PER_S * before - glide.speed;
  const after = (before + pull * deltaSeconds) * decay;
  glide.speed = (glide.speed + GLIDE_RATE_PER_S * pull * deltaSeconds) * decay;
  // Slow as well as close: a glide crossing its end at speed has not landed.
  const landed = Math.abs(after) < LANDED && Math.abs(glide.speed) < LANDED * GLIDE_RATE_PER_S;
  glide.remaining = atOnce || landed ? 0 : after;
  return Math.exp(before - glide.remaining);
}
