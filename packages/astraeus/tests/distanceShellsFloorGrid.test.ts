// O-112 T-514: the distance rings and the floor grid (scale-aids note, "distanceShells", "floorGrid"): their input checks at the call and at build, ring geometry in the chosen
// plane under True scale, the globe's three circles, the staggered ring names, and the grid's plane axes and spacing look (a uniform, no new geometry).
import { BufferAttribute, BufferGeometry, LineSegments, PerspectiveCamera, ShaderMaterial, Vector3 } from "three";
import { describe, expect, it } from "vitest";
import { distanceShells, floorGrid, KM_PER_PC, Scene, SceneError, type DistanceShellsInput } from "../src/api";
import { sun, earth } from "../src/api/bodies";
import { definitionOf } from "../src/api/definitionOf";
import type { AidFrame, SceneAidPart, SceneAidView } from "../src/app/aidContract";
import type { FixedPointsLayer } from "../src/app/experienceDefinition";
import { FloatingOrigin } from "../src/app/floatingOrigin";
import { aidLookOf } from "../src/app/look";
import { eqjToRenderVector, type RenderVector } from "../src/app/renderCoordinates";
import type { BodyId } from "../src/core/body";
import { trueScale } from "../src/presentation/scalePolicy";
import { planeBasis, type Vec3 } from "../src/shelf/aid";

const aidOf = (part: unknown): SceneAidPart => (part as { aid: SceneAidPart }).aid;
const viewOf = async (part: unknown): Promise<SceneAidView> => (await aidOf(part).load())();

const frameOf = (over: Partial<AidFrame> = {}): AidFrame => ({
  timeUtcMs: 0,
  origin: new FloatingOrigin(),
  camera: new PerspectiveCamera(),
  policy: trueScale,
  absoluteOf: () => [0, 0, 0],
  centre: "sun" as BodyId,
  fixedSet: () => undefined,
  look: undefined,
  widthPx: 800,
  heightPx: 600,
  up: [0, 1, 0],
  ...over,
});

const dot = (a: ArrayLike<number>, b: ArrayLike<number>): number => a[0]! * b[0]! + a[1]! * b[1]! + a[2]! * b[2]!;
const norm = (a: ArrayLike<number>): number => Math.sqrt(dot(a, a));
/** A render-frame point back in EQJ (render is EQJ (x, z, -y)). */
const eqjOf = (r: ArrayLike<number>): Vec3 => [r[0]!, -r[2]!, r[1]!];

const message = (call: () => unknown): string => {
  try {
    call();
  } catch (error) {
    expect(error).toBeInstanceOf(SceneError);
    return `${(error as SceneError).code}: ${(error as SceneError).message}`;
  }
  return "accepted";
};

const shell = (radiusKm: number, label = `${radiusKm}`) => ({ radiusKm, label });
const shells = (input: Record<string, unknown>) =>
  distanceShells({ id: "rings", shells: [shell(1e6), shell(2e6)], ...input } as unknown as DistanceShellsInput);
const grid = (input: Record<string, unknown>) => floorGrid({ id: "grid", spacingKm: 1e6, ...input } as never);

