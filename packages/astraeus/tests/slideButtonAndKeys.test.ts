// @vitest-environment happy-dom
// O-116 T-538: "Back to centre" and the scene's keys. The real App and shell on a made-up scene; the 3D canvas is a stand-in that tells the page what the scene would.
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const sceneProps = vi.hoisted(() => ({
  latest: null as null | { controls: import("../src/app/AstraeusScene").SceneControls },
}));
vi.mock("../src/app/AstraeusScene", () => ({
  AstraeusScene: (props: NonNullable<typeof sceneProps.latest>) => {
    sceneProps.latest = props;
    return createElement("canvas", { tabIndex: 0 });
  },
}));
vi.mock("../src/assets/sky", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../src/assets/sky")>()),
  loadStarCatalogue: vi.fn().mockResolvedValue(null),
}));

import { AstraeusScene } from "../src/api/AstraeusScene";
import { earth, moon } from "../src/api/bodies";
import { mount } from "../src/api/mount";
import { Scene } from "../src/api/scene";
import { createOrbitCameraState, resolveCamera, type OrbitCameraState } from "../src/app/CameraController";
import { slideLength } from "../src/app/cameraSlide";
import { FloatingOrigin } from "../src/app/floatingOrigin";
import { attachSceneKeys } from "../src/app/sceneKeys";
import { placeScene, stepAndPoseCamera } from "../src/app/sceneFrame";
import { EQUATORIAL_UP } from "../src/app/viewUp";
import { drawn, pretendScreen } from "./domSetup";
import { makeContext, T0 } from "./helpers/frameContext";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe("Back to centre", () => {
  const scene = () => new Scene().addBody(earth).addBody(moon);
  const controls = () => sceneProps.latest!.controls;
  const button = () => host.querySelector<HTMLButtonElement>(".recentre-button");
  let host: HTMLElement;
  let close = () => {};
  beforeEach(() => {
    pretendScreen({});
    vi.stubGlobal("fetch", () => Promise.reject(new Error("offline")));
    host = document.createElement("div");
    document.body.append(host);
  });
  afterEach(() => {
    act(() => close());
    host.remove();
    vi.unstubAllGlobals();
  });
  const paths = {
    mount: async (panning: boolean) => {
      const handle = mount(host, scene(), { panning });
      close = () => handle.unmount();
      await drawn(handle);
    },
    AstraeusScene: async (panning: boolean) => {
      const root = createRoot(host);
      close = () => root.unmount();
      await act(async () => {
        root.render(createElement(AstraeusScene, { scene: scene(), panning }));
        for (let i = 0; i < 5; i += 1) await Promise.resolve();
      });
    },
  };

  describe.each(["mount", "AstraeusScene"] as const)("%s", (path) => {
    it("shows only while slid, asks for the way back, and hands the keyboard to the scene", async () => {
      await paths[path](true);
      expect(button()).toBeNull();
      act(() => controls().onSlid!(true));
      expect(button()!.textContent).toBe("Back to centre");
      expect(button()!.closest("[data-area]")!.getAttribute("data-area")).toBe("recentre");
      button()!.focus();
      act(() => button()!.click());
      expect(controls().cameraRequest).toEqual({ kind: "recentre" });
      expect(document.activeElement).toBe(host.querySelector("canvas"));
      act(() => controls().onSlid!(false));
      expect(button()).toBeNull();
    });

    it("never shows with the option off, whatever a host's pose does", async () => {
      await paths[path](false);
      act(() => controls().onSlid!(true));
      expect(button()).toBeNull();
    });
  });
});

describe("what the scene tells the page", () => {
  const frame = (ctx: ReturnType<typeof makeContext>["ctx"], times = 1) => {
    for (let i = 0; i < times; i += 1) stepAndPoseCamera(ctx, T0, placeScene(ctx, T0));
  };

  it("says slid once, and centred once as soon as the way back starts, keeping angles and distance", () => {
    const onSlid = vi.fn();
    const { ctx } = makeContext({ controls: { onSlid } });
    frame(ctx, 3);
    expect(onSlid).not.toHaveBeenCalled();
    ctx.orbit.pan = [3, 1, 0];
    ctx.orbit.offCentre = true;
    frame(ctx, 3);
    expect(onSlid.mock.calls).toEqual([[true]]);
    const pose = [ctx.orbit.azimuth, ctx.orbit.elevation, ctx.orbit.distance];
    ctx.controls.cameraRequest = { kind: "recentre" };
    frame(ctx);
    expect(onSlid.mock.calls).toEqual([[true], [false]]);
    expect(Math.hypot(...ctx.orbit.targetAbsolute)).toBeGreaterThan(2); // gliding, not jumping
    frame(ctx, 400);
    expect(ctx.orbit.targetAbsolute).toEqual([0, 0, 0]);
    expect([ctx.orbit.azimuth, ctx.orbit.elevation, ctx.orbit.distance]).toEqual(pose);
  });

  it("the way back from a held view returns to the held point and keeps the hold", () => {
    const { ctx } = makeContext();
    frame(ctx);
    ctx.controls.cameraRequest = { kind: "hold" };
    frame(ctx);
    ctx.orbit.pan = [3, 1, 0];
    ctx.controls.cameraRequest = { kind: "recentre" };
    frame(ctx);
    expect(ctx.orbit.pan).toEqual([0, 0, 0]);
    expect(ctx.orbit.fixedPoint).toEqual([0, 0, 0]);
  });
});

