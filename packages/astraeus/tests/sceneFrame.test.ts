import { eqjUnitVector, isSkyView, type StartView } from "../src/presentation/startView";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Group } from "three";
import { SimulationClock } from "../src/core/clock";
import { readableScale, trueScale } from "../src/presentation/scalePolicy";
import type { BodyId } from "../src/core/body";
import { createOrbitCameraState, resolveCamera } from "../src/app/CameraController";
import type { SceneControls, SceneRuntime } from "../src/app/AstraeusScene";
import {
  applyViewVisibility,
  hiddenOf,
  bodiesMounted,
  cameraSettled,
  createFrameState,
  decideDraw,
  IDLE_GRACE_FRAMES,
  shouldDrawFrame,
  frameTime,
  placeFixedPoints,
  placeLightsAndReadout,
  placeScene,
  placeSkyFigures,
  placeViews,
  publishCanvasReadouts,
  requestSkyStars,
  stepAndPoseCamera,
  syncFixedPoints,
  syncViews,
  runFrame,
  updateOverlays,
  viewUpOf,
  type FrameContext,
} from "../src/app/sceneFrame";
import { DEFAULT_BODY_SET_LOOK } from "../src/app/bodySet";
import { SkyFiguresView } from "../src/app/SkyFiguresView";
import { EQUATORIAL_UP } from "../src/app/viewUp";
import { FixedPointsView, TWINKLE_STEPS_PER_SECOND } from "../src/app/FixedPointsView";

import { makeContext, T0 } from "./helpers/frameContext";

afterEach(() => vi.unstubAllGlobals());

describe("frame prerequisites and time", () => {
  it("draws a frame only once every body's nodes are mounted", () => {
    const { ctx } = makeContext();
    expect(bodiesMounted(ctx.runtime, ctx.bodyRefs)).toBe(true);
    (ctx.bodyRefs.orients as Map<BodyId, Group>).delete("moon");
    expect(bodiesMounted(ctx.runtime, ctx.bodyRefs)).toBe(false);
  });

  it("stops playback on the window's edge when the scene asks, and leaves a paused or looping clock alone (O-047)", () => {
    let monotonic = 0;
    const clock = new SimulationClock(T0, () => monotonic);
    const window = { startUtcMs: T0, endUtcMs: T0 + 1000 };
    clock.play();
    monotonic = 10_000;
    expect(frameTime({ clock, loopWindow: window } as SceneRuntime, {})).toBeGreaterThan(window.endUtcMs);
    expect(frameTime({ clock, loopWindow: window, stopAtWindow: true } as SceneRuntime, {})).toBe(window.endUtcMs);
    expect(clock.snapshot().playing).toBe(false);
    clock.seek(T0 + 5000);
    expect(frameTime({ clock, loopWindow: window, stopAtWindow: true } as SceneRuntime, {})).toBe(T0 + 5000); // paused: a seek outside is not moved
  });

  it("wraps the clock only when looping is on and the runtime has a loop window", () => {
    let monotonic = 0;
    const clock = new SimulationClock(T0, () => monotonic);
    clock.play();
    monotonic = 10_000;
    const window = { startUtcMs: T0, endUtcMs: T0 + 1000 };
    const spy = vi.spyOn(clock, "wrapWithin");
    frameTime({ clock } as SceneRuntime, { loop: true });
    frameTime({ clock, loopWindow: window } as SceneRuntime, {});
    expect(spy).not.toHaveBeenCalled();
    const t = frameTime({ clock, loopWindow: window } as SceneRuntime, { loop: true });
    expect(spy).toHaveBeenCalledTimes(1);
    expect(t).toBeGreaterThanOrEqual(window.startUtcMs);
    expect(t).toBeLessThanOrEqual(window.endUtcMs + 20_000);
  });

  it("takes the up vector from the controls, then the runtime, then the equatorial default", () => {
    const own: [number, number, number] = [0, 0, 1];
    expect(viewUpOf({ controls: { up: own } as SceneControls, runtime: {} as SceneRuntime })).toBe(own);
    expect(viewUpOf({ controls: {} as SceneControls, runtime: { up: own } as SceneRuntime })).toBe(own);
    expect(viewUpOf({ controls: {} as SceneControls, runtime: {} as SceneRuntime })).toBe(EQUATORIAL_UP);
  });
});

