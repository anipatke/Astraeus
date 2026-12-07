import { Scene, barButton } from "astraeus";
import { madeUpScene } from "../madeUpScene";

/** The scene the catalogue runs for `barButton`: a plain button in the bar that opens nothing; a host hears its presses and words its label. */
export function buildScene(): Scene {
  const scene = madeUpScene();
  scene.addParts([
    barButton({ id: "zoom", label: "Zoom to Lantern", shortLabel: "Zoom" }),
  ]);
  return scene;
}
