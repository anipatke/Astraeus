// The distance readout aid: a readout tile that shows how far the camera is from up to three scene objects. Job: check the input at the call and build the tile (the readout tile's views) with its scene half,
// an aid that writes the tile's cell. It must not compute: the frame code (`./View`) loads through `load()` only for a scene that adds the readout.
import {
  badPart,
  checkedId,
  checkedInput,
  checkedItems,
  checkedText,
  partOf,
  registered,
  type TilePart,
} from "../part";
import { sceneAidOf } from "../aidPart";
import { readoutTile } from "../readoutTile/factory";

/** One object the readout measures to. */
export interface DistanceReadoutTarget {
  /** The id of a scene object (a body). */
  readonly id: string;
  /** How the readout names it ("the core": "27 pc · 88 ly from the core"). */
  readonly label: string;
}

/** What `distanceReadout` takes. */
export interface DistanceReadoutInput {
  /** Unique among part and block ids in the scene; `ViewInput.panels` lists it to show it in some views only. */
  readonly id: string;
  /** What the tile is called (default "Distance"). */
  readonly label?: string;
  /** One to three objects: the first is the big value, the others small facts. */
  readonly targets: readonly DistanceReadoutTarget[];
  /** `"pc-ly"` (default, both), `"pc"` or `"ly"`; under 0.01 pc the readout gives au. */
  readonly units?: "pc-ly" | "pc" | "ly";
}

/** The checked input the frame code reads. */
export interface DistanceReadoutData {
  readonly tile: string;
  readonly targets: readonly DistanceReadoutTarget[];
  readonly units: "pc-ly" | "pc" | "ly";
}

/** The most objects a readout measures to. */
export const MAX_TARGETS = 3;

/**
 * A readout tile showing the camera's live distance from one to three scene objects, in pc and ly (au when close), or "—" under a scale that is not linear. It is a readout tile (at most one shows in a view)
 * that shows while the `distanceReadout` switch is on.
 * @example
 * scene.addParts([distanceReadout({ id: "far", targets: [{ id: "earth", label: "Earth" }] })]);
 * @shelf
 */
export function distanceReadout(input: DistanceReadoutInput): TilePart {
  const who = "distanceReadout";
  const fields = checkedInput(input, who, "an { id, targets } object");
  const id = checkedId(fields, who);
  const label = fields.label === undefined ? "Distance" : checkedText(fields.label, who, "label");
  const targets = checkedItems(fields.targets, who, "targets", "{ id, label } objects", (record, at) =>
    Object.freeze({
      id: checkedText(record.id, who, `${at}.id`),
      label: checkedText(record.label, who, `${at}.label`),
    }),
  );
  if (targets.length > MAX_TARGETS)
    throw badPart(who, `targets holds at most ${MAX_TARGETS} entries, got ${targets.length}`);
  const units = fields.units === undefined ? "pc-ly" : fields.units;
  if (units !== "pc-ly" && units !== "pc" && units !== "ly") throw badPart(who, 'units must be "pc-ly", "pc" or "ly"');
  const data: DistanceReadoutData = Object.freeze({ tile: id, targets, units });
  const tile = partOf(readoutTile({ id, label, value: "—" }));
  return registered({
    ...tile,
    switch: "distanceReadout",
    aid: sceneAidOf({
      id,
      switch: "distanceReadout",
      refs: targets.map((target) => target.id),
      load: async () => {
        const { distanceReadoutView } = await import("./View");
        return () => distanceReadoutView(data);
      },
    }),
  }) as unknown as TilePart;
}
