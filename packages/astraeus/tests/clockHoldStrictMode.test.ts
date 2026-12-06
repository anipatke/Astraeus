// @vitest-environment happy-dom
// I-224: time does not move before the viewer's first drawn frame under React StrictMode either. StrictMode runs the scene's layout effect, cleans it up and runs it again
// after the viewer has let its opening hold go; the scene must still hold the clock until its frame state has drawn a frame. As in firstDraw.test.ts, the real App hands the
// real AstraeusScene a frame state and only the WebGL canvas is stubbed; the drawn frame is the renderer's own `frameDrawn`.
import { act, createElement, StrictMode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";

const canvas = vi.hoisted(() => ({ states: [] as { current: import("../src/app/sceneFrame").FrameState }[] }));
vi.mock("@react-three/fiber", async (orig) => ({
  ...(await orig<typeof import("@react-three/fiber")>()),
  Canvas: ({ children }: { children: { props?: { frameState?: (typeof canvas.states)[number] } }[] }) => {
    for (const child of children) if (child.props?.frameState) canvas.states.push(child.props.frameState);
    return null;
  },
}));
vi.mock("../src/assets/sky", async (orig) => ({
  ...(await orig<typeof import("../src/assets/sky")>()),
  loadStarCatalogue: vi.fn().mockResolvedValue(null),
}));

import { AstraeusScene as HostScene } from "../src/api/AstraeusScene";
import type { ViewerHandle } from "../src/api/viewerHandle";
import { frameDrawn } from "../src/app/sceneFrame";
import { Scene, earth } from "astraeus";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const START = Date.parse("2026-01-01T00:00:00Z");
const scene = () =>
  new Scene()
    .addBody(earth)
    .setTimeline({ start: START, end: START + 6 * 3_600_000, rates: [60, 600, 3600], rate: 600 })
    .setTime("2026-01-01T00:00:00Z");

let root: Root | undefined;
afterEach(() => {
  if (root) act(() => root!.unmount());
  root = undefined;
  canvas.states.length = 0;
  document.body.innerHTML = "";
});

const pause = (ms: number) => act(async () => void (await new Promise((done) => setTimeout(done, ms))));

describe("the clock before the first drawn frame, under StrictMode", () => {
  it("stays at the opening time through the replayed effects until the scene draws its first frame, then plays", async () => {
    const host = document.createElement("div");
    document.body.append(host);
    let handle: ViewerHandle | undefined;
    root = createRoot(host);
    await act(async () => {
      root!.render(
        createElement(
          StrictMode,
          null,
          createElement(HostScene, { scene: scene(), onReady: (h: ViewerHandle) => (handle = h) }),
        ),
      );
    });
    for (let tries = 0; tries < 100 && (handle === undefined || canvas.states.length === 0); tries += 1)
      await pause(10);
    expect(handle, "the viewer never became ready").toBeDefined();
    expect(handle!.playing, "it opens playing").toBe(true);
    const opened = handle!.timeUtcMs!;
    // Within a second of scene time: the opening hold is taken a fraction of a millisecond of real time after the clock opens playing.
    expect(opened - START, "it opens at the opening time").toBeLessThan(1000);
    await pause(300); // 300 ms real at rate 600 would be 3 minutes of scene time
    expect(handle!.timeUtcMs, "no time passes before the first frame is drawn").toBe(opened);
    frameDrawn(canvas.states[canvas.states.length - 1]!.current);
    await pause(100);
    expect(handle!.timeUtcMs, "after the first drawn frame it plays on from the opening time").toBeGreaterThan(opened);
  });
});
