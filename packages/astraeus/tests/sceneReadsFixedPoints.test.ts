// O-111 T-507: a panel or a view that names a fixed-point id reads through `Scene.panels` and `Scene.views` as `mount` resolves it (one id list shared with assembleScene).
import { describe, expect, it } from "vitest";
import { Scene, earth, sun, type FixedPointsInput, type StoryPanelInput } from "../src/api";

const made = { sourceType: "illustrative", sources: ["Made up"], accuracy: "None claimed.", notes: "Fixture." };
const cloud = {
  id: "cloud",
  label: "Cloud",
  plane: "EQJ",
  positionsKm: [1e9, 0, 0, 0, 1e9, 0],
  colors: [1, 1, 1, 1, 1, 1],
  sizesPx: [2, 3],
  selectable: [{ index: 0, id: "cloud-pt", label: "Cloud point" }],
  provenance: made,
} as unknown as FixedPointsInput;

describe("a panel or view naming a fixed point", () => {
  const scene = (): Scene =>
    new Scene()
      .addBody(sun)
      .addBody(earth)
      .addFixedPoints(cloud)
      .addStoryPanels([
        {
          id: "about-point",
          title: "T",
          body: ["A line."],
          object: "cloud-pt",
          provenance: made,
        } as unknown as StoryPanelInput,
      ])
      .setViews([{ id: "v", label: "V", objects: ["cloud"], panels: ["about-point"] }], { place: "top-bar" });

  it("reads its panels and views without throwing", () => {
    expect(scene().panels.map(({ id }) => id)).toEqual(["about-point"]);
    expect(scene().views!.items[0]!.panels).toContain("about-point");
  });
});