describe("placeScene", () => {
  it("rescales the camera once per policy change and records the span", () => {
    const { ctx } = makeContext();
    const first = placeScene(ctx, T0);
    expect(ctx.state.spanScaled).toBe(first.span);
    expect(ctx.state.lastPolicyId).toBe(readableScale.id);
    ctx.orbit.distance = 10;
    const switched = { ...ctx, controls: { ...ctx.controls, policy: trueScale } };
    const before = ctx.state.spanScaled;
    const placed = placeScene(switched, T0);
    expect(ctx.state.lastPolicyId).toBe(trueScale.id);
    expect(ctx.orbit.distance).toBeCloseTo(10 * (placed.span / before), 6);
    const settled = ctx.orbit.distance;
    placeScene(switched, T0);
    expect(ctx.orbit.distance).toBe(settled);
  });

  it("answers absoluteOf for a placed body and for the centre", () => {
    const { ctx } = makeContext();
    const placed = placeScene(ctx, T0);
    expect(placed.absoluteOf("moon")).toEqual(placed.composed.absolutes.get("moon"));
    expect(placed.absoluteOf("earth").map((v) => v + 0)).toEqual([0, 0, 0]);
  });
});

describe("stepAndPoseCamera", () => {
  it("tells the host on the first frame only, in an animation frame, and uses the start view then", () => {
    const raf = vi.fn((fn: FrameRequestCallback) => {
      fn(0);
      return 1;
    });
    vi.stubGlobal("requestAnimationFrame", raf);
    const startView = { focus: "moon", azimuthDeg: 30, elevationDeg: 10, distance: 5 };
    const made = makeContext({ controls: { startView } });
    const told = vi.fn();
    const ctx = { ...made.ctx, state: createFrameState(made.ctx.controls.policy.id, told) };
    const placed = placeScene(ctx, T0);
    stepAndPoseCamera(ctx, T0, placed);
    expect(raf).toHaveBeenCalledTimes(1);
    expect(told).toHaveBeenCalledTimes(1);
    expect(ctx.orbit.focus).toBe("moon");
    expect(ctx.state.started).toBe(true);
    expect((ctx.controls.viewReadout as StartView | undefined)?.focus).toBe("moon");
    ctx.orbit.focus = "earth";
    stepAndPoseCamera(ctx, T0, placed);
    expect(raf).toHaveBeenCalledTimes(1);
    expect(told).toHaveBeenCalledTimes(1);
    expect(ctx.orbit.focus).toBe("earth");
    expect(ctx.state.lastUp).toBe(EQUATORIAL_UP);
  });

  it("asks for no animation frame on the first frame when nobody listens (a viewer with no host link)", () => {
    const raf = vi.fn();
    vi.stubGlobal("requestAnimationFrame", raf);
    const { ctx } = makeContext();
    stepAndPoseCamera(ctx, T0, placeScene(ctx, T0));
    expect(ctx.state.started).toBe(true);
    expect(raf).not.toHaveBeenCalled();
  });

  it("places the bodies about the origin and poses the camera", () => {
    vi.stubGlobal("requestAnimationFrame", vi.fn());
    const { ctx, groups } = makeContext();
    const placed = placeScene(ctx, T0);
    stepAndPoseCamera(ctx, T0, placed);
    const moon = placed.absoluteOf("moon");
    const local = ctx.origin.toLocal(moon);
    expect(groups.get("moon")!.position.x).toBeCloseTo(local[0], 4);
    expect(ctx.camera.position.length()).toBeGreaterThan(0);
  });
});