describe("distanceShells and floorGrid refuse bad input at the call (bad-part)", () => {
  const rows: readonly (readonly [string, () => unknown, string])[] = [
    ["shells: not an object", () => distanceShells(null as never), "give a { id, shells } object"],
    ["shells: blank id", () => shells({ id: " " }), "id must be"],
    ["shells: no rings", () => shells({ shells: [] }), "shells must be a non-empty list"],
    ["shells: 13 rings", () => shells({ shells: Array.from({ length: 13 }, (_, i) => shell(i + 1)) }), "at most 12"],
    ["shells: radius 0", () => shells({ shells: [shell(0)] }), "shells[0].radiusKm must be a finite number above 0"],
    ["shells: radius NaN", () => shells({ shells: [shell(Number.NaN)] }), "radiusKm must be a finite number above 0"],
    ["shells: equal radii", () => shells({ shells: [shell(2), shell(2)] }), "shells[1].radiusKm must be above"],
    ["shells: decreasing", () => shells({ shells: [shell(3), shell(2)] }), "shells[1].radiusKm must be above"],
    ["shells: blank label", () => shells({ shells: [shell(1, " ")] }), "shells[0].label"],
    ["shells: unknown plane", () => shells({ plane: "horizon" }), "plane must be one of"],
    ["shells: unknown form", () => shells({ form: "cube" }), 'form must be "ring" or "globe"'],
    ["shells: bad colour", () => shells({ color: "not a colour" }), "color must be a CSS colour"],
    ["shells: blank centre", () => shells({ center: "" }), "center must be a body id"],
    ["grid: not an object", () => floorGrid(7 as never), "give a { id, spacingKm } object"],
    ["grid: spacing 0", () => grid({ spacingKm: 0 }), "spacingKm must be a finite number above 0"],
    ["grid: spacing missing", () => grid({ spacingKm: undefined }), "spacingKm must be a finite number above 0"],
    ["grid: 3 cells", () => grid({ cells: 3 }), "cells must be a whole number from 4 to 80"],
    ["grid: 81 cells", () => grid({ cells: 81 }), "cells must be a whole number from 4 to 80"],
    ["grid: 4.5 cells", () => grid({ cells: 4.5 }), "cells must be a whole number from 4 to 80"],
    ["grid: unknown plane", () => grid({ plane: "horizon" }), "plane must be one of"],
    ["grid: centre not an object", () => grid({ center: "sun" }), "center must be { body }"],
    ["grid: centre point of two numbers", () => grid({ center: { positionKm: [1, 2], plane: "EQJ" } }), "positionKm"],
    ["grid: centre point not EQJ", () => grid({ center: { positionKm: [1, 2, 3], plane: "ecliptic-j2000" } }), "EQJ"],
    ["grid: blank set", () => grid({ center: { set: "" } }), "center.set"],
    ["grid: bad colour", () => grid({ color: "#zz" }), "color must be a CSS colour"],
  ];
  it.each(rows)("%s", (_name, run, expected) => {
    const result = message(run);
    expect(result).toMatch(/^bad-part: /);
    expect(result).toContain(expected);
  });

  it.each([
    [
      "shells: 12 rings, globe, galactic, a body from astraeus",
      () =>
        shells({
          shells: Array.from({ length: 12 }, (_, i) => shell(i + 1)),
          form: "globe",
          plane: "galactic",
          center: sun,
        }),
    ],
    ["grid: 4 cells", () => grid({ cells: 4 })],
    ["grid: 80 cells about a set", () => grid({ cells: 80, center: { set: "stars" } })],
    ["grid: about a point", () => grid({ center: { positionKm: [1, 2, 3], plane: "EQJ", center: "earth" } })],
  ])("accepts %s", (_name, run) => {
    expect(message(run)).toBe("accepted");
  });
});

describe("distanceShells and floorGrid in a scene", () => {
  const scene = () => new Scene().addBody(sun).addBody(earth);

  it("refuses at build a centre body or set the scene does not hold (bad-part), and builds one it holds", async () => {
    for (const part of [
      shells({ center: "mars" }),
      grid({ center: { body: "mars" } }),
      grid({ center: { set: "nowhere" } }),
      grid({ center: { positionKm: [1, 2, 3], plane: "EQJ", center: "mars" } }),
    ])
      await expect(definitionOf(scene().addParts([part])).prepare!()).rejects.toMatchObject({ code: "bad-part" });
    const held = definitionOf(scene().addParts([shells({ center: earth }), grid({ center: { body: "earth" } })]));
    await expect(held.prepare!()).resolves.toBeUndefined();
    expect(held.aids!.makers).toHaveLength(2);
  });

  it("refuses at build a grid centre set that names a body, not a fixed-point set (bad-part), naming it", async () => {
    await expect(definitionOf(scene().addParts([grid({ center: { set: "earth" } })])).prepare!()).rejects.toMatchObject(
      { code: "bad-part", message: expect.stringContaining('"earth" is not a fixed-point set in the scene') },
    );
  });

  it("shares the part id namespace: a repeated id is duplicate-id", () => {
    expect(message(() => scene().addParts([shells({}), shells({})]))).toMatch(/^duplicate-id: /);
    expect(message(() => scene().addParts([shells({ id: "x" }), grid({ id: "x" })]))).toMatch(/^duplicate-id: /);
  });

  it("puts the ring names in the scene's labels, about the scene's centre when the rings have none", () => {
    const definition = definitionOf(scene().addParts([shells({})]));
    const labels = definition.labels!;
    expect(labels.map(({ id }) => id)).toEqual([1, 2].flatMap((i) => [1, 2, 3, 4].map((k) => `rings-${i}-${k}`)));
    for (const label of labels) expect(label.anchor).toMatchObject({ plane: "EQJ", center: "sun" });
    const about = definitionOf(scene().addParts([shells({ center: "earth" })])).labels!;
    for (const label of about) expect(label.anchor).toMatchObject({ center: "earth" });
  });

  it("names each ring at four points 90 degrees apart, each ring's set turned 22.5 degrees from the one inside it", () => {
    const basis = planeBasis("ecliptic");
    const labels = aidOf(shells({ plane: "ecliptic", shells: [shell(1e6), shell(2e6), shell(3e6)] })).labels!;
    expect(labels).toHaveLength(12);
    labels.forEach((label, at) => {
      const i = Math.floor(at / 4);
      const k = at % 4;
      const p = (label.anchor as { positionKm: Vec3 }).positionKm;
      expect(norm(p)).toBeCloseTo((i + 1) * 1e6, 3);
      expect(dot(p, basis.n) / norm(p)).toBeCloseTo(0, 12);
      const angle = Math.atan2(dot(p, basis.v), dot(p, basis.u));
      const expected = ((i * 22.5 + k * 90) * Math.PI) / 180;
      expect(Math.cos(angle - expected)).toBeCloseTo(1, 12); // the same direction, whichever turn atan2 reports
      expect(label.label).toBe(`${(i + 1) * 1e6}`);
    });
  });
});

