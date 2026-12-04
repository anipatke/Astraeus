// The Hyades renderer benchmark's fixed parts (O-103 T-474): the cells, the one camera path, the frame statistics and the results text. Pure: no DOM, no clock.
// Every cell of one count draws the same seeded stress points in the same fixed cluster volume (`stress.ts`) at the same star sizes (`DEFAULT_SIZES`, the owner's 6 px / 1 px);
// only the variant (A, B, C with no highlights, C at its ceiling) changes. The real Hyades cells (main cluster and all members) are context, drawn by the scene the site shows.
// The page that runs the cells is `experiences/hyades/benchPage.ts`; the owner's steps are in BENCH.md.
import { Scene, earth, type CameraTarget, type FixedPointsInput, type OrbitPose } from "astraeus";
import { memberEntries, type MemberRow } from "./catalogue";
import { curatedRichIndices, brightestIndices, variantSets, type StarGroup, type Variant } from "./starGlow";
import type { StarPictures } from "./starGlowTextures";
import { DEFAULT_SIZES } from "./starMapping";
import { STRESS_COUNTS, STRESS_SEED, makeSyntheticStressSet } from "./stress";
import { FLY_TARGETS, HYADES_EPOCH, MEMBERS_ID, OPENING, RICH_MAX_G_MAG } from "./experiences/hyades/hyadesScene";
import { rowsShown, type Membership } from "./experiences/hyades/membership";

/** The address parameters: `bench=1` runs the benchmark, `cells=` a subset, `pose=earth|mid` holds one pose for a matched capture. */
export const BENCH_PARAM = "bench";
export const CELLS_PARAM = "cells";
export const POSE_PARAM = "pose";

/** The timing of every cell (ms): frames before `WARMUP_MS` are discarded, then the Earth view is held, then one orbit around the core. */
export const WARMUP_MS = 1500;
export const EARTH_HOLD_MS = 3000;
export const ORBIT_MS = 8000;
export const MEASURED_MS = EARTH_HOLD_MS + ORBIT_MS;

/** Variant C at its ceiling: the brief's explicit rich counts per stress count (5% of each). */
export const CEILING_RICH: Readonly<Record<number, number>> = { 1000: 50, 2000: 100, 5000: 250, 10000: 500 };
/** The counts the benchmark gates on; 10,000 is a stretch, run last so the others are done first. */
export const STRETCH_COUNT = 10000;

export type BenchVariant = "A" | "B" | "C0" | "Cmax" | "C";
export type BenchPopulation =
  { readonly kind: "stress"; readonly count: number } | { readonly kind: "real"; readonly membership: Membership };

/** One cell: a variant drawing one population. */
export interface BenchCell {
  /** `A-1k`, `Cmax-10k`, `B-main`, ... */
  readonly id: string;
  readonly variant: BenchVariant;
  readonly population: BenchPopulation;
  /** A stretch cell: reported, not a gate. */
  readonly stretch: boolean;
}

const countTag = (count: number): string => `${count / 1000}k`;
/** The column a cell belongs to: `1k`, `2k`, `5k`, `10k`, `main` or `all`. */
export const columnOf = (cell: BenchCell): string =>
  cell.population.kind === "stress" ? countTag(cell.population.count) : cell.population.membership;

const STRESS_VARIANTS: readonly BenchVariant[] = ["A", "B", "C0", "Cmax"];
const REAL_VARIANTS: readonly BenchVariant[] = ["A", "B", "C"];

/** Every cell in run order: the stress counts 1k, 2k, 5k (each A, B, C off, C at ceiling), the real main cluster and all members (A, B, C), then the 10k stretch. */
export const BENCH_CELLS: readonly BenchCell[] = (() => {
  const stress = (count: number): BenchCell[] =>
    STRESS_VARIANTS.map((variant) => ({
      id: `${variant}-${countTag(count)}`,
      variant,
      population: { kind: "stress", count },
      stretch: count === STRETCH_COUNT,
    }));
  const real = (membership: Membership): BenchCell[] =>
    REAL_VARIANTS.map((variant) => ({
      id: `${variant}-${membership}`,
      variant,
      population: { kind: "real", membership },
      stretch: false,
    }));
  return [
    ...STRESS_COUNTS.filter((count) => count !== STRETCH_COUNT).flatMap(stress),
    ...real("main"),
    ...real("all"),
    ...stress(STRETCH_COUNT),
  ];
})();

/** The cells an address asks for: `cells=` lists cell ids (`A-1k`) or whole columns (`1k`, `main`); absent or empty, every cell. An unknown token throws, so a typo is not a silent empty run. */
export function cellsFromSearch(search: string): BenchCell[] {
  const asked = (new URLSearchParams(search).get(CELLS_PARAM) ?? "")
    .split(",")
    .map((token) => token.trim())
    .filter((token) => token.length > 0);
  if (asked.length === 0) return [...BENCH_CELLS];
  for (const token of asked)
    if (!BENCH_CELLS.some((cell) => cell.id === token || columnOf(cell) === token))
      throw new RangeError(
        `unknown bench cell "${token}"; use a cell id such as A-1k or a column: 1k, 2k, 5k, 10k, main, all`,
      );
  return BENCH_CELLS.filter((cell) => asked.includes(cell.id) || asked.includes(columnOf(cell)));
}

