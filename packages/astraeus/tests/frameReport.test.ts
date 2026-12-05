// O-106 T-489: the frame report's counter (one counter shared with the Developer drawer, STYLE-07) and its frame stage (CODE-02). Node only: nothing is drawn.
import { describe, expect, it } from "vitest";
import { FrameStats, holdFrameStats } from "../src/app/frameStats";
import { countDrawnFrame } from "../src/app/sceneFrame";

const ticks = (stats: FrameStats, durations: readonly number[]): void => {
  let now = 0;
  stats.tick(now);
  for (const d of durations) {
    now += d;
    stats.tick(now);
  }
};

describe("FrameStats.report", () => {
  it("reads frames per second and mean frame time over the last second, and counts drawn and skipped frames since the previous report", () => {
    const stats = new FrameStats();
    ticks(stats, [20, 20, 20, 40]);
    [true, true, false].forEach((drawn) => stats.countDraw(drawn));
    expect(stats.report()).toEqual({ fps: 4000 / 100, frameMs: 25, drawnFrames: 2, skippedFrames: 1 });
    expect(stats.report()).toMatchObject({ drawnFrames: 0, skippedFrames: 0 });
  });

  it("agrees with the drawer's snapshot on frames per second", () => {
    const stats = new FrameStats();
    ticks(stats, Array(30).fill(16.7) as number[]);
    expect(stats.report().fps).toBe(stats.snapshot().fps);
  });

  it("reads zero before two frames", () => {
    expect(new FrameStats().report()).toEqual({ fps: 0, frameMs: 0, drawnFrames: 0, skippedFrames: 0 });
  });
});

describe("holdFrameStats", () => {
  it("shares one counter between holders, and removes it when the last one releases", () => {
    const slot = { frameStats: null as FrameStats | null };
    const first = holdFrameStats(slot);
    const second = holdFrameStats(slot);
    expect(second.stats).toBe(first.stats);
    expect(slot.frameStats).toBe(first.stats);
    first.release();
    first.release(); // a second release of the same hold changes nothing
    expect(slot.frameStats).toBe(second.stats);
    second.release();
    expect(slot.frameStats).toBeNull();
  });
});

describe("countDrawnFrame (frame stage)", () => {
  it("does no work with no counter held, and counts the frame's draw decision while one is", () => {
    const stats = new FrameStats();
    const state = { drawThisFrame: false };
    countDrawnFrame({ controls: { frameStats: null }, state } as never);
    const held = { controls: { frameStats: stats }, state } as never;
    countDrawnFrame(held);
    state.drawThisFrame = true;
    countDrawnFrame(held);
    countDrawnFrame(held);
    expect(stats.report()).toMatchObject({ drawnFrames: 2, skippedFrames: 1 });
  });
});
