// O-103 T-473, trimmed at O-104 T-480: Star Explorer's glow on the curated subset (the one renderer), the membership toggle and the carried camera, on the real snapshot and the synthetic stress sets.
import { describe, expect, it, vi } from "vitest";
import { type CameraPose, type FixedPointsInput, type PickChange } from "astraeus";
import snapshot from "../data/hyades-hr24.json";
import aldebaran from "../data/aldebaran.json";
import type { MemberRow } from "../src/catalogue";
import {
  ALDEBARAN_ID,
  MEMBERS_ID,
  OPENING,
  RICH_MAX_G_MAG,
  TEST_STARS,
  buildHyadesScene,
  hyadesSets,
  type AldebaranRecord,
} from "../src/experiences/hyades/hyadesScene";
import {
  HALO_BASE_OPACITY,
  SPIKE_BASE_OPACITY,
  SPIKE_MAX_G_MAG,
  TWINKLE,
  brightestIndices,
  dimmedSrgb,
  hybridSets,
  richCeiling,
} from "../src/starGlow";
import {
  CORE_STOPS,
  GLOW_TEXTURE_SIZE,
  HALO_STOPS,
  SPIKE_TEXTURE_SIZE,
  getStarPictures,
  type CanvasMaker,
  type StarPictures,
} from "../src/starGlowTextures";
import { rgbFromBpRp, sizeWeightFromG } from "../src/starMapping";
import {
  MEMBERS_PARAM,
  membershipFromSearch,
  membershipPicker,
  membershipText,
  onMembershipPick,
  rowsShown,
} from "../src/experiences/hyades/membership";
import { fromCentrePc } from "../src/experiences/hyades/centre";
import { catalogueToPositionsKm, memberEntries } from "../src/catalogue";
import { STRESS_COUNTS, makeSyntheticStressSet } from "../src/stress";

const rows = snapshot.rows as unknown as MemberRow[];
const record = aldebaran as AldebaranRecord;
const PICTURES: StarPictures = {
  core: "data:image/png;base64,core",
  halo: "data:image/png;base64,halo",
  spikes: "data:image/png;base64,spikes",
};
const setsOf = (): FixedPointsInput[] => hyadesSets({ rows }, record, () => PICTURES, membershipText(rows, "all"));
const byId = (sets: FixedPointsInput[], id: string): FixedPointsInput => sets.find((set) => set.id === id)!;
const toLinear = (c: number): number => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const memberG = rows.map((row) => row[7]);
const group = {
  id: "stress",
  label: "Stress",
  provenance: { sourceType: "illustrative" as const, sources: ["made up"], accuracy: "made up", notes: "stress" },
};

/** A canvas stand-in that records what is drawn. */
function recordingCanvas() {
  const log = {
    sizes: [] as number[],
    radial: [] as [number, string][][],
    rays: [] as number[][],
    lineWidths: [] as number[],
    linear: [] as [number, string][][],
  };
  const gradient = (into: [number, string][][]) => {
    const stops: [number, string][] = [];
    into.push(stops);
    return { addColorStop: (offset: number, colour: string) => stops.push([offset, colour]) };
  };
  let from: number[] = [];
  const ctx = {
    set lineWidth(width: number) {
      log.lineWidths.push(width);
    },
    createRadialGradient: () => gradient(log.radial),
    createLinearGradient: () => gradient(log.linear),
    fillRect: () => undefined,
    beginPath: () => undefined,
    moveTo: (x: number, y: number) => (from = [x, y]),
    lineTo: (x: number, y: number) => log.rays.push([...from, x, y]),
    stroke: () => undefined,
  };
  const maker = {
    createElement: () => {
      const canvas = {
        width: 0,
        height: 0,
        getContext: () => ctx,
        toDataURL: () => `data:image/png;base64,${canvas.width}`,
      };
      return new Proxy(canvas, {
        set(target, key, value) {
          if (key === "width") log.sizes.push(value as number);
          return Reflect.set(target, key, value);
        },
      });
    },
  } as unknown as CanvasMaker;
  return { maker, log };
}

