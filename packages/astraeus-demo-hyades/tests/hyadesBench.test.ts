// O-103 T-474: the benchmark's cells, its one camera path and its numbers.
import { describe, expect, it } from "vitest";
import type { FixedPointsInput, OrbitPose } from "astraeus";
import snapshot from "../data/hyades-hr24.json";
import type { MemberRow } from "../src/catalogue";
import {
  BENCH_CELLS,
  CEILING_RICH,
  EARTH_HOLD_MS,
  MEASURED_MS,
  ORBIT_MS,
  POSE_MS,
  benchCameraAt,
  buildStressScene,
  cellStars,
  cellsFromSearch,
  poseFromSearch,
  quantile,
  resultsText,
  stressSets,
  summarise,
  type BenchCell,
  type FrameSample,
} from "../src/bench";
import { FLY_TARGETS, MEMBERS_ID } from "../src/experiences/hyades/hyadesScene";
import type { StarPictures } from "../src/starGlowTextures";
import { DEFAULT_SIZES, sizePxFromG } from "../src/starMapping";
import { makeSyntheticStressSet } from "../src/stress";

const rows = snapshot.rows as unknown as MemberRow[];
const PICTURES: StarPictures = {
  core: "data:image/png;base64,core",
  halo: "data:image/png;base64,halo",
  spikes: "data:image/png;base64,spikes",
};
const cell = (id: string): BenchCell => BENCH_CELLS.find((each) => each.id === id)!;
const byId = (sets: FixedPointsInput[], id: string) => sets.find((set) => set.id === id)!;

describe("the camera path", () => {
  it("is a pure function of time: the Earth view, then one turn round the core at the Fly to core pose", () => {
    const times = Array.from({ length: 200 }, (_, k) => (k * (MEASURED_MS + 500)) / 199 - 250);
    expect(times.map(benchCameraAt)).toEqual(times.map(benchCameraAt));
    expect(benchCameraAt(-1)).toEqual(FLY_TARGETS.earth);
    expect(benchCameraAt(EARTH_HOLD_MS - 1)).toEqual(FLY_TARGETS.earth);
    const core = FLY_TARGETS.core as OrbitPose;
    expect(core.focus).toBe(MEMBERS_ID);
    const azimuth = (ms: number) => (benchCameraAt(ms) as OrbitPose).azimuthDeg;
    expect([0, 0.25, 0.5, 0.75, 1].map((turn) => azimuth(EARTH_HOLD_MS + turn * ORBIT_MS))).toEqual([
      0, 90, 180, 270, 0,
    ]);
    for (const ms of times.filter((t) => t >= EARTH_HOLD_MS))
      expect(benchCameraAt(ms)).toMatchObject({
        focus: core.focus,
        elevationDeg: core.elevationDeg,
        distance: core.distance,
      });
    expect(benchCameraAt(POSE_MS.mid)).toEqual({ ...core, azimuthDeg: 180 });
    expect(benchCameraAt(POSE_MS.earth)).toEqual(FLY_TARGETS.earth);
  });
});