describe("look out through the frame stages", () => {
  it("poses the camera at Earth's centre at the field of view, hides Earth through the hidden set, and shows it again on return", () => {
    vi.stubGlobal("requestAnimationFrame", vi.fn());
    const { ctx, groups } = makeContext();
    const placed = placeScene(ctx, T0);
    ctx.controls.cameraRequest = { kind: "lookOut", body: "earth", direction: [0, 0, 1], fovDeg: 30 };
    stepAndPoseCamera(ctx, T0, placed);
    applyViewVisibility(ctx);
    expect(ctx.camera.fov).toBe(30);
    expect(ctx.camera.near).toBeGreaterThan(0);
    expect(ctx.camera.position.length()).toBeLessThan(1e-9);
    expect(hiddenOf(ctx)?.objects.has("earth")).toBe(true);
    expect(groups.get("earth")!.visible).toBe(false);
    expect(groups.get("moon")!.visible).toBe(true);
    ctx.controls.cameraRequest = { kind: "overview" };
    stepAndPoseCamera(ctx, T0, placed);
    applyViewVisibility(ctx);
    expect(ctx.camera.fov).toBe(45);
    expect(hiddenOf(ctx)).toBeUndefined();
    expect(groups.get("earth")!.visible).toBe(true);
  });

  it("draws out to the farthest body while looking out, past the far plane an orbit framing would use (T-293 repair: the Sun 23,000 radii away was cut off)", () => {
    vi.stubGlobal("requestAnimationFrame", vi.fn());
    const { ctx } = makeContext();
    const placed = placeScene(ctx, T0);
    const far = new Map(placed.composed.absolutes);
    far.set("moon", [0, 0, 24_000]);
    ctx.controls.cameraRequest = { kind: "lookOut", body: "earth", direction: [0, 0, 1], fovDeg: 60 };
    stepAndPoseCamera(ctx, T0, { ...placed, composed: { ...placed.composed, absolutes: far } });
    expect(ctx.camera.far).toBeGreaterThan(24_000);
    ctx.controls.cameraRequest = { kind: "overview" };
    stepAndPoseCamera(ctx, T0, { ...placed, composed: { ...placed.composed, absolutes: far } });
    expect(ctx.camera.far).toBeLessThan(24_000);
  });

  it("reads the camera as a sky reading while looking out (never orbit values), and as an orbit view again on return", () => {
    vi.stubGlobal("requestAnimationFrame", vi.fn());
    const { ctx } = makeContext();
    const placed = placeScene(ctx, T0);
    ctx.controls.cameraRequest = { kind: "lookOut", body: "earth", direction: eqjUnitVector(83.63, 22.01), fovDeg: 40 };
    stepAndPoseCamera(ctx, T0, placed);
    expect(ctx.controls.viewReadout).toEqual({ lookOut: "earth", raDeg: 83.63, decDeg: 22.01, fovDeg: 40 });
    ctx.controls.cameraRequest = { kind: "focus", target: "moon" };
    stepAndPoseCamera(ctx, T0, placed);
    expect(isSkyView(ctx.controls.viewReadout!)).toBe(false);
  });

  it("opens looking out when the start view is a sky view", () => {
    vi.stubGlobal("requestAnimationFrame", vi.fn());
    const { ctx } = makeContext();
    const placed = placeScene(ctx, T0);
    ctx.controls.startView = { lookOut: "moon", raDeg: 200, decDeg: -30, fovDeg: 25 };
    stepAndPoseCamera(ctx, T0, placed);
    expect(ctx.camera.fov).toBe(25);
    expect(ctx.controls.viewReadout).toEqual({ lookOut: "moon", raDeg: 200, decDeg: -30, fovDeg: 25 });
  });
});

describe("updateOverlays", () => {
  it("carries the hover and pick targets into the canvas readouts", () => {
    vi.stubGlobal("requestAnimationFrame", vi.fn());
    const { ctx } = makeContext();
    const placed = placeScene(ctx, T0);
    const step = stepAndPoseCamera(ctx, T0, placed);
    ctx.camera.updateMatrixWorld();
    updateOverlays(ctx, T0, step, 1);
    expect(ctx.canvas.dataset.pickHover).toBe("");
    expect(ctx.canvas.style.cursor).toBe("");
    const candidate = ctx.state.pickables.find((pick) => pick.id === "earth");
    expect(candidate).toBeDefined();
    ctx.state.hoverPoint = { x: candidate!.x, y: candidate!.y };
    updateOverlays(ctx, T0, step, 1);
    expect(ctx.canvas.dataset.pickHover).toBe("earth");
    expect(ctx.canvas.style.cursor).toBe("pointer");
  });
});

describe("placeLightsAndReadout", () => {
  it("builds the frame readout for the body pair and clears it without one", () => {
    const { ctx } = makeContext();
    const placed = placeScene(ctx, T0);
    placeLightsAndReadout(ctx, T0, placed);
    expect(ctx.readout.current).not.toBeNull();
    placeLightsAndReadout({ ...ctx, readoutPair: null }, T0, placed);
    expect(ctx.readout.current).toBeNull();
  });
});

function fakePath(id: string, defaultLook: object | null = null) {
  return {
    id,
    defaultLook,
    setLook: vi.fn(),
    setColor: vi.fn(),
    sync: vi.fn(),
    place: vi.fn(),
    arcHeadAbsolute: () => null,
    screenReadout: () => ({
      id,
      visible: true,
      vertices: 0,
      inView: 0,
      maxX: 0,
      minX: 0,
      maxY: 0,
      minY: 0,
      lineMinX: 1,
      lineMaxX: 0,
      lineMinY: 1,
      lineMaxY: 0,
      axisDeg: 0,
      aspect: 1,
      look: null,
    }),
  };
}

