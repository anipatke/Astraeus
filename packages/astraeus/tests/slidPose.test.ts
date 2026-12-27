// O-116 T-537: a slid view read, linked and put back gives the same picture. Made-up scenes only.
import { PerspectiveCamera, Vector3 } from "three";
import { describe, expect, it } from "vitest";
import { Scene, earth, moon } from "astraeus";
import { cameraRequestOf } from "../src/api/cameraRequest";
import { definitionOf } from "../src/api/definitionOf";
import { SceneError } from "../src/api/errors";
import { slideLength, slideView } from "../src/app/cameraSlide";
import { eqjToRenderVector, renderVectorToEqj, type RenderVector } from "../src/app/renderCoordinates";
import { placeScene, stepAndPoseCamera, type FrameContext } from "../src/app/sceneFrame";
import {
  formatView,
  parseView,
  viewFromAngles,
  viewFromSearch,
  viewLinkSearch,
  type StartView,
} from "../src/app/viewLink";
import { EQUATORIAL_UP } from "../src/app/viewUp";
import { makeContext, T0 } from "./helpers/frameContext";

const LY = 9.4607e12 / 6371;
const DAY = 86_400_000;
const REACHES = [
  { name: "small", max: 200, distance: 12 },
  { name: "thousands of light-years", max: 9000 * LY, distance: 3000 * LY },
  { name: "a long slide seen close up", max: 9000 * LY, distance: 5 },
];

function frame(ctx: FrameContext, t = T0) {
  stepAndPoseCamera(ctx, t, placeScene(ctx, t));
  return ctx.controls.viewReadout as StartView;
}
const settle = (ctx: FrameContext, t = T0) => {
  // A glide of thousands of light-years takes about 700 frames to come within a thousandth of a unit.
  for (let i = 0; i < 800; i += 1) frame(ctx, t);
  return frame(ctx, t);
};
/** A scene that can zoom out to `max`, orbiting `focus`. */
function standing(max: number, distance: number, focus = "moon"): FrameContext {
  const { ctx } = makeContext({ runtime: { cameraReach: { maxFocusDistance: max, far: max * 2.5 } } });
  Object.assign(ctx.orbit, { focus, distance, targetDistance: distance });
  frame(ctx);
  return ctx;
}
const slide = (ctx: FrameContext, dx: number, dy: number, max: number) =>
  slideView(ctx.orbit, dx, dy, 600, EQUATORIAL_UP, max);
/** Where points round the view's centre fall on a 600 px high canvas in two views: the largest difference in px. */
function pictureGap(a: FrameContext, b: FrameContext): number {
  const px = (ctx: FrameContext, p: RenderVector) => {
    const camera = ctx.camera as PerspectiveCamera;
    camera.updateMatrixWorld();
    const v = new Vector3(...ctx.origin.toLocal(p)).project(camera);
    return [v.x * 300, v.y * 300];
  };
  const { targetAbsolute: c, distance } = a.orbit;
  return Math.max(
    ...[-0.2, 0, 0.2].map((k) => {
      const p: RenderVector = [c[0] + k * distance, c[1] - k * distance, c[2] + 0.1 * distance];
      const [pa, pb] = [px(a, p), px(b, p)];
      return Math.hypot(pa[0] - pb[0], pa[1] - pb[1]);
    }),
  );
}

describe.each(REACHES)("a slid view put back, $name", ({ max, distance }) => {
  const slid = () => {
    const ctx = standing(max, distance);
    // The close-up view gets its long slide zoomed out, as a visitor would.
    if (distance === 5) Object.assign(ctx.orbit, { distance: max / 4, targetDistance: max / 4 });
    frame(ctx);
    slide(ctx, 210, -90, max);
    Object.assign(ctx.orbit, { distance, targetDistance: distance });
    return { ctx, read: settle(ctx) };
  };

  it("by setCamera: the same picture, eased to", () => {
    const { ctx, read } = slid();
    expect(read.offsetEarthRadii).toHaveLength(3);
    const other = standing(max, distance * 2, "earth");
    other.controls.cameraRequest = cameraRequestOf(read, "setCamera", undefined);
    expect(settle(other)).toEqual(read);
    expect(pictureGap(ctx, other)).toBeLessThan(0.5);
  });

  it("by a copied link: the same picture from the first frame", () => {
    const { ctx, read } = slid();
    const link = viewLinkSearch("", { view: read, scaleId: "readable", up: "equatorial", timeUtcMs: T0 });
    const { ctx: opened } = makeContext({ runtime: { cameraReach: { maxFocusDistance: max, far: max * 2.5 } } });
    opened.controls.startView = viewFromSearch(link);
    expect(opened.controls.startView).toEqual(read);
    expect(frame(opened)).toEqual(read);
    expect(pictureGap(ctx, opened)).toBeLessThan(0.5);
  });
});

