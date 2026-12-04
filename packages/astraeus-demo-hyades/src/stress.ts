// SYNTHETIC stress points for the Hyades renderer comparison (O-103): not data, not the Hyades. Seeded, deterministic points in one fixed
// cluster-sized volume at the real cluster's distance, used only to test how many points a renderer draws. provenance.sourceType is "illustrative".
import { eqjKm, KM_PER_PARSEC } from "./catalogue";

export const STRESS_COUNTS = [1000, 2000, 5000, 10000] as const;
/** The one fixed seed. Point k depends only on (seed, k), so the set of N points is the first N of any larger set. */
export const STRESS_SEED = 0x48594144; // "HYAD"
/** The cluster's direction and distance: the median member position (data/hyades-hr24.json) and the published median distance (Hunt & Reffert 2024, dist50). */
export const STRESS_CENTRE = { raDeg: 68.966, decDeg: 15.851, distancePc: 47.19 } as const;
/** Plummer scale length a (pc) so the half-mass radius r50 = 1.305 a is 3.5 pc; the Plummer part is cut at the tidal radius. */
export const PLUMMER_SCALE_PC = 3.5 / 1.305;
export const TIDAL_RADIUS_PC = 10;
/** The sparser corona runs from the tidal radius out to the real snapshot's depth spread (27.6 to 112 pc is about 65 pc either side of the centre). */
export const CORONA_OUTER_PC = 65;
export const CORONA_FRACTION = 0.15;
/** Quantiles (0, 10, ..., 100 per cent) of the real members' G and BP-RP, so the spread matches; BP-RP rises with G the way the main sequence does. */
export const G_QUANTILES = [3.28, 7.81, 10.03, 11.95, 13.1, 13.81, 14.57, 15.18, 15.95, 17.08, 20.61] as const;
export const BPRP_QUANTILES = [-0.16, 0.75, 1.27, 1.9, 2.46, 2.73, 2.92, 3.07, 3.26, 3.6, 4.45] as const;
const COLOUR_NOISE = 0.15;

export interface SyntheticStressSet {
  /** Always true: these points are made up. */
  readonly synthetic: true;
  readonly name: string;
  readonly count: number;
  readonly seed: number;
  readonly provenance: { readonly sourceType: "illustrative"; readonly note: string };
  /** x, y, z per point in km, EQJ, measured from the scene's centre (the `positionsKm` of `addFixedPoints`). */
  readonly positionsKm: Float64Array;
  readonly gMag: Float32Array;
  readonly bpRp: Float32Array;
}

/** A small seeded generator (mulberry32) for one point, started from a hash of the seed and the point's index. */
function pointRandom(seed: number, index: number): () => number {
  let state = (Math.imul(seed ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(index + 1, 0xc2b2ae35)) >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function interpolate(table: readonly number[], u: number): number {
  const at = u * (table.length - 1);
  const low = Math.min(Math.floor(at), table.length - 2);
  return table[low] + (table[low + 1] - table[low]) * (at - low);
}

/** A radius in pc: Plummer inside the tidal radius for most points, a 1/r^2 corona out to CORONA_OUTER_PC for the rest. */
function radiusPc(random: () => number): number {
  if (random() < CORONA_FRACTION) return TIDAL_RADIUS_PC * Math.pow(CORONA_OUTER_PC / TIDAL_RADIUS_PC, random());
  for (;;) {
    const u = Math.max(random(), 1e-9);
    const r = PLUMMER_SCALE_PC / Math.sqrt(Math.pow(u, -2 / 3) - 1);
    if (r <= TIDAL_RADIUS_PC) return r;
  }
}

/** The synthetic set of `count` points: same seed and count give identical arrays, and a smaller count is a prefix of a larger one. */
export function makeSyntheticStressSet(count: number, seed: number = STRESS_SEED): SyntheticStressSet {
  if (!Number.isInteger(count) || count < 1) throw new RangeError(`count must be a positive integer, got ${count}`);
  const positionsKm = new Float64Array(count * 3);
  const gMag = new Float32Array(count);
  const bpRp = new Float32Array(count);
  const [cx, cy, cz] = eqjKm(STRESS_CENTRE.raDeg, STRESS_CENTRE.decDeg, STRESS_CENTRE.distancePc);
  for (let k = 0; k < count; k += 1) {
    const random = pointRandom(seed, k);
    const r = radiusPc(random) * KM_PER_PARSEC;
    const z = 2 * random() - 1;
    const phi = 2 * Math.PI * random();
    const s = Math.sqrt(1 - z * z);
    positionsKm.set([cx + r * s * Math.cos(phi), cy + r * s * Math.sin(phi), cz + r * z], k * 3);
    const u = random();
    gMag[k] = interpolate(G_QUANTILES, u);
    bpRp[k] = interpolate(BPRP_QUANTILES, u) + COLOUR_NOISE * (random() + random() - 1);
  }
  return {
    synthetic: true,
    name: `synthetic-hyades-stress-${count}`,
    count,
    seed,
    provenance: {
      sourceType: "illustrative",
      note: "Synthetic stress points: made up, not Hyades data. Same seed and count give the same points.",
    },
    positionsKm,
    gMag,
    bpRp,
  };
}
