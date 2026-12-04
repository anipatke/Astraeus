import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { KM_PER_PARSEC, eqjKm } from "../src/catalogue";
import {
  CORONA_OUTER_PC,
  G_QUANTILES,
  STRESS_CENTRE,
  STRESS_COUNTS,
  STRESS_SEED,
  TIDAL_RADIUS_PC,
  makeSyntheticStressSet,
} from "../src/stress";

const snapshot = JSON.parse(
  readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "data", "hyades-hr24.json"), "utf8"),
) as { rows: number[][] };

describe("synthetic stress set", () => {
  it("is labelled synthetic in name and data", () => {
    for (const count of STRESS_COUNTS) {
      const set = makeSyntheticStressSet(count);
      expect(set).toMatchObject({ synthetic: true, count, seed: STRESS_SEED });
      expect(set.name).toBe(`synthetic-hyades-stress-${count}`);
      expect(set.provenance.sourceType).toBe("illustrative");
      expect(set.positionsKm).toHaveLength(count * 3);
      expect(set.gMag).toHaveLength(count);
      expect(set.bpRp).toHaveLength(count);
    }
  });

  it("is deterministic, and each smaller set is the prefix of the larger ones", () => {
    const a = makeSyntheticStressSet(2000);
    const b = makeSyntheticStressSet(2000);
    expect(Array.from(a.positionsKm)).toEqual(Array.from(b.positionsKm));
    expect(Array.from(a.gMag)).toEqual(Array.from(b.gMag));
    const large = makeSyntheticStressSet(10000);
    expect(Array.from(large.positionsKm.subarray(0, 6000))).toEqual(Array.from(a.positionsKm));
    expect(Array.from(large.bpRp.subarray(0, 1000))).toEqual(Array.from(makeSyntheticStressSet(1000).bpRp));
    expect(Array.from(makeSyntheticStressSet(1000, STRESS_SEED + 1).positionsKm)).not.toEqual(
      Array.from(makeSyntheticStressSet(1000).positionsKm),
    );
  });

  it("fills one cluster-sized volume: a compact core with half the points inside about 3.5 pc, a corona to the real depth spread", () => {
    const set = makeSyntheticStressSet(10000);
    const [cx, cy, cz] = eqjKm(STRESS_CENTRE.raDeg, STRESS_CENTRE.decDeg, STRESS_CENTRE.distancePc);
    const radii = Array.from(
      { length: set.count },
      (_, k) =>
        Math.hypot(set.positionsKm[3 * k] - cx, set.positionsKm[3 * k + 1] - cy, set.positionsKm[3 * k + 2] - cz) /
        KM_PER_PARSEC,
    );
    expect(Math.max(...radii)).toBeLessThanOrEqual(CORONA_OUTER_PC + 1e-6);
    const inside = radii.filter((r) => r <= TIDAL_RADIUS_PC).length / radii.length;
    expect(inside).toBeGreaterThan(0.8);
    expect(inside).toBeLessThan(0.9);
    const r50 = [...radii].sort((x, y) => x - y)[radii.length >> 1];
    expect(r50).toBeGreaterThan(3);
    expect(r50).toBeLessThan(4.5);
  });

  it("matches the real members' magnitude and colour spread, and the centre matches the snapshot", () => {
    const set = makeSyntheticStressSet(5000);
    expect(Math.min(...set.gMag)).toBeGreaterThanOrEqual(G_QUANTILES[0]);
    expect(Math.max(...set.gMag)).toBeLessThanOrEqual(G_QUANTILES[10]);
    const median = (xs: ArrayLike<number>) => Array.from(xs).sort((a, b) => a - b)[xs.length >> 1];
    expect(Math.abs(median(set.gMag) - median(snapshot.rows.map((row) => row[7])))).toBeLessThan(0.3);
    expect(Math.abs(median(set.bpRp) - median(snapshot.rows.map((row) => row[8])))).toBeLessThan(0.2);
    expect(Math.abs(median(snapshot.rows.map((row) => row[3])) - STRESS_CENTRE.raDeg)).toBeLessThan(0.01);
    expect(Math.abs(median(snapshot.rows.map((row) => row[4])) - STRESS_CENTRE.decDeg)).toBeLessThan(0.01);
  });

  it("refuses a count that is not a positive integer", () => {
    expect(() => makeSyntheticStressSet(0)).toThrow(RangeError);
    expect(() => makeSyntheticStressSet(1.5)).toThrow(RangeError);
  });
});
