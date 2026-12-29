// @vitest-environment happy-dom
// O-116 T-535: sliding the view with a mouse or two fingers, and nothing changed while the option is off. Made-up scenes only.
import { PerspectiveCamera, Vector3 } from "three";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Each viewer's scene controls by its own element: a page may hold two viewers, and each redraws on its own clock.
const controlsOf = vi.hoisted(() => new WeakMap<Element, import("../src/app/AstraeusScene").SceneControls>());
vi.mock("../src/app/AstraeusScene", () => ({
  AstraeusScene: ({ controls }: { controls: import("../src/app/AstraeusScene").SceneControls }) =>
    createElement("div", {
      "data-testid": "scene",
      ref: (el: HTMLDivElement | null) => {
        if (el) controlsOf.set(el, controls);
      },
    }),
}));
vi.mock("../src/assets/sky", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../src/assets/sky")>()),
  loadStarCatalogue: vi.fn().mockResolvedValue(null),
}));

import { AstraeusScene } from "../src/api/AstraeusScene";
import { earth, moon } from "../src/api/bodies";
import { mount } from "../src/api/mount";
import { Scene } from "../src/api/scene";
import { createOrbitCameraState, poseCamera, resolveCamera, type OrbitCameraState } from "../src/app/CameraController";
import { FloatingOrigin } from "../src/app/floatingOrigin";
import type { RenderVector } from "../src/app/renderCoordinates";
import { attachScenePointer, type PointerState } from "../src/app/scenePointer";
import { EQUATORIAL_UP } from "../src/app/viewUp";
import { drawn, pretendScreen } from "./domSetup";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const LY = 9.4607e12 / 6371;
type Fire = { x: number; y: number; id?: number; kind?: string; button?: number };