describe("syncViews", () => {
  it("gives an owned orbit path its family colour and every path the live look, then syncs all views at the frame time", () => {
    const { ctx } = makeContext({
      controls: {
        orbitLook: { lineWidth: 3 } as never,
        bodySetLook: { ...DEFAULT_BODY_SET_LOOK, highlightFamily: "moons", highlightColor: "#123456" },
      },
    });
    const owned = fakePath("moon-orbit", { lineWidth: 1 });
    const other = fakePath("earth-orbit");
    const group = { sync: vi.fn() };
    const views = {
      ...ctx.views,
      compositionPaths: [owned, other],
      groupViews: [group],
    } as unknown as FrameContext["views"];
    const look = syncViews(
      { ...ctx, views, bodyFamilies: [{ layer: {} as never, body: "moon", family: "moons" }] },
      T0,
    );
    expect(look.highlightColor).toBe("#123456");
    expect(owned.setColor).toHaveBeenCalledWith("#123456");
    expect(owned.setLook).toHaveBeenCalledWith({ lineWidth: 3 });
    expect(other.setColor).not.toHaveBeenCalled();
    expect(other.setLook).not.toHaveBeenCalled();
    expect(owned.sync).toHaveBeenCalledWith(T0, ctx.placement, ctx.controls.policy);
    expect(other.sync).toHaveBeenCalledTimes(1);
    expect(group.sync).toHaveBeenCalledWith(T0, ctx.placement, ctx.controls.policy);
  });

  it("falls back to the default body-set look when the controls carry none", () => {
    const { ctx } = makeContext();
    expect(syncViews(ctx, T0)).toBe(DEFAULT_BODY_SET_LOOK);
  });
});

describe("publishCanvasReadouts", () => {
  function fakeSky() {
    return {
      follow: vi.fn(),
      setPictureVisible: vi.fn(),
      requestPicture: vi.fn(),
      setStarBrightness: vi.fn(),
      setMilkyWayBrightness: vi.fn(),
      pictureVisible: false,
      probe: vi.fn(() => ({ ok: true })),
    };
  }

  it("updates the sky only when the scene has a sky view, and reads it back only in developer mode", () => {
    const { ctx } = makeContext();
    expect(() => publishCanvasReadouts(ctx)).not.toThrow();
    expect(ctx.canvas.dataset.skyPicture).toBeUndefined();
    const sky = fakeSky();
    const withSky = { ...ctx, views: { ...ctx.views, skyView: sky } } as unknown as FrameContext;
    publishCanvasReadouts(withSky);
    expect(sky.follow).toHaveBeenCalledWith(ctx.camera);
    expect(sky.probe).not.toHaveBeenCalled();
    expect(ctx.canvas.dataset.skyProbe).toBeUndefined();
    const dev = { ...withSky, controls: { ...ctx.controls, frameStats: {} as never } } as FrameContext;
    publishCanvasReadouts(dev);
    expect(sky.probe).toHaveBeenCalledTimes(1);
    expect(ctx.canvas.dataset.skyProbe).toBe(JSON.stringify({ ok: true }));
  });

  it("reports the Milky Way picture and the live brightness settings on the canvas, the picture only when it is switched on (browser-sky.mjs)", () => {
    const { ctx } = makeContext({ controls: { showMilkyWay: false, starBrightness: 1.5, milkyWayBrightness: 0.5 } });
    const sky = fakeSky();
    const frame = (showMilkyWay: boolean) =>
      ({
        ...ctx,
        views: { ...ctx.views, skyView: sky },
        controls: { ...ctx.controls, showMilkyWay },
      }) as unknown as FrameContext;
    publishCanvasReadouts(frame(false));
    expect(ctx.canvas.dataset).toMatchObject({
      skyPicture: "off",
      skyStarBrightness: "1.5",
      skyMilkyWayBrightness: "0.5",
      skyPictureShown: "false",
    });
    expect(sky.requestPicture).not.toHaveBeenCalled();
    expect(sky.setStarBrightness).toHaveBeenCalledWith(1.5);
    sky.pictureVisible = true;
    publishCanvasReadouts(frame(true));
    expect(ctx.canvas.dataset).toMatchObject({ skyPicture: "on", skyPictureShown: "true" });
    expect(sky.requestPicture).toHaveBeenCalledTimes(1);
    const none = makeContext();
    publishCanvasReadouts(none.ctx);
    expect(none.ctx.canvas.dataset.skyPicture).toBeUndefined(); // ?sky=off: no sky view, no sky readouts
  });
});

