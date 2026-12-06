// The distance line aid: a faint straight line between two places with their distance at its middle. Job: check the input at the call, work out the distance and place its label, and
// build the scene part. It must not draw: the view (`./View`) loads through `load()` only for a scene that adds the line.
import type { LabelInput } from "../../api/labelInput";
import type { BodyId } from "../../core/body";
import { KM_PER_LY, KM_PER_PC } from "../../core/constants";
import type { FixedPointsLayer } from "../../app/experienceDefinition";
import { meanKm, scenePart, type Vec3 } from "../aidPart";
import { isPlainObject } from "../../api/plainObject";
import { badPart, checkedColour, checkedId, checkedInput, checkedText, type ScenePart } from "../part";

/** One end of a distance line: a body of the scene, or a fixed-point set (`addFixedPoints`) standing at its middle or at `centerKm`. */
export type AidEnd = BodyId | { readonly set: string; readonly centerKm?: readonly [number, number, number] };

/** What `distanceLine` takes. */
export interface DistanceLineInput {
  /** Part id; its label takes the id `<id>-label`. */
  readonly id: string;
  /** Where the line starts; default the scene's centre body. */
  readonly from?: AidEnd;
  /** Where the line ends. */
  readonly to: AidEnd;
  /** Text at the middle; default the distance, such as "153 light-years". */
  readonly label?: string;
  /** Unit of the default text: "ly" (default) or "pc". */
  readonly units?: "ly" | "pc";
  /** CSS colour (default "#9fb0d0"). */
  readonly color?: string;
}

/** An end checked: a body id, or a set with its centre offset. */
export type DistanceEndData = { readonly body: BodyId } | { readonly set: string; readonly centerKm?: Vec3 };

/** The checked input the view draws from. */
export interface DistanceLineData {
  readonly from: DistanceEndData | undefined;
  readonly to: DistanceEndData;
  readonly color: string;
}

/** The distance in the unit, as "153 light-years": whole at or above 10, one decimal below, singular for 1. */
export function formatDistance(km: number, units: "ly" | "pc"): string {
  const value = km / (units === "ly" ? KM_PER_LY : KM_PER_PC);
  const shown = value >= 10 ? Math.round(value) : Math.round(value * 10) / 10;
  const name = units === "ly" ? "light-year" : "parsec";
  return `${shown} ${name}${shown === 1 ? "" : "s"}`;
}

/** Where the two ends stand: the one body both are measured from and each end's offset from it, EQJ km; undefined while a set is missing or the ends stand about different bodies. */
export function distanceEnds(
  data: DistanceLineData,
  setOf: (id: string) => FixedPointsLayer | undefined,
  centre: BodyId,
): { readonly body: BodyId; readonly a: Vec3; readonly b: Vec3 } | undefined {
  const place = (end: DistanceEndData | undefined): { body: BodyId; km: Vec3 } | undefined => {
    if (end === undefined) return { body: centre, km: [0, 0, 0] };
    if ("body" in end) return { body: end.body, km: [0, 0, 0] };
    const layer = setOf(end.set);
    return layer && { body: layer.center, km: end.centerKm ?? meanKm(layer.positionsKm) };
  };
  const a = place(data.from);
  const b = place(data.to);
  return a && b && a.body === b.body ? { body: a.body, a: a.km, b: b.km } : undefined;
}

function checkedEnd(value: unknown, who: string, field: string): DistanceEndData {
  if (typeof value === "string" && value.trim() !== "") return { body: value as BodyId };
  if (isPlainObject(value) && typeof value.set === "string" && value.set.trim() !== "") {
    const km = value.centerKm;
    if (km === undefined) return { set: value.set };
    if (!Array.isArray(km) || km.length !== 3 || km.some((v) => typeof v !== "number" || !Number.isFinite(v)))
      throw badPart(who, `${field}.centerKm must be three finite numbers`);
    return { set: value.set, centerKm: Object.freeze([km[0], km[1], km[2]]) as unknown as Vec3 };
  }
  throw badPart(who, `${field} must be a body id or a { set, centerKm? } object`);
}

/** A faint line between two places with the distance at its middle, shown while the `distanceLines` switch is on and the view shows both ends. */
export function distanceLine(input: DistanceLineInput): ScenePart<"distanceLines"> {
  const who = "distanceLine";
  const fields = checkedInput(input, who, "a { id, to } object");
  const id = checkedId(fields, who);
  const from = fields.from === undefined ? undefined : checkedEnd(fields.from, who, "from");
  const to = checkedEnd(fields.to, who, "to");
  const label = fields.label === undefined ? undefined : checkedText(fields.label, who, "label");
  const units = fields.units ?? "ly";
  if (units !== "ly" && units !== "pc") throw badPart(who, `units must be "ly" or "pc" (got ${JSON.stringify(units)})`);
  const color = fields.color === undefined ? "#9fb0d0" : checkedColour(fields.color, who, "color");
  const data: DistanceLineData = Object.freeze({ from, to, color });
  const ends = [from, to].filter((end): end is DistanceEndData => end !== undefined);
  const labelAt = (a: Vec3, b: Vec3, body?: BodyId): readonly LabelInput[] => [
    {
      id: `${id}-label`,
      label: label ?? formatDistance(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), units),
      color,
      labelPriority: 30,
      anchor: {
        positionKm: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2],
        plane: "EQJ",
        ...(body === undefined ? {} : { center: body }),
      },
    },
  ];
  /** The label stands at the middle of the two ends, about their body; ends about different bodies move apart, so they are `bad-part`. */
  const labelsAt = (setOf: (id: string) => FixedPointsLayer | undefined, centre: BodyId): readonly LabelInput[] => {
    const placed = distanceEnds(data, setOf, centre);
    if (placed === undefined) {
      if (ends.every((end) => "body" in end || setOf(end.set)))
        throw badPart(who, `${id}: both ends must stand about the same body`);
      return labelAt([0, 0, 0], [0, 0, 0]);
    }
    return labelAt(placed.a, placed.b, placed.body);
  };
  return scenePart("distanceLines", {
    id,
    switch: "distanceLines",
    follows: ends.map((end) => ("body" in end ? end.body : end.set)),
    sets: ends.flatMap((end) => ("set" in end ? [end.set] : [])),
    labels: labelAt([0, 0, 0], [0, 0, 0]),
    labelsAt,
    load: async () => {
      const { distanceLineView } = await import("./View");
      return () => distanceLineView(data);
    },
  });
}
