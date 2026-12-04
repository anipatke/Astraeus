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
import {
  DEFAULT_POINT_SIZES,
  SIZE_RANGES,
  fillSizeControls,
  onSizeChange,
  pointSizesOf,
  sizeBlock,
} from "../src/experiences/hyades/sizeControls";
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

  it("are two 44 px sliders showing their values; a move hands over both sizes at once", () => {
    const element = document.createElement("div");
    const apply = vi.fn();
    const empty = fillSizeControls(element, { pointMaxPx: 9, pointMinPx: 2 }, apply);
    const [bright, faint] = [...element.querySelectorAll<HTMLInputElement>('input[type="range"]')];
    expect([bright!.min, bright!.max, bright!.value, faint!.min, faint!.max, faint!.value]).toEqual([
      "4",
      "16",
      "9",
      "0.5",
      "4",
      "2",
    ]);
    expect(element.textContent).toContain("Brightest star size");
    expect(element.textContent).toContain("Faintest star size");
    expect([...element.querySelectorAll("output")].map((o) => o.textContent)).toEqual(["9 px", "2 px"]);
    expect(element.querySelector("style")!.textContent).toContain("min-height: var(--astraeus-hit, 44px)");
    bright!.value = "12";
    bright!.dispatchEvent(new Event("input"));
    expect(element.querySelector("output")!.textContent).toBe("12 px");
    expect(apply).toHaveBeenLastCalledWith({ pointMaxPx: 12, pointMinPx: 2 });
    empty();
    expect(element.children).toHaveLength(0);
  });

  it("fill the viewer's block once ready, at the looks in force, and set both looks live (the rest of the look kept)", async () => {
    const element = document.createElement("div");
    let ready!: () => void;
    const look = { skyVisible: false, pointMaxPx: 8, pointMinPx: 2 };
    const handle = {
      look,
      ready: new Promise<void>((r) => (ready = r)),
      part: vi.fn(() => ({ element })),
      setLook: vi.fn(),
    };
    onSizeChange(handle as never);
    expect(handle.part).not.toHaveBeenCalled();
    ready();
    await handle.ready;
    await Promise.resolve();
    expect(handle.part).toHaveBeenCalledWith(sizeBlock);
    const [bright, faint] = [...element.querySelectorAll<HTMLInputElement>("input")];
    expect([bright!.value, faint!.value]).toEqual(["8", "2"]);
    bright!.value = "7";
    bright!.dispatchEvent(new Event("input"));
    expect(handle.setLook).toHaveBeenCalledWith({ skyVisible: false, pointMaxPx: 7, pointMinPx: 2 });
  });
});

describe("a Main/All toggle press", () => {
  it("keeps the sliders' sizes: the looks in force are carried to the rebuilt scene, whose sliders show them", async () => {
    const now = { skyVisible: false, pointMaxPx: 9.5, pointMinPx: 2.25 };
    const carried = pointSizesOf(now);
    expect(carried).toEqual({ pointMaxPx: 9.5, pointMinPx: 2.25 });
    expect(pointSizesOf(undefined)).toBeUndefined();
    const next = buildHyadesScene({ rows }, record, { membership: "all", pointSizes: carried, pictures: PICTURES });
    expect([next.look.pointMaxPx, next.look.pointMinPx]).toEqual([9.5, 2.25]);
    expect(next.look.skyVisible).toBe(false);
    expect(buildHyadesScene({ rows }, record, { pictures: PICTURES }).look.pointMaxPx).toBe(6);
    const element = document.createElement("div");
    const handle = { look: next.look, ready: Promise.resolve(), part: () => ({ element }), setLook: vi.fn() };
    onSizeChange(handle as never);
    await handle.ready;
    await Promise.resolve();
    expect([...element.querySelectorAll<HTMLInputElement>("input")].map((i) => i.value)).toEqual(["9.5", "2.25"]);
  });
});

describe("the Earth marker", () => {
  it('one bright blue-green point at Earth labelled "Earth", an unlisted display aid outside the stars', () => {
    const sets = setsOfScene(() => buildHyadesScene({ rows }, record, { earthMarker: true, pictures: PICTURES }));
    const marker = byId(sets, EARTH_MARKER_ID);
    expect([...marker.positionsKm]).toEqual([0, 0, 0]);
    expect([...marker.colors].map((c) => Math.round(c * 255))).toEqual([0x3e, 0xe6, 0xc8]);
    expect([...marker.sizesPx!]).toEqual([EARTH_MARKER_SIZE_PX]); // not from the star mapping: the size controls leave it alone
    expect(EARTH_MARKER_SIZE_PX).toBeGreaterThan(DEFAULT_POINT_SIZES.pointMinPx);
    expect(marker.listed).toBe(false);
    expect(marker.selectable).toEqual([
      expect.objectContaining({ id: EARTH_MARKER_POINT_ID, label: "Earth", showLabel: true }),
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