describe("the scene's keys", () => {
  let canvas: HTMLCanvasElement;
  let orbit: OrbitCameraState;
  let on = true;
  let detach = () => {};
  const attach = (target = canvas, state = orbit) =>
    attachSceneKeys(
      target,
      state,
      () => ({ min: 1, max: 100 }),
      () => (on ? EQUATORIAL_UP : null),
    );
  beforeEach(() => {
    canvas = document.createElement("canvas");
    document.body.append(canvas);
    orbit = createOrbitCameraState(10, "it");
    orbit.azimuth = orbit.targetAzimuth = 0;
    orbit.elevation = orbit.targetElevation = 0;
    on = true;
    detach = attach();
  });
  afterEach(() => {
    detach();
    canvas.remove();
  });
  const press = (key: string, extra: KeyboardEventInit = {}, target: Element = canvas) => {
    const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...extra });
    target.dispatchEvent(event);
    return event.defaultPrevented;
  };
  const run = (reduced = false, frames = 1) => {
    for (let i = 0; i < frames; i += 1)
      resolveCamera(orbit, [0, 0, 0], new FloatingOrigin(), 1 / 60, 1, EQUATORIAL_UP, reduced);
  };
  /** A tenth of the view's height at 10 units, 45 degrees. */
  const STEP = 2 * Math.tan(Math.PI / 8);

  it.each([
    ["ArrowRight", 0, 1],
    ["ArrowLeft", 0, -1],
    ["ArrowUp", 1, 1],
    ["ArrowDown", 1, -1],
  ] as const)("%s moves the view a tenth of its height, in a glide", (key, axis, sign) => {
    expect(press(key)).toBe(true);
    expect(orbit.pan[axis]).toBeCloseTo(sign * STEP, 9);
    expect(slideLength(orbit)).toBeCloseTo(STEP, 9);
    run();
    expect(Math.abs(orbit.targetAbsolute[axis])).toBeLessThan(STEP / 2);
    run(false, 600);
    expect(orbit.targetAbsolute[axis]).toBeCloseTo(sign * STEP, 6);
  });

  it("presses made during the glide add up, stop at the limit, and Home brings the view back", () => {
    for (let i = 0; i < 5; i += 1) {
      press("ArrowRight");
      run();
    }
    expect(slideLength(orbit)).toBeCloseTo(5 * STEP, 9);
    for (let i = 0; i < 500; i += 1) press("ArrowRight");
    expect(slideLength(orbit)).toBeCloseTo(100, 6);
    expect(press("Home")).toBe(true);
    expect(orbit.pan).toEqual([0, 0, 0]);
    run(false, 800);
    expect(orbit.targetAbsolute).toEqual([0, 0, 0]);
  });

  it("lands at once under reduced motion", () => {
    press("ArrowRight");
    run(true);
    expect(orbit.targetAbsolute[0]).toBeCloseTo(STEP, 9);
  });

  it("leaves other keys, modified keys, keys pressed elsewhere, and every key while looking out or switched off", () => {
    const field = document.createElement("input");
    document.body.append(field);
    for (const key of ["a", " ", "Tab", "Escape", "PageDown", "End"]) expect(press(key), key).toBe(false);
    for (const extra of [{ shiftKey: true }, { ctrlKey: true }, { altKey: true }, { metaKey: true }])
      expect(press("ArrowRight", extra)).toBe(false);
    expect(press("ArrowRight", {}, field)).toBe(false);
    orbit.lookOut = { fovDeg: 60 };
    expect(press("ArrowRight")).toBe(false);
    orbit.lookOut = null;
    on = false;
    expect(press("Home")).toBe(false);
    expect(orbit.pan).toEqual([0, 0, 0]);
    field.remove();
  });

  it("two scenes do not hear each other's keys", () => {
    const other = document.createElement("canvas");
    document.body.append(other);
    const otherOrbit = createOrbitCameraState(10, "it");
    const detachOther = attach(other, otherOrbit);
    press("ArrowRight");
    expect(slideLength(otherOrbit)).toBe(0);
    expect(slideLength(orbit)).toBeGreaterThan(0);
    detachOther();
    other.remove();
  });

  it("is a named tab stop, and nothing once detached", () => {
    expect([canvas.tabIndex, canvas.getAttribute("role")]).toEqual([0, "application"]);
    expect(canvas.getAttribute("aria-label")).toContain("Arrow keys slide it");
    detach();
    expect(["tabindex", "role", "aria-label"].map((name) => canvas.hasAttribute(name))).toEqual([false, false, false]);
    expect(press("ArrowRight")).toBe(false);
  });
});
