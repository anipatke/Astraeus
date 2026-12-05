import { Scene, lookSliders, panel } from "astraeus";
import { madeUpScene } from "../madeUpScene";

/** The scene the catalogue runs for `lookSliders`: live sliders for the size and brightness of a scene's points. */
export function buildScene(): Scene {
  const scene = madeUpScene();
  scene.addParts([
    panel({
      id: "sizes",
      button: { label: "Sizes", shortLabel: "Sizes" },
      title: "Sizes",
      blocks: [lookSliders({ id: "size-sliders" })],
    }),
  ]);
  return scene;
}
