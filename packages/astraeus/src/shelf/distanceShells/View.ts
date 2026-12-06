// The distance rings' drawing (scale-aids note, "distanceShells"). Job: one line batch of every ring (or, as globes, three great circles per radius) about the aid's centre, faded by
// the `distanceShells.opacity` look. Loaded only by the factory's `load()`: a scene without distance rings fetches none of it. The ring names are host labels the factory placed.
import { Group } from "three";
import type { SceneAidView } from "../../app/aidContract";
import { AID_LOOK_DEFAULTS } from "../../app/look";
import { AidLines, aidLineMaterial, centreAt, planeBasis, ringKm, type PlaneBasis } from "../aid";
import type { DistanceShellsData } from "./factory";

/** The great circles one radius draws: the plane's own ring, or as a globe that ring and the two through the plane's normal. */
export function circlesOf(basis: PlaneBasis, form: DistanceShellsData["form"]): readonly PlaneBasis[] {
  if (form === "ring") return [basis];
  const { u, v, n } = basis;
  return [basis, { u: v, v: n, n: u }, { u: n, v: u, n: v }];
}

/** Every ring's line ends, EQJ km about the centre. */
export function shellsKm(data: DistanceShellsData): Float64Array {
  const circles = circlesOf(planeBasis(data.plane), data.form);
  const rings = data.radiiKm.flatMap((radiusKm) => circles.map((basis) => ringKm(radiusKm, basis)));
  const out = new Float64Array(rings.reduce((sum, ring) => sum + ring.length, 0));
  rings.reduce((at, ring) => (out.set(ring, at), at + ring.length), 0);
  return out;
}

/** One viewer's distance rings. */
export function distanceShellsView(data: DistanceShellsData): SceneAidView {
  const lines = new AidLines(shellsKm(data), aidLineMaterial(data.color, AID_LOOK_DEFAULTS.distanceShells.opacity));
  const group = new Group();
  group.name = "aid-distance-shells";
  group.add(lines.object);
  return {
    group,
    frame(frame) {
      const material = lines.object.material;
      const opacity = frame.look?.distanceShells.opacity ?? AID_LOOK_DEFAULTS.distanceShells.opacity;
      const faded = material.opacity !== opacity;
      material.opacity = opacity;
      lines.sync(centreAt(frame, data.center), frame.policy);
      return lines.place(frame.origin) || faded;
    },
    dispose: () => lines.dispose(),
  };
}
