// The floor grid aid: a square grid in a plane about a body, a set's middle or a fixed point. Job: check the input at the call and build the scene part. It must not draw: the view
// (`./View`) loads through `load()` only for a scene that adds the grid.
import type { AidPlane } from "../../app/aidContract";
import type { BodyId } from "../../core/body";
import { checkedBody, checkedPlane, checkedPositive, scenePart, type Vec3 } from "../aidPart";
import { badPart, checkedColour, checkedId, checkedInput, checkedText, type ScenePart } from "../part";

/** A body, a fixed-point set's middle, or a point in EQJ km from a body (default the scene's centre). */
export type FloorGridCenterInput =
  | { readonly body: BodyId }
  | { readonly set: string }
  | { readonly positionKm: readonly [number, number, number]; readonly plane: "EQJ"; readonly center?: BodyId };

/** What `floorGrid` takes. */
export interface FloorGridInput {
  /** Part id. */
  readonly id: string;
  /** Default "equatorial". */
  readonly plane?: AidPlane;
  /** Default: the scene's centre. */
  readonly center?: FloorGridCenterInput;
  /** One cell's side, km; the `floorGrid.spacing` look multiplies it. */
  readonly spacingKm: number;
  /** Cells across, 4 to 80 (default 24). */
  readonly cells?: number;
  /** CSS colour (default "#8fb4ff"). */
  readonly color?: string;
}

/** The checked input the view draws from. */
export interface FloorGridData {
  readonly plane: AidPlane;
  readonly center?:
    { readonly body: BodyId } | { readonly set: string } | { readonly positionKm: Vec3; readonly center?: BodyId };
  readonly spacingKm: number;
  readonly cells: number;
  readonly color: string;
}

/** The checked `center` of a grid, and the scene body or fixed-point set it names (checked at build). */
function checkedCenter(
  value: unknown,
  who: string,
): { readonly center?: FloorGridData["center"]; readonly ref?: string; readonly set?: string } {
  if (value === undefined) return {};
  const shape = '{ body }, { set } or { positionKm, plane: "EQJ", center? }';
  if (typeof value !== "object" || value === null) throw badPart(who, `center must be ${shape}`);
  const at = value as Record<string, unknown>;
  if ("body" in at) {
    const body = checkedBody(at.body, who, "center.body");
    return { center: { body }, ref: body };
  }
  if ("set" in at) {
    const set = checkedText(at.set, who, "center.set");
    return { center: { set }, set };
  }
  const km = at.positionKm;
  if (!Array.isArray(km) || km.length !== 3 || km.some((v) => typeof v !== "number" || !Number.isFinite(v)))
    throw badPart(who, `center must be ${shape}; positionKm must be three finite numbers`);
  if (at.plane !== "EQJ") throw badPart(who, `center.plane must be "EQJ" (got ${JSON.stringify(at.plane)})`);
  const body = at.center === undefined ? undefined : checkedBody(at.center, who, "center.center");
  const positionKm = Object.freeze([km[0], km[1], km[2]]) as unknown as Vec3;
  return body === undefined ? { center: { positionKm } } : { center: { positionKm, center: body }, ref: body };
}

/** A square grid in a plane, shown while the `floorGrid` switch is on, fading toward its rim and away from the camera. */
export function floorGrid(input: FloorGridInput): ScenePart<"floorGrid"> {
  const who = "floorGrid";
  const fields = checkedInput(input, who, "a { id, spacingKm } object");
  const id = checkedId(fields, who);
  const plane = checkedPlane(fields.plane, who);
  const { center, ref, set } = checkedCenter(fields.center, who);
  const spacingKm = checkedPositive(fields.spacingKm, who, "spacingKm");
  const cells = fields.cells ?? 24;
  if (typeof cells !== "number" || !Number.isInteger(cells) || cells < 4 || cells > 80)
    throw badPart(who, `cells must be a whole number from 4 to 80 (got ${JSON.stringify(fields.cells)})`);
  const color = fields.color === undefined ? "#8fb4ff" : checkedColour(fields.color, who, "color");
  const data: FloorGridData = Object.freeze({
    plane,
    ...(center === undefined ? {} : { center }),
    spacingKm,
    cells,
    color,
  });
  return scenePart("floorGrid", {
    id,
    switch: "floorGrid",
    refs: ref === undefined ? [] : [ref],
    ...(set === undefined ? {} : { sets: [set] }),
    load: async () => {
      const { floorGridView } = await import("./View");
      return () => floorGridView(data);
    },
  });
}
