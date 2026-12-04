import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { OUTPUT_COLUMNS, buildExtract, memberRow, parseTsv } from "../tools/data/fetch-hyades.mjs";
import {
  KM_PER_PARSEC,
  MEMBER_COLUMNS,
  catalogueToPositionsKm,
  distancePc,
  eqjKm,
  memberEntries,
  type MemberRow,
} from "../src/catalogue";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (file: string) => JSON.parse(readFileSync(join(root, file), "utf8"));
const snapshot = read("data/hyades-hr24.json") as {
  provenance: Record<string, any>;
  columns: string[];
  rows: MemberRow[];
};

describe("data/hyades-hr24.json (927-row schema check)", () => {
  it("has the published 927 members, 386 inside the tidal radius, in the fetch tool's columns", () => {
    expect(snapshot.rows).toHaveLength(927);
    expect(snapshot.provenance.published).toMatchObject({ members: 927, insideTidalRadius: 386 });
    expect(snapshot.columns).toEqual([...OUTPUT_COLUMNS]);
    expect(snapshot.columns).toEqual([...MEMBER_COLUMNS]);
    expect(snapshot.rows.filter((row) => row[1] === 1)).toHaveLength(386);
    expect(snapshot.provenance).toMatchObject({ frame: "ICRS", epoch: "J2016.0", sourceType: "measured" });
  });

  it("every row is typed and in range, with unique Gaia ids and a parallax error under 10%", () => {
    const ids = new Set<string>();
    for (const row of snapshot.rows) {
      expect(row).toHaveLength(MEMBER_COLUMNS.length);
      const [id, inside, prob, ra, dec, plx, ePlx, g, bpRp] = row;
      expect(id).toMatch(/^\d{5,19}$/);
      ids.add(id);
      expect([0, 1]).toContain(inside);
      for (const v of [prob, ra, dec, plx, ePlx, g, bpRp]) expect(Number.isFinite(v)).toBe(true);
      expect(prob).toBeGreaterThanOrEqual(0);
      expect(prob).toBeLessThanOrEqual(1);
      expect(ra).toBeGreaterThanOrEqual(0);
      expect(ra).toBeLessThan(360);
      expect(Math.abs(dec)).toBeLessThanOrEqual(90);
      expect(ePlx / plx).toBeLessThan(0.1);
      expect(distancePc(plx)).toBeGreaterThan(27);
      expect(distancePc(plx)).toBeLessThan(113);
    }
    expect(ids.size).toBe(927);
  });
});

describe("data/aldebaran.json", () => {
  it("is Hipparcos HIP 21421, a foreground non-member with its epoch stated", () => {
    const star = read("data/aldebaran.json");
    expect(star).toMatchObject({ hip: 21421, member: false });
    expect(star.provenance.epoch).toBe("J1991.25");
    expect(distancePc(star.parallaxMas)).toBeCloseTo(20.43, 1);
  });
});

describe("fetch tool parsing and checks", () => {
  const head =
    "#c\nGaiaDR3\tinrt\tProb\tRA_ICRS\tDE_ICRS\tPlx\te_Plx\tGmag\tBP-RP\n \t \t \tdeg\tdeg\tmas\tmas\tmag\tmag\n---\t-\t---\t---\t---\t---\t---\t---\t---\n";
  const line = (over: Record<string, string> = {}) => {
    const base: Record<string, string> = {
      GaiaDR3: "123456789",
      inrt: "1",
      Prob: "0.9",
      RA_ICRS: "66.5",
      DE_ICRS: "15.5",
      Plx: "21.0",
      e_Plx: "0.05",
      Gmag: "10.5",
      "BP-RP": "1.2",
      ...over,
    };
    return ["GaiaDR3", "inrt", "Prob", "RA_ICRS", "DE_ICRS", "Plx", "e_Plx", "Gmag", "BP-RP"]
      .map((c) => base[c])
      .join("\t");
  };
  const clusters = (n: number, nt: number) => `N\tNt\tdist50\n \t \tpc\n---\t--\t---\n${n}\t${nt}\t47.19\n`;

  it("parses rows and builds an extract only when the counts match clusters.N and Nt", () => {
    expect(parseTsv(head + line())).toHaveLength(1);
    const extract = buildExtract(
      head + line() + "\n" + line({ GaiaDR3: "99999", inrt: "0" }),
      clusters(2, 1),
      "2026-01-01",
    );
    expect(extract.rows.map((row) => row[0])).toEqual(["99999", "123456789"]);
    expect(() => buildExtract(head + line(), clusters(2, 1), "x")).toThrow(/clusters.N/);
    expect(() => buildExtract(head + line(), clusters(1, 0), "x")).toThrow(/clusters.Nt/);
    expect(() => buildExtract(head + line() + "\n" + line(), clusters(2, 2), "x")).toThrow(/duplicate/);
  });

  it("refuses malformed or out-of-range rows", () => {
    expect(() => memberRow(parseTsv(head + line({ e_Plx: "3" }))[0])).toThrow(/under 10%/);
    expect(() => memberRow(parseTsv(head + line({ Plx: "" }))[0])).toThrow(/not a number/);
    expect(() => memberRow(parseTsv(head + line({ GaiaDR3: "abc" }))[0])).toThrow(/Gaia DR3 id/);
    expect(() => memberRow(parseTsv(head + line({ inrt: "2" }))[0])).toThrow(/inrt/);
    expect(() => parseTsv(head.replace("---\t-", "xx\t-") + line())).toThrow(/dashes/);
    expect(() => parseTsv(head + "a\tb")).toThrow(/cells/);
    expect(() => parseTsv("#only")).toThrow(/no table/);
  });
});

describe("catalogue to km", () => {
  it("places a direction at 1/parallax parsecs in EQJ", () => {
    const [x, y, z] = eqjKm(0, 0, 1);
    expect(x).toBeCloseTo(KM_PER_PARSEC, -3);
    expect(Math.abs(y) + Math.abs(z)).toBeLessThan(1e-6);
    const [, y90, z90] = eqjKm(90, 0, 2);
    expect(y90).toBeCloseTo(2 * KM_PER_PARSEC, -3);
    expect(z90).toBeCloseTo(0, 3);
    const pole = eqjKm(123, 90, 3);
    expect(pole[2]).toBeCloseTo(3 * KM_PER_PARSEC, -3);
  });

  it("converts every member to a point at its own distance", () => {
    const entries = memberEntries(snapshot.rows);
    const flat = catalogueToPositionsKm(entries);
    expect(flat).toHaveLength(927 * 3);
    entries.forEach((entry, k) => {
      const length = Math.hypot(flat[3 * k], flat[3 * k + 1], flat[3 * k + 2]) / KM_PER_PARSEC;
      expect(length).toBeCloseTo(distancePc(entry.parallaxMas), 6);
    });
  });

  it("refuses a parallax that is not positive", () => {
    expect(() => distancePc(0)).toThrow(RangeError);
    expect(() => distancePc(NaN)).toThrow(RangeError);
  });
});
