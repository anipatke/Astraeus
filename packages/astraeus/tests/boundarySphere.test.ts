// O-112 T-515: the boundary sphere (scale-aids note, "boundarySphere"): input checks at the call and at build, hiding with its set under views, its centre (`centerKm` or the set's
// middle), the edge-lit shader and equator ring, and the switch.
import { Group, Mesh, PerspectiveCamera, ShaderMaterial } from "three";
import { describe, expect, it } from "vitest";
import { boundarySphere, KM_PER_PC, Scene, SceneError, type FixedPointsInput } from "../src/api";
import { sun } from "../src/api/bodies";
import { definitionOf } from "../src/api/definitionOf";
import { placeAids, withAidLabels } from "../src/app/aidStage";
import type { AidFrame, PlacedAid, SceneAidPart, SceneAidView } from "../src/app/aidContract";
import type { FixedPointsLayer } from "../src/app/experienceDefinition";
import { FloatingOrigin } from "../src/app/floatingOrigin";
import { aidLookOf } from "../src/app/look";
import { eqjToRenderVector, type RenderVector } from "../src/app/renderCoordinates";
import type { PlacedScene } from "../src/app/sceneFrame";
import { hiddenByView, viewById } from "../src/app/viewHiding";
import type { BodyId } from "../src/core/body";
import { KM_PER_LY } from "../src/core/constants";
import { trueScale } from "../src/presentation/scalePolicy";
import { planeBasis } from "../src/shelf/aid";
import { makeContext, T0 } from "./helpers/frameContext";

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

const message = (call: () => unknown): string => {
  try {
    call();
  } catch (error) {
    expect(error).toBeInstanceOf(SceneError);
    return `${(error as SceneError).code}: ${(error as SceneError).message}`;
  }
  return "accepted";
};

const sphere = (input: Record<string, unknown> = {}) =>
  boundarySphere({ id: "edge", set: "stars", radiusKm: 1e6, ...input } as never);

const provenance = {
  sourceType: "illustrative",
  sources: ["Made up"],
  accuracy: "None claimed.",
  notes: "Fixture.",
} as const;
const stars = (id: string): FixedPointsInput =>
  ({
    id,
    label: id,
    plane: "EQJ",
    positionsKm: [2e6, 0, 0, 0, 4e6, 0],
    colors: [1, 1, 1, 1, 1, 1],
    sizesPx: [2, 3],
    provenance,
  }) as FixedPointsInput;
const scene = () => new Scene().addBody(sun).addFixedPoints(stars("stars")).addFixedPoints(stars("other"));

describe("boundarySphere refuses bad input at the call (bad-part)", () => {
  const rows: readonly (readonly [string, () => unknown, string])[] = [
    ["not an object", () => boundarySphere(null as never), "give a { id, set, radiusKm } object"],
    ["blank id", () => sphere({ id: " " }), "id must be"],
    ["blank set", () => sphere({ set: "" }), "set"],
    ["radius 0", () => sphere({ radiusKm: 0 }), "radiusKm must be a finite number above 0"],
    ["radius NaN", () => sphere({ radiusKm: Number.NaN }), "radiusKm must be a finite number above 0"],
    ["radius missing", () => sphere({ radiusKm: undefined }), "radiusKm must be a finite number above 0"],
    ["blank label", () => sphere({ label: " " }), "label"],
    ["unknown units", () => sphere({ units: "au" }), 'units must be "ly" or "pc"'],
    ["centre of two numbers", () => sphere({ centerKm: [1, 2] }), "centerKm must be three finite numbers"],
    ["centre with NaN", () => sphere({ centerKm: [1, 2, Number.NaN] }), "centerKm must be three finite numbers"],
    ["unknown plane", () => sphere({ plane: "horizon" }), "plane must be one of"],
    ["bad colour", () => sphere({ color: "#zz" }), "color must be a CSS colour"],
  ];
  it.each(rows)("%s", (_name, run, expected) => {
    const result = message(run);
    expect(result).toMatch(/^bad-part: /);
    expect(result).toContain(expected);
  });

  it("accepts a full input", () => {
    expect(message(() => sphere({ label: "30 pc", centerKm: [1, 2, 3], plane: "galactic", color: "#fff" }))).toBe(
      "accepted",
    );
  });
});

