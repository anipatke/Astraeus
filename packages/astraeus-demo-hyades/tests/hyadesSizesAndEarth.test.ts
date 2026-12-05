// @vitest-environment happy-dom
// O-103 T-473, owner 2026-12-04: "Add a live size slider (Recommended)" (rebuilt at O-104 T-480 on the engine's look settings: the sliders call `setLook`, the sets carry size weights) and
// "earth needs a label" with "a bright blue / green colour zoomed out" (an Earth marker, a display aid, not a star).
import { describe, expect, it, vi } from "vitest";
import { Scene, type FixedPointsInput } from "astraeus";
import snapshot from "../data/hyades-hr24.json";
import aldebaran from "../data/aldebaran.json";
import type { MemberRow } from "../src/catalogue";
import { membershipText } from "../src/experiences/hyades/membership";
import {
  ALDEBARAN_ID,
  EARTH_MARKER_ID,
  EARTH_MARKER_POINT_ID,
  EARTH_MARKER_SIZE_PX,
  MEMBERS_ID,
  buildHyadesScene,
  hyadesSets,
  type AldebaranRecord,
} from "../src/experiences/hyades/hyadesScene";
import { DEFAULT_POINT_SIZES, SIZE_RANGES, pointSizesOf, sizeBlock } from "../src/experiences/hyades/sizeControls";
import { sizeWeightFromG } from "../src/starMapping";
import type { StarPictures } from "../src/starGlowTextures";

const rows = snapshot.rows as unknown as MemberRow[];
const record = aldebaran as AldebaranRecord;
const PICTURES: StarPictures = { core: "data:,c", halo: "data:,h", spikes: "data:,s" };
const brightestG = Math.min(...rows.map((row) => row[7]));
const byId = (sets: FixedPointsInput[], id: string) => sets.find((set) => set.id === id)!;

/** The sets a scene hands `addFixedPoints`, captured at the public call. */
function setsOfScene(build: () => Scene): FixedPointsInput[] {
  const sets: FixedPointsInput[] = [];
  const add = Scene.prototype.addFixedPoints;
  const spy = vi.spyOn(Scene.prototype, "addFixedPoints").mockImplementation(function (this: Scene, input) {
    sets.push(input);
    return add.call(this, input);
  });
  try {
    build();
  } finally {
    spy.mockRestore();
  }
  return sets;
}

describe("the star size controls", () => {
  it("default to the engine's 6 and 1 px, within their slider ranges", () => {
    expect(DEFAULT_POINT_SIZES).toEqual({ pointMaxPx: 6, pointMinPx: 1 });
    for (const key of ["pointMaxPx", "pointMinPx"] as const) {
      expect(DEFAULT_POINT_SIZES[key]).toBeGreaterThanOrEqual(SIZE_RANGES[key].low);
      expect(DEFAULT_POINT_SIZES[key]).toBeLessThanOrEqual(SIZE_RANGES[key].high);
    }
  });

  it("are weights, not pixels: every star set follows the engine's look settings, the glow keeping Star Explorer's ratios through sizeScale", () => {
    const sets = setsOfScene(() => buildHyadesScene({ rows }, record, { pictures: PICTURES }));
    const base = byId(sets, MEMBERS_ID);
    rows.forEach((row, k) => expect(base.sizeWeights![k]).toBeCloseTo(sizeWeightFromG(row[7]), 6));
    expect(base.sizesPx).toBeUndefined();
    expect(byId(sets, ALDEBARAN_ID).sizeWeights).toHaveLength(1);
    expect(byId(sets, `${MEMBERS_ID}-rich-halo`).sizeScale).toBe(5);
    expect(byId(sets, `${MEMBERS_ID}-rich-spikes`).sizeScale).toBe(5 * 1.8);
    expect(Math.max(...byId(sets, `${MEMBERS_ID}-rich-core`).sizeWeights!)).toBeCloseTo(sizeWeightFromG(brightestG), 6);
  });

  it("are the engine's lookSliders part: the two sizes in this demo's words and ranges, then the brightness in its own", () => {
    const block = sizeBlock as unknown as {
      kind: string;
      data: { sliders: { name: string; label: string; min: number; max: number; step: number }[] };
    };
    expect(block.kind).toBe("lookSliders");
    expect(block.data.sliders.map(({ name, label, min, max, step }) => [name, label, min, max, step])).toEqual([
      ["pointMaxPx", "Brightest star size", 4, 16, 0.25],
      ["pointMinPx", "Faintest star size", 0.5, 4, 0.25],
      ["pointBrightness", "Star brightness", 0, 2, 0.05],
    ]);
  });
});

