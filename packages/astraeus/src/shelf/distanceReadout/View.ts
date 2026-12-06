// The distance readout's scene half (scale-aids note, "distanceReadout"). Job: each frame, measure the camera's distance to each target and write the tile's cell, only when the text changed and at most
// every 100 ms. It draws nothing (its group is empty). Loaded only by the factory's `load()`.
import { Group } from "three";
import type { BodyId } from "../../core/body";
import { AU_KM, KM_PER_PC } from "../../core/constants";
import type { AidFrame, SceneAidView } from "../../app/aidContract";
import type { ReadoutFact, ReadoutTileState } from "../readoutTile/factory";
import type { DistanceReadoutData } from "./factory";

const KM_PER_LY = 9_460_730_472_580.8;
/** The shortest time between two writes, ms (10 Hz). */
export const WRITE_MS = 100;
/** Under this many parsecs the readout gives au. */
const AU_BELOW_PC = 0.01;

const figure = (value: number): string =>
  value.toLocaleString("en-US", { maximumFractionDigits: value >= 10 ? 0 : value >= 1 ? 1 : 2 });

/** The distance as text: pc and ly as `units` says (au under 0.01 pc), or "—" when it is not a finite number (a scale that is not linear). */
export function distanceText(km: number, units: DistanceReadoutData["units"]): string {
  if (!Number.isFinite(km)) return "—";
  const pc = km / KM_PER_PC;
  if (pc < AU_BELOW_PC) return `${Math.round(km / AU_KM).toLocaleString("en-US")} au`;
  const pcText = `${figure(pc)} pc`;
  const lyText = `${figure(km / KM_PER_LY)} ly`;
  return units === "pc" ? pcText : units === "ly" ? lyText : `${pcText} · ${lyText}`;
}

/** The camera's distance to each target, km, from where the frame puts them; NaN under a scale that is not linear (or for a target that cannot be placed). */
function distancesKm(frame: AidFrame, targets: DistanceReadoutData["targets"]): number[] {
  const per = frame.policy.linearUnitsPerKm;
  const { camera, origin } = frame;
  const o = origin.scaledCameraOrigin;
  return targets.map(({ id }) => {
    if (per === undefined) return Number.NaN;
    try {
      const at = frame.absoluteOf(id as BodyId);
      return (
        Math.hypot(
          at[0] - o[0] - camera.position.x,
          at[1] - o[1] - camera.position.y,
          at[2] - o[2] - camera.position.z,
        ) / per
      );
    } catch {
      return Number.NaN;
    }
  });
}

/** One viewer's readout: `now` is the clock for the write rate (ms). */
export function distanceReadoutView(
  data: DistanceReadoutData,
  now: () => number = () => performance.now(),
): SceneAidView {
  const group = new Group();
  group.name = "aid-distance-readout";
  let last = Number.NEGATIVE_INFINITY;
  let text = "";
  return {
    group,
    frame(frame) {
      const at = now();
      if (at - last < WRITE_MS) return false;
      last = at;
      const [first, ...rest] = distancesKm(frame, data.targets).map((km) => distanceText(km, data.units));
      const facts: ReadoutFact[] = rest.map((value, i) => ({ label: data.targets[i + 1]!.label, value }));
      const key = [first, ...facts.map((fact) => fact.value)].join("|");
      if (key === text) return false;
      const cell = frame.cell?.(data.tile);
      if (cell === undefined) return false;
      text = key;
      const value = first === "—" ? first : `${first} from ${data.targets[0]!.label}`;
      cell.set(Object.freeze({ ...(cell.get() as ReadoutTileState), value, facts: Object.freeze(facts) }));
      return false;
    },
    dispose() {
      text = "";
    },
  };
}
