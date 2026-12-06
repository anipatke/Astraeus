import { Scene, panel, switchToggles } from "astraeus";
import { madeUpScene } from "../madeUpScene";

/** The scene the catalogue runs for `switchToggles`: one panel with a button for the labels, which the scene keeps out of the bar. */
export function buildScene(): Scene {
  const scene = madeUpScene().setSwitches({ labels: { place: "developer" } });
  scene.addParts([
    panel({
      id: "layers",
      button: { label: "Layers", shortLabel: "Layers" },
      title: "Layers",
      blocks: [switchToggles({ id: "layer-toggles", switches: [{ switch: "labels", label: "Names" }] })],
    }),
  ]);
  return scene;
}