describe("boundarySphere in a scene", () => {
  it("refuses at build a set the scene does not hold (bad-part), and builds one it holds", async () => {
    await expect(definitionOf(scene().addParts([sphere({ set: "nowhere" })])).prepare!()).rejects.toMatchObject({
      code: "bad-part",
    });
    await expect(definitionOf(scene().addParts([sphere()])).prepare!()).resolves.toBeUndefined();
  });

  it("refuses at build a set that names a scene object which is not a fixed-point set (bad-part)", async () => {
    await expect(definitionOf(scene().addParts([sphere({ set: "sun" })])).prepare!()).rejects.toMatchObject({
      code: "bad-part",
      message: expect.stringContaining('"sun" is not a fixed-point set in the scene'),
    });
  });

  it("names itself as a host label on the equator at the set's middle, about the set's centre body; none without a label", () => {
    const k = (id: string) =>
      definitionOf(scene().addParts([sphere({ label: "30 pc" })])).labels!.filter((l) => l.id === id);
    const [label] = k("edge-label");
    expect(label!.label).toBe("30 pc · 0 light-years");
    expect(label!.anchor).toMatchObject({ plane: "EQJ", center: "sun", positionKm: [1e6 + 1e6, 2e6, 0] });
    const given = definitionOf(scene().addParts([sphere({ label: "x", centerKm: [0, 0, 5e6] })])).labels!;
    expect(given.find((l) => l.id === "edge-label")!.anchor).toMatchObject({ positionKm: [1e6, 0, 5e6] });
    expect(definitionOf(scene().addParts([sphere()])).labels!.find((l) => l.id === "edge-label")!.label).toBe(
      "0 light-years",
    );
  });

  const textRows: [string, Record<string, unknown>, string][] = [
    ["label and units default", { label: "Tidal radius", radiusKm: 33 * KM_PER_LY }, "Tidal radius · 33 light-years"],
    ["no label", { radiusKm: 33 * KM_PER_LY }, "33 light-years"],
    ["pc", { radiusKm: 10 * KM_PER_PC, units: "pc" }, "10 parsecs"],
    ["label and pc", { label: "Edge", radiusKm: 1 * KM_PER_PC, units: "pc" }, "Edge · 1 parsec"],
    ["under 10 ly", { radiusKm: 2.54 * KM_PER_LY }, "2.5 light-years"],
  ];
  it.each(textRows)("text of the name: %s", (_n, input, text) => {
    const labels = definitionOf(scene().addParts([sphere(input)])).labels!;
    expect(labels.find((l) => l.id === "edge-label")!.label).toBe(text);
  });

  it("hides where the view hides its set, and shows where the set shows (through hiddenByView)", () => {
    const part = sphere();
    const withViews = scene()
      .addParts([part])
      .setViews(
        [
          { id: "a", label: "A", objects: ["stars", "other"] },
          { id: "b", label: "B", objects: ["other"] },
        ],
        { place: "top-bar" },
      );
    const definition = definitionOf(withViews);
    const visibleIn = (viewId: string): boolean => {
      const view = fakeAid(part);
      const { ctx } = makeContext({
        controls: {
          aidLook: aidLookOf({}, undefined),
          viewHidden: hiddenByView(definition.views, viewById(definition.views, viewId), definition.experience),
        },
        runtime: { aids: { makers: [], stage: { placeAids, withAidLabels } } },
      });
      placeAids({ ...ctx, aids: [view] }, T0, { absoluteOf: () => [0, 0, 0] } as unknown as PlacedScene);
      return view.view.group.visible;
    };
    expect(aidOf(part).follows).toBe("stars");
    expect(visibleIn("a")).toBe(true);
    expect(visibleIn("b")).toBe(false);
  });

  it("is hidden by its switch", () => {
    const part = sphere();
    const look = aidLookOf({}, undefined);
    const run = (on: boolean) => {
      const placedAid = fakeAid(part);
      const { ctx } = makeContext({
        controls: { aidLook: { ...look, boundarySpheres: { ...look.boundarySpheres, on } } },
        runtime: { aids: { makers: [], stage: { placeAids, withAidLabels } } },
      });
      placeAids({ ...ctx, aids: [placedAid] }, T0, { absoluteOf: () => [0, 0, 0] } as unknown as PlacedScene);
      return placedAid.view.group.visible;
    };
    expect(run(true)).toBe(true);
    expect(run(false)).toBe(false);
  });
});

