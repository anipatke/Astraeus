// The distance line's drawing (scale-aids note, "distanceLine"). Job: one faint line between the ends' drawn places, at the `distanceLines.opacity` look. Loaded only by the factory's `load()`.
import { Group } from "three";
import type { BodyId } from "../../core/body";
import type { AidFrame, SceneAidView } from "../../app/aidContract";
import { AID_LOOK_DEFAULTS } from "../../app/look";
import { AidLines, aidLineMaterial, centreAt } from "../aid";
import { distanceEnds, type DistanceLineData } from "./factory";

/** One viewer's distance line. */
export function distanceLineView(data: DistanceLineData): SceneAidView {
  const group = new Group();
  group.name = "aid-distance-line";
  let lines: AidLines | undefined;
  let body: BodyId = "sun";
  let key: readonly unknown[] = [];
  let opacity = -1;
  return {
    group,
    frame(frame: AidFrame) {
      // The ends are worked out again only when a set's points changed (a set's middle is a mean over all its points).
      const now = [data.from, data.to].map((end) => (end && "set" in end ? frame.fixedSet(end.set)?.positionsKm : 0));
      if (lines === undefined || now.some((v, i) => v !== key[i])) {
        const ends = distanceEnds(data, frame.fixedSet, frame.centre);
        if (ends === undefined) return false;
        lines?.dispose();
        lines?.object.removeFromParent();
        lines = new AidLines(new Float64Array([...ends.a, ...ends.b]), aidLineMaterial(data.color, 1));
        group.add(lines.object);
        key = now;
        body = ends.body;
        opacity = -1;
      }
      const next = frame.look?.distanceLines.opacity ?? AID_LOOK_DEFAULTS.distanceLines.opacity;
      const changed = next !== opacity;
      opacity = next;
      lines.object.material.opacity = next;
      lines.sync(centreAt(frame, body), frame.policy);
      return lines.place(frame.origin) || changed;
    },
    dispose: () => lines?.dispose(),
  };
}
