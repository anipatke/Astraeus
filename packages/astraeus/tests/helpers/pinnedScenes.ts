// The made-up pieces the scene build tests share (O-088; ARCH-03): a comet, a few rocks, a burst, a path, a story panel and the data packages by name only.
import type { DataSource } from "astraeus";
import { createState } from "../../src/core/state";

export const T0 = Date.UTC(2026, 0, 1);
export const DAY = 86_400_000;
export const prov = {
  sourceType: "illustrative" as const,
  sources: ["Invented for the pin"],
  accuracy: "None claimed.",
  notes: "Made up.",
};
export const stub = (name: string, provides: string[]): DataSource => ({ name, provides });
export const DATA = [
  stub("astraeus-data-jupiter", ["io", "europa", "ganymede", "callisto"]),
  stub("astraeus-data-saturn", ["mimas", "enceladus", "tethys", "dione", "rhea", "titan", "iapetus"]),
  stub("astraeus-data-uranus", ["miranda", "ariel", "umbriel", "titania", "oberon"]),
];
export const COMET = {
  id: "made-up-comet",
  label: "Made-up comet",
  elements: {
    semiMajorAxisAu: 6,
    eccentricity: 0.9,
    inclinationDeg: 40,
    ascendingNodeDeg: 100,
    argumentOfPerihelionDeg: 60,
    meanAnomalyDeg: 200,
  },
  epoch: { jd: 2_461_000.5, timeScale: "TDB" as const, ttMinusUtcSeconds: 69.184 },
  plane: "ecliptic-j2000" as const,
  source: {
    name: "Invented Survey",
    url: "https://example.invalid/comet",
    solution: "Solution A",
    accessed: "2026-10-24",
  },
  accuracy: {
    classification: "indicative" as const,
    statement: "Made up; no comparison was made.",
    valid: { start: "2025-01-01T00:00:00Z", end: "2027-01-01T00:00:00Z" },
    limitations: ["Invented for a test."],
  },
  marker: { color: "#ff9966", sizePx: 8 },
};
export const orbit = (k: number) => ({
  id: `rock-${k}`,
  semiMajorAxisKm: 80_000 + 5_000 * k,
  eccentricity: 0.1 + 0.02 * k,
  inclinationDeg: 5 + k,
  raanDeg: 40 + 3 * k,
  argumentOfPeriapsisDeg: 70 + k,
});
export const rocks = (n = 4) => Array.from({ length: n }, (_, k) => orbit(k));
export const burst = (extra: object = {}) => ({
  id: "burst",
  label: "Burst",
  unit: "per hour",
  start: T0,
  end: T0 + 20 * DAY,
  peak: T0 + 10 * DAY,
  samples: [
    { time: T0, value: 2 },
    { time: T0 + 10 * DAY, value: 100 },
    { time: T0 + 20 * DAY, value: 4 },
  ],
  provenance: [
    { start: T0, end: T0 + 8 * DAY, provenance: prov },
    { start: T0 + 12 * DAY, end: T0 + 20 * DAY, provenance: { ...prov, sources: ["Another"] } },
  ],
  ...extra,
});
export const line = (n: number, scale = 1) =>
  Array.from({ length: n }, (_, i) => ({
    time: T0 + i * DAY,
    positionKm: [scale * (1e5 + i * 3e4), scale * i * 1e4, scale * 5e3 * i],
    velocityKmS: [1 + i / 10, 0.5, 0.1],
  }));
export const iso = (ms: number): string => new Date(ms).toISOString();
export const panel = (id: string, at: { time?: number; event?: string; anchor?: string }, extra: object = {}) =>
  ({
    id,
    at: at.time === undefined ? at : { time: iso(at.time) },
    title: `Panel ${id}`,
    body: ["Made up."],
    provenance: {
      sourceType: "illustrative" as const,
      sources: ["Invented"],
      accuracy: "None claimed.",
      notes: "Made up.",
    },
    ...extra,
  }) as never;
export const provider = (id: string, center: string) => ({
  stateAt: (t: number) =>
    createState({
      body: id,
      center,
      timeUtcMs: t,
      positionKm: [1.2e8 + (t - T0) * 0.1, 2e7, 5e6],
      velocityKmS: [1, 2, 3],
      orientation: null,
    }),
});
