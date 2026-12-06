// @vitest-environment happy-dom
// T-505 repair: the pictures of the bodies drawn as discs on the opening frame hold up the first draw, as when they suspended the whole scene in 0.14.4.
// The chain is the scene's own: the first frame's marker rule latches the discs (`useBodyRefs`), the latched body's surface asks for its picture and
// draws flat while it loads (`BodyMesh`'s `Loading`, counted through `PictureLoads`), and the frame neither draws nor tells `onFirstDraw` until none is left.
import { act, createElement, type ReactElement } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";

const picture = vi.hoisted(() => {
  const state = { landed: false, land: () => {} };
  const promise = new Promise<void>((resolve) => {
    state.land = () => {
      state.landed = true;
      resolve();
    };
  });
  return { state, promise };
});
vi.mock("../src/app/useBodyTexture", () => ({
  useBodyTexture: () => {
    if (!picture.state.landed) throw picture.promise;
    return null;
  },
}));

import { BodyMesh, PictureLoads } from "../src/app/BodyMesh";
import { useBodyRefs } from "../src/app/sceneContentsHooks";
import { createFrameState, runFrame } from "../src/app/sceneFrame";
import { makeContext } from "./helpers/frameContext";
import type { BodyId } from "../src/core/body";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => vi.unstubAllGlobals());

describe("the opening discs' pictures", () => {
  it("hold up the first draw and onFirstDraw until they land", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {}); // react-dom does not know the three.js tags
    const frames: FrameRequestCallback[] = [];
    vi.stubGlobal("requestAnimationFrame", (fn: FrameRequestCallback) => frames.push(fn));
    const flushFrames = () => frames.splice(0).forEach((fn) => fn(0));
    const { ctx } = makeContext();
    const told = vi.fn();
    const state = { current: createFrameState(ctx.controls.policy.id, told) };
    const asked: string[] = [];
    let onDisc: ((id: BodyId) => void) | undefined;
    // As SceneContents: a body's surface is handed its picture only once the body has been drawn as a disc.
    const Scene = () => {
      const { bodyRefs, discs } = useBodyRefs(ctx.runtime, state);
      onDisc = bodyRefs.onDisc;
      return createElement(
        PictureLoads.Provider,
        { value: state },
        ...ctx.runtime.bodies.map((id) => {
          if (discs.has(id)) asked.push(id);
          return createElement(BodyMesh, {
            key: id,
            radius: 1,
            material: { color: "#888888", roughness: 1, metalness: 0 },
            layer: 1,
            ...(discs.has(id) ? { textureUrl: `${id}.jpg` } : {}),
          });
        }),
      );
    };
    const root = createRoot(document.createElement("div"));
    act(() => root.render(createElement(Scene) as ReactElement));
    expect(state.current.picturesLoading).toBe(0);

    // Earth and the Moon are discs on the opening frame (their non-disc case is in pictureOnDisc.test.ts).
    const frame = { ...ctx, state: state.current, bodyRefs: { ...ctx.bodyRefs, onDisc: (id: BodyId) => onDisc!(id) } };
    act(() => runFrame(frame));
    expect(new Set(asked)).toEqual(new Set(["earth", "moon"]));
    expect(state.current.picturesLoading, "each surface draws flat while its picture loads").toBe(2);
    expect(state.current.drawThisFrame, "nothing is drawn before the opening pictures land").toBe(false);
    flushFrames();
    flushFrames();
    expect(told, "the first draw waits for the opening picture").not.toHaveBeenCalled();
    runFrame(frame);
    expect(state.current.drawThisFrame).toBe(false);

    const wakes = state.current.wakes;
    await act(async () => {
      picture.state.land();
      await picture.promise;
    });
    expect(state.current.picturesLoading).toBe(0);
    expect(state.current.wakes, "the landed picture wakes a draw").toBeGreaterThan(wakes);
    flushFrames();
    expect(told).toHaveBeenCalledTimes(1);
    runFrame(frame);
    expect(state.current.drawThisFrame).toBe(true);
    act(() => root.unmount());
  });
});