describe("on the canvas", () => {
  let area: HTMLElement;
  let canvas: HTMLCanvasElement;
  let detach = () => {};
  const picked = vi.fn();
  let height = 600;
  beforeEach(() => {
    area = document.createElement("div");
    canvas = document.createElement("canvas");
    area.append(canvas);
    document.body.append(area);
    Object.assign(canvas, { setPointerCapture: vi.fn() });
    height = 600;
    vi.spyOn(canvas, "getBoundingClientRect").mockImplementation(
      () => ({ left: 0, top: 0, width: 800, height, right: 800, bottom: height, x: 0, y: 0 }) as DOMRect,
    );
    picked.mockClear();
  });
  afterEach(() => {
    detach();
    area.remove();
    vi.restoreAllMocks();
  });

  const send = (type: string, { x, y, id = 1, kind = "mouse", button = 0 }: Fire, target: Node = canvas): Event => {
    const event = new Event(type, { bubbles: true, cancelable: true });
    // A move carries button -1, as browsers send it.
    Object.assign(event, {
      clientX: x,
      clientY: y,
      pointerId: id,
      pointerType: kind,
      button: type === "pointermove" ? -1 : button,
      buttons: 1,
    });
    target.dispatchEvent(event);
    return event;
  };
  const touch = (type: string, id: number, x: number, y: number) => send(type, { x, y, id, kind: "touch" });
  const attach = (orbit: OrbitCameraState, on = true, max = 1e30, pickables: PointerState["pickables"] = []) => {
    const state: PointerState = { pickables, hoverPoint: null };
    detach = attachScenePointer(
      canvas,
      orbit,
      state,
      () => ({ min: 1e-3, max }),
      picked,
      () => (on ? EQUATORIAL_UP : null),
    );
  };
  /** Draws a frame about `at` and tells where a point falls on the canvas, in CSS px. */
  const shoot = (orbit: OrbitCameraState, at: RenderVector) => {
    const origin = new FloatingOrigin();
    resolveCamera(orbit, at, origin, 1 / 60, 1);
    const camera = new PerspectiveCamera(45, 800 / height);
    poseCamera(camera, orbit, 0, origin, orbit.distance * 10);
    camera.updateMatrixWorld();
    return (point: RenderVector) => {
      const p = new Vector3(...origin.toLocal(point)).project(camera);
      return { x: (p.x + 1) * 400, y: ((1 - p.y) * height) / 2 };
    };
  };
  const angles = (o: OrbitCameraState) => [o.azimuth, o.elevation];

  describe.each([
    { name: "small", at: [60, 5, -8] as RenderVector, distance: 12 },
    { name: "thousands of light-years", at: [5000 * LY, 0, 200 * LY] as RenderVector, distance: 3000 * LY },
  ])("a slide, $name", ({ at, distance }) => {
    it.each([
      { button: 1, h: 600 },
      { button: 2, h: 600 },
      { button: 2, h: 250 },
    ])(
      "mouse button $button keeps the object under the pointer on a $h px canvas and turns nothing",
      ({ button, h }) => {
        height = h;
        const orbit = createOrbitCameraState(distance, "it");
        attach(orbit);
        const start = shoot(orbit, at)(at);
        const before = angles(orbit);
        send("pointerdown", { ...start, button });
        for (let i = 1; i <= 10; i += 1) send("pointermove", { x: start.x + 9 * i, y: start.y - 6 * i });
        send("pointerup", { x: start.x + 90, y: start.y - 60, button });
        const seen = shoot(orbit, at)(at);
        expect(seen.x).toBeCloseTo(start.x + 90, 1);
        expect(seen.y).toBeCloseTo(start.y - 60, 1);
        expect(angles(orbit)).toEqual(before);
        expect(orbit.distance).toBe(distance);
      },
    );

    it("two fingers moving together slide; the object follows them", () => {
      const orbit = createOrbitCameraState(distance, "it");
      attach(orbit);
      const start = shoot(orbit, at)(at);
      touch("pointerdown", 1, 300, 300);
      touch("pointerdown", 2, 500, 300);
      for (let i = 1; i <= 10; i += 1) {
        touch("pointermove", 1, 300 + 5 * i, 300 + 4 * i);
        touch("pointermove", 2, 500 + 5 * i, 300 + 4 * i);
      }
      expect(orbit.distance / distance).toBeCloseTo(1, 6);
      const seen = shoot(orbit, at)(at);
      expect(seen.x).toBeCloseTo(start.x + 50, 0);
      expect(seen.y).toBeCloseTo(start.y + 40, 0);
    });
  });

  it("two fingers slide and pinch in one gesture, and lifting one causes no jump", () => {
    const orbit = createOrbitCameraState(12, "it");
    attach(orbit);
    shoot(orbit, [0, 0, 0]);
    touch("pointerdown", 1, 300, 300);
    touch("pointerdown", 2, 500, 300);
    touch("pointermove", 1, 320, 300);
    touch("pointermove", 2, 620, 300); // 100 px further apart, middle 70 px to the right
    expect(orbit.distance).toBeLessThan(12);
    expect(Math.hypot(...orbit.pan)).toBeGreaterThan(0);
    const now = [[...orbit.pan], angles(orbit), orbit.distance];
    touch("pointerup", 2, 620, 300);
    touch("pointermove", 1, 320, 300);
    expect([[...orbit.pan], angles(orbit), orbit.distance]).toEqual(now);
    touch("pointermove", 1, 360, 300); // the finger left behind turns the view, as before
    expect(orbit.pan).toEqual(now[0]);
    expect(angles(orbit)).not.toEqual(now[1]);
  });

  it("a left drag, one finger and the wheel still turn and zoom round the slid centre", () => {
    const orbit = createOrbitCameraState(12, "it");
    attach(orbit);
    shoot(orbit, [0, 0, 0]);
    send("pointerdown", { x: 100, y: 100, button: 2 });
    send("pointermove", { x: 200, y: 100 });
    send("pointerup", { x: 200, y: 100, button: 2 });
    const pan = [...orbit.pan];
    send("pointerdown", { x: 100, y: 100 });
    send("pointermove", { x: 150, y: 120 });
    send("pointerup", { x: 150, y: 120 });
    canvas.dispatchEvent(Object.assign(new Event("wheel", { cancelable: true }), { deltaY: -200 }));
    shoot(orbit, [0, 0, 0]);
    expect(orbit.pan).toEqual(pan);
    expect(orbit.distance).toBeLessThan(12);
    expect(orbit.azimuth).not.toBe(createOrbitCameraState(12, "it").azimuth);
  });

  it("stops at the farthest zoom-out", () => {
    const orbit = createOrbitCameraState(12, "it");
    attach(orbit, true, 30);
    shoot(orbit, [0, 0, 0]);
    send("pointerdown", { x: 0, y: 0, button: 1 });
    send("pointermove", { x: 90_000, y: 0 });
    expect(Math.hypot(...orbit.pan)).toBeCloseTo(30, 6);
  });

  it("a middle or right click and a still two-finger touch select nothing; a tap does, where the slid object now is", () => {
    const orbit = createOrbitCameraState(12, "it");
    const target = { id: "it", x: 0, y: 0, radiusPx: 12 };
    attach(orbit, true, 1e30, [target]);
    const at = shoot(orbit, [0, 0, 0])([0, 0, 0]);
    Object.assign(target, at);
    for (const button of [1, 2]) {
      send("pointerdown", { ...at, button });
      send("pointerup", { ...at, button });
    }
    touch("pointerdown", 1, at.x, at.y);
    touch("pointerdown", 2, at.x + 5, at.y);
    touch("pointerup", 1, at.x, at.y);
    touch("pointerup", 2, at.x + 5, at.y);
    expect(picked).not.toHaveBeenCalled();
    expect(orbit.pan).toEqual([0, 0, 0]);
    send("pointerdown", { ...at, button: 2 });
    send("pointermove", { x: at.x + 150, y: at.y });
    send("pointerup", { x: at.x + 150, y: at.y, button: 2 });
    Object.assign(target, shoot(orbit, [0, 0, 0])([0, 0, 0])); // what the next frame hands the tap rule
    send("pointerdown", at);
    send("pointerup", at);
    expect(picked).not.toHaveBeenCalled();
    send("pointerdown", { x: at.x + 150, y: at.y });
    send("pointerup", { x: at.x + 150, y: at.y });
    expect(picked).toHaveBeenCalledExactlyOnceWith("it");
  });

  it("keeps the browser's menu and middle-button habits off its own scene, and nowhere else (I-236)", () => {
    const viewer = document.createElement("main");
    viewer.className = "astraeus-shell";
    const marker = document.createElement("button");
    const panel = document.createElement("aside");
    const outside = document.createElement("p");
    area.append(marker);
    viewer.append(area, panel);
    document.body.append(viewer, outside);
    attach(createOrbitCameraState(12, "it"));
    const stopped = (type: string, target: Node, button = 2) =>
      send(type, { x: 1, y: 1, button }, target).defaultPrevented;
    expect(["canvas", "marker"].map((_, i) => stopped("contextmenu", [canvas, marker][i]))).toEqual([true, true]);
    expect([stopped("contextmenu", panel), stopped("contextmenu", outside)]).toEqual([false, false]);
    for (const target of [canvas, marker])
      expect([stopped("mousedown", target, 1), stopped("auxclick", target, 1)]).toEqual([true, true]);
    expect([stopped("mousedown", canvas, 0), stopped("mousedown", outside, 1), stopped("mousedown", panel, 1)]).toEqual(
      [false, false, false],
    );
    const rightDrag = () => {
      send("pointerdown", { x: 1, y: 1, button: 2 });
      return send("pointerup", { x: 1, y: 1, button: 2 });
    };
    // Let go over the viewer's own panel: the menu that release opens is the drag's. Over the host's page it is the host's.
    rightDrag();
    expect([stopped("contextmenu", panel), stopped("contextmenu", outside)]).toEqual([true, false]);
    // A new right press on the panel, straight after: its menu is the visitor's.
    rightDrag();
    send("pointerdown", { x: 1, y: 1, button: 2 }, panel);
    expect(stopped("contextmenu", panel)).toBe(false);
    // And so is one that comes much later.
    const up = rightDrag();
    const later = new Event("contextmenu", { bubbles: true, cancelable: true });
    Object.defineProperty(later, "timeStamp", { value: up.timeStamp + 5_000 });
    panel.dispatchEvent(later);
    expect(later.defaultPrevented).toBe(false);
    detach();
    expect(stopped("contextmenu", canvas)).toBe(false);
    viewer.remove();
    outside.remove();
  });

  it("I-236: a right click in one viewer never closes another viewer's menu, however soon", () => {
    attach(createOrbitCameraState(12, "it"));
    const sibling = document.createElement("main");
    sibling.className = "astraeus-shell";
    const other = document.createElement("canvas");
    sibling.append(other);
    document.body.append(sibling);
    send("pointerdown", { x: 1, y: 1, button: 2 });
    send("pointerup", { x: 1, y: 1, button: 2 });
    expect(send("contextmenu", { x: 1, y: 1, button: 2 }, other).defaultPrevented).toBe(false);
    send("pointerdown", { x: 1, y: 1, button: 2 }, other);
    expect(send("contextmenu", { x: 1, y: 1, button: 2 }, other).defaultPrevented).toBe(false);
    expect(send("contextmenu", { x: 1, y: 1, button: 2 }).defaultPrevented).toBe(true);
    sibling.remove();
  });

  it("does not slide while looking out: one pointer pans the sky with any button, two only zoom", () => {
    const run = (on: boolean) => {
      const orbit = createOrbitCameraState(12, "it");
      orbit.lookOut = { fovDeg: 60 };
      attach(orbit, on);
      send("pointerdown", { x: 100, y: 100, button: 2 });
      send("pointermove", { x: 160, y: 130 });
      send("pointerup", { x: 160, y: 130, button: 2 });
      touch("pointerdown", 1, 300, 300);
      touch("pointerdown", 2, 500, 300);
      touch("pointermove", 2, 560, 340);
      touch("pointerup", 1, 300, 300);
      touch("pointerup", 2, 560, 340);
      detach();
      return orbit;
    };
    expect(run(true)).toEqual(run(false));
    expect(run(true).pan).toEqual([0, 0, 0]);
  });

  it("off: every button turns the view alike, two fingers only pinch, and the browser keeps its menu", () => {
    const dragged = (button: number) => {
      const orbit = createOrbitCameraState(12, "it");
      attach(orbit, false);
      send("pointerdown", { x: 100, y: 100, button });
      send("pointermove", { x: 160, y: 130 });
      send("pointerup", { x: 160, y: 130, button });
      detach();
      return orbit;
    };
    expect(dragged(1)).toEqual(dragged(0));
    expect(dragged(2)).toEqual(dragged(0));
    const orbit = createOrbitCameraState(12, "it");
    attach(orbit, false);
    const before = angles(orbit);
    touch("pointerdown", 1, 300, 300);
    touch("pointerdown", 2, 500, 300);
    touch("pointermove", 1, 350, 340);
    touch("pointermove", 2, 550, 340);
    expect([orbit.pan, angles(orbit)]).toEqual([[0, 0, 0], before]);
    expect(send("contextmenu", { x: 1, y: 1, button: 2 }).defaultPrevented).toBe(false);
    expect(send("mousedown", { x: 1, y: 1, button: 1 }).defaultPrevented).toBe(false);
  });
});