describe("distance ring geometry", () => {
  const positions = (view: SceneAidView): Float32Array =>
    (view.group.children[0] as LineSegments<BufferGeometry>).geometry.getAttribute("position").array as Float32Array;

  it("draws each ring at radius x linearUnitsPerKm under True scale, in the chosen plane, about the centre", async () => {
    const k = trueScale.linearUnitsPerKm!;
    for (const plane of ["galactic", "ecliptic", "equatorial"] as const) {
      const radii = [10 * KM_PER_PC, 30 * KM_PER_PC];
      const view = await viewOf(shells({ plane, shells: radii.map((r) => shell(r)), center: "earth" }));
      const centre: RenderVector = [5, -2, 7];
      const origin = new FloatingOrigin();
      origin.set([1, 1, 1]);
      expect(view.frame(frameOf({ origin, absoluteOf: (id) => (id === "earth" ? centre : [0, 0, 0]) }))).toBe(true);
      const out = positions(view);
      const n = planeBasis(plane).n;
      expect(out.length).toBe(radii.length * 128 * 6);
      for (let i = 0; i < out.length; i += 3) {
        const local = eqjOf([out[i]! - 4, out[i + 1]! + 3, out[i + 2]! - 6]); // back to the centre: + origin - centre
        const radius = radii[Math.floor(i / (128 * 6))]! * k;
        expect(norm(local) / radius).toBeCloseTo(1, 5);
        expect(dot(local, n) / radius).toBeCloseTo(0, 5);
      }
      expect(view.frame(frameOf({ origin, absoluteOf: () => centre }))).toBe(false); // nothing moved
      view.dispose();
    }
  });

  it("draws a globe as three great circles per distance: in the plane and in the two planes through its normal", async () => {
    const basis = planeBasis("galactic");
    const view = await viewOf(shells({ plane: "galactic", form: "globe", shells: [shell(1e6)] }));
    view.frame(frameOf());
    const out = positions(view);
    expect(out.length).toBe(3 * 128 * 6);
    const normals = [basis.n, basis.u, basis.v];
    normals.forEach((normal, c) => {
      for (let i = c * 128 * 6; i < (c + 1) * 128 * 6; i += 3) {
        const p = eqjOf([out[i]!, out[i + 1]!, out[i + 2]!]);
        expect(dot(p, normal) / norm(p)).toBeCloseTo(0, 5);
      }
    });
  });

  it("follows the distanceShells.opacity look", async () => {
    const view = await viewOf(shells({}));
    const material = (view.group.children[0] as LineSegments).material as { opacity: number };
    view.frame(frameOf());
    expect(material.opacity).toBe(0.35);
    const look = aidLookOf({ distanceShells: { opacity: 0.8 } }, undefined);
    expect(view.frame(frameOf({ look }))).toBe(true);
    expect(material.opacity).toBe(0.8);
  });
});