describe("the cells", () => {
  it("are every variant at 1k, 2k and 5k, the real main and all, then the 10k stretch last", () => {
    expect(BENCH_CELLS.map((each) => each.id)).toEqual([
      ...["1k", "2k", "5k"].flatMap((count) => ["A", "B", "C0", "Cmax"].map((variant) => `${variant}-${count}`)),
      ...["main", "all"].flatMap((members) => ["A", "B", "C"].map((variant) => `${variant}-${members}`)),
      "A-10k",
      "B-10k",
      "C0-10k",
      "Cmax-10k",
    ]);
    expect(BENCH_CELLS.filter((each) => each.stretch).map((each) => each.id)).toEqual([
      "A-10k",
      "B-10k",
      "C0-10k",
      "Cmax-10k",
    ]);
  });

  it("takes a subset by id or column from the address, and refuses an unknown name", () => {
    expect(cellsFromSearch("?bench=1")).toEqual(BENCH_CELLS);
    expect(cellsFromSearch("?cells=B-main,1k").map((each) => each.id)).toEqual([
      "A-1k",
      "B-1k",
      "C0-1k",
      "Cmax-1k",
      "B-main",
    ]);
    expect(() => cellsFromSearch("?cells=A-3k")).toThrow(/unknown bench cell "A-3k"/);
    expect([poseFromSearch("?pose=earth"), poseFromSearch("?pose=mid"), poseFromSearch("?pose=x")]).toEqual([
      "earth",
      "mid",
      undefined,
    ]);
  });

  it.each([1000, 2000, 5000, 10000])(
    "at %i draw the same seeded points in the same volume at the same sizes in every variant; only the glow differs",
    (count) => {
      const tag = `${count / 1000}k`;
      const points = makeSyntheticStressSet(count);
      // Sizes compared at float32, the precision the layer draws with (the dot mapping stores float32, the glow's core float64).
      const sizes = Array.from(points.gMag, (g) => Math.fround(sizePxFromG(g, DEFAULT_SIZES)));
      const a = stressSets(cell(`A-${tag}`), PICTURES);
      const b = stressSets(cell(`B-${tag}`), PICTURES);
      const off = stressSets(cell(`C0-${tag}`), PICTURES);
      const max = stressSets(cell(`Cmax-${tag}`), PICTURES);
      // A, C off and C at ceiling: the members' set is the plain dots; B: the core set carries the members' id.
      for (const base of [a, b, off, max].map((sets) => byId(sets, MEMBERS_ID))) {
        expect(Array.from(base.positionsKm)).toEqual(Array.from(points.positionsKm));
        expect(Array.from(base.sizesPx!, Math.fround)).toEqual(sizes);
      }
      expect(off).toEqual(a);
      expect(byId(max, `${MEMBERS_ID}-rich-core`).sizesPx).toHaveLength(CEILING_RICH[count]!);
      expect(byId(b, `${MEMBERS_ID}-halo`).sizesPx).toHaveLength(count);
      expect(cellStars(cell(`Cmax-${tag}`), rows)).toEqual({ stars: count, rich: CEILING_RICH[count] });
      expect(cellStars(cell(`C0-${tag}`), rows)).toEqual({ stars: count, rich: 0 });
    },
  );

  it("builds stress scenes that pass scene.check", () => {
    for (const id of ["A-1k", "B-1k", "C0-1k", "Cmax-1k"])
      expect(() => buildStressScene(cell(id), PICTURES).check()).not.toThrow();
  });

  it("counts the real members and C's curated subset (G <= 6, at most 5%)", () => {
    expect(cellStars(cell("C-main"), rows)).toEqual({ stars: 459, rich: 22 });
    expect(cellStars(cell("C-all"), rows)).toEqual({ stars: 927, rich: 42 });
    expect(cellStars(cell("B-all"), rows)).toEqual({ stars: 927, rich: 927 });
    expect(cellStars(cell("A-main"), rows)).toEqual({ stars: 459, rich: 0 });
  });
});

describe("the numbers", () => {
  it("drops warm-up frames and reports the median and p95 overall and for the orbit", () => {
    const samples: FrameSample[] = [
      { atMs: -100, frameMs: 500, draws: 99 }, // warm-up: dropped
      ...Array.from({ length: 20 }, (_, k) => ({ atMs: k * 100, frameMs: 10, draws: 3 })),
      ...Array.from({ length: 20 }, (_, k) => ({ atMs: EARTH_HOLD_MS + k * 100, frameMs: 20 + k, draws: 7 })),
    ];
    const result = summarise(cell("A-1k"), { stars: 1000, rich: 0 }, samples, 4);
    expect(result).toMatchObject({ frames: 40, medianMs: 10, p95Ms: 37, orbitMedianMs: 29, orbitP95Ms: 38, labels: 4 });
    expect(result.drawCalls).toBe(3);
    expect(quantile([], 0.5)).toBeNaN();
  });

  it("writes tab-separated text with the device first and a row per cell, a skipped cell named", () => {
    const device = {
      userAgent: "UA",
      gpu: "GPU",
      canvasCss: "390x844",
      canvasPixels: "780x1688",
      pixelRatio: 2,
      devicePixelRatio: 3,
      reducedMotion: false,
      startedAt: "2026-12-04T00:00:00Z",
    };
    const measured = summarise(cell("A-1k"), { stars: 1000, rich: 0 }, [{ atMs: 0, frameMs: 16.66, draws: 2 }], 0);
    const skipped = { ...summarise(cell("B-10k"), { stars: 10000, rich: 10000 }, [], 0), note: "not run (stopped)" };
    const lines = resultsText(device, [measured, skipped]).split("\n");
    expect(lines.slice(1, 4)).toEqual([
      "browser: UA",
      "gpu: GPU",
      "canvas: 390x844 CSS px, 780x1688 device px, pixel ratio 2 (devicePixelRatio 3, capped at 2)",
    ]);
    expect(lines.at(-2)).toBe("A-1k\tA\tstress 1000\t1000\t0\t1\t16.7\t16.7\t\t\t2\t0\t");
    expect(lines.at(-1)).toBe("B-10k\tB\tstress 10000 (stretch)\t10000\t10000\t\t\t\t\t\t\t\tnot run (stopped)");
  });
});
