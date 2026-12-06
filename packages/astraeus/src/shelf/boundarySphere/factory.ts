// The boundary sphere aid: an edge-lit sphere round a fixed-point set. Job: check the input at the call and build the scene part, with its name placed as a host label. It must not
// draw: the view (`./View`) loads through `load()` only for a scene that adds the sphere.
import type { LabelInput } from "../../api/labelInput";
import type { AidPlane } from "../../app/aidContract";
import type { FixedPointsLayer } from "../../app/experienceDefinition";
import {
  checkedPlane,
  checkedPositive,
  formatDistance,
  meanKm,
  onRing,
  planeBasis,
  scenePart,
  type Vec3,
} from "../aidPart";
import { badPart, checkedColour, checkedId, checkedInput, checkedText, type ScenePart } from "../part";

/** What `boundarySphere` takes. */
export interface BoundarySphereInput {
  /** Part id; its name takes the id `<id>-label`. */
  readonly id: string;
  /** Id of the fixed-point set (`addFixedPoints`) it goes with: it hides in a view that hides the set. */
  readonly set: string;
  /** Sphere radius, km. */
  readonly radiusKm: number;
  /** Name drawn on the equator before the radius, as "Tidal radius · 33 light-years"; the radius alone when absent. */
  readonly label?: string;
  /** Unit of the radius in the text: "ly" (default) or "pc". */
  readonly units?: "ly" | "pc";
  /** Centre, EQJ km from the set's centre body (default: the middle of the set's points). */
  readonly centerKm?: readonly [number, number, number];
  /** Plane of the equator ring, default "equatorial". */
  readonly plane?: AidPlane;
  /** CSS colour (default "#8fb4ff"). */
  readonly color?: string;
}

/** The checked input the view draws from. */
export interface BoundarySphereData {
  readonly set: string;
  readonly radiusKm: number;
  readonly centerKm?: Vec3;
  readonly plane: AidPlane;
  readonly color: string;
}

/** An edge-lit sphere with an equator ring round a fixed-point set, shown while the `boundarySpheres` switch is on and the view shows the set. */
export function boundarySphere(input: BoundarySphereInput): ScenePart<"boundarySpheres"> {
  const who = "boundarySphere";
  const fields = checkedInput(input, who, "a { id, set, radiusKm } object");
  const id = checkedId(fields, who);
  const set = checkedText(fields.set, who, "set");
  const radiusKm = checkedPositive(fields.radiusKm, who, "radiusKm");
  const label = fields.label === undefined ? undefined : checkedText(fields.label, who, "label");
  const units = fields.units ?? "ly";
  if (units !== "ly" && units !== "pc") throw badPart(who, `units must be "ly" or "pc" (got ${JSON.stringify(units)})`);
  const text = `${label === undefined ? "" : `${label} · `}${formatDistance(radiusKm, units)}`;
  const km = fields.centerKm;
  if (
    km !== undefined &&
    (!Array.isArray(km) || km.length !== 3 || km.some((v) => typeof v !== "number" || !Number.isFinite(v)))
  )
    throw badPart(who, "centerKm must be three finite numbers");
  const centerKm = km === undefined ? undefined : (Object.freeze([km[0], km[1], km[2]]) as unknown as Vec3);
  const plane = checkedPlane(fields.plane, who);
  const color = fields.color === undefined ? "#8fb4ff" : checkedColour(fields.color, who, "color");
  const data: BoundarySphereData = Object.freeze({
    set,
    radiusKm,
    ...(centerKm === undefined ? {} : { centerKm }),
    plane,
    color,
  });
  const basis = planeBasis(plane);
  /** The name stands on the equator at the plane's `u`, about the set's centre body and the middle of its points unless `centerKm` is given. */
  const labelsAt = (setOf: (id: string) => FixedPointsLayer | undefined = () => undefined): readonly LabelInput[] => {
    const layer = setOf(set);
    const from = centerKm ?? (layer === undefined ? [0, 0, 0] : meanKm(layer.positionsKm));
    const at = onRing(radiusKm, basis, 0);
    return [
      {
        id: `${id}-label`,
        label: text,
        color,
        labelPriority: 30,
        anchor: {
          positionKm: [from[0] + at[0], from[1] + at[1], from[2] + at[2]],
          plane: "EQJ",
          ...(layer === undefined ? {} : { center: layer.center }),
        },
      },
    ];
  };
  return scenePart("boundarySpheres", {
    id,
    switch: "boundarySpheres",
    follows: set,
    sets: [set],
    labels: labelsAt(),
    labelsAt,
    load: async () => {
      const { boundarySphereView } = await import("./View");
      return () => boundarySphereView(data);
    },
  });
}
