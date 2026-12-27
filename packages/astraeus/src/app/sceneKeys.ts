// Scene keys: sliding the view from the keyboard while the canvas has the focus, separate from React. Camera only.
import type { DistanceLimits, OrbitCameraState, SlideGestures } from "./CameraController";
import { easeSlideTo, NO_SLIDE, nudgeView } from "./cameraSlide";

/** One press moves the view by this share of its height. */
const KEY_STEP = 0.1;
/** Which way each arrow moves the view; the scene moves the other way under it. */
const ARROWS: Readonly<Record<string, readonly [right: number, down: number]>> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

/**
 * Makes the canvas a named tab stop whose arrow keys slide the view and whose Home key brings it back to its object. Keys pressed anywhere else, with a modifier,
 * or while looking out are left to the page. Returns the function that takes it all away.
 */
export function attachSceneKeys(
  canvas: HTMLCanvasElement,
  orbit: OrbitCameraState,
  limits: () => DistanceLimits,
  slide: SlideGestures,
): () => void {
  const onKey = (event: KeyboardEvent) => {
    const up = slide();
    if (up === null || orbit.lookOut !== null || event.defaultPrevented) return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const arrow = ARROWS[event.key];
    if (arrow !== undefined) nudgeView(orbit, arrow[0] * KEY_STEP, arrow[1] * KEY_STEP, up, limits().max);
    else if (event.key === "Home") easeSlideTo(orbit, NO_SLIDE);
    else return;
    event.preventDefault(); // the page would scroll
  };
  canvas.tabIndex = 0;
  // An application, so a screen reader hands the arrow keys over.
  canvas.setAttribute("role", "application");
  canvas.setAttribute("aria-label", "3D view. Arrow keys slide it, Home returns to centre.");
  canvas.addEventListener("keydown", onKey);
  return () => {
    canvas.removeEventListener("keydown", onKey);
    for (const name of ["tabindex", "role", "aria-label"]) canvas.removeAttribute(name);
  };
}