describe("requestSkyStars (stage 4a, O-106 T-490)", () => {
  it("asks the sky for its stars only while the sky is shown, and not at all without a sky view", () => {
    const { ctx } = makeContext();
    expect(() => requestSkyStars(ctx)).not.toThrow();
    const sky = { requestStars: vi.fn() };
    const withSky = (skyVisible: boolean | undefined) =>
      ({
        ...ctx,
        controls: { ...ctx.controls, skyVisible },
        views: { ...ctx.views, skyView: sky },
      }) as unknown as FrameContext;
    requestSkyStars(withSky(false));
    expect(sky.requestStars).not.toHaveBeenCalled();
    requestSkyStars(withSky(true));
    expect(sky.requestStars).toHaveBeenCalledTimes(1);
    requestSkyStars(withSky(undefined));
    expect(sky.requestStars).toHaveBeenCalledTimes(2);
  });
});

describe("placeSkyFigures (stage 4b, O-065)", () => {
  const layer = {
    id: "kite",
    label: "The Kite",
    kind: "figure",
    segments: [
      [
        [1, 0, 0],
        [0, 1, 0],
      ],
    ],
    labelAt: [0.7, 0.7, 0],
  } as never;

  it("stands the sky figures on the camera and shows the kinds the switches say, and publishes what is shown", () => {
    const { ctx } = makeContext({
      controls: { skyLines: { figures: true, boundaries: false, ecliptic: true, celestialEquator: false } },
    });
    const views = { ...ctx.views, skyFiguresView: new SkyFiguresView([layer]) };
    const framed = { ...ctx, views } as FrameContext;
    ctx.camera.position.set(3, 4, 5);
    placeSkyFigures(framed);
    expect(views.skyFiguresView.group.position.toArray()).toEqual([3, 4, 5]);
    expect(ctx.canvas.dataset.skyLines).toBe("sky-figures,sky-ecliptic");
  });

  it("follows a switch the next frame, with no rebuild of the figures", () => {
    const { ctx } = makeContext();
    const view = new SkyFiguresView([layer]);
    const framed = { ...ctx, views: { ...ctx.views, skyFiguresView: view } } as FrameContext;
    placeSkyFigures(framed);
    const lines = view.group.children[0];
    ctx.controls.skyLines.figures = false;
    placeSkyFigures(framed);
    expect(view.group.children[0]).toBe(lines);
    expect(ctx.canvas.dataset.skyLines).toBe("");
  });

  it("is a named stage of the frame: a changed switch wakes the draw rule", () => {
    const { ctx } = makeContext();
    expect(decideDraw(ctx, T0)).toBe(true);
    for (let i = 0; i <= IDLE_GRACE_FRAMES + 1; i += 1) decideDraw(ctx, T0);
    ctx.controls.skyLines = { ...ctx.controls.skyLines, ecliptic: true };
    expect(decideDraw(ctx, T0)).toBe(true);
  });
});

describe("placeViews", () => {
  it("clamps the hover gain, passes it to the name layers and places the path views about the origin", () => {
    vi.stubGlobal("requestAnimationFrame", vi.fn());
    const label = { update: vi.fn() };
    const { ctx } = makeContext({ controls: { hoverBrightness: 99 } });
    const placedPath = fakePath("moon-orbit");
    const withViews = {
      ...ctx,
      views: { ...ctx.views, compositionPaths: [placedPath] },
      layers: { ...ctx.layers, bodySetLabels: { current: [label] } },
    } as unknown as FrameContext;
    const placed = placeScene(withViews, T0);
    const gain = placeViews(withViews, T0, placed, DEFAULT_BODY_SET_LOOK);
    expect(gain).toBeLessThanOrEqual(3);
    expect(gain).toBeGreaterThan(1);
    expect(label.update).toHaveBeenCalledWith(DEFAULT_BODY_SET_LOOK, gain);
    expect(placedPath.place).toHaveBeenCalledWith(ctx.origin, { fovDeg: ctx.camera.fov, viewportHeightPx: 600 });
    const defaultGain = placeViews(
      { ...withViews, controls: { ...ctx.controls, hoverBrightness: undefined } },
      T0,
      placed,
      DEFAULT_BODY_SET_LOOK,
    );
    expect(defaultGain).toBeGreaterThanOrEqual(1);
  });
});