describe("Star Explorer's pictures, ported unchanged", () => {
  it("draws the core and halo gradients and the six-plus-two spikes as Star Explorer does", () => {
    const { maker, log } = recordingCanvas();
    const pictures = getStarPictures(maker);
    expect(getStarPictures(maker)).toBe(pictures); // drawn once per document
    expect(log.sizes).toEqual([GLOW_TEXTURE_SIZE, GLOW_TEXTURE_SIZE, SPIKE_TEXTURE_SIZE]);
    expect([GLOW_TEXTURE_SIZE, SPIKE_TEXTURE_SIZE]).toEqual([128, 256]);
    const rgba = (stops: readonly (readonly [number, number])[]) =>
      stops.map(([o, a]) => [o, `rgba(255,255,255,${a})`]);
    expect(log.radial).toEqual([rgba(CORE_STOPS), rgba(HALO_STOPS)]);
    expect(CORE_STOPS).toEqual([
      [0, 1],
      [0.35, 0.6],
      [1, 0],
    ]);
    expect(HALO_STOPS).toEqual([
      [0, 1],
      [0.1, 0.55],
      [0.3, 0.16],
      [0.6, 0.04],
      [1, 0],
    ]);
    expect(log.lineWidths).toEqual([1.5]);
    expect(log.linear).toHaveLength(8);
    for (const stops of log.linear)
      expect(stops).toEqual([
        [0, "rgba(255,255,255,0.9)"],
        [1, "rgba(255,255,255,0)"],
      ]);
    const c = SPIKE_TEXTURE_SIZE / 2;
    const rays = log.rays.map(([x0, y0, x1, y1]) => {
      expect([x0, y0]).toEqual([c, c]);
      return [Math.atan2(y1! - c, x1! - c), Math.hypot(x1! - c, y1! - c) / c];
    });
    const expected = [...[0, 1, 2, 3, 4, 5].map((i) => [Math.PI / 2 + (i * Math.PI) / 3, 1]), [0, 0.4], [Math.PI, 0.4]];
    rays.forEach(([angle, length], k) => {
      expect(Math.cos(angle!)).toBeCloseTo(Math.cos(expected[k]![0]!), 9);
      expect(Math.sin(angle!)).toBeCloseTo(Math.sin(expected[k]![0]!), 9);
      expect(length).toBeCloseTo(expected[k]![1]!, 9);
    });
    expect(pictures).toEqual({
      core: "data:image/png;base64,128",
      halo: "data:image/png;base64,128",
      spikes: "data:image/png;base64,256",
    });
  });
});

