// O-112 T-520: the distance line (scale-aids note, "distanceLine"): the distance text, input checks at the call and at build, the label at the middle, hiding with either end's set
// under views and by its switch, and the line between the ends' drawn places.
import { Group, LineSegments, PerspectiveCamera } from "three";
import { describe, expect, it } from "vitest";
import { distanceLine, KM_PER_PC, Scene, SceneError, type FixedPointsInput } from "../src/api";
import { earth, sun } from "../src/api/bodies";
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
import { formatDistance } from "../src/shelf/distanceLine/factory";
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

const line = (input: Record<string, unknown> = {}) =>
  distanceLine({ id: "span", to: { set: "stars", centerKm: [153 * KM_PER_LY, 0, 0] }, ...input } as never);

const provenance = { sourceType: "illustrative", sources: ["Made up"], accuracy: "None claimed.", notes: "Fixture." };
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

describe("formatDistance", () => {
  const rows: readonly (readonly [number, "ly" | "pc", string])[] = [
    [153 * KM_PER_LY, "ly", "153 light-years"],
    [152.6 * KM_PER_LY, "ly", "153 light-years"],
    [10 * KM_PER_LY, "ly", "10 light-years"],
    [9.96 * KM_PER_LY, "ly", "10 light-years"],
    [2.54 * KM_PER_LY, "ly", "2.5 light-years"],
    [KM_PER_LY, "ly", "1 light-year"],
    [47 * KM_PER_PC, "pc", "47 parsecs"],
    [KM_PER_PC, "pc", "1 parsec"],
    [0.5 * KM_PER_PC, "pc", "0.5 parsecs"],
  ];
  it.each(rows)("%d km in %s reads %s", (km, units, text) => expect(formatDistance(km, units)).toBe(text));
});

describe("distanceLine refuses bad input at the call (bad-part)", () => {
  const rows: readonly (readonly [string, () => unknown, string])[] = [
    ["not an object", () => distanceLine(null as never), "give a { id, to } object"],
    ["blank id", () => line({ id: " " }), "id must be"],
    ["no end", () => line({ to: undefined }), "to must be a body id or a { set, centerKm? } object"],
    ["end of a number", () => line({ from: 3 }), "from must be a body id"],
    ["end without a set", () => line({ to: { centerKm: [0, 0, 0] } }), "to must be a body id"],
    ["centre of two numbers", () => line({ to: { set: "stars", centerKm: [1, 2] } }), "to.centerKm must be three"],
    ["blank label", () => line({ label: " " }), "label"],
    ["unknown units", () => line({ units: "au" }), 'units must be "ly" or "pc"'],
    ["bad colour", () => line({ color: "#zz" }), "color must be a CSS colour"],
  ];
  it.each(rows)("%s", (_name, run, expected) => {
    const result = message(run);
    expect(result).toMatch(/^bad-part: /);
    expect(result).toContain(expected);
  });

  it("accepts a full input", () => {
    expect(message(() => line({ from: "sun", label: "x", units: "pc", color: "#fff" }))).toBe("accepted");
  });
});

