// @vitest-environment happy-dom
// O-103 T-473, owner 2026-12-04: "Add a live size slider (Recommended)" (the ends of the shared size scale, for A, B and C alike) and "earth needs a label" with "a bright blue /
// green colour zoomed out" (an Earth marker, a display aid, not a star).
import { describe, expect, it, vi } from "vitest";
import { Scene, type CameraPose, type FixedPointsInput } from "astraeus";
import snapshot from "../data/hyades-hr24.json";
import aldebaran from "../data/aldebaran.json";
import type { MemberRow } from "../src/catalogue";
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
  fillSizeControls,
  onSizeChange,
  sizeBlock,
  sizesAddress,
  sizesFromSearch,
} from "../src/experiences/hyades/sizeControls";
import { DEFAULT_SIZES, MAX_SIZE_PX, MIN_SIZE_PX, clampSizes, sizePxFromG } from "../src/starMapping";
import { richSets, hybridSets, brightestIndices } from "../src/starGlow";
import type { StarPictures } from "../src/starGlowTextures";
import { makeSyntheticStressSet } from "../src/stress";

const rows = snapshot.rows as unknown as MemberRow[];
const record = aldebaran as AldebaranRecord;
const PICTURES: StarPictures = { core: "data:,c", halo: "data:,h", spikes: "data:,s" };
const SMALL = { maxPx: 6, minPx: 1 } as const;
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
  it("default to the owner's 6 and 1 px, and hold any value inside its range and on its step", () => {
    expect(DEFAULT_SIZES).toEqual({ maxPx: MAX_SIZE_PX, minPx: MIN_SIZE_PX });
    expect(DEFAULT_SIZES).toEqual({ maxPx: 6, minPx: 1 });
    expect(clampSizes({})).toEqual(DEFAULT_SIZES);
    expect(clampSizes({ maxPx: 99, minPx: -3 })).toEqual({ maxPx: 16, minPx: 0.5 });
    expect(clampSizes({ maxPx: 1, minPx: 9 })).toEqual({ maxPx: 4, minPx: 4 });
    expect(clampSizes({ maxPx: "7.3", minPx: "1.1" })).toEqual({ maxPx: 7.5, minPx: 1 });
    expect(clampSizes({ maxPx: "big", minPx: "" })).toEqual(DEFAULT_SIZES);
  });

  it("round-trip through the address, keeping the other parameters", () => {
    const href = "http://localhost:5490/app.html?experience=hyades&variant=C&members=all";
    const next = sizesAddress(href, { maxPx: 12.5, minPx: 1.25 });
    expect(next).toContain("variant=C");
    expect(next).toContain("members=all");
    expect(sizesFromSearch(new URL(next).search)).toEqual({ maxPx: 12.5, minPx: 1.25 });
    expect(sizesFromSearch("?experience=hyades")).toEqual(DEFAULT_SIZES);
    expect(sizesFromSearch("?maxPx=40&minPx=0")).toEqual({ maxPx: 16, minPx: 0.5 });
  });

  it("drive the shared mapping: linear between the chosen ends", () => {
    expect(sizePxFromG(0, SMALL)).toBe(6);
    expect(sizePxFromG(30, SMALL)).toBe(1);
    expect(sizePxFromG(9, SMALL)).toBeCloseTo(3.5, 9);
    expect(sizePxFromG(9)).toBeCloseTo(3.5, 9);
  });

  it.each(["A", "B", "C"] as const)(
    "variant %s follows them, the glow keeping Star Explorer's ratios from the core",
    (variant) => {
      const sets = setsOfScene(() => buildHyadesScene({ rows }, record, { variant, sizes: SMALL, pictures: PICTURES }));
      const base = byId(sets, MEMBERS_ID);
      rows.forEach((row, k) => expect(base.sizesPx![k]).toBeCloseTo(sizePxFromG(row[7], SMALL), 6));
      expect(byId(sets, ALDEBARAN_ID).sizesPx![0]).toBe(6);
      if (variant === "B") {
        const halo = byId(sets, `${MEMBERS_ID}-halo`);
        rows.forEach((row, k) => expect(halo.sizesPx![k]).toBeCloseTo(5 * sizePxFromG(row[7], SMALL), 6));
      }
      if (variant === "C") {
        const core = byId(sets, `${MEMBERS_ID}-rich-core`);
        const spikes = byId(sets, `${MEMBERS_ID}-rich-spikes`);
        expect(Math.max(...core.sizesPx!)).toBeCloseTo(sizePxFromG(brightestG, SMALL), 6);
        expect(Math.max(...spikes.sizesPx!)).toBeCloseTo(sizePxFromG(brightestG, SMALL) * 5 * 1.8, 6);
      }
      const defaults = setsOfScene(() => buildHyadesScene({ rows }, record, { variant, pictures: PICTURES }));
      expect(byId(defaults, MEMBERS_ID).sizesPx![0]).toBeCloseTo(sizePxFromG(rows[0]![7]), 6);
    },
  );

  it("leave the stress builders' sizes on the default unless given", () => {
    const stars = makeSyntheticStressSet(1000);
    expect(
      richSets(
        { id: "s", label: "S", provenance: { sourceType: "illustrative", sources: ["x"], accuracy: "x", notes: "x" } },
        stars,
        PICTURES,
      ).at(-1)!.sizesPx![0],
    ).toBeCloseTo(sizePxFromG(stars.gMag[0]!), 6);
    const group = {
      id: "s",
      label: "S",
      provenance: { sourceType: "illustrative" as const, sources: ["x"], accuracy: "x", notes: "x" },
    };
    expect(hybridSets(group, stars, brightestIndices(stars.gMag, 50), PICTURES, SMALL)[0]!.sizesPx![0]).toBeCloseTo(
      sizePxFromG(stars.gMag[0]!, SMALL),
      6,
    );
  });

  it("are two 44 px sliders showing their values; a release hands over the new sizes, held in range", () => {
    const element = document.createElement("div");
    const apply = vi.fn();
    const empty = fillSizeControls(element, { maxPx: 9, minPx: 2 }, apply);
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
    expect(apply).not.toHaveBeenCalled(); // not while dragging
    bright!.dispatchEvent(new Event("change"));
    expect(apply).toHaveBeenCalledWith({ maxPx: 12, minPx: 2 });
    empty();
    expect(element.children).toHaveLength(0);
  });

  it("fill the viewer's block once ready and hand the new sizes over with the camera; an unchanged release does nothing", async () => {
    const element = document.createElement("div");
    const pose: CameraPose = { lookOut: "earth", raDeg: 60, decDeg: 15, fovDeg: 30 };
    let ready!: () => void;
    const handle = { camera: pose, ready: new Promise<void>((r) => (ready = r)), part: vi.fn(() => ({ element })) };
    const open = vi.fn();
    onSizeChange(handle as never, DEFAULT_SIZES, open);
    expect(handle.part).not.toHaveBeenCalled();
    ready();
    await handle.ready;
    await Promise.resolve();
    expect(handle.part).toHaveBeenCalledWith(sizeBlock);
    const [bright] = [...element.querySelectorAll<HTMLInputElement>("input")];
    bright!.dispatchEvent(new Event("change"));
    expect(open).not.toHaveBeenCalled();
    bright!.value = "7";
    bright!.dispatchEvent(new Event("change"));
    expect(open).toHaveBeenCalledWith({ maxPx: 7, minPx: 1 }, pose);
    const next = setsOfScene(() =>
      buildHyadesScene({ rows }, record, {
        variant: "C",
        sizes: { maxPx: 7, minPx: 2 },
        startView: pose,
        pictures: PICTURES,
      }),
    );
    expect(Math.max(...byId(next, MEMBERS_ID).sizesPx!)).toBeCloseTo(
      sizePxFromG(brightestG, { maxPx: 7, minPx: 2 }),
      5,
    );
  });
});

