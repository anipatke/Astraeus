// @vitest-environment happy-dom
// O-107 T-494 (clusters entry 3): a viewer whose sky is hidden never asks for the star file, through `mount` and through `<AstraeusScene>`; showing the sky later asks once (the sky card's count is checked in appScreenDom.test.ts).
// The real App and viewer run (only the WebGL canvas is stubbed, as in firstDraw.test.ts); the star file's bytes reader is counted, so any caller that fetches it is seen.
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const canvas = vi.hoisted(() => ({ drawn: 0 }));
vi.mock("@react-three/fiber", async (orig) => ({
  ...(await orig<typeof import("@react-three/fiber")>()),
  Canvas: () => {
    canvas.drawn += 1;
    return null;
  },
}));
const reads = vi.hoisted(() => ({ star: 0 }));
const STAR_FILE = JSON.stringify({
  stars: [
    [101.29, -16.72, -1.46, 0, 100],
    [37.95, 89.26, 1.98, 0.6, 200],
    [279.23, 38.78, 0.03, 0, 300],
  ],
});
vi.mock("../src/core/readBytes", async (orig) => {
  const actual = await orig<typeof import("../src/core/readBytes")>();
  return {
    ...actual,
    fetchBytesOf: (url: string) => {
      if (!url.includes("hyg-v42-naked-eye")) return actual.fetchBytesOf(url);
      reads.star += 1;
      return Promise.resolve(new TextEncoder().encode(STAR_FILE));
    },
  };
});

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

type Api = typeof import("astraeus");
let api: Api;
let mountViewer: typeof import("../src/api/mount").mount;
let HostScene: typeof import("../src/api/AstraeusScene").AstraeusScene;
let root: Root | undefined;
let host: HTMLElement;
beforeEach(async () => {
  vi.resetModules(); // the star list is remembered per module load: each case starts without it
  reads.star = 0;
  canvas.drawn = 0;
  api = await import("astraeus");
  mountViewer = (await import("../src/api/mount")).mount;
  HostScene = (await import("../src/api/AstraeusScene")).AstraeusScene;
  host = document.createElement("div");
  document.body.append(host);
});
afterEach(() => {
  if (root) act(() => root!.unmount());
  root = undefined;
  document.body.innerHTML = "";
});

async function settle(): Promise<void> {
  for (let tries = 0; tries < 20; tries += 1)
    await act(async () => {
      await new Promise((done) => setTimeout(done, 10));
    });
}
const sceneWith = (skyVisible: boolean) => new api.Scene().addBody(api.earth).setLook({ skyVisible });

describe("the star file and a hidden sky", () => {
  it("through mount: no request while the sky is hidden; showing it asks once", async () => {
    const viewer = mountViewer(host, sceneWith(false));
    await settle();
    await viewer.ready;
    expect(reads.star, "a hidden sky asked for the star file").toBe(0);
    await act(async () => viewer.setLook({ skyVisible: true }));
    await settle();
    expect(reads.star).toBe(1);
    expect(reads.star).toBe(1);
    act(() => viewer.unmount());
  });

  it("through mount: a sky shown at open asks once", async () => {
    const viewer = mountViewer(host, sceneWith(true));
    await settle();
    await viewer.ready;
    expect(reads.star).toBe(1);
    act(() => viewer.unmount());
  });

  it("through <AstraeusScene>: a hidden sky asks for nothing", async () => {
    root = createRoot(host);
    await act(async () => {
      root!.render(createElement(HostScene, { scene: sceneWith(false) }));
    });
    await settle();
    expect(canvas.drawn).toBeGreaterThan(0);
    expect(reads.star, "a hidden sky asked for the star file").toBe(0);
  });

  it("a hidden sky with a figure that names a star still loads the stars for the figure (once)", async () => {
    const scene = sceneWith(false).addSkyFigures([
      { id: "pair", label: "Pair", segments: [[{ star: 100 }, { star: 200 }]] },
    ]);
    const viewer = mountViewer(host, scene);
    await settle();
    await viewer.ready;
    expect(reads.star).toBe(1);
    act(() => viewer.unmount());
  });
});
