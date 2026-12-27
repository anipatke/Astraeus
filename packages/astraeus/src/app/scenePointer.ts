// Scene pointer: the hover and tap listeners on the canvas, separate from React.
import {
  attachOrbitGestures,
  type DistanceLimits,
  type OrbitCameraState,
  type SlideGestures,
} from "./CameraController";
import { pickSkyFigure, pickTarget, type PickCandidate, type SkyPickFigure } from "./scenePicking";

/** `keepSky`: the tap came from a look-out camera, so the shell selects a body without flying away from the sky. */
export interface PickOptions {
  readonly keepSky?: boolean;
}

/** The slice of the frame state the pointer listeners read and write. */
export interface PointerState {
  readonly pickables: readonly PickCandidate[];
  hoverPoint: { x: number; y: number } | null;
  /** The sky figures a tap can select now, built when asked (a tap), never per frame. */
  skyFigures?: () => readonly SkyPickFigure[];
}

/** After a right drag ends, a browser menu arriving within this many ms belongs to it (some systems open the menu on release, over whatever lies there). */
const MENU_AFTER_DRAG_MS = 500;

/**
 * Keeps the browser's own middle and right button habits (its menu, scrolling, opening a pasted address) away from the scene while the view can be slid.
 * The scene is the canvas and the names and markers laid over it (its parent). Returns the detach function.
 */
function quietBrowserButtons(canvas: HTMLCanvasElement, slide: SlideGestures): () => void {
  const page = canvas.ownerDocument;
  let rightDown = false;
  let rightUpAt = -Infinity;
  const onDown = (event: PointerEvent) => {
    if (event.button === 2) rightDown = true;
  };
  const onEnd = (event: PointerEvent) => {
    if (rightDown) rightUpAt = event.timeStamp;
    rightDown = false;
  };
  const onMenu = (event: MouseEvent) => {
    const overScene = event.target instanceof Node && (canvas.parentElement ?? canvas).contains(event.target);
    const ours = overScene || rightDown || event.timeStamp - rightUpAt < MENU_AFTER_DRAG_MS;
    if (ours && slide() !== null) event.preventDefault();
  };
  const onMiddle = (event: MouseEvent) => {
    if (event.button === 1 && slide() !== null) event.preventDefault();
  };
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointerup", onEnd);
  canvas.addEventListener("pointercancel", onEnd);
  canvas.addEventListener("mousedown", onMiddle);
  canvas.addEventListener("auxclick", onMiddle);
  page.addEventListener("contextmenu", onMenu);
  return () => {
    canvas.removeEventListener("pointerdown", onDown);
    canvas.removeEventListener("pointerup", onEnd);
    canvas.removeEventListener("pointercancel", onEnd);
    canvas.removeEventListener("mousedown", onMiddle);
    canvas.removeEventListener("auxclick", onMiddle);
    page.removeEventListener("contextmenu", onMenu);
  };
}

/**
 * Wires orbit gestures, the mouse hover point and tap picking to the canvas. `state` is read live (the frame rebuilds `pickables`), and so is `slide`;
 * returns the detach function, which also clears the cursor and the hover readout.
 */
export function attachScenePointer(
  canvas: HTMLCanvasElement,
  orbit: OrbitCameraState,
  state: PointerState,
  limits: () => DistanceLimits,
  onPickObject: ((id: string, options?: PickOptions) => void) | undefined,
  slide: SlideGestures = () => null,
): () => void {
  const onTap = (x: number, y: number, pointer: "mouse" | "touch") => {
    // Orbiting, bodies first: a body hit wins over any sky figure behind it. Looking out the sky is the subject, so a figure's name or line wins and a body pick keeps the sky view.
    const lookingOut = orbit.lookOut !== null;
    const figure = () => pickSkyFigure(state.skyFigures?.() ?? [], x, y);
    const id = lookingOut
      ? (figure() ?? pickTarget(state.pickables, x, y, pointer))
      : (pickTarget(state.pickables, x, y, pointer) ?? figure());
    if (id === null) return;
    canvas.dataset.pickTarget = id;
    if (lookingOut) onPickObject?.(id, { keepSky: true });
    else onPickObject?.(id);
  };
  const onHoverMove = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") {
      state.hoverPoint = null;
      return;
    }
    const box = canvas.getBoundingClientRect();
    state.hoverPoint = event.buttons === 0 ? { x: event.clientX - box.left, y: event.clientY - box.top } : null;
  };
  const onHoverLeave = () => {
    state.hoverPoint = null;
  };
  canvas.addEventListener("pointermove", onHoverMove);
  canvas.addEventListener("pointerleave", onHoverLeave);
  const detach = attachOrbitGestures(canvas, orbit, limits, onTap, slide);
  const unquiet = quietBrowserButtons(canvas, slide);
  return () => {
    detach();
    unquiet();
    canvas.removeEventListener("pointermove", onHoverMove);
    canvas.removeEventListener("pointerleave", onHoverLeave);
    canvas.style.cursor = "";
    delete canvas.dataset.pickHover;
  };
}