describe("floor grid geometry", () => {
  const partsOf = (view: SceneAidView) => {
    const lines = view.group.children[0] as LineSegments<BufferGeometry, ShaderMaterial>;
    return { geometry: lines.geometry, uniforms: lines.material.uniforms };
  };
  const vec = (value: unknown): Vec3 => (value as Vector3).toArray() as unknown as Vec3;

  it("lays its lines in the plane basis, one cell spacingKm x linearUnitsPerKm, cells across", async () => {
    const k = trueScale.linearUnitsPerKm!;
    for (const plane of ["galactic", "ecliptic", "equatorial"] as const) {
      const view = await viewOf(grid({ plane, spacingKm: KM_PER_PC, cells: 10 }));
      view.frame(frameOf());
      const { geometry, uniforms } = partsOf(view);
      const basis = planeBasis(plane);
      const cell = KM_PER_PC * k;
      for (const [axis, uniform] of [
        [basis.u, uniforms.uU],
        [basis.v, uniforms.uV],
      ] as const) {
        const got = vec(uniform!.value);
        const want = eqjToRenderVector(axis.map((v) => v * cell) as unknown as Vec3);
        got.forEach((value, i) => expect(value / cell).toBeCloseTo(want[i]! / cell, 6));
        expect(dot(eqjOf(got), basis.n) / cell).toBeCloseTo(0, 6);
      }
      const cells = geometry.getAttribute("position").array as Float32Array;
      expect(cells.length).toBe(2 * 11 * 6); // 11 lines each way
      for (let i = 0; i < cells.length; i += 3) {
        expect(Math.max(Math.abs(cells[i]!), Math.abs(cells[i + 1]!))).toBe(5);
        expect(cells[i + 2]).toBe(0);
      }
    }
  });

  it("rescales its cells by the floorGrid.spacing look through a uniform, without new geometry, at the floorGrid.opacity look", async () => {
    const view = await viewOf(grid({}));
    expect(view.frame(frameOf())).toBe(true);
    const { geometry, uniforms } = partsOf(view);
    const attribute = geometry.getAttribute("position") as BufferAttribute;
    const { array, version } = attribute;
    expect(uniforms.uScale!.value).toBe(1);
    expect(uniforms.uOpacity!.value).toBe(0.3);
    expect(view.frame(frameOf())).toBe(false);
    const look = aidLookOf({ floorGrid: { spacing: 2, opacity: 0.6 } }, undefined);
    expect(view.frame(frameOf({ look }))).toBe(true);
    expect(uniforms.uScale!.value).toBe(2);
    expect(uniforms.uOpacity!.value).toBe(0.6);
    expect(partsOf(view).geometry).toBe(geometry);
    expect(geometry.getAttribute("position")).toBe(attribute);
    expect(attribute.array).toBe(array);
    expect(attribute.version).toBe(version);
    expect(uniforms.uRadius!.value).toBeCloseTo(12 * 1e6 * trueScale.linearUnitsPerKm! * 2, 6);
  });

  it("stands about a body, a fixed-point set's middle, or a point from a body", async () => {
    const k = trueScale.linearUnitsPerKm!;
    const earthAt: RenderVector = [3, 4, 5];
    const absoluteOf = (id: BodyId): RenderVector => (id === "earth" ? earthAt : [0, 0, 0]);
    const layer = { id: "stars", center: "earth", positionsKm: new Float64Array([2e6, 0, 0, 0, 4e6, 0]) };
    const fixedSet = (id: string) => (id === "stars" ? (layer as unknown as FixedPointsLayer) : undefined);
    const offsetOf = async (center: unknown): Promise<Vec3> => {
      const view = await viewOf(grid({ center }));
      view.frame(frameOf({ absoluteOf, fixedSet }));
      return vec(partsOf(view).uniforms.uOffset!.value);
    };
    const near = (got: Vec3, want: RenderVector) => got.forEach((v, i) => expect(v).toBeCloseTo(want[i]!, 9));
    near(await offsetOf(undefined), [0, 0, 0]);
    near(await offsetOf({ body: "earth" }), earthAt);
    const middle = eqjToRenderVector([1e6 * k, 2e6 * k, 0]);
    near(await offsetOf({ set: "stars" }), [3 + middle[0], 4 + middle[1], 5 + middle[2]]);
    const point = eqjToRenderVector([0, 0, 5e6 * k]);
    near(await offsetOf({ positionKm: [0, 0, 5e6], plane: "EQJ", center: "earth" }), [
      3 + point[0],
      4 + point[1],
      5 + point[2],
    ]);
  });
});
