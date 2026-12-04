// O-103 T-476: the scale check. The positions the scene hands `addFixedPoints` (captured at the public call, as in hyadesScene.test.ts) are measured against the catalogue,
// the counts and outermost members come from those positions, and the developer views add display aids beside the members without moving or resizing one.
import { describe, expect, it, vi } from "vitest";
import { Scene, type FixedPointsInput, type SkyFigureInput } from "astraeus";
import snapshot from "../data/hyades-hr24.json";
import aldebaran from "../data/aldebaran.json";
import { KM_PER_PARSEC, type MemberRow } from "../src/catalogue";
import {
  ALDEBARAN_ID,
  MEMBERS_ID,
  buildHyadesScene,
  type AldebaranRecord,
} from "../src/experiences/hyades/hyadesScene";
import {
  CENTRE_PC,
  HR24_CENTRE,
  MARKS_ID,
  MOON_CENTRE,
  RULER_ID,
  SCALE_PARAM,
  SIDE_ON_DISTANCE_PC,
  SIDE_ON_FOV_DEG,
  SPHERE_ID,
  VANTAGE_ID,
  fromCentrePc,
  perspectiveError,
  scaleFromSearch,
  scaleMeasures,
  sideOnDepthsPc,
  sideOnFrame,
  type ScaleMode,
} from "../src/experiences/hyades/scaleCheck";
import { rgbFromBpRp, sizePxFromG } from "../src/starMapping";

const rows = snapshot.rows as unknown as MemberRow[];
const star = aldebaran as AldebaranRecord;

/** The scene and every set and sky figure it was handed, captured at the public calls. */
function captured(scale?: ScaleMode): { scene: Scene; sets: FixedPointsInput[]; figures: SkyFigureInput[] } {
  const sets: FixedPointsInput[] = [];
  const figures: SkyFigureInput[] = [];
  const addSets = Scene.prototype.addFixedPoints;
  const addFigures = Scene.prototype.addSkyFigures;
  const spySets = vi.spyOn(Scene.prototype, "addFixedPoints").mockImplementation(function (this: Scene, input) {
    sets.push(input);
    return addSets.call(this, input);
  });
  const spyFigures = vi.spyOn(Scene.prototype, "addSkyFigures").mockImplementation(function (this: Scene, input) {
    figures.push(...input);
    return addFigures.call(this, input);
  });
  try {
    return { scene: buildHyadesScene({ rows }, star, scale === undefined ? {} : { scale }), sets, figures };
  } finally {
    spySets.mockRestore();
    spyFigures.mockRestore();
  }
}
const byId = (sets: FixedPointsInput[], id: string): FixedPointsInput => sets.find((set) => set.id === id)!;
const point = (positions: ArrayLike<number>, k: number): [number, number, number] => [
  positions[k * 3]!,
  positions[k * 3 + 1]!,
  positions[k * 3 + 2]!,
];
/** The catalogue's own direction, written out here (not the scene's code). */
const raDecUnit = (raDeg: number, decDeg: number): [number, number, number] => {
  const [a, d] = [(raDeg * Math.PI) / 180, (decDeg * Math.PI) / 180];
  return [Math.cos(d) * Math.cos(a), Math.cos(d) * Math.sin(a), Math.sin(d)];
};
const angleDeg = (a: { raDeg: number; decDeg: number }, b: { raDeg: number; decDeg: number }): number => {
  const [u, v] = [raDecUnit(a.raDeg, a.decDeg), raDecUnit(b.raDeg, b.decDeg)];
  return (Math.acos(Math.min(1, u[0] * v[0] + u[1] * v[1] + u[2] * v[2])) * 180) / Math.PI;
};