describe("draw this frame? (stage 8)", () => {
  const quiet = { clockPlaying: false, timeChanged: false, cameraMoving: false, inputChanged: false };

  it("draws when the clock plays, time jumps, the camera moves or an input changed", () => {
    expect(shouldDrawFrame({ ...quiet, quietFrames: 999, clockPlaying: true })).toBe(true);
    expect(shouldDrawFrame({ ...quiet, quietFrames: 999, timeChanged: true })).toBe(true);
    expect(shouldDrawFrame({ ...quiet, quietFrames: 999, cameraMoving: true })).toBe(true);
    expect(shouldDrawFrame({ ...quiet, quietFrames: 999, inputChanged: true })).toBe(true);
  });

  it("keeps drawing for the grace after the last change, then stops", () => {
    expect(shouldDrawFrame({ ...quiet, quietFrames: IDLE_GRACE_FRAMES - 1 })).toBe(true);
    expect(shouldDrawFrame({ ...quiet, quietFrames: IDLE_GRACE_FRAMES })).toBe(false);
  });

  it("knows when the camera's tweens have reached their targets", () => {
    const orbit = createOrbitCameraState(16, "earth");
    expect(cameraSettled(orbit)).toBe(true);
    orbit.targetDistance = 20;
    expect(cameraSettled(orbit)).toBe(false);
    orbit.targetDistance = orbit.distance;
    orbit.transition[1] = 0.5;
    expect(cameraSettled(orbit)).toBe(false);
    orbit.transition[1] = 0;
    orbit.targetAzimuth += 0.1;
    expect(cameraSettled(orbit)).toBe(false);
  });

  /** Frames of a paused, untouched scene until the draw rule stops. */
  function settle(ctx: FrameContext): number {
    let frames = 0;
    while (decideDraw(ctx, ctx.runtime.clock.now()) && frames < 500) frames += 1;
    return frames;
  }

  it("paused and idle: no draw once the first frames have settled", () => {
    const { ctx } = makeContext();
    const frames = settle(ctx);
    expect(frames).toBeGreaterThan(0);
    expect(frames).toBeLessThan(IDLE_GRACE_FRAMES + 5);
    for (let i = 0; i < 100; i += 1) expect(decideDraw(ctx, ctx.runtime.clock.now())).toBe(false);
  });

  it("a playing clock keeps drawing every frame", () => {
    let monotonic = 0;
    const clock = new SimulationClock(T0, () => monotonic);
    const { ctx } = makeContext({ clock });
    settle(ctx);
    clock.play();
    for (let i = 0; i < 100; i += 1) {
      monotonic += 16;
      expect(decideDraw(ctx, clock.now())).toBe(true);
    }
    clock.pause();
    expect(settle(ctx)).toBeGreaterThan(0);
  });

  it("a seek draws again", () => {
    const { ctx, clock } = makeContext();
    settle(ctx);
    clock.seek(T0 + 3_600_000);
    expect(decideDraw(ctx, clock.now())).toBe(true);
  });

  it("paused, camera still settling: draws until it arrives", () => {
    const { ctx } = makeContext();
    settle(ctx);
    ctx.orbit.targetDistance = 30;
    for (let i = 0; i < 10; i += 1) expect(decideDraw(ctx, ctx.runtime.clock.now())).toBe(true);
    ctx.orbit.distance = ctx.orbit.targetDistance;
    expect(settle(ctx)).toBeGreaterThanOrEqual(IDLE_GRACE_FRAMES - 1);
  });

  it("paused, a wheel zoom draws until it lands, then the scene rests", () => {
    const { ctx } = makeContext();
    settle(ctx);
    ctx.orbit.zoomGlide = { remaining: 0.144, speed: 0 };
    let gliding = 0;
    while (ctx.orbit.zoomGlide !== null && gliding < 200) {
      resolveCamera(ctx.orbit, [0, 0, 0], ctx.origin, 1 / 60, 1e9);
      expect(decideDraw(ctx, ctx.runtime.clock.now())).toBe(true);
      gliding += 1;
    }
    expect(gliding).toBeGreaterThan(15);
    expect(gliding).toBeLessThan(120);
    expect(settle(ctx)).toBeLessThanOrEqual(IDLE_GRACE_FRAMES + 1);
    expect(decideDraw(ctx, ctx.runtime.clock.now())).toBe(false);
  });

  it("a moved camera pose draws; a sub-pixel nudge does not", () => {
    const { ctx } = makeContext();
    settle(ctx);
    ctx.camera.position.x += 1e-9;
    expect(decideDraw(ctx, ctx.runtime.clock.now())).toBe(false);
    ctx.camera.position.x += 0.5;
    expect(decideDraw(ctx, ctx.runtime.clock.now())).toBe(true);
    ctx.camera.fov = 60;
    settle(ctx);
    ctx.camera.fov = 61;
    expect(decideDraw(ctx, ctx.runtime.clock.now())).toBe(true);
  });

  it("a settings change, a resize, a wake or a new body mount draws", () => {
    const { ctx } = makeContext();
    settle(ctx);
    ctx.controls.policy = trueScale;
    expect(decideDraw(ctx, ctx.runtime.clock.now())).toBe(true);
    settle(ctx);
    ctx.controls.starBrightness = 1.5;
    expect(decideDraw(ctx, ctx.runtime.clock.now())).toBe(true);
    settle(ctx);
    (ctx as { size: { width: number; height: number } }).size = { width: 400, height: 300 };
    expect(decideDraw(ctx, ctx.runtime.clock.now())).toBe(true);
    settle(ctx);
    ctx.state.wakes += 1;
    expect(decideDraw(ctx, ctx.runtime.clock.now())).toBe(true);
    settle(ctx);
    (ctx.bodyRefs.parts as Map<BodyId, { sphere: Group; marker: Group }>).set("earth", {
      sphere: new Group(),
      marker: new Group(),
    });
    expect(decideDraw(ctx, ctx.runtime.clock.now())).toBe(true);
  });

  it("sees a look edited in place, as the Developer panel does for the Sun's halo", () => {
    const glow = { sizePx: 40, brightness: 1, scale: 1 };
    const { ctx } = makeContext({ controls: { glowLook: glow } });
    settle(ctx);
    glow.sizePx = 80;
    expect(decideDraw(ctx, ctx.runtime.clock.now())).toBe(true);
    expect(settle(ctx)).toBeGreaterThan(0);
  });

  it("ignores the camera readout the scene rewrites every frame", () => {
    const { ctx } = makeContext();
    settle(ctx);
    ctx.controls.viewReadout = { focus: "earth", azimuthDeg: 1, elevationDeg: 2, distance: 3 };
    expect(decideDraw(ctx, ctx.runtime.clock.now())).toBe(false);
    ctx.controls.viewReadout = { focus: "earth", azimuthDeg: 1, elevationDeg: 2, distance: 3 };
    expect(decideDraw(ctx, ctx.runtime.clock.now())).toBe(false);
  });
});