export type BenchPose = "earth" | "mid";
/** The pose a matched capture holds (`pose=earth` or `pose=mid`), or undefined for a timed run. */
export function poseFromSearch(search: string): BenchPose | undefined {
  const pose = new URLSearchParams(search).get(POSE_PARAM);
  return pose === "earth" || pose === "mid" ? pose : undefined;
}

/** The orbit's pose: the "Fly to core" pose (the members' middle from 10 pc, 20 degrees up) turned to this azimuth. */
function orbitAt(azimuthDeg: number): OrbitPose {
  const core = FLY_TARGETS.core as OrbitPose;
  return { ...core, azimuthDeg: Math.round(azimuthDeg * 100) / 100 };
}

/**
 * The camera at `ms` after measuring starts (the warm-up stands at the Earth view): the Earth view until `EARTH_HOLD_MS`, then one turn around the core over `ORBIT_MS`,
 * azimuth 0 to 360 (the last pose wraps to 0). Before 0 it is the Earth view; after the end, the orbit's last pose. A pure function of time: the same `ms` is the same camera on every device.
 */
export function benchCameraAt(ms: number): CameraTarget {
  if (ms < EARTH_HOLD_MS) return FLY_TARGETS.earth;
  const turn = Math.min(1, (ms - EARTH_HOLD_MS) / ORBIT_MS);
  return orbitAt((360 * turn) % 360);
}

/** The time a matched capture holds: the Earth view, or halfway round the orbit (azimuth 180). */
export const POSE_MS: Readonly<Record<BenchPose, number>> = {
  earth: 0,
  mid: EARTH_HOLD_MS + ORBIT_MS / 2,
};

/** The stars a cell draws and how many carry the glow: the stress points (rich: none for C off, the brief's count at the ceiling, all for B), or the real shown members (C: the curated G <= 6 rule). */
export function cellStars(cell: BenchCell, rows: readonly MemberRow[]): { stars: number; rich: number } {
  if (cell.population.kind === "stress") {
    const { count } = cell.population;
    const rich = cell.variant === "B" ? count : cell.variant === "Cmax" ? CEILING_RICH[count]! : 0;
    return { stars: count, rich };
  }
  const shown = memberEntries(rowsShown(rows, cell.population.membership));
  const rich =
    cell.variant === "B"
      ? shown.length
      : cell.variant === "C"
        ? curatedRichIndices(
            shown.map((entry) => entry.gMag),
            RICH_MAX_G_MAG,
          ).length
        : 0;
  return { stars: shown.length, rich };
}

/** The renderer a bench variant is: A, B, or C (C off and C at ceiling are C with no or the most highlights). */
export const rendererOf = (variant: BenchVariant): Variant => (variant === "A" || variant === "B" ? variant : "C");

/** The sets of a stress cell: one seeded set of `count` points (the same for every variant), drawn by the cell's variant at the shared sizes. */
export function stressSets(cell: BenchCell, pictures: StarPictures): FixedPointsInput[] {
  if (cell.population.kind !== "stress") throw new RangeError(`${cell.id} is not a stress cell`);
  const points = makeSyntheticStressSet(cell.population.count, STRESS_SEED);
  const group: StarGroup = {
    id: MEMBERS_ID,
    label: `Synthetic stress points (${points.count}, made up)`,
    listed: false,
    provenance: {
      sourceType: "illustrative",
      sources: [`Synthetic stress points, seed ${STRESS_SEED}: astraeus-demo-hyades/src/stress.ts`],
      accuracy: "Made up: not Hyades data. Same seed and count give the same points.",
      notes: points.provenance.note,
    },
  };
  const rich = cell.variant === "Cmax" ? brightestIndices(points.gMag, CEILING_RICH[points.count]!) : [];
  return variantSets(rendererOf(cell.variant), group, points, pictures, rich, DEFAULT_SIZES);
}

/** A stress cell's scene: Earth, the stress sets, no sky, time frozen at J2016.0, opening on the Hyades scene's Earth view; the members' id is the stress set's, so the same orbit pose applies. */
export function buildStressScene(cell: BenchCell, pictures: StarPictures): Scene {
  const scene = new Scene().addBody(earth);
  for (const set of stressSets(cell, pictures)) scene.addFixedPoints(set);
  scene.setLook({ skyVisible: false }).setTimeline({ none: true, at: HYADES_EPOCH });
  scene.camera.setFocusChoices([MEMBERS_ID]).setFollowChoices([]);
  scene.camera.lookOut("earth", OPENING);
  return scene;
}

/** One frame measured: its time since the previous frame, the GL draw calls it made, and which part of the path it fell in. */
export interface FrameSample {
  readonly atMs: number;
  readonly frameMs: number;
  readonly draws: number;
}

