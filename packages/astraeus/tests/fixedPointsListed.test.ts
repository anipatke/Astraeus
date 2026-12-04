// O-103 T-473: the experimental fixed-point layer's `listed: false`, against a made-up set (ARCH-03): a set that only adds to another set's look has no Object menu item and no label.
import { describe, expect, it } from "vitest";
import { Scene, SceneError, type FixedPointsInput } from "../src/api";
import { earth } from "../src/api/bodies";
import { definitionOf } from "../src/api/definitionOf";

const provenance = {
  sourceType: "illustrative",
  sources: ["Made up"],
  accuracy: "None claimed.",
  notes: "Fixture.",
} as const;
/** Two made-up points. */
const pair = (over: Partial<Record<keyof FixedPointsInput, unknown>> = {}): FixedPointsInput =>
  ({
    id: "pair",
    label: "Pair",
    plane: "EQJ",
    positionsKm: [3e9, 0, 0, 0, 4e9, 0],
    colors: [1, 1, 1, 0.2, 0.2, 0.2],
    sizesPx: [2, 3],
    provenance,
    ...over,
  }) as FixedPointsInput;

const sceneWith = (...sets: FixedPointsInput[]): Scene => {
  const scene = new Scene().addBody(earth);
  for (const set of sets) scene.addFixedPoints(set);
  return scene;
};

describe("addFixedPoints: listed", () => {
  it.each([["no"], [0], [null]])("listed %j throws bad-fixed-points at the call", (listed) => {
    let code: string | undefined;
    try {
      sceneWith(pair({ listed }));
    } catch (error) {
      expect(error).toBeInstanceOf(SceneError);
      code = (error as SceneError).code;
    }
    expect(code).toBe("bad-fixed-points");
  });

  it("listed: false leaves the set out of the Object menu and draws no label for it; its selectable points keep their cards; a default or true set is unchanged", () => {
    const selectable = [{ index: 0, id: "pair-a", label: "Point A", showLabel: true }];
    const scene = sceneWith(
      pair({ listed: false, selectable }),
      pair({ id: "shown", label: "Shown" }),
      pair({ id: "also", label: "Also", listed: true }),
    );
    expect(() => scene.check()).not.toThrow();
    const objects = definitionOf(scene).experience.objects;
    expect(objects.find(({ id }) => id === "pair")).toMatchObject({ listed: false, showLabel: false });
    expect(objects.find(({ id }) => id === "pair-a")).toMatchObject({ label: "Point A", showLabel: true });
    for (const id of ["shown", "also"]) {
      const object = objects.find((o) => o.id === id)!;
      expect(object.listed).toBeUndefined();
      expect(object.showLabel).toBeUndefined();
    }
  });
});