describe("a Main/All toggle press", () => {
  it("keeps the sliders' sizes: the looks in force are carried to the rebuilt scene, whose sliders show them", () => {
    const now = { skyVisible: false, pointMaxPx: 9.5, pointMinPx: 2.25 };
    const carried = pointSizesOf(now);
    expect(carried).toEqual({ pointMaxPx: 9.5, pointMinPx: 2.25 });
    expect(pointSizesOf(undefined)).toBeUndefined();
    const next = buildHyadesScene({ rows }, record, { membership: "all", pointSizes: carried, pictures: PICTURES });
    expect([next.look.pointMaxPx, next.look.pointMinPx]).toEqual([9.5, 2.25]);
    expect(next.look.skyVisible).toBe(false);
    expect(buildHyadesScene({ rows }, record, { pictures: PICTURES }).look.pointMaxPx).toBe(6);
  });
});

describe("a Main/All toggle press and the brightness slider", () => {
  it("carries the brightness with the sizes, so the rebuilt scene keeps it", () => {
    const carried = pointSizesOf({ pointMaxPx: 9.5, pointMinPx: 2.25, pointBrightness: 1.4 });
    expect(carried).toEqual({ pointMaxPx: 9.5, pointMinPx: 2.25, pointBrightness: 1.4 });
    const next = buildHyadesScene({ rows }, record, { membership: "all", pointSizes: carried, pictures: PICTURES });
    expect(next.look.pointBrightness).toBe(1.4);
    expect(buildHyadesScene({ rows }, record, { pictures: PICTURES }).look.pointBrightness).toBe(1);
  });
});

describe("the Earth marker", () => {
  it('one bright blue-green point at the Sun labelled "Sun", an unlisted display aid outside the stars', () => {
    const sets = setsOfScene(() => buildHyadesScene({ rows }, record, { earthMarker: true, pictures: PICTURES }));
    const marker = byId(sets, EARTH_MARKER_ID);
    expect([...marker.positionsKm]).toEqual([0, 0, 0]);
    expect([...marker.colors].map((c) => Math.round(c * 255))).toEqual([0x3e, 0xe6, 0xc8]);
    expect([...marker.sizesPx!]).toEqual([EARTH_MARKER_SIZE_PX]); // not from the star mapping: the size controls leave it alone
    expect(EARTH_MARKER_SIZE_PX).toBeGreaterThan(DEFAULT_POINT_SIZES.pointMinPx);
    expect(marker.listed).toBe(false);
    expect(marker.selectable).toEqual([
      expect.objectContaining({ id: EARTH_MARKER_POINT_ID, label: "Sun", showLabel: true }),
    ]);
    expect(marker.provenance.sourceType).toBe("illustrative");
    expect(marker.picture).toBeUndefined();
    expect(marker.blending).toBeUndefined();
    // Not a star: the members' sets and C's subset are the same with or without it.
    const without = hyadesSets({ rows }, record, () => PICTURES, membershipText(rows, "all"));
    const count = (set: FixedPointsInput) => [set.id, set.sizeWeights!.length];
    expect(sets.filter((set) => set.id !== EARTH_MARKER_ID).map(count)).toEqual(without.map(count));
  });

  it("is off unless asked (T-472's scene unchanged)", () => {
    const ids = (options: Parameters<typeof buildHyadesScene>[2]) =>
      setsOfScene(() => buildHyadesScene({ rows }, record, { pictures: PICTURES, ...options })).map((set) => set.id);
    expect(ids({})).not.toContain(EARTH_MARKER_ID);
    expect(ids({ earthMarker: true })).toContain(EARTH_MARKER_ID);
    expect(() => buildHyadesScene({ rows }, record, { earthMarker: true, pictures: PICTURES }).check()).not.toThrow();
  });
});