describe("the option, on both embedding paths", () => {
  const scene = () => new Scene().addBody(earth).addBody(moon);
  let host: HTMLElement;
  const controls = (viewer = host) => controlsOf.get(viewer.querySelector('[data-testid="scene"]')!)!;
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
    mount: async (panning?: boolean) => {
      const handle = mount(host, scene(), panning === undefined ? {} : { panning });
      close = () => handle.unmount();
      await drawn(handle);
    },
    AstraeusScene: async (panning?: boolean) => {
      const root = createRoot(host);
      close = () => root.unmount();
      await act(async () => {
        root.render(createElement(AstraeusScene, { scene: scene(), ...(panning === undefined ? {} : { panning }) }));
        for (let i = 0; i < 5; i += 1) await Promise.resolve();
      });
    },
  };

  describe.each(["mount", "AstraeusScene"] as const)("%s", (path) => {
    it.each([
      [undefined, false],
      [false, false],
      [true, true],
    ])("panning %s reaches the scene as %s", async (given, shown) => {
      await paths[path](given);
      expect(controls().panning).toBe(shown);
    });

    it("a tap on the object in view eases a slid view back at the same distance, and leaves a centred one still", async () => {
      await paths[path](true);
      const pose = { focus: "earth", azimuthDeg: 10, elevationDeg: 5, distance: 12 };
      controls().viewReadout = pose;
      act(() => controls().onPickObject!("earth"));
      expect(controls().cameraRequest).toBeNull();
      controls().viewReadout = { ...pose, offsetEarthRadii: [3, 0, 0] };
      act(() => controls().onPickObject!("earth"));
      expect(controls().cameraRequest).toEqual({ kind: "follow", target: "earth" });
      act(() => controls().onPickObject!("moon"));
      expect(controls().cameraRequest).toEqual({ kind: "focus", target: "moon" });
    });
  });

  it("two viewers on a page keep their own", async () => {
    await paths.mount(true);
    const other = document.createElement("div");
    document.body.append(other);
    const second = mount(other, scene());
    await drawn(second);
    // The first viewer redraws on its 100 ms clock after the second has drawn (I-244).
    await act(() => new Promise((resolve) => setTimeout(resolve, 150)));
    expect([controls().panning, controls(other).panning]).toEqual([true, false]);
    act(() => second.unmount());
    other.remove();
  });
});