describe("the Earth marker", () => {
  it.each(["A", "B", "C"] as const)(
    'variant %s: one bright blue-green point at Earth labelled "Earth", an unlisted display aid outside the stars',
    (variant) => {
      const sets = setsOfScene(() =>
        buildHyadesScene({ rows }, record, { variant, earthMarker: true, sizes: SMALL, pictures: PICTURES }),
      );
      const marker = byId(sets, EARTH_MARKER_ID);
      expect([...marker.positionsKm]).toEqual([0, 0, 0]);
      expect([...marker.colors].map((c) => Math.round(c * 255))).toEqual([0x3e, 0xe6, 0xc8]);
      expect([...marker.sizesPx!]).toEqual([EARTH_MARKER_SIZE_PX]); // not from the star mapping: the size controls leave it alone
      expect(EARTH_MARKER_SIZE_PX).toBeGreaterThan(MIN_SIZE_PX);
      expect(marker.listed).toBe(false);
      expect(marker.selectable).toEqual([
        expect.objectContaining({ id: EARTH_MARKER_POINT_ID, label: "Earth", showLabel: true }),
      ]);
      expect(marker.provenance.sourceType).toBe("illustrative");
      expect(marker.picture).toBeUndefined();
      expect(marker.blending).toBeUndefined();
      // Not a star: the members' sets and C's subset are the same with or without it.
      const without = hyadesSets({ rows }, record, variant, () => PICTURES, undefined, SMALL);
      expect(sets.filter((set) => set.id !== EARTH_MARKER_ID).map((set) => [set.id, set.sizesPx!.length])).toEqual(
        without.map((set) => [set.id, set.sizesPx!.length]),
      );
    },
  );

  it("is off unless asked (T-472 and T-476's scenes unchanged), and never in the side-on scale view, which has its own Earth mark", () => {
    const ids = (options: Parameters<typeof buildHyadesScene>[2]) =>
      setsOfScene(() => buildHyadesScene({ rows }, record, { pictures: PICTURES, ...options })).map((set) => set.id);
    expect(ids({})).not.toContain(EARTH_MARKER_ID);
    expect(ids({ earthMarker: true, scale: "side-all" })).not.toContain(EARTH_MARKER_ID);
    expect(ids({ earthMarker: true, scale: "earth-all" })).toContain(EARTH_MARKER_ID);
    expect(() => buildHyadesScene({ rows }, record, { earthMarker: true, pictures: PICTURES }).check()).not.toThrow();
  });
});