describe("the frame's one layout read (O-087 T-396)", () => {
  it("runFrame reads the canvas box exactly once and hands it to the pick targets", () => {
    vi.stubGlobal("requestAnimationFrame", vi.fn());
    const { ctx } = makeContext();
    const read = vi.fn(() => ({ left: 7, top: 9 }));
    (ctx.canvas as unknown as { getBoundingClientRect: typeof read }).getBoundingClientRect = read;
    runFrame(ctx);
    expect(read).toHaveBeenCalledTimes(1);
    expect(ctx.state.canvasBox).toEqual({ left: 7, top: 9 });
  });
});

describe("the diagnostic readouts follow the frame state's flag (O-087 T-395)", () => {
  const asking = (ctx: FrameContext): FrameContext => ({ ...ctx, state: { ...ctx.state, diagnostics: true } });

  it("publishCanvasReadouts writes the marker and camera-up readouts only when asked", () => {
    const { ctx } = makeContext();
    publishCanvasReadouts(ctx);
    expect(ctx.canvas.dataset).not.toHaveProperty("markerBodies");
    expect(ctx.canvas.dataset).not.toHaveProperty("cameraUp");
    const asked = asking(ctx);
    publishCanvasReadouts(asked);
    expect(asked.canvas.dataset).toHaveProperty("markerBodies");
    expect(asked.canvas.dataset).toHaveProperty("cameraUp");
  });

  it("placeViews writes the path, point and orbit-gap readouts only when asked", () => {
    const { ctx } = makeContext();
    const placed = placeScene(ctx, T0);
    placeViews(ctx, T0, placed, DEFAULT_BODY_SET_LOOK);
    for (const key of ["paths", "points", "orbitHeadGap", "orbitArcSegment"])
      expect(ctx.canvas.dataset).not.toHaveProperty(key);
    const asked = asking(ctx);
    placeViews(asked, T0, placed, DEFAULT_BODY_SET_LOOK);
    expect(asked.canvas.dataset).toMatchObject({ paths: "[]", points: "[]" });
  });

  it("updateOverlays writes the body readout only when asked, and the pick target either way", () => {
    vi.stubGlobal("requestAnimationFrame", vi.fn());
    const { ctx } = makeContext();
    const placed = placeScene(ctx, T0);
    const step = stepAndPoseCamera(ctx, T0, placed);
    ctx.camera.updateMatrixWorld();
    updateOverlays(ctx, T0, step, 1);
    expect(ctx.canvas.dataset).not.toHaveProperty("bodyScreen");
    expect(ctx.canvas.dataset.pickHover).toBe("");
    const asked = asking(ctx);
    updateOverlays(asked, T0, step, 1);
    expect(asked.canvas.dataset).toHaveProperty("bodyScreen");
  });

  it("placeSkyFigures writes the line list once and leaves it while it does not change", () => {
    const { ctx } = makeContext();
    const writes: string[] = [];
    (ctx.canvas as { dataset: DOMStringMap }).dataset = new Proxy(ctx.canvas.dataset, {
      set(target, key, value) {
        writes.push(String(key));
        return Reflect.set(target, key, value);
      },
    });
    placeSkyFigures(ctx);
    placeSkyFigures(ctx);
    expect(writes).toEqual(["skyLines"]);
  });
});

