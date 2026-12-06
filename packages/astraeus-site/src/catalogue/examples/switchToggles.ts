import { Scene, floorGrid, lookSliders, panel, switchToggles } from "astraeus";
import { madeUpScene } from "../madeUpScene";

const AU_KM = 149_597_870.7;

/** The scene the catalogue runs for `switchToggles`: one panel with buttons for the labels and a floor grid, which the scene keeps out of the bar, and sliders for the grid's looks. */
export function buildScene(): Scene {
  const scene = madeUpScene().setSwitches({
    labels: { place: "developer" },
    floorGrid: { place: "developer" },
  });
  scene.addParts([
    panel({
      id: "layers",
      button: { label: "Layers", shortLabel: "Layers" },
      title: "Layers",
      blocks: [
        switchToggles({ id: "layer-toggles", switches: [{ switch: "labels" }, { switch: "floorGrid", label: "Grid" }] }),
        lookSliders({
          id: "grid-sliders",
          sliders: [
            { look: "floorGrid.opacity", label: "Grid opacity" },
            { look: "floorGrid.spacing", label: "Grid spacing" },
          ],
        }),
      ],
    }),
    floorGrid({ id: "grid", plane: "ecliptic", spacingKm: 0.5 * AU_KM, cells: 12 }),
  ]);
  return scene;
}