describe("the scene's star coordinates (T-476, same coordinates)", () => {
  const { scene, sets } = captured();
  const members = byId(sets, MEMBERS_ID).positionsKm;

  it("measures every position from Earth, the scene's centre, in km (one parsec = 648000/pi au)", () => {
    expect(scene.bodies.map((body) => body.id)).toEqual(["earth"]);
    for (const set of sets) expect(set.center).toBeUndefined();
    expect(KM_PER_PARSEC / ((648000 / Math.PI) * 149597870.7)).toBeCloseTo(1, 14);
  });

  it("puts each star at exactly 1000/parallax pc from Earth, along its RA/Dec direction, with one scale on all three axes", () => {
    let worstDistance = 0;
    let worstDirection = 0;
    rows.forEach(([, , , raDeg, decDeg, parallaxMas], k) => {
      const p = point(members, k);
      const norm = Math.hypot(...p);
      const pc = 1000 / parallaxMas;
      worstDistance = Math.max(worstDistance, Math.abs(norm / KM_PER_PARSEC / pc - 1));
      // Each axis is the catalogue distance times the direction's component: the same km-per-pc factor on x, y and z, so no axis (and no depth) is stretched.
      const u = raDecUnit(raDeg, decDeg);
      for (let i = 0; i < 3; i += 1)
        worstDirection = Math.max(worstDirection, Math.abs(p[i]! / (pc * KM_PER_PARSEC) - u[i]!));
    });
    expect(worstDistance).toBeLessThan(1e-9);
    expect(worstDirection).toBeLessThan(1e-12);
    const fore = point(byId(sets, ALDEBARAN_ID).positionsKm, 0);
    expect(Math.hypot(...fore) / KM_PER_PARSEC / (1000 / star.parallaxMas) - 1).toBeLessThan(1e-9);
  });

  it("has Earth 47.19 pc from the HR24 centre, HR24's own dist50 as the snapshot records it", () => {
    expect(HR24_CENTRE.distPc).toBe(snapshot.provenance.published.distanceMedianPc);
    expect(Math.hypot(...CENTRE_PC)).toBeCloseTo(47.19065976, 9);
    // The members' own middle agrees: the median distance from Earth of the 386 inside the tidal radius is 46.98 pc (all 927: 48.74, pulled out by the far members).
    const inside = rows
      .map((row, k) => ({ row, d: Math.hypot(...point(members, k)) / KM_PER_PARSEC }))
      .filter(({ row }) => row[1] === 1)
      .map(({ d }) => d)
      .sort((a, b) => a - b);
    expect(inside).toHaveLength(386);
    expect(Math.abs(inside[192]! - HR24_CENTRE.distPc)).toBeLessThan(0.25);
  });

  it("counts the members by distance from the centre from the scene's own positions (Aldebaran is a separate set, not counted)", () => {
    const radii = fromCentrePc(members);
    expect(radii).toHaveLength(927);
    const within = (r: number) => radii.filter((d) => d <= r).length;
    expect([5, 9, 10, 15, 20, 30].map(within)).toEqual([231, 459, 496, 639, 717, 787]);
    const measures = scaleMeasures(rows);
    expect(measures.withinPc).toEqual({ 5: 231, 9: 459, 10: 496, 15: 639, 20: 717, 30: 787 });
    expect(measures.insideTidalRadius).toBe(386);
    expect(measures.members).toBe(927);
  });

  it("finds the six outermost members 72.5 to 81.8 pc from the centre and 99.6 to 112.0 pc from Earth, all of probability about 0.24-0.25 and outside the tidal radius", () => {
    const { outermost } = scaleMeasures(rows);
    expect(outermost.map((m) => m.id)).toEqual([
      "3000485116724033792",
      "2951798192092949760",
      "3025000751394634880",
      "673103877311631232",
      "3024726904277042048",
      "3006412996226400896",
    ]);
    expect(outermost[0]!.fromCentrePc).toBeCloseTo(81.84, 1);
    expect(outermost[5]!.fromCentrePc).toBeCloseTo(72.55, 1);
    const fromEarth = outermost.map((m) => m.fromEarthPc);
    expect(Math.min(...fromEarth)).toBeCloseTo(99.62, 1);
    expect(Math.max(...fromEarth)).toBeCloseTo(112.0, 1);
    for (const m of outermost) {
      expect(m.probability).toBeGreaterThan(0.24);
      expect(m.probability).toBeLessThan(0.26);
      expect(rows.find((row) => row[0] === m.id)![1]).toBe(0);
    }
  });

  it("finds membership probability falling with distance from the centre (median 0.66 inside 9 pc, about 0.25 past 20 pc)", () => {
    const radii = fromCentrePc(members);
    const median = (low: number, high: number) => {
      const p = rows.filter((_, k) => radii[k]! > low && radii[k]! <= high).map((row) => row[2]);
      p.sort((a, b) => a - b);
      return p[Math.floor((p.length - 1) / 2)]!;
    };
    expect(median(0, 9)).toBeCloseTo(0.66, 1);
    expect(median(9, 20)).toBeCloseTo(0.34, 1);
    expect(median(20, 40)).toBeCloseTo(0.25, 1);
  });
});

