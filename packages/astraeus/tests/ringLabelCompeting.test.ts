// I-230 (O-113 repair after C-246): a ring label whose nearest-centre ring point is taken by a higher-priority label (the selected set's own name, at the set centre)
// moves to another ring point that fits the view and is clear of it, and hides only when no ring point that fits is clear; after a frame hidden by that overlap
// it comes back only with the reappear margin. Phone 375x667 and desktop 1280x720.
// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PerspectiveCamera } from "three";
import { FloatingOrigin } from "../src/app/floatingOrigin";
import { LABEL_PADDING_PX, LABEL_REAPPEAR_MARGIN_PX, SceneLabelLayer } from "../src/app/SceneLabels";
import type { RenderVector } from "../src/app/renderCoordinates";
import type { ExperienceObject } from "../src/shell/experience";

const RING_LABEL = { width: 150, height: 20 };
/** The selected set's label size: ordinary, or so large it covers everything right of the set centre. */
let setLabel = { width: 150, height: 20 };
let host: HTMLElement;
beforeEach(() => {
  setLabel = { width: 150, height: 20 };
  host = document.createElement("div");
  document.body.appendChild(host);
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
    const size = this.dataset.labelId === "grp" ? setLabel : RING_LABEL;
    return {
      ...size,
      left: 0,
      top: 0,
      right: size.width,
      bottom: size.height,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect;
  });
});
afterEach(() => {
  host.remove();
  vi.restoreAllMocks();
});

const objects = [
  { id: "grp", label: "Group", color: "#fff", labelPriority: 0 },
  { id: "edge", label: "Tidal radius · 33 light-years", color: "#fff", labelPriority: 30 },
] as unknown as ExperienceObject[];

type Rect = { left: number; top: number; right: number; bottom: number };
/** The clear gap between two boxes (px): the largest of the four side gaps; negative when they overlap. */
const gap = (a: Rect, b: Rect): number =>
  Math.max(b.left - a.right, a.left - b.right, b.top - a.bottom, a.top - b.bottom);

/** A viewer of `width` x `height` whose camera (z = 10, 60 degrees) looks at the z = 0 plane, where 1 px is the same length across and down. */
function viewer(width: number, height: number) {
  const camera = new PerspectiveCamera(60, width / height, 0.1, 1e6);
  camera.position.set(0, 0, 10);
  camera.lookAt(0, 0, 0);
  const perUnit = height / (2 * 10 * Math.tan(Math.PI / 6));
  /** The world point drawn at screen (x, y) px. */
  const at = (x: number, y: number): RenderVector => [(x - width / 2) / perUnit, -(y - height / 2) / perUnit, 0];
  const layer = new SceneLabelLayer(host, objects);
  /** One frame: the set centre `d` px left of the view's centre, its ring `r` px round it, the ring label's own point (angle 0) its leftmost. */
  const frame = (d: number, r: number) => {
    const cx = width / 2 - d;
    const cy = height / 2;
    const ring = (angle: number): RenderVector => at(cx - r * Math.cos(angle), cy - r * Math.sin(angle));
    layer.update(
      (id) => (id === "grp" ? at(cx, cy) : ring(0)),
      camera,
      width,
      height,
      new FloatingOrigin(),
      "grp",
      undefined,
      undefined,
      { left: 0, top: 0 },
      (id) => (id === "edge" ? ring : null),
    );
    return { set: layer.shownRects.get("grp"), edge: layer.shownRects.get("edge"), own: { x: cx - r, y: cy } };
  };
  return { layer, frame };
}

const inside = (rect: Rect, width: number, height: number) =>
  rect.left >= 0 && rect.top >= 0 && rect.right <= width && rect.bottom <= height;

// Each size's set centre sits near the left edge, so the ring's own (leftmost) point is off screen and its point nearest the view's centre lies on the set's label.
const SIZES = [
  ["phone", 375, 667, 170],
  ["desktop", 1280, 720, 600],
] as const;

describe("a ring label beside the selected set's label", () => {
  it.each(SIZES)(
    "%s: its nearest-centre point is taken, so it shows at another fitting ring point, clear of it",
    (_n, width, height, d) => {
      const { layer, frame } = viewer(width, height);
      const { set, edge, own } = frame(d, 100);
      layer.dispose();
      expect(own.x).toBeLessThan(0); // its own point is off screen, so it moves
      expect(set).toBeDefined();
      expect(edge).toBeDefined();
      expect(inside(edge!, width, height)).toBe(true);
      expect(gap(edge!, set!)).toBeGreaterThanOrEqual(LABEL_PADDING_PX);
    },
  );

  it.each(SIZES)("%s: no fitting ring point is clear of the set's label, so it hides", (_n, width, height, d) => {
    setLabel = { width: 4000, height: 4000 };
    const { layer, frame } = viewer(width, height);
    const { set, edge } = frame(d, 100);
    layer.dispose();
    expect(set).toBeDefined();
    expect(edge).toBeUndefined();
  });

  it.each(SIZES)(
    "%s: hidden by the set's label on one frame, it comes back clear by the reappear margin",
    (_n, width, height, d) => {
      const { layer, frame } = viewer(width, height);
      // A ring 5 px round the centre near the left edge: every fitting point's places are on the set's label or off the view.
      const hidden = frame(d, 5);
      expect(hidden.edge).toBeUndefined();
      // The next frame widens the ring: it shows again only where it clears the set's label by the padding plus the reappear margin.
      const wide = frame(d, 100);
      layer.dispose();
      expect(wide.edge).toBeDefined();
      expect(inside(wide.edge!, width, height)).toBe(true);
      expect(gap(wide.edge!, wide.set!)).toBeGreaterThanOrEqual(LABEL_PADDING_PX + LABEL_REAPPEAR_MARGIN_PX);
    },
  );

  it("desktop: its own point fits and one place beside it is clear, so it keeps that point (opening placement as before)", () => {
    const { layer, frame } = viewer(1280, 720);
    // Set centre 170 px left of the view's centre, ring 100 px: the own point (x 370) fits; right of it is the set's label, left of it is clear.
    const { set, edge, own } = frame(170, 100);
    layer.dispose();
    expect(edge).toBeDefined();
    expect(Math.abs(edge!.right - (own.x - 8))).toBeLessThan(0.5);
    expect(gap(edge!, set!)).toBeGreaterThanOrEqual(LABEL_PADDING_PX);
  });
});
