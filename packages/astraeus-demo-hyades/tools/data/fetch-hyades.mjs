// Fetches the Hyades members of Hunt & Reffert 2024 (A&A 686, A42; VizieR J/A+A/686/A42, cluster "Melotte_25") and writes data/hyades-hr24.json:
//   node tools/data/fetch-hyades.mjs [--out <file>]
// The fetched text is untrusted input: it is parsed as tab-separated values, never executed, and every count and range is checked before anything is written.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
export const VIZIER_ASU = "https://vizier.cfa.harvard.edu/viz-bin/asu-tsv";
export const SOURCE_TABLE = "J/A+A/686/A42";
export const CLUSTER_NAME = "Melotte_25";
export const OUTPUT_FILE = join(ROOT, "data", "hyades-hr24.json");
/** The extract's columns, in order: [VizieR column, output name]. Positions are ICRS degrees at epoch J2016.0. */
export const COLUMNS = Object.freeze([
  ["GaiaDR3", "gaiaDr3"],
  ["inrt", "insideTidalRadius"],
  ["Prob", "membershipProbability"],
  ["RA_ICRS", "raDeg"],
  ["DE_ICRS", "decDeg"],
  ["Plx", "parallaxMas"],
  ["e_Plx", "parallaxErrorMas"],
  ["Gmag", "gMag"],
  ["BP-RP", "bpRp"],
]);
export const OUTPUT_COLUMNS = Object.freeze(COLUMNS.map(([, name]) => name));
/** Checks the extract must pass (the published numbers for this cluster and the sanity ranges of every row). */
export const LIMITS = Object.freeze({ maxParallaxErrorFraction: 0.1, minParallaxMas: 5, maxParallaxMas: 100 });

const asuUrl = (table, extra) => `${VIZIER_ASU}?-source=${encodeURIComponent(table)}&Name=${CLUSTER_NAME}&-out.all${extra}`;
export const membersUrl = () => asuUrl(`${SOURCE_TABLE}/members`, "&-out.max=2000");
export const clustersUrl = () => asuUrl(`${SOURCE_TABLE}/clusters`, "");

/** Parses VizieR ASU tab-separated text (comment lines start with #; then the header, the units row and the dashes row) into one object per data row. */
export function parseTsv(text) {
  const lines = String(text).split(/\r?\n/).filter((line) => line !== "" && !line.startsWith("#"));
  if (lines.length < 3) throw new Error("VizieR reply has no table");
  const header = lines[0].split("\t").map((cell) => cell.trim());
  if (!/^-+$/.test(lines[2].split("\t")[0].trim())) throw new Error("VizieR reply: the dashes row is missing");
  return lines.slice(3).map((line) => {
    const cells = line.split("\t");
    if (cells.length !== header.length) throw new Error(`VizieR row has ${cells.length} cells, expected ${header.length}`);
    return Object.fromEntries(header.map((name, k) => [name, cells[k].trim()]));
  });
}

const finite = (record, column) => {
  const value = Number(record[column]);
  if (record[column] === "" || !Number.isFinite(value)) throw new Error(`column ${column} is not a number: "${record[column]}"`);
  return value;
};

/** One validated output row (an array in OUTPUT_COLUMNS order) from a members record. The Gaia id stays text (it exceeds 2^53). */
export function memberRow(record) {
  if (!/^\d{5,19}$/.test(record.GaiaDR3)) throw new Error(`bad Gaia DR3 id "${record.GaiaDR3}"`);
  const [inrt, prob, ra, dec, plx, ePlx, g, bpRp] = ["inrt", "Prob", "RA_ICRS", "DE_ICRS", "Plx", "e_Plx", "Gmag", "BP-RP"].map((c) => finite(record, c));
  if (inrt !== 0 && inrt !== 1) throw new Error(`inrt must be 0 or 1, got ${inrt}`);
  if (prob < 0 || prob > 1) throw new Error(`Prob out of range: ${prob}`);
  if (ra < 0 || ra >= 360 || dec < -90 || dec > 90) throw new Error(`position out of range: ${ra}, ${dec}`);
  if (plx < LIMITS.minParallaxMas || plx > LIMITS.maxParallaxMas) throw new Error(`parallax out of range: ${plx}`);
  if (ePlx < 0 || ePlx / plx >= LIMITS.maxParallaxErrorFraction) throw new Error(`parallax error is not under 10%: ${ePlx} of ${plx}`);
  return [record.GaiaDR3, inrt, prob, ra, dec, plx, ePlx, g, bpRp];
}

/** The extract (provenance plus rows) from the two VizieR replies; throws unless the member count equals the published clusters.N. */
export function buildExtract(membersText, clustersText, fetchedAt) {
  const [cluster, ...extra] = parseTsv(clustersText);
  if (!cluster || extra.length) throw new Error("expected exactly one clusters row");
  const published = { members: finite(cluster, "N"), insideTidalRadius: finite(cluster, "Nt"), distanceMedianPc: finite(cluster, "dist50") };
  const rows = parseTsv(membersText).map(memberRow).sort((a, b) => (BigInt(a[0]) < BigInt(b[0]) ? -1 : 1));
  if (rows.length !== published.members) throw new Error(`member count ${rows.length} differs from clusters.N ${published.members}`);
  if (new Set(rows.map((row) => row[0])).size !== rows.length) throw new Error("duplicate Gaia DR3 ids");
  const inside = rows.filter((row) => row[1] === 1).length;
  if (inside !== published.insideTidalRadius) throw new Error(`inrt count ${inside} differs from clusters.Nt ${published.insideTidalRadius}`);
  return {
    provenance: {
      sourceType: "measured",
      source: `VizieR ${SOURCE_TABLE} (Hunt & Reffert 2024, A&A 686, A42), tables members and clusters, Name=${CLUSTER_NAME}`,
      catalogue: "Gaia DR3 (ESA/Gaia/DPAC) via CDS/VizieR",
      frame: "ICRS",
      epoch: "J2016.0",
      units: { raDeg: "deg", decDeg: "deg", parallaxMas: "mas", parallaxErrorMas: "mas", gMag: "mag", bpRp: "mag" },
      fetchedAt,
      published,
    },
    columns: OUTPUT_COLUMNS,
    rows,
  };
}

async function get(url) {
  const reply = await fetch(url);
  if (!reply.ok) throw new Error(`${url}: HTTP ${reply.status}`);
  return reply.text();
}

async function main(argv) {
  const at = argv.indexOf("--out");
  const out = at >= 0 ? resolve(argv[at + 1]) : OUTPUT_FILE;
  const [members, clusters] = await Promise.all([get(membersUrl()), get(clustersUrl())]);
  const extract = buildExtract(members, clusters, new Date().toISOString().slice(0, 10));
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, `${JSON.stringify(extract)}\n`);
  console.log(`${extract.rows.length} members written to ${out}`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main(process.argv.slice(2));