describe("the glow on the curated subset", () => {
  const sets = setsOf();
  const members = {
    halo: byId(sets, `${MEMBERS_ID}-rich-halo`),
    spikes: byId(sets, `${MEMBERS_ID}-rich-spikes`),
    core: byId(sets, `${MEMBERS_ID}-rich-core`),
  };
  const richIndices = memberG.flatMap((g, k) => (g <= RICH_MAX_G_MAG ? [k] : []));

  it("draws the dots, then halo, spikes and core per group (members, then Aldebaran), the glow additive with the ported pictures", () => {
    expect(sets.map((set) => set.id)).toEqual([
      MEMBERS_ID,
      `${MEMBERS_ID}-rich-halo`,
      `${MEMBERS_ID}-rich-spikes`,
      `${MEMBERS_ID}-rich-core`,
      ALDEBARAN_ID,
      `${ALDEBARAN_ID}-rich-halo`,
      `${ALDEBARAN_ID}-rich-spikes`,
      `${ALDEBARAN_ID}-rich-core`,
    ]);
    for (const set of sets) expect(set.blending).toBe(set.id.includes("-rich-") ? "additive" : undefined);
    expect([members.halo.picture, members.spikes.picture, members.core.picture]).toEqual([
      PICTURES.halo,
      PICTURES.spikes,
      PICTURES.core,
    ]);
  });

  it("keeps Star Explorer's ratios and opacities: every layer uses the shared mapping's size weight, the halo is 5x and the spikes 5 x 1.8x through sizeScale; core white", () => {
    expect(members.core.sizeScale).toBeUndefined();
    expect(members.halo.sizeScale).toBe(5);
    expect(members.spikes.sizeScale).toBe(5 * 1.8);
    expect(byId(sets, MEMBERS_ID).sizeScale).toBeUndefined();
    richIndices.forEach((k, j) => {
      const [bpRp, weight] = [rows[k]![8], sizeWeightFromG(memberG[k]!)];
      expect(members.core.sizeWeights![j]).toBeCloseTo(weight, 6);
      expect(members.halo.sizeWeights![j]).toBeCloseTo(weight, 6);
      expect([0, 1, 2].map((i) => members.core.colors[j * 3 + i])).toEqual([1, 1, 1]);
      rgbFromBpRp(bpRp).forEach((c, i) =>
        expect(toLinear(members.halo.colors[j * 3 + i]!)).toBeCloseTo(HALO_BASE_OPACITY * toLinear(c), 6),
      );
    });
    const bright = richIndices.filter((k) => memberG[k]! <= SPIKE_MAX_G_MAG);
    expect(bright).toHaveLength(5);
    expect(members.spikes.sizeWeights).toHaveLength(5);
    bright.forEach((k, j) => {
      expect(members.spikes.sizeWeights![j]).toBeCloseTo(sizeWeightFromG(memberG[k]!), 6);
      rgbFromBpRp(rows[k]![8]).forEach((c, i) =>
        expect(toLinear(members.spikes.colors[j * 3 + i]!)).toBeCloseTo(SPIKE_BASE_OPACITY * toLinear(c), 6),
      );
    });
    expect([HALO_BASE_OPACITY, SPIKE_BASE_OPACITY]).toEqual([0.9, 0.8]);
    expect(dimmedSrgb([1, 1, 1], 1)).toEqual([1, 1, 1].map((c) => expect.closeTo(c, 12)));
  });

  it("twinkles the core and halo by Star Explorer's 0.14 at its faster wave's period (the layer turns it off under reduced motion); spikes stay steady", () => {
    expect(TWINKLE).toEqual({ amountFraction: 0.14, periodSeconds: (2 * Math.PI) / 2.3 });
    expect(members.core.flicker).toBe(TWINKLE);
    expect(members.halo.flicker).toBe(TWINKLE);
    expect(members.spikes.flicker).toBeUndefined();
  });
});

describe("dots for all, the glow on a curated subset", () => {
  it("never draws the glow on more than floor(5% of rendered) stars: at or under the ceiling builds, one over throws", () => {
    for (const n of STRESS_COUNTS) {
      const stars = makeSyntheticStressSet(n);
      for (const count of [0, 50, 100, 250, 500]) {
        const build = () => hybridSets(group, stars, brightestIndices(stars.gMag, count), PICTURES);
        if (count > richCeiling(n)) expect(build).toThrow(RangeError);
        else {
          const sets = build();
          expect(sets[0]!.sizeWeights).toHaveLength(n); // every star a dot
          const core = sets.find((set) => set.id === "stress-rich-core");
          expect(core?.sizeWeights!.length ?? 0).toBe(count);
          const spikes = sets.some((set) => set.id === "stress-rich-spikes") ? 1 : 0;
          expect(sets.length).toBe(count === 0 ? 1 : 3 + spikes); // dots, then halo, spikes when any star is bright enough, core
        }
      }
      const atCeiling = brightestIndices(stars.gMag, richCeiling(n));
      expect(() => hybridSets(group, stars, atCeiling, PICTURES)).not.toThrow();
      expect(() => hybridSets(group, stars, brightestIndices(stars.gMag, richCeiling(n) + 1), PICTURES)).toThrow(
        /5% of/,
      );
    }
    expect([1, 19, 20, 927, 1000, 10000].map(richCeiling)).toEqual([0, 0, 1, 46, 50, 500]);
    expect(() => hybridSets(group, makeSyntheticStressSet(1000), [3, 3], PICTURES)).toThrow(/distinct/);
  });

  it("for the Hyades is exactly the 42 members at G <= 6, under the ceiling of 46; Aldebaran keeps its glow but is outside the count", () => {
    const sets = setsOf();
    const dots = byId(sets, MEMBERS_ID);
    expect(dots.picture).toBeUndefined();
    expect(dots.sizeWeights).toHaveLength(927);
    const rich = byId(sets, `${MEMBERS_ID}-rich-core`);
    const expected = memberG.flatMap((g, k) => (g <= RICH_MAX_G_MAG ? [k] : []));
    expect(expected).toHaveLength(42);
    expect(rich.sizeWeights).toHaveLength(42);
    expect(42).toBeLessThanOrEqual(richCeiling(927));
    expected.forEach((k, j) =>
      [0, 1, 2].forEach((i) => expect(rich.positionsKm[j * 3 + i]).toBe(dots.positionsKm[k * 3 + i])),
    );
    expect(byId(sets, `${MEMBERS_ID}-rich-halo`).sizeWeights).toHaveLength(42);
    expect(byId(sets, `${MEMBERS_ID}-rich-spikes`).sizeWeights).toHaveLength(5);
    expect(sets.filter((set) => set.id.startsWith(ALDEBARAN_ID)).map((set) => set.id)).toEqual([
      ALDEBARAN_ID,
      `${ALDEBARAN_ID}-rich-halo`,
      `${ALDEBARAN_ID}-rich-spikes`,
      `${ALDEBARAN_ID}-rich-core`,
    ]);
  });
});

