import { Scene, distanceReadout } from "astraeus";
import { madeUpScene } from "../madeUpScene";

/** The scene the catalogue runs for `distanceReadout`: a tile that stands alone with the camera's live distance from the invented object. */
export function buildScene(): Scene {
  const scene = madeUpScene();
  scene.addParts([
    distanceReadout({ id: "far", targets: [{ id: "lantern", label: "Lantern" }] }),
  ]);
  return scene;
}