describe("fixed-point stages (2b syncFixedPoints, 5c placeFixedPoints; O-103 T-470)", () => {
  /** A made-up two-point set about the Moon, the second point tappable. */
  const fixedView = (flicker?: { amountFraction: number; periodSeconds: number }) =>
    new FixedPointsView({
      id: "made-up-set",
      center: "moon",
      positionsKm: new Float64Array([1e6, 0, 0, 0, 2e6, 0]),
      colors: new Float32Array([1, 1, 1, 1, 0, 0]),
      sizesPx: new Float32Array([2, 3]),
      additive: false,
      ...(flicker === undefined ? {} : { flicker }),
      members: [{ id: "made-up-b", index: 1 }],
    });

  it("2b stands each set on its centre's place this frame, before the camera step looks for a target", () => {
    const { ctx } = makeContext();
    const view = fixedView();
    const frame = { ...ctx, fixedPoints: [view] };
    const placed = placeScene(frame, T0);
    syncFixedPoints(frame, placed);
    const moon = placed.absoluteOf("moon");
    const b = view.memberAbsolute("made-up-b")!;
    const local = frame.controls.policy.mapPosition([0, 2e6, 0]);
    expect(b[0]).toBeCloseTo(moon[0] + local[0], 6);
    expect(b[2]).toBeCloseTo(moon[2] - local[1], 6); // EQJ y is render -z
  });

  it("5c writes the set about the origin and asks for that frame only when that changed or the wobble steps (O-104: a step, not a wake)", () => {
    const { ctx } = makeContext();
    const still = fixedView();
    const frame = { ...ctx, fixedPoints: [still] };
    syncFixedPoints(frame, placeScene(frame, T0));
    const { wakes, steps } = frame.state;
    placeFixedPoints(frame);
    expect(frame.state.steps).toBe(steps + 1);
    placeFixedPoints(frame);
    expect(frame.state.steps).toBe(steps + 1);
    const wobbling = { ...frame, fixedPoints: [fixedView({ amountFraction: 0.2, periodSeconds: 2 })] };
    syncFixedPoints(wobbling, placeScene(wobbling, T0));
    placeFixedPoints(wobbling);
    placeFixedPoints(wobbling); // 16 ms on: under one twinkle step
    expect(frame.state.steps).toBe(steps + 2);
    placeFixedPoints({ ...wobbling, delta: 1 / TWINKLE_STEPS_PER_SECOND });
    expect(frame.state.steps).toBe(steps + 3);
    expect(frame.state.wakes).toBe(wakes);
  });

  it("a frame without sets runs both stages as no-ops", () => {
    const { ctx } = makeContext();
    const wakes = ctx.state.wakes;
    syncFixedPoints(ctx, placeScene(ctx, T0));
    placeFixedPoints(ctx);
    expect(ctx.state.wakes).toBe(wakes);
  });
});