describe("distanceLine in a scene", () => {
  it("refuses at build an unknown body or set, and a body in place of a set (bad-part)", async () => {
    const prepare = async (part: unknown) => definitionOf(scene().addParts([part as never])).prepare!();
    await expect(prepare(line({ to: { set: "nowhere" } }))).rejects.toMatchObject({ code: "bad-part" });
    await expect(prepare(line({ to: "nowhere" }))).rejects.toMatchObject({ code: "bad-part" });
    await expect(prepare(line({ to: { set: "sun" } }))).rejects.toMatchObject({
      message: expect.stringContaining('"sun" is not a fixed-point set in the scene'),
    });
    await expect(prepare(line())).resolves.toBeUndefined();
  });

  it("refuses ends about different bodies at build (bad-part)", () => {
    expect(() =>
      definitionOf(
        scene()
          .addBody(earth)
          .addParts([line({ from: "earth" })]),
      ),
    ).toThrow(/same body/);
  });

  it("labels the middle with the distance, a host label replacing it, about the set's centre body", () => {
    const labelOf = (input: Record<string, unknown> = {}) =>
      definitionOf(scene().addParts([line(input)])).labels!.find((l) => l.id === "span-label")!;
    expect(labelOf().label).toBe("153 light-years");
    expect(labelOf().anchor).toMatchObject({ plane: "EQJ", center: "sun", positionKm: [76.5 * KM_PER_LY, 0, 0] });
    expect(labelOf({ units: "pc" }).label).toBe("47 parsecs");
    expect(labelOf({ label: "Sun to cluster" }).label).toBe("Sun to cluster");
    expect(labelOf({ to: { set: "stars" } }).label).toBe("0 light-years");
  });

  it("follows both ends: hidden where the view hides either set, shown where it shows both", () => {
    const part = line({ from: { set: "other", centerKm: [0, 0, 0] } });
    const definition = definitionOf(
      scene()
        .addParts([part])
        .setViews(
          [
            { id: "a", label: "A", objects: ["stars", "other"] },
            { id: "b", label: "B", objects: ["other"] },
            { id: "c", label: "C", objects: ["stars"] },
          ],
          { place: "top-bar" },
        ),
    );
    const visibleIn = (viewId: string): boolean => {
      const placedAid = fakeAid(part);
      const { ctx } = makeContext({
        controls: {
          aidLook: aidLookOf({}, undefined),
          viewHidden: hiddenByView(definition.views, viewById(definition.views, viewId), definition.experience),
        },
        runtime: { aids: { makers: [], stage: { placeAids, withAidLabels } } },
      });
      placeAids({ ...ctx, aids: [placedAid] }, T0, { absoluteOf: () => [0, 0, 0] } as unknown as PlacedScene);
      return placedAid.view.group.visible;
    };
    expect(aidOf(part).follows).toEqual(["other", "stars"]);
    expect([visibleIn("a"), visibleIn("b"), visibleIn("c")]).toEqual([true, false, false]);
  });

  it("is hidden by its switch", () => {
    const part = line();
    const look = aidLookOf({}, undefined);
    const run = (on: boolean) => {
      const placedAid = fakeAid(part);
      const { ctx } = makeContext({
        controls: { aidLook: { ...look, distanceLines: { ...look.distanceLines, on } } },
        runtime: { aids: { makers: [], stage: { placeAids, withAidLabels } } },
      });
      placeAids({ ...ctx, aids: [placedAid] }, T0, { absoluteOf: () => [0, 0, 0] } as unknown as PlacedScene);
      return placedAid.view.group.visible;
    };
    expect([run(true), run(false)]).toEqual([true, false]);
  });
});

/** The part as the stage holds it, with a stand-in view (the stage only reads its group's visibility). */
function fakeAid(part: unknown): PlacedAid & { view: SceneAidView } {
  const aid = aidOf(part);
  const view: SceneAidView = { group: new Group(), frame: () => false, dispose: () => undefined };
  return { part: aid, view, shown: true, dispose: () => undefined };
}

describe("distanceLine drawing", () => {
  const k = trueScale.linearUnitsPerKm!;
  const layer = { id: "stars", center: "earth", positionsKm: new Float64Array([2e6, 0, 0, 0, 4e6, 0]) };
  const fixedSet = (id: string) => (id === "stars" ? (layer as unknown as FixedPointsLayer) : undefined);
  const absoluteOf = (id: BodyId): RenderVector => (id === "earth" ? [3, 4, 5] : [0, 0, 0]);
  const positions = (view: SceneAidView) =>
    (view.group.children[0] as LineSegments).geometry.getAttribute("position").array as Float32Array;

  it("runs from the first end to the second between their drawn places, at the distanceLines.opacity look", async () => {
    const view = await viewOf(line({ from: { set: "stars", centerKm: [0, 0, 0] }, to: { set: "stars" } }));
    expect(view.frame(frameOf({ absoluteOf, fixedSet }))).toBe(true);
    const out = positions(view);
    const end = eqjToRenderVector([1e6 * k, 2e6 * k, 0]);
    [3, 4, 5, 3 + end[0], 4 + end[1], 5 + end[2]].forEach((v, i) => expect(out[i]).toBeCloseTo(v, 3));
    const material = (view.group.children[0] as LineSegments).material as { opacity: number };
    expect(material.opacity).toBe(0.6);
    expect(view.frame(frameOf({ absoluteOf, fixedSet }))).toBe(false);
    expect(
      view.frame(frameOf({ absoluteOf, fixedSet, look: aidLookOf({ distanceLines: { opacity: 0.2 } }, undefined) })),
    ).toBe(true);
    expect(material.opacity).toBe(0.2);
  });

  it("draws nothing until its set is there", async () => {
    const view = await viewOf(line());
    expect(view.frame(frameOf())).toBe(false);
    expect(view.group.children).toHaveLength(0);
  });
});