describe("what a slid pose says", () => {
  it("has no offset while centred, and none again after easing back", () => {
    const ctx = standing(200, 12);
    expect(settle(ctx)).not.toHaveProperty("offsetEarthRadii");
    slide(ctx, 100, 0, 200);
    expect(frame(ctx)).toHaveProperty("offsetEarthRadii");
    ctx.controls.cameraRequest = { kind: "follow", target: "moon" };
    expect(settle(ctx)).not.toHaveProperty("offsetEarthRadii");
  });

  it("keeps its offset as the object moves, and is put back relative to where the object is then", () => {
    const ctx = standing(200, 12);
    slide(ctx, 100, 40, 200);
    const read = settle(ctx);
    expect(settle(ctx, T0 + 3 * DAY)).toEqual(read);
    const other = standing(200, 30, "earth");
    other.controls.cameraRequest = { kind: "pose", view: read };
    settle(other, T0 + 3 * DAY);
    expect(pictureGap(ctx, other)).toBeLessThan(0.5);
  });

  it("read while held and slid gives the held picture", () => {
    const ctx = standing(200, 12);
    slide(ctx, 100, 40, 200);
    frame(ctx);
    ctx.controls.cameraRequest = { kind: "hold" };
    const read = settle(ctx, T0 + DAY); // held a day later than the slide, with the Moon gone on
    const other = standing(200, 30, "earth");
    other.controls.cameraRequest = { kind: "pose", view: read };
    settle(other, T0 + DAY);
    expect(pictureGap(ctx, other)).toBeLessThan(0.5);
  });

  it("a held view that was never slid reads as before", () => {
    const ctx = standing(200, 12);
    ctx.controls.cameraRequest = { kind: "hold" };
    expect(settle(ctx, T0 + DAY)).not.toHaveProperty("offsetEarthRadii");
  });

  it("past the limit is pulled back: eased by setCamera, at once when opening", () => {
    const far = {
      focus: "moon",
      azimuthDeg: 10,
      elevationDeg: 5,
      distance: 12,
      offsetEarthRadii: [900, 0, 0],
    } as const;
    const ctx = standing(200, 12);
    ctx.controls.cameraRequest = { kind: "pose", view: far };
    settle(ctx);
    expect(slideLength(ctx.orbit)).toBeCloseTo(200, 6);
    const { ctx: opened } = makeContext({ runtime: { cameraReach: { maxFocusDistance: 200 } } });
    opened.controls.startView = far;
    frame(opened);
    expect(slideLength(opened.orbit)).toBeCloseTo(200, 6);
    expect(opened.orbit.transition).toEqual([0, 0, 0]);
  });

  it("uses J2000 equatorial axes: the offset names the same direction the scene draws", () => {
    expect(renderVectorToEqj(eqjToRenderVector([1, 2, 3]))).toEqual([1, 2, 3]);
    expect(viewFromAngles("moon", 0, 0, 10, eqjToRenderVector([0, 0, 4])).offsetEarthRadii).toEqual([0, 0, 4]);
  });
});

describe("links", () => {
  it("four and five parts read as before; seven carry the slide", () => {
    const centred = { focus: "moon", azimuthDeg: 10, elevationDeg: 5, distance: 12 };
    expect(formatView(centred)).toBe("moon,10,5,12");
    expect(parseView("moon,10,5,12")).toEqual(centred);
    expect(parseView("earth,10,5,60,sky")).toEqual({ lookOut: "earth", raDeg: 10, decDeg: 5, fovDeg: 60 });
    const slid: StartView = { ...centred, offsetEarthRadii: [1.5, -2, 3e20] };
    expect(formatView(slid)).toBe("moon,10,5,12,1.5,-2,300000000000000000000");
    expect(parseView(formatView(slid))).toEqual(slid);
    expect(parseView("moon,10,5,12,0,0,0")).toEqual(centred);
  });

  it.each(["moon,10,5,12,1", "moon,10,5,12,1,2", "moon,10,5,12,1,,3", "moon,10,5,12,1,x,3", "moon,10,5,12,1,2,3,4"])(
    "%s is ignored",
    (text) => expect(viewFromSearch(`?view=${text}`)).toBeUndefined(),
  );
});

describe("bad offsets", () => {
  const pose = { focus: "earth", azimuthDeg: 1, elevationDeg: 1, distance: 5 };
  it.each([
    [[1, 2]],
    [[1, 2, 3, 4]],
    [[1, Number.NaN, 3]],
    [[1, Infinity, 3]],
    [["1", 2, 3]],
    [[1, , 3]],
    [5],
    [null],
    [{ x: 1 }],
  ])("%j is refused, naming the field", (offset) => {
    const refused = (run: () => unknown) => {
      try {
        run();
      } catch (error) {
        return error as SceneError;
      }
      throw new Error("not refused");
    };
    const set = refused(() => cameraRequestOf({ ...pose, offsetEarthRadii: offset }, "setCamera", undefined));
    expect([set.code, set.message.includes("offsetEarthRadii")]).toEqual(["bad-camera", true]);
    const start = refused(() =>
      new Scene().addBody(earth).camera.setStartView({ ...pose, offsetEarthRadii: offset } as never),
    );
    expect(start).toBeInstanceOf(SceneError);
    expect(start.message).toContain("offsetEarthRadii");
  });

  it("an offset without the rest of a pose is refused; zero is the same as none", () => {
    expect(() => cameraRequestOf({ focus: "earth", offsetEarthRadii: [1, 2, 3] }, "setCamera", undefined)).toThrow(
      /azimuthDeg/,
    );
    expect(cameraRequestOf({ ...pose, offsetEarthRadii: [0, 0, 0] }, "setCamera", undefined)).toEqual({
      kind: "pose",
      view: pose,
    });
  });

  it("a scene opens on a slid pose, copied from the caller's", () => {
    const offset: [number, number, number] = [1, 2, 3];
    const scene = new Scene().addBody(earth).addBody(moon);
    scene.camera.setStartView({ ...pose, offsetEarthRadii: offset });
    offset[0] = 99;
    expect(definitionOf(scene).startView).toEqual({ ...pose, offsetEarthRadii: [1, 2, 3] });
  });
});