describe("the scale check's views (T-476)", () => {
  const plain = byId(captured().sets, MEMBERS_ID);

  it("is chosen by the address: scale=side-core, side-all, earth-core, earth-all, or 1 for side-all; nothing else", () => {
    expect(scaleFromSearch(`?experience=hyades&${SCALE_PARAM}=side-core`)).toBe("side-core");
    expect(scaleFromSearch("?scale=earth-all")).toBe("earth-all");
    expect(scaleFromSearch("?scale=1")).toBe("side-all");
    expect(scaleFromSearch("?experience=hyades")).toBeUndefined();
    expect(scaleFromSearch("?scale=sideways")).toBeUndefined();
  });

  it("builds and passes scene.check in every mode, with the scale picker in place of the renderer switch", () => {
    for (const mode of ["side-core", "side-all", "earth-core", "earth-all"] as const) {
      const { scene } = captured(mode);
      expect(() => scene.check()).not.toThrow();
      expect(scene.picker?.id).toBe(SCALE_PARAM);
      expect(scene.picker?.value).toBe(mode);
    }
    expect(captured().scene.picker?.id).toBe("members"); // the normal bar's picker is the membership toggle since the owner took A/B/C off the bar (T-473)
  });

  it("leaves members out for 'inside 9 pc' (459) and never moves or resizes one: each drawn member is its plain-scene self", () => {
    for (const mode of ["side-core", "side-all", "earth-core", "earth-all"] as const) {
      const members = byId(captured(mode).sets, MEMBERS_ID);
      const count = mode.endsWith("core") ? 459 : 927;
      expect(members.sizesPx).toHaveLength(count);
      const shown = rows
        .map((row, k) => ({ row, k }))
        .filter(({ k }) => mode.endsWith("all") || fromCentrePc(point(plain.positionsKm, k))[0]! <= 9);
      expect(shown).toHaveLength(count);
      shown.forEach(({ row, k }, j) => {
        expect(point(members.positionsKm, j)).toEqual(point(plain.positionsKm, k));
        expect(members.sizesPx![j]).toBe(plain.sizesPx![k]);
        expect(members.sizesPx![j]).toBeCloseTo(sizePxFromG(row[7]), 5);
        rgbFromBpRp(row[8]).forEach((c, i) => expect(members.colors[j * 3 + i]).toBeCloseTo(c, 5));
      });
    }
  });

  it("keeps the display aids apart: own sets, illustrative, unlisted, cards saying so; Aldebaran stays its one foreground set", () => {
    const { sets } = captured("side-core");
    expect(sets.map((set) => set.id)).toEqual([MEMBERS_ID, ALDEBARAN_ID, VANTAGE_ID, MARKS_ID, RULER_ID, SPHERE_ID]);
    for (const set of sets.slice(2)) {
      expect(set.provenance.sourceType).toBe("illustrative");
      expect(set.listed).toBe(false);
      for (const card of set.selectable ?? [])
        expect(card.description).toMatch(/^Display aid, not catalogue data, not counted\./);
    }
    expect(byId(sets, ALDEBARAN_ID).positionsKm).toHaveLength(3);
    const centre = byId(sets, MARKS_ID).selectable!.find((card) => card.id === "scale-centre")!;
    expect(centre.description).toContain("Shown: 459 of the 927 members");
    expect(centre.description).toContain(
      "231 within 5, 459 within 9, 496 within 10, 639 within 15, 717 within 20, 787 within 30",
    );
    expect(centre.description).toMatch(/Outermost member: 81\.8 pc from the centre, 112\.0 pc from Earth/);
    expect(centre.description).toContain("Aldebaran is foreground and not counted");
  });

  it("marks Earth and the centre, a ruler tick each parsec from Earth to the centre (larger and named every 10 pc), and a 9 pc outline in the picture plane", () => {
    const { sets } = captured("side-all");
    const marks = byId(sets, MARKS_ID).positionsKm;
    expect(point(marks, 0)).toEqual([0, 0, 0]);
    expect(Math.hypot(...point(marks, 1)) / KM_PER_PARSEC).toBeCloseTo(HR24_CENTRE.distPc, 9);
    const ruler = byId(sets, RULER_ID);
    expect(ruler.sizesPx).toHaveLength(47);
    for (let k = 0; k < 47; k += 1) {
      const p = point(ruler.positionsKm, k);
      expect(Math.hypot(...p) / KM_PER_PARSEC).toBeCloseTo(k + 1, 9);
      // On the Earth-centre line.
      const along =
        (p[0] * CENTRE_PC[0] + p[1] * CENTRE_PC[1] + p[2] * CENTRE_PC[2]) / (Math.hypot(...p) * HR24_CENTRE.distPc);
      expect(along).toBeCloseTo(1, 12);
      expect(ruler.sizesPx![k]).toBe((k + 1) % 10 === 0 ? 7 : 3);
    }
    expect(ruler.selectable!.map((card) => card.label)).toEqual(["10 pc", "20 pc", "30 pc", "40 pc"]);
    const outline = byId(sets, SPHERE_ID).positionsKm;
    expect(fromCentrePc(outline).every((r) => Math.abs(r - 9) < 1e-9)).toBe(true);
    expect(Math.max(...sideOnDepthsPc(outline).map(Math.abs))).toBeLessThan(1e-9);
    expect(Math.abs(sideOnDepthsPc(marks)[0]!)).toBeLessThan(1e-9);
    expect(Math.abs(sideOnDepthsPc(marks)[1]!)).toBeLessThan(1e-9);
  });

  it("is nearly orthographic side-on: under 1% perspective error inside 9 pc, about 7% at the farthest outer member; every member and Earth in the 5° frame", () => {
    const depths = sideOnDepthsPc(plain.positionsKm);
    const radii = fromCentrePc(plain.positionsKm);
    const core = Math.max(...depths.filter((_, k) => radii[k]! <= 9).map(Math.abs));
    const all = Math.max(...depths.map(Math.abs));
    expect(perspectiveError(core)).toBeLessThan(0.01);
    expect(perspectiveError(core)).toBeCloseTo(0.0087, 3);
    expect(perspectiveError(all)).toBeCloseTo(0.0738, 3);
    // The frame half-height at the picture plane (1000 pc out, 5 degrees), and its half-width at 16:9.
    const halfHeight = SIDE_ON_DISTANCE_PC * Math.tan((SIDE_ON_FOV_DEG * Math.PI) / 360);
    expect(halfHeight).toBeCloseTo(43.66, 2);
    // Every member and Earth inside a 16:9 frame, the outermost with room to spare.
    const frame = sideOnFrame([...plain.positionsKm, 0, 0, 0]);
    expect(Math.max(...frame.up.map(Math.abs))).toBeLessThan(0.85);
    expect(Math.max(...frame.across.map(Math.abs))).toBeLessThan(1.3);
    const earth = frame.across.at(-1)!;
    expect(earth).toBeLessThan(-1);
    expect(earth).toBeGreaterThan(-16 / 9);
  });

  it("from Earth: circles every 5° about the centre's direction, the 9 pc sphere's 22.0° edge and a 0.5° Moon circle, as sky figures only", () => {
    const { sets, figures, scene } = captured("earth-all");
    expect(sets.map((set) => set.id)).toEqual([MEMBERS_ID, ALDEBARAN_ID]);
    const centre = { raDeg: HR24_CENTRE.raDeg, decDeg: HR24_CENTRE.decDeg };
    const radius = (figure: SkyFigureInput) => {
      const about = figure.id === "scale-sky-moon" ? MOON_CENTRE : centre;
      const ends = figure.segments!.map(([a]) => angleDeg(a as typeof centre, about));
      expect(Math.max(...ends) - Math.min(...ends)).toBeLessThan(1e-9);
      return ends[0]!;
    };
    const radii = Object.fromEntries(figures.map((figure) => [figure.id, radius(figure)]));
    expect(radii["scale-sky-5deg"]).toBeCloseTo(5, 9);
    expect(radii["scale-sky-20deg"]).toBeCloseTo(20, 9);
    expect(2 * radii["scale-sky-sphere"]!).toBeCloseTo(21.99, 2);
    expect(2 * radii["scale-sky-moon"]!).toBeCloseTo(0.5, 9);
    expect(angleDeg(MOON_CENTRE, centre)).toBeCloseTo(17.5, 9);
    for (const figure of figures) expect(figure.description).toMatch(/^Display aid/);
    const pose = scene.camera.pose as { lookOut: string; raDeg: number; decDeg: number; fovDeg: number };
    expect(pose.lookOut).toBe("earth");
    expect(pose.raDeg).toBeCloseTo(HR24_CENTRE.raDeg, 6);
    expect(pose.fovDeg).toBe(45);
  });
});