describe("the scene", () => {
  it("builds, passes scene.check and keeps the same six cards", () => {
    const scene = buildHyadesScene({ rows }, record, { pictures: PICTURES });
    expect(() => scene.check()).not.toThrow();
    const cards = setsOf().flatMap((set) => (set.selectable ?? []).map((point) => point.id));
    expect(cards).toEqual([...TEST_STARS.map((star) => star.id), "aldebaran"]);
  });
});

describe("a membership switch keeps the camera", () => {
  it.each<[string, CameraPose]>([
    ["a sky pose from Earth", { lookOut: "earth", raDeg: 66.5, decDeg: 16.25, fovDeg: 12.5 }],
    [
      "an orbit pose about a member card",
      { focus: "gamma-tau", azimuthDeg: 120.5, elevationDeg: -20, distance: 4.2e9 },
    ],
  ])("a toggle press hands the next scene %s, which it opens at exactly", (_, pose) => {
    let press: ((change: PickChange) => void) | undefined;
    const handle = {
      camera: pose,
      onPick: vi.fn((listener: (change: PickChange) => void) => ((press = listener), () => undefined)),
    };
    const open = vi.fn();
    onMembershipPick(handle, open);
    press!({ picker: "other", value: "all" });
    press!({ picker: MEMBERS_PARAM, value: "Z" });
    expect(open).not.toHaveBeenCalled();
    press!({ picker: MEMBERS_PARAM, value: "all" });
    expect(open).toHaveBeenCalledWith("all", pose);
    const [membership, carried] = open.mock.calls[0]!;
    const next = buildHyadesScene({ rows }, record, {
      membership,
      startView: carried,
      pictures: PICTURES,
    });
    expect(next.camera.pose).toEqual(pose);
    expect(() => next.check()).not.toThrow();
  });

  it("opens in the Earth view toward the cluster when nothing is carried", () => {
    const pose = buildHyadesScene({ rows }, record, { pictures: PICTURES }).camera.pose;
    expect(pose).toMatchObject({
      lookOut: "earth",
      raDeg: expect.closeTo(OPENING.direction.raDeg, 9),
      decDeg: OPENING.direction.decDeg,
      fovDeg: OPENING.fovDeg,
    });
  });
});

describe("repair after the owner's look (2026-12-04): labels and menu", () => {
  it("the glow's extra sets and the members' base set are unlisted (no menu item, no label)", () => {
    const listed = setsOf()
      .filter((set) => set.listed !== false)
      .map((set) => set.id);
    expect(listed).toEqual([ALDEBARAN_ID]); // the members' base set is unlisted too (its middle label crowded the card labels)
  });

  it("labels Aldebaran once (its set's label) and keeps the five member card labels", () => {
    const shown = setsOf().flatMap((set) => (set.selectable ?? []).filter((p) => p.showLabel).map((p) => p.id));
    expect(shown).toEqual(TEST_STARS.map((star) => star.id));
    expect(byId(setsOf(), ALDEBARAN_ID).label).toBe("Aldebaran (foreground)");
  });
});