/** The part as the stage holds it, with a stand-in view (the stage only reads its group's visibility). */
function fakeAid(part: unknown): PlacedAid & { view: SceneAidView } {
  const aid = aidOf(part);
  const view: SceneAidView = { group: new Group(), frame: () => false, dispose: () => undefined };
  return { part: aid, view, shown: true, dispose: () => undefined };
}

describe("boundarySphere drawing", () => {
  const k = trueScale.linearUnitsPerKm!;
  const layer = { id: "stars", center: "earth", positionsKm: new Float64Array([2e6, 0, 0, 0, 4e6, 0]) };
  const fixedSet = (id: string) => (id === "stars" ? (layer as unknown as FixedPointsLayer) : undefined);
  const absoluteOf = (id: BodyId): RenderVector => (id === "earth" ? [3, 4, 5] : [0, 0, 0]);
  const meshOf = (view: SceneAidView) => view.group.children[0] as Mesh<never, ShaderMaterial>;

  it("stands at centerKm about the set's centre body when given, else at the set's middle, scaled to radius x linearUnitsPerKm", async () => {
    const near = (got: ArrayLike<number>, want: RenderVector) =>
      want.forEach((v, i) => expect(got[i]).toBeCloseTo(v, 9));
    const middle = await viewOf(sphere());
    middle.frame(frameOf({ absoluteOf, fixedSet }));
    const m = eqjToRenderVector([1e6 * k, 2e6 * k, 0]);
    near(meshOf(middle).position.toArray(), [3 + m[0], 4 + m[1], 5 + m[2]]);
    expect(meshOf(middle).scale.x).toBeCloseTo(1e6 * k, 12);
    const given = await viewOf(sphere({ centerKm: [0, 0, 5e6] }));
    given.frame(frameOf({ absoluteOf, fixedSet }));
    const c = eqjToRenderVector([0, 0, 5e6 * k]);
    near(meshOf(given).position.toArray(), [3 + c[0], 4 + c[1], 5 + c[2]]);
  });

  it("draws an edge-lit sphere seen from both sides, writing no depth, at the boundarySpheres.opacity look", async () => {
    const view = await viewOf(sphere());
    const material = meshOf(view).material;
    expect(material.side).toBe(2); // DoubleSide
    expect(material.depthWrite).toBe(false);
    expect(material.fragmentShader).toContain("1.0 - abs(dot(");
    expect(material.fragmentShader).toContain("uOpacity * edge * edge");
    expect(material.uniforms.uOpacity!.value).toBe(0.25);
    expect(view.frame(frameOf({ look: aidLookOf({ boundarySpheres: { opacity: 0.6 } } as never, undefined) }))).toBe(
      true,
    );
    expect(material.uniforms.uOpacity!.value).toBe(0.6);
  });

  it("draws the equator ring in the chosen plane at the radius", async () => {
    const view = await viewOf(sphere({ plane: "galactic", radiusKm: 30 * KM_PER_PC }));
    view.frame(frameOf());
    const out = (
      view.group.children[1] as unknown as { geometry: { getAttribute: (n: string) => { array: Float32Array } } }
    ).geometry.getAttribute("position").array;
    const n = planeBasis("galactic").n;
    for (let i = 0; i < out.length; i += 3) {
      const eqj = [out[i]!, -out[i + 2]!, out[i + 1]!];
      expect(Math.hypot(...eqj) / (30 * KM_PER_PC * k)).toBeCloseTo(1, 5);
      expect((eqj[0]! * n[0] + eqj[1]! * n[1] + eqj[2]! * n[2]) / (30 * KM_PER_PC * k)).toBeCloseTo(0, 5);
    }
    expect(view.frame(frameOf())).toBe(false);
  });
});
