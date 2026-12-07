// The factory side of the scale aids (scale-aids note, "Shared inputs"). Job: what an aid factory needs at the call, with no drawing: the descriptor maker `scenePart` (which carries
// the lazy loader of the shared aid stage), the plane bases and ring points in EQJ km (an aid's labels are placed at the call), and the input checks the aids share. The engine entry
// re-exports the factories, so this file is the most of the aids it reaches; the drawing (`shelf/aid.ts`, each aid's view) loads only through `load()`.
import { KM_PER_LY, KM_PER_PC } from "../core/constants";
import { galacticAxes } from "../assets/sky";
import { createOrbTwoBodyAdapter } from "../core/twoBodyAdapter";
import type { BodyId } from "../core/body";
import type { AidLabel, AidPlane, SceneAidPart } from "../app/aidContract";
import { badPart, registered, type ScenePart } from "./part";

/** The public descriptor of a scene aid of kind `kind`: frozen and registered, carrying the internal part (with the stage's lazy loader) for `addParts`. */
export const scenePart = <K extends string>(kind: K, aid: Omit<SceneAidPart, "kind" | "stage">): ScenePart<K> =>
  registered({ kind, id: aid.id, aid: { ...aid, kind: "sceneAid", stage: () => import("../app/aidStage") } });

/** A vector in EQJ (x toward the J2000 equinox, z the celestial north pole). */
export type Vec3 = readonly [number, number, number];

/** A plane's EQJ unit axes: `u` and `v` span it, `n` is its north normal (u × v). */
export interface PlaneBasis {
  readonly u: Vec3;
  readonly v: Vec3;
  readonly n: Vec3;
}

/** The axes of `plane`: galactic (x toward the centre, z the north galactic pole), ecliptic (J2000, the engine's own obliquity, as `viewUp`) or equatorial (EQJ itself). */
export function planeBasis(plane: AidPlane): PlaneBasis {
  if (plane === "galactic") {
    const { x, y, z } = galacticAxes();
    return { u: x, v: y, n: z };
  }
  if (plane === "ecliptic") {
    const m = createOrbTwoBodyAdapter().eclipticJ2000ToEqjMatrix();
    const column = (j: number): Vec3 => [m[j]!, m[3 + j]!, m[6 + j]!];
    return { u: column(0), v: column(1), n: column(2) };
  }
  return { u: [1, 0, 0], v: [0, 1, 0], n: [0, 0, 1] };
}

/** The point at `angle` (radians from `u` toward `v`) on the circle of `radiusKm` in `basis`, from its centre, EQJ km. */
export function onRing(radiusKm: number, basis: PlaneBasis, angle: number): Vec3 {
  const c = radiusKm * Math.cos(angle);
  const s = radiusKm * Math.sin(angle);
  return [0, 1, 2].map((k) => c * basis.u[k]! + s * basis.v[k]!) as unknown as Vec3;
}

/** An aid label standing on a ring: its anchor at the ring's point at angle 0 (about `from`, EQJ km, in `center`'s frame) and the ring itself, so the label layer can slide it along the ring to stay on screen. */
export function ringLabelAnchor(
  from: Vec3,
  radiusKm: number,
  basis: PlaneBasis,
  center?: BodyId,
): Pick<AidLabel, "anchor" | "ring"> {
  const at = onRing(radiusKm, basis, 0);
  return {
    anchor: {
      positionKm: [from[0] + at[0], from[1] + at[1], from[2] + at[2]],
      plane: "EQJ",
      ...(center === undefined ? {} : { center }),
    },
    ring: { centreKm: from, radiusKm, u: basis.u, v: basis.v },
  };
}

const PLANES: readonly AidPlane[] = ["galactic", "ecliptic", "equatorial"];

/** An aid's `plane` field: one of the three planes, "equatorial" when absent. */
export function checkedPlane(value: unknown, who: string): AidPlane {
  if (value === undefined) return "equatorial";
  if (!(PLANES as readonly unknown[]).includes(value))
    throw badPart(who, `plane must be one of ${PLANES.join(", ")} (got ${JSON.stringify(value)})`);
  return value as AidPlane;
}

/** A finite number above 0. */
export function checkedPositive(value: unknown, who: string, field: string): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0)
    throw badPart(who, `${field} must be a finite number above 0 (got ${JSON.stringify(value)})`);
  return value;
}

/** The middle of a set of positions (x, y, z per point, km): their mean, EQJ km from the set's centre body. */
export function meanKm(positionsKm: Float64Array): Vec3 {
  const sum = [0, 0, 0];
  const count = positionsKm.length / 3;
  for (let i = 0; i < positionsKm.length; i += 1) sum[i % 3]! += positionsKm[i]!;
  return count === 0 ? [0, 0, 0] : [sum[0]! / count, sum[1]! / count, sum[2]! / count];
}

/** A distance in the unit, as "153 light-years": whole at or above 10, one decimal below, singular for 1. */
export function formatDistance(km: number, units: "ly" | "pc"): string {
  const value = km / (units === "ly" ? KM_PER_LY : KM_PER_PC);
  const shown = value >= 10 ? Math.round(value) : Math.round(value * 10) / 10;
  const name = units === "ly" ? "light-year" : "parsec";
  return `${shown} ${name}${shown === 1 ? "" : "s"}`;
}
