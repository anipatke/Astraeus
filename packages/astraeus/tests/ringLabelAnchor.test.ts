// O-113 T-525: an aid label on a ring stays on screen. Its own ring point while the box fits the view, else the on-screen ring point nearest the centre, else hidden.
// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PerspectiveCamera } from "three";
import { FloatingOrigin } from "../src/app/floatingOrigin";
import { SceneLabelLayer } from "../src/app/SceneLabels";
import { nearestFittingAngle } from "../src/app/ringAnchor";
import type { RenderVector } from "../src/app/renderCoordinates";
import type { ExperienceObject } from "../src/shell/experience";

const LABEL = { width: 150, height: 20 };
let host: HTMLElement;
beforeEach(() => {
  host = document.createElement("div");
  document.body.appendChild(host);
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(
    () =>
      ({
        ...LABEL,
        left: 0,
        top: 0,
        right: LABEL.width,
        bottom: LABEL.height,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      }) as DOMRect,
  );
});
afterEach(() => {
  host.remove();
  vi.restoreAllMocks();
});

const object = {
  id: "ring-label",
  label: "Tidal radius · 33 light-years",
  color: "#fff",
  labelPriority: 30,
} as unknown as ExperienceObject;
/** A ring of `radius` about (cx, 0, 0) in the z = 0 plane; angle 0 is its +x point. */
const ringAt =
  (cx: number, radius: number) =>
  (angle: number): RenderVector => [cx + radius * Math.cos(angle), radius * Math.sin(angle), 0];

function place(width: number, height: number, ring: (angle: number) => RenderVector) {
  const camera = new PerspectiveCamera(60, width / height, 0.1, 1e6);
  camera.position.set(0, 0, 10);
  camera.lookAt(0, 0, 0);
  const layer = new SceneLabelLayer(host, [object]);
  layer.update(
    () => ring(0),
    camera,
    width,
    height,
    new FloatingOrigin(),
    "",
    undefined,
    undefined,
    { left: 0, top: 0 },
    () => ring,
  );
  const rect = layer.shownRects.get(object.id);
  layer.dispose();
  return rect;
}

describe("a label on a ring", () => {
  // Camera at z = 10, 60 degrees: half the view is 5.77 tall; 3.25 wide at 375x667, 10.26 at 1280x720.
  it.each([
    ["desktop, its point on screen", 1280, 720, ringAt(0, 3), "stays"],
    ["phone, its point on screen but the box would run off the right", 375, 667, ringAt(0, 3), "moves"],
    ["phone, its point already clear", 375, 667, ringAt(0, 0.3), "stays"],
    ["phone, its point off screen, ring crosses the view", 375, 667, ringAt(6, 4), "moves"],
    ["the whole ring off screen", 375, 667, ringAt(60, 2), "hidden"],
  ] as const)("%s", (_name, width, height, ring, outcome) => {
    const rect = place(width, height, ring);
    if (outcome === "hidden") return expect(rect).toBeUndefined();
    expect(rect).toBeDefined();
    expect(rect!.left).toBeGreaterThanOrEqual(0);
    expect(rect!.right).toBeLessThanOrEqual(width);
    expect(rect!.top).toBeGreaterThanOrEqual(0);
    expect(rect!.bottom).toBeLessThanOrEqual(height);
    // Its own point is where the label stands beside the dot (8 px right of it): the camera sees the ring's +x point at this x.
    const ownX = width / 2 + (ring(0)[0] / (5.7735 * (width / height))) * (width / 2);
    expect(Math.abs(rect!.left - (ownX + 8)) < 0.5).toBe(outcome === "stays");
  });
});

describe("nearestFittingAngle", () => {
  it("takes the fitting point nearest the centre and null when none fits", () => {
    const screenAt = (angle: number) => ({ x: 100 + 100 * Math.cos(angle), y: 100 });
    const centre = { x: 100, y: 100 };
    const angle = nearestFittingAngle(screenAt, () => true, centre);
    expect(Math.abs(Math.cos(angle!))).toBeLessThan(0.1);
    expect(nearestFittingAngle(screenAt, () => false, centre)).toBeNull();
  });
});
