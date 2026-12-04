// O-104 T-478: twinkle (`flicker`) that idles. A still scene with a twinkling fixed-point set draws at the capped twinkle rate, not every frame; a moving scene
// still draws every frame; no flicker or reduced motion lets the draw rule stop. Measured through the frame stages and the draw rule (`decideDraw`), on a made-up set (ARCH-03).
import { afterEach, describe, expect, it, vi } from "vitest";
import { Scene, type FixedPointsInput } from "../src/api";
import { earth, sun } from "../src/api/bodies";
import { definitionOf } from "../src/api/definitionOf";
import { TWINKLE_STEPS_PER_SECOND, type FixedPointsView } from "../src/app/FixedPointsView";
import {
  decideDraw,
  IDLE_GRACE_FRAMES,
  placeFixedPoints,
  shouldDrawFrame,
  type FrameContext,
} from "../src/app/sceneFrame";
import { makeContext } from "./helpers/frameContext";

const FPS = 60;

const provenance = {
  sourceType: "illustrative",
  sources: ["Made up"],
  accuracy: "None claimed.",
  notes: "Fixture.",
} as const;

const set = (over: Partial<FixedPointsInput> = {}): FixedPointsInput => ({
  id: "twinkle",
  label: "Twinkle",
  plane: "EQJ",
  positionsKm: [1e14, 0, 0, 0, 1e14, 0],
  colors: [1, 1, 1, 1, 1, 1],
  sizesPx: [3, 3],
  provenance,
  ...over,
});

async function contextWith(input: FixedPointsInput): Promise<FrameContext> {
  const definition = definitionOf(new Scene().addBody(sun).addBody(earth).addFixedPoints(input));
  await definition.prepare?.();
  const views: FixedPointsView[] = (definition.fixedPoints ?? []).map((make) => make());
  const { ctx } = makeContext();
  for (const view of views) view.sync([0, 0, 0], ctx.controls.policy);
  return { ...ctx, delta: 1 / FPS, fixedPoints: views };
}

/** Frames drawn per second over `seconds` of a 60 Hz frame loop, after the first frames have settled; `each` runs before every frame. */
function drawnPerSecond(ctx: FrameContext, seconds: number, each: () => void = () => undefined): number {
  const frame = (): boolean => {
    each();
    placeFixedPoints(ctx);
    return decideDraw(ctx, ctx.runtime.clock.now());
  };
  for (let i = 0; i < 2 * FPS; i += 1) frame();
  let drawn = 0;
  for (let i = 0; i < seconds * FPS; i += 1) if (frame()) drawn += 1;
  return drawn / seconds;
}

afterEach(() => vi.unstubAllGlobals());

describe("twinkle that idles (O-104 Success Condition 4)", () => {
  it("the draw rule draws a stepped frame without restarting the idle grace", () => {
    const quiet = { clockPlaying: false, timeChanged: false, cameraMoving: false, inputChanged: false };
    expect(shouldDrawFrame({ ...quiet, quietFrames: 999, stepped: true })).toBe(true);
    expect(shouldDrawFrame({ ...quiet, quietFrames: IDLE_GRACE_FRAMES, stepped: false })).toBe(false);
  });

  it("a still scene with flicker draws at the twinkle rate, not every frame", async () => {
    const ctx = await contextWith(set({ flicker: { amountFraction: 0.3, periodSeconds: 3 } }));
    const rate = drawnPerSecond(ctx, 10);
    console.info(`still scene with flicker: ${rate} frames drawn per second at a ${FPS} Hz frame loop`);
    expect(rate).toBeGreaterThanOrEqual(TWINKLE_STEPS_PER_SECOND - 1);
    expect(rate).toBeLessThanOrEqual(TWINKLE_STEPS_PER_SECOND + 1);
    expect(rate).toBeLessThan(FPS / 2);
  });

  it("a moving camera still draws every frame, twinkle or not", async () => {
    const ctx = await contextWith(set({ flicker: { amountFraction: 0.3, periodSeconds: 3 } }));
    expect(drawnPerSecond(ctx, 2, () => (ctx.camera.position.x += 1))).toBe(FPS);
  });

  it("without flicker, or under reduced motion, a still scene stops drawing", async () => {
    expect(drawnPerSecond(await contextWith(set()), 5)).toBe(0);
    vi.stubGlobal("matchMedia", (query: string) => ({ matches: query.includes("reduce") }));
    expect(drawnPerSecond(await contextWith(set({ flicker: { amountFraction: 0.3, periodSeconds: 3 } })), 5)).toBe(0);
  });
});
