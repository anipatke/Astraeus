// The distance rings aid: rings at given distances about a body, each named at four points. Job: check the input at the call and build the scene part, with the ring names placed
// as host labels (so they share the one name layout). It must not draw: the view (`./View`) loads through `load()` only for a scene that adds the rings.
import type { BodyRef } from "../../api/bodies";
import type { LabelInput } from "../../api/labelInput";
import type { AidPlane } from "../../app/aidContract";
import type { BodyId } from "../../core/body";
import { checkedBody, checkedPlane, checkedPositive, onRing, planeBasis, scenePart } from "../aidPart";
import { badPart, checkedColour, checkedId, checkedInput, checkedItems, checkedText, type ScenePart } from "../part";

/** One ring of `distanceShells`. */
export interface DistanceShellInput {
  /** Distance from the centre, km. */
  readonly radiusKm: number;
  /** Name, drawn at four points round the ring. */
  readonly label: string;
}

/** What `distanceShells` takes. */
export interface DistanceShellsInput {
  /** Part id; ring names take the ids `<id>-<ring>-<1..4>`. */
  readonly id: string;
  /** Body the rings circle (default: the scene's centre). */
  readonly center?: BodyRef | BodyId;
  /** 1 to 12 rings, nearest first. */
  readonly shells: readonly DistanceShellInput[];
  /** Default "equatorial". */
  readonly plane?: AidPlane;
  /** "ring" (default): one circle in `plane`; "globe": three great circles. */
  readonly form?: "ring" | "globe";
  /** CSS colour (default "#8fb4ff"). */
  readonly color?: string;
}

/** The checked input the view draws from. */
export interface DistanceShellsData {
  readonly center?: BodyId;
  readonly radiiKm: readonly number[];
  readonly plane: AidPlane;
  readonly form: "ring" | "globe";
  readonly color: string;
}

/** How many points round a ring carry its name, and how far each ring's set is turned from the one inside it, so every distance reads from inside the rings. */
const NAMES_PER_RING = 4;
const STAGGER_RAD = Math.PI / 8;

/** Rings at given distances about a body, shown while the `distanceShells` switch is on, each named at four points (turned 22.5 degrees per ring). */
export function distanceShells(input: DistanceShellsInput): ScenePart<"distanceShells"> {
  const who = "distanceShells";
  const fields = checkedInput(input, who, "a { id, shells } object");
  const id = checkedId(fields, who);
  const center = fields.center === undefined ? undefined : checkedBody(fields.center, who, "center");
  const shells = checkedItems(fields.shells, who, "shells", "{ radiusKm, label } objects", (record, at) => ({
    radiusKm: checkedPositive(record.radiusKm, who, `${at}.radiusKm`),
    label: checkedText(record.label, who, `${at}.label`),
  }));
  if (shells.length > 12) throw badPart(who, `shells holds at most 12 rings (got ${shells.length})`);
  shells.forEach((shell, i) => {
    if (i > 0 && shell.radiusKm <= shells[i - 1]!.radiusKm)
      throw badPart(who, `shells[${i}].radiusKm must be above shells[${i - 1}].radiusKm (nearest first)`);
  });
  const plane = checkedPlane(fields.plane, who);
  const form = fields.form ?? "ring";
  if (form !== "ring" && form !== "globe")
    throw badPart(who, `form must be "ring" or "globe" (got ${JSON.stringify(fields.form)})`);
  const color = fields.color === undefined ? "#8fb4ff" : checkedColour(fields.color, who, "color");
  const basis = planeBasis(plane);
  const labels = shells.flatMap(({ radiusKm, label }, i) =>
    Array.from({ length: NAMES_PER_RING }, (_, k): LabelInput => ({
      id: `${id}-${i + 1}-${k + 1}`,
      label,
      color,
      labelPriority: 30,
      anchor: {
        positionKm: onRing(radiusKm, basis, i * STAGGER_RAD + (k * 2 * Math.PI) / NAMES_PER_RING),
        plane: "EQJ",
        ...(center === undefined ? {} : { center }),
      },
    })),
  );
  const data: DistanceShellsData = Object.freeze({
    ...(center === undefined ? {} : { center }),
    radiiKm: Object.freeze(shells.map(({ radiusKm }) => radiusKm)),
    plane,
    form,
    color,
  });
  return scenePart("distanceShells", {
    id,
    switch: "distanceShells",
    refs: center === undefined ? [] : [center],
    labels,
    load: async () => {
      const { distanceShellsView } = await import("./View");
      return () => distanceShellsView(data);
    },
  });
}