describe("main cluster by default, all 927 as a toggle (owner, 2026-12-04)", () => {
  const main = rowsShown(rows, "main");
  const mainSets = () => hyadesSets({ rows: main }, record, () => PICTURES, membershipText(rows, "main"));

  it("the main cluster is the 459 members within 9 pc of the HR24 centre (from the drawn positions); all is the 927; the address picks", () => {
    expect(main).toHaveLength(459);
    expect(rowsShown(rows, "all")).toBe(rows);
    const radii = fromCentrePc(catalogueToPositionsKm(memberEntries(rows)));
    expect(main).toEqual(rows.filter((_, k) => radii[k]! <= 9));
    expect(["?members=all", "?experience=hyades&members=main", "?members=x", ""].map(membershipFromSearch)).toEqual([
      "all",
      "main",
      "main",
      "main",
    ]);
  });

  it("keeps the five member cards (all inside 9 pc) and Aldebaran, outside the count", () => {
    const radii = fromCentrePc(catalogueToPositionsKm(memberEntries(rows)));
    for (const star of TEST_STARS) {
      const k = rows.findIndex((row) => String(row[0]) === star.gaiaDr3);
      expect(radii[k]!).toBeLessThan(9);
    }
    const sets = mainSets();
    expect(sets.flatMap((set) => (set.selectable ?? []).map((p) => p.id))).toEqual([
      ...TEST_STARS.map((star) => star.id),
      "aldebaran",
    ]);
    expect(byId(sets, ALDEBARAN_ID).sizeWeights).toHaveLength(1);
    expect(sets.filter((set) => set.positionsKm.length === 459 * 3).length).toBeGreaterThan(0);
    const scene = buildHyadesScene({ rows }, record, { membership: "main", pictures: PICTURES });
    expect(() => scene.check()).not.toThrow();
  });

  it("the glow: the brightest at G <= 6, capped at floor(5%): 22 of the main cluster's 34 (down to G 5.51), all 42 of the 927", () => {
    const mainG = main.map((row) => row[7]);
    const bright = mainG.filter((g) => g <= RICH_MAX_G_MAG);
    expect(bright).toHaveLength(34);
    expect(richCeiling(459)).toBe(22);
    const rich = byId(mainSets(), `${MEMBERS_ID}-rich-core`);
    expect(rich.sizeWeights).toHaveLength(22);
    const kept = [...bright].sort((a, b) => a - b).slice(0, 22);
    expect(kept[21]).toBeCloseTo(5.511, 3);
    const dots = byId(mainSets(), MEMBERS_ID);
    const chosen = mainG.flatMap((g, k) => (g <= kept[21]! ? [k] : []));
    expect(chosen).toHaveLength(22);
    chosen.forEach((k, j) =>
      [0, 1, 2].forEach((i) => expect(rich.positionsKm[j * 3 + i]).toBe(dots.positionsKm[k * 3 + i])),
    );
    expect(byId(setsOf(), `${MEMBERS_ID}-rich-core`).sizeWeights).toHaveLength(42);
  });

  it("says which set is shown, the 9 pc rule, and that the outer candidates (median membership probability about 0.27) are not called tidal-tail members", () => {
    const shown = membershipText(rows, "main");
    expect(shown.label).toBe("Hyades main cluster (459 of 927)");
    expect(shown.notes).toMatch(/Shown: the main cluster, 459 of the 927/);
    expect(shown.notes).toMatch(/within 9 pc of the HR24 cluster centre/);
    expect(shown.notes).toMatch(/median membership probability is 0\.27 \(inside: 0\.66\)/);
    expect(shown.notes).toMatch(/not called tidal-tail members/);
    const all = membershipText(rows, "all");
    expect(all.label).toBe("Hyades: all catalogue candidates (927)");
    expect(all.notes).toMatch(/Shown: all 927 catalogue candidates/);
    expect(byId(mainSets(), MEMBERS_ID).provenance.notes).toBe(shown.notes);
  });

  it("is a two-state toggle in the bar's picker: main or all, short labels for a phone, the shown one pressed", () => {
    expect(membershipPicker(rows, "main")).toEqual({
      id: MEMBERS_PARAM,
      label: "Stars shown",
      options: [
        { value: "main", label: "Main cluster (459)", shortLabel: "Main" },
        { value: "all", label: "All 927", shortLabel: "All" },
      ],
      value: "main",
    });
    expect(membershipPicker(rows, "all").value).toBe("all");
  });
});