/** The value at fraction `q` of the sorted values (nearest rank); NaN for none. */
export function quantile(values: readonly number[], q: number): number {
  if (values.length === 0) return Number.NaN;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.max(0, Math.ceil(q * sorted.length) - 1))]!;
}

/** A cell's numbers. */
export interface CellResult {
  readonly cell: BenchCell;
  readonly stars: number;
  readonly rich: number;
  readonly frames: number;
  readonly medianMs: number;
  readonly p95Ms: number;
  readonly orbitMedianMs: number;
  readonly orbitP95Ms: number;
  readonly drawCalls: number;
  readonly labels: number;
  /** Why it has no numbers (stopped, failed); absent for a measured cell. */
  readonly note?: string;
}

/** The statistics of a cell's samples: warm-up frames (before 0 ms) are dropped; median and p95 over all measured frames and over the orbit alone; the median draw calls per frame. */
export function summarise(
  cell: BenchCell,
  counts: { stars: number; rich: number },
  samples: readonly FrameSample[],
  labels: number,
): CellResult {
  const measured = samples.filter((sample) => sample.atMs >= 0 && sample.atMs <= MEASURED_MS);
  const orbit = measured.filter((sample) => sample.atMs >= EARTH_HOLD_MS);
  const times = measured.map((sample) => sample.frameMs);
  const orbitTimes = orbit.map((sample) => sample.frameMs);
  return {
    cell,
    ...counts,
    frames: measured.length,
    medianMs: quantile(times, 0.5),
    p95Ms: quantile(times, 0.95),
    orbitMedianMs: quantile(orbitTimes, 0.5),
    orbitP95Ms: quantile(orbitTimes, 0.95),
    drawCalls: quantile(
      measured.map((sample) => sample.draws),
      0.5,
    ),
    labels,
  };
}

/** What the page knows about where it ran. */
export interface BenchDevice {
  readonly userAgent: string;
  readonly gpu: string;
  readonly canvasCss: string;
  readonly canvasPixels: string;
  readonly pixelRatio: number;
  readonly devicePixelRatio: number;
  readonly reducedMotion: boolean;
  readonly startedAt: string;
}

const COLUMNS = [
  "cell",
  "variant",
  "population",
  "stars",
  "rich",
  "frames",
  "median ms",
  "p95 ms",
  "orbit median ms",
  "orbit p95 ms",
  "draw calls",
  "labels",
  "note",
] as const;

const ms = (value: number): string => (Number.isNaN(value) ? "" : value.toFixed(1));

/** One row of the table, in `COLUMNS` order. */
export function resultRow(result: CellResult): string[] {
  const { cell } = result;
  const population =
    cell.population.kind === "stress"
      ? `stress ${cell.population.count}${cell.stretch ? " (stretch)" : ""}`
      : `real ${cell.population.membership}`;
  const measured = result.note === undefined;
  return [
    cell.id,
    cell.variant,
    population,
    String(result.stars),
    String(result.rich),
    measured ? String(result.frames) : "",
    ms(result.medianMs),
    ms(result.p95Ms),
    ms(result.orbitMedianMs),
    ms(result.orbitP95Ms),
    measured ? String(result.drawCalls) : "",
    measured ? String(result.labels) : "",
    result.note ?? "",
  ];
}

/** The settings every cell shares, as text. */
export function benchSettings(): string {
  return (
    `warm-up ${WARMUP_MS} ms discarded; Earth view held ${EARTH_HOLD_MS} ms; one orbit of the core (10 pc, 20 deg up) over ${ORBIT_MS} ms; ` +
    `star sizes ${DEFAULT_SIZES.maxPx} px / ${DEFAULT_SIZES.minPx} px; stress seed ${STRESS_SEED}; C at ceiling = ${Object.entries(
      CEILING_RICH,
    )
      .map(([count, rich]) => `${rich} of ${count}`)
      .join(", ")}; draw calls = WebGL draw calls per frame (median)`
  );
}

/** The results as tab-separated text (pastes into a spreadsheet) with the device lines first. */
export function resultsText(device: BenchDevice, results: readonly CellResult[]): string {
  const head = [
    `Hyades renderer benchmark (O-103 T-474), ${device.startedAt}`,
    `browser: ${device.userAgent}`,
    `gpu: ${device.gpu}`,
    `canvas: ${device.canvasCss} CSS px, ${device.canvasPixels} device px, pixel ratio ${device.pixelRatio} (devicePixelRatio ${device.devicePixelRatio}, capped at 2)`,
    `reduced motion: ${device.reducedMotion ? "on (twinkle and camera easing off)" : "off"}`,
    `settings: ${benchSettings()}`,
  ];
  return [...head, "", COLUMNS.join("\t"), ...results.map((result) => resultRow(result).join("\t"))].join("\n");
}

/** The columns, for the page's table. */
export const RESULT_COLUMNS: readonly string[] = COLUMNS;
