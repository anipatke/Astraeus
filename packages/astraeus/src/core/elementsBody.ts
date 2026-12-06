import { AU_KM, JD_J2000, JD_UNIX_EPOCH, DAY_S, DAY_MS } from "./constants";
import type { BodyId, CelestialBodyDefinition, StateSourceBinding } from "./body";
import { ttMinusUtc } from "@lizard-isana/orb/time";
import { tdbMinusTtSeconds } from "./timeScale";
import { trueAnomalyFromMean } from "./keplerAnomaly";
import { fieldReaders, type Raw } from "./fieldReaders";
import { createProvenance } from "./provenance";
import { timeInputMs, type TimeInput } from "./timeInput";
import { isUtcUnixMs } from "./state";
import { createTwoBodyTrajectory, type EccentricSampling } from "./sunCentredSources";
import type { Trajectory } from "./trajectory";
import { createOrbTwoBodyAdapter } from "./twoBodyAdapter";

const DEGREES = Math.PI / 180;

/** Default look of the marker that stands for a body on a published orbit; a record's own `marker` replaces either value. */
export const DEFAULT_ELEMENTS_MARKER_COLOUR = "#9fe3ff";
export const DEFAULT_ELEMENTS_MARKER_SIZE_PX = 7;

/**
 * The classification rule: a position within this fraction of the body's distance from the Sun at every compared date is "approximate";
 * within the larger one, "indicative". Both are good enough to draw where the body is on its orbit at overview scale and neither is an ephemeris.
 */
export const APPROXIMATE_LIMIT_FRACTION = 0.01;
/** The larger limit of the same rule: within 5% of the body's distance from the Sun at every compared date is "indicative". */
export const INDICATIVE_LIMIT_FRACTION = 0.05;

/** The classification a largest error fraction earns, or null when it earns neither (the body should not be drawn from its elements alone). */
export function classifyPositionError(maxFraction: number): AccuracyClassification | null {
  if (maxFraction <= APPROXIMATE_LIMIT_FRACTION) return "approximate";
  if (maxFraction <= INDICATIVE_LIMIT_FRACTION) return "indicative";
  return null;
}

/** The time scale an elements solution is expressed in: "TDB", "TT" or "UTC". */
export type ElementsTimeScale = "TDB" | "TT" | "UTC";
/** The class a position comparison earns: `"approximate"` or `"indicative"` (see `classifyPositionError`). */
export type AccuracyClassification = "approximate" | "indicative";

/** A cited fact: the solution it came from, where it was read, and when. */
export interface ElementsSource {
  readonly name: string;
  readonly url: string;
  /** The orbit solution the elements belong to, as the source names it. */
  readonly solution: string;
  readonly accessed: string;
}

/**
 * A body on a published Sun-centred orbit, as plain data: classical elements at an epoch, their source, an optional radius with its source,
 * and a stated accuracy. Exactly one of `meanAnomalyDeg` and `perihelionJdTdb` places the body on its orbit.
 */
export interface ElementsBodyRecord {
  readonly id: string;
  readonly label: string;
  readonly elements: {
    readonly semiMajorAxisAu: number;
    readonly eccentricity: number;
    readonly inclinationDeg: number;
    readonly ascendingNodeDeg: number;
    readonly argumentOfPerihelionDeg: number;
    readonly meanAnomalyDeg?: number;
    readonly perihelionJdTdb?: number;
  };
  readonly epoch: {
    readonly jd: number;
    readonly timeScale: ElementsTimeScale;
    /** TT minus UTC at the epoch in seconds (32.184 plus the leap seconds then); required for TDB and TT, absent for UTC. TDB is taken as TT (they differ by under 2 ms). */
    readonly ttMinusUtcSeconds?: number;
  };
  /** The plane the elements are given in. */
  readonly plane: "ecliptic-j2000";
  readonly source: ElementsSource;
  readonly radius?: { readonly km: number; readonly source: string };
  readonly accuracy: {
    readonly classification: AccuracyClassification;
    readonly statement: string;
    /** The dates the position was compared with an independent ephemeris: what the claim covers. A record is usually JSON, so ISO text such as `2030-01-01T00:00:00Z` is the usual form; a Date or Unix milliseconds also read. */
    readonly valid: { readonly start: TimeInput; readonly end: TimeInput };
    /** Further limits to show beside the generic two-body ones. */
    readonly limitations: readonly string[];
  };
  /** Presentation only: the marker's colour and size; defaults above. */
  readonly marker: { readonly color: string; readonly sizePx: number };
}

export class ElementsBodyError extends TypeError {
  override readonly name = "ElementsBodyError";
}

function fail(path: string, problem: string): never {
  throw new ElementsBodyError(`body record ${path} ${problem}`);
}

const { record, text, finite } = fieldReaders(fail);

/** The first and last instants ISO text with a four-digit year can write: a moment outside them has no form the record can be read again in. */
const FIRST_FOUR_DIGIT_YEAR_MS = Date.parse("0000-01-01T00:00:00Z");
const LAST_FOUR_DIGIT_YEAR_MS = Date.parse("9999-12-31T23:59:59.999Z");

/** A moment a record gives, read as `TimeInput` allows (a Date, Unix milliseconds, date-only or offset ISO text) and falling in years 0000-9999 UTC: ISO UTC text with `Z` is kept as written, anything else is returned as ISO text; anything else is refused naming the field. */
function moment(parent: Raw, key: string, path: string): string {
  const value = parent[key];
  const ms =
    typeof value === "string" || typeof value === "number" || value instanceof Date ? timeInputMs(value) : Number.NaN;
  if (!isUtcUnixMs(ms) || ms < FIRST_FOUR_DIGIT_YEAR_MS || ms > LAST_FOUR_DIGIT_YEAR_MS) {
    const form =
      "an ISO-8601 UTC time like 2030-01-01T00:00:00Z (a date, or a time with Z or an offset), a Date or whole Unix milliseconds, falling in years 0000-9999 UTC";
    fail(
      `${path}.${key}`,
      typeof value === "string"
        ? `must be ${form}, got "${value}"`
        : `is required and must be ${form}, got ${String(value)}`,
    );
  }
  return typeof value === "string" && /T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/.test(value) ? value : new Date(ms).toISOString();
}

/** The five orbit-shape elements and the one placement along the orbit (exactly one of mean anomaly and perihelion time). */
function parseOrbitElements(raw: Raw, here: string): ElementsBodyRecord["elements"] {
  const semiMajorAxisAu = finite(raw, "semiMajorAxisAu", here);
  if (!(semiMajorAxisAu > 0)) fail(`${here}.semiMajorAxisAu`, `must be positive, got ${semiMajorAxisAu}`);
  const eccentricity = finite(raw, "eccentricity", here);
  if (eccentricity < 0 || eccentricity >= 1)
    fail(`${here}.eccentricity`, `must be at least 0 and below 1 (a bound orbit), got ${eccentricity}`);
  const inclinationDeg = finite(raw, "inclinationDeg", here);
  if (inclinationDeg < 0 || inclinationDeg > 180)
    fail(`${here}.inclinationDeg`, `must be from 0 to 180, got ${inclinationDeg}`);
  const ascendingNodeDeg = finite(raw, "ascendingNodeDeg", here);
  const argumentOfPerihelionDeg = finite(raw, "argumentOfPerihelionDeg", here);
  for (const [key, value] of [
    ["ascendingNodeDeg", ascendingNodeDeg],
    ["argumentOfPerihelionDeg", argumentOfPerihelionDeg],
  ] as const) {
    if (value < 0 || value >= 360) fail(`${here}.${key}`, `must be at least 0 and below 360, got ${value}`);
  }
  const hasMean = raw.meanAnomalyDeg !== undefined;
  const hasPerihelion = raw.perihelionJdTdb !== undefined;
  if (hasMean === hasPerihelion) fail(here, "must give exactly one of meanAnomalyDeg and perihelionJdTdb");
  const placement = hasMean
    ? { meanAnomalyDeg: finite(raw, "meanAnomalyDeg", here) }
    : { perihelionJdTdb: finite(raw, "perihelionJdTdb", here) };
  if (hasMean && (placement.meanAnomalyDeg! < 0 || placement.meanAnomalyDeg! >= 360))
    fail(`${here}.meanAnomalyDeg`, `must be at least 0 and below 360, got ${placement.meanAnomalyDeg}`);
  return { semiMajorAxisAu, eccentricity, inclinationDeg, ascendingNodeDeg, argumentOfPerihelionDeg, ...placement };
}

function parseEpoch(raw: Raw, here: string): ElementsBodyRecord["epoch"] {
  const jd = finite(raw, "jd", here);
  const timeScale = raw.timeScale;
  if (timeScale !== "TDB" && timeScale !== "TT" && timeScale !== "UTC")
    fail(`${here}.timeScale`, `must be "TDB", "TT" or "UTC", got ${String(timeScale)}`);
  if (timeScale === "UTC") {
    if (raw.ttMinusUtcSeconds !== undefined)
      fail(`${here}.ttMinusUtcSeconds`, "must be absent when the epoch is already UTC");
    return { jd, timeScale };
  }
  const ttMinusUtcSeconds = finite(raw, "ttMinusUtcSeconds", here);
  if (ttMinusUtcSeconds < 32 || ttMinusUtcSeconds > 120)
    fail(
      `${here}.ttMinusUtcSeconds`,
      `must be from 32 to 120 seconds (32.184 plus the leap seconds), got ${ttMinusUtcSeconds}`,
    );
  return { jd, timeScale, ttMinusUtcSeconds };
}

function parseSource(raw: Raw, here: string): ElementsSource {
  return {
    name: text(raw, "name", here),
    url: text(raw, "url", here),
    solution: text(raw, "solution", here),
    accessed: text(raw, "accessed", here),
  };
}

function parseRadius(raw: Raw, here: string): NonNullable<ElementsBodyRecord["radius"]> {
  const km = finite(raw, "km", here);
  if (!(km > 0)) fail(`${here}.km`, `must be positive, got ${km}`);
  return { km, source: text(raw, "source", here) };
}

function parseAccuracy(raw: Raw, here: string): ElementsBodyRecord["accuracy"] {
  const classification = raw.classification;
  if (classification !== "approximate" && classification !== "indicative")
    fail(`${here}.classification`, `must be "approximate" or "indicative", got ${String(classification)}`);
  for (const [old, use] of [
    ["validFromUtc", "valid.start"],
    ["validToUtc", "valid.end"],
  ] as const) {
    if (Object.hasOwn(raw, old))
      fail(`${here}.${old}`, `is now \`${use}\` inside \`valid: { start, end }\` (the old name is not accepted)`);
  }
  const valid = record(raw.valid, `${here}.valid`);
  const start = moment(valid, "start", `${here}.valid`);
  const end = moment(valid, "end", `${here}.valid`);
  if (Date.parse(end) <= Date.parse(start)) fail(`${here}.valid.end`, "must be after accuracy.valid.start");
  const limitations = raw.limitations ?? [];
  if (!Array.isArray(limitations) || limitations.some((item) => typeof item !== "string" || item.trim().length === 0))
    fail(`${here}.limitations`, "must be a list of non-empty text");
  return {
    classification,
    statement: text(raw, "statement", here),
    valid: { start, end },
    limitations: [...limitations],
  };
}

function parseMarker(raw: Raw, here: string): ElementsBodyRecord["marker"] {
  const color = raw.color === undefined ? DEFAULT_ELEMENTS_MARKER_COLOUR : text(raw, "color", here);
  if (!/^#[0-9a-fA-F]{6}$/.test(color)) fail(`${here}.color`, `must be a colour like #9fe3ff, got "${color}"`);
  const sizePx = raw.sizePx === undefined ? DEFAULT_ELEMENTS_MARKER_SIZE_PX : finite(raw, "sizePx", here);
  if (!(sizePx > 0)) fail(`${here}.sizePx`, `must be above zero, got ${sizePx}`);
  return { color, sizePx };
}

/** Checks a body record field by field and returns it typed, with the optional marker and limitations filled by their defaults. Every error names the field. */
export function parseElementsBodyRecord(input: unknown, path = "body"): ElementsBodyRecord {
  const root = record(input, path);
  const id = text(root, "id", path);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id))
    fail(`${path}.id`, `must be lower-case words joined by hyphens, got "${id}"`);
  const label = text(root, "label", path);
  const elements = parseOrbitElements(record(root.elements, `${path}.elements`), `${path}.elements`);
  const epoch = parseEpoch(record(root.epoch, `${path}.epoch`), `${path}.epoch`);
  if (Object.hasOwn(root, "frame")) fail(`${path}.frame`, "is now `plane` (the old name is not accepted)");
  if (root.plane !== "ecliptic-j2000") fail(`${path}.plane`, `must be "ecliptic-j2000", got ${String(root.plane)}`);
  const source = parseSource(record(root.source, `${path}.source`), `${path}.source`);
  const radius =
    root.radius === undefined ? undefined : parseRadius(record(root.radius, `${path}.radius`), `${path}.radius`);
  const accuracy = parseAccuracy(record(root.accuracy, `${path}.accuracy`), `${path}.accuracy`);
  const marker = parseMarker(root.marker === undefined ? {} : record(root.marker, `${path}.marker`), `${path}.marker`);
  return {
    id,
    label,
    elements,
    epoch,
    plane: "ecliptic-j2000",
    source,
    ...(radius === undefined ? {} : { radius }),
    accuracy,
    marker,
  };
}

/** The body a record's elements orbit: its id and gravitational parameter, from the catalogue's root. */
export interface ElementsCentre {
  readonly id: BodyId;
  readonly gmKm3S2: number;
}

/** What building a body from a record gives: the definition, the state-source binding, and what a path of its orbit needs. */
export interface ElementsBody {
  readonly definition: CelestialBodyDefinition;
  readonly binding: StateSourceBinding;
  readonly sampling: EccentricSampling;
  /** The epoch in UTC, ms. */
  readonly epochUtcMs: number;
  create(): Trajectory;
}

/** An epoch as one instant: UTC milliseconds (whole, as the engine needs) and TDB seconds from J2000, the scale `perihelionJdTdb` is written in. */
function epochInstant(epoch: ElementsBodyRecord["epoch"]): { readonly utcMs: number; readonly tdbS: number } {
  const labelMs = (epoch.jd - JD_UNIX_EPOCH) * DAY_MS;
  const labelS = (epoch.jd - JD_J2000) * DAY_S;
  if (epoch.timeScale === "UTC") {
    const utcMs = Math.round(labelMs);
    const ttS = (utcMs - (JD_J2000 - JD_UNIX_EPOCH) * DAY_MS) / 1000 + ttMinusUtc(utcMs);
    return { utcMs, tdbS: ttS + tdbMinusTtSeconds(ttS) };
  }
  const offsetS = epoch.ttMinusUtcSeconds ?? 0;
  if (epoch.timeScale === "TT") {
    return { utcMs: Math.round(labelMs) - Math.round(offsetS * 1000), tdbS: labelS + tdbMinusTtSeconds(labelS) };
  }
  // TDB: the record's documented convention takes TDB as TT for the clock (they differ by under 2 ms), so the UTC instant is the TT one;
  // the anomaly is then measured in the written TDB itself, which is the scale `perihelionJdTdb` is in.
  return { utcMs: Math.round(labelMs) - Math.round(offsetS * 1000), tdbS: labelS };
}

/** The epoch of a record in UTC milliseconds, whichever time scale it is written in. */
export function epochUtcMsOf(epoch: ElementsBodyRecord["epoch"]): number {
  return epochInstant(epoch).utcMs;
}

/**
 * Builds a body that circles the Sun from its published elements: unperturbed two-body motion about the Sun's catalogue GM, a marker's worth
 * of radius, and an accuracy record that says what was and was not compared. It names no body; everything comes from the record.
 */
export function buildElementsBody(input: ElementsBodyRecord, centre: ElementsCentre): ElementsBody {
  const body = parseElementsBodyRecord(input);
  const gm = centre.gmKm3S2;
  if (!(gm > 0)) throw new RangeError(`the centre "${centre.id}" has no gravitational parameter`);
  const { elements } = body;
  const semiMajorAxisKm = elements.semiMajorAxisAu * AU_KM;
  const meanMotionRadPerS = Math.sqrt(gm / semiMajorAxisKm ** 3);
  const instant = epochInstant(body.epoch);
  const epochUtcMs = instant.utcMs;
  const meanAnomalyRad =
    elements.meanAnomalyDeg !== undefined
      ? elements.meanAnomalyDeg * DEGREES
      : meanMotionRadPerS * (instant.tdbS - (elements.perihelionJdTdb! - JD_J2000) * DAY_S);
  const reducedRad = meanAnomalyRad - 2 * Math.PI * Math.floor(meanAnomalyRad / (2 * Math.PI));
  const periodMs = ((2 * Math.PI) / meanMotionRadPerS) * 1000;
  const sampling: EccentricSampling = Object.freeze({
    eccentricity: elements.eccentricity,
    periodMs,
    periapsisUtcMs: Math.round(epochUtcMs - (meanAnomalyRad / meanMotionRadPerS) * 1000),
  });
  const create = (): Trajectory =>
    createTwoBodyTrajectory(
      {
        body: body.id,
        center: centre.id,
        plane: body.plane,
        epochUtcMs,
        elements: {
          semiMajorAxisKm,
          eccentricity: elements.eccentricity,
          inclinationDeg: elements.inclinationDeg,
          raanDeg: elements.ascendingNodeDeg,
          argumentOfPeriapsisDeg: elements.argumentOfPerihelionDeg,
          trueAnomalyDeg: trueAnomalyFromMean(reducedRad, elements.eccentricity) / DEGREES,
        },
      },
      createOrbTwoBodyAdapter([{ id: centre.id, gmKm3S2: gm }]),
    );
  const citation = `${body.source.name}, ${body.source.solution} (${body.source.url}), epoch JD ${body.epoch.jd} ${body.epoch.timeScale}, read ${body.source.accessed}`;
  const radiusKm = body.radius?.km ?? 0.001;
  const definition: CelestialBodyDefinition = Object.freeze({
    id: body.id,
    label: body.label,
    radiusKm,
    parentId: centre.id,
    orientation: "none",
    accuracy: Object.freeze({
      dimensions: createProvenance({
        sourceType: body.radius === undefined ? "illustrative" : "observed",
        sources: [body.radius?.source ?? "No radius published in the record"],
        accuracy:
          body.radius === undefined
            ? "No radius is claimed; the body is drawn as a marker at its position, and its size is a placeholder that is never drawn."
            : `Radius of ${body.radius.km} km as the source states it. A body this small is far under a pixel at any scale where its orbit is visible.`,
        notes: "Drawn as a marker, a drawing aid at the body's real position, not its size.",
      }),
      position: createProvenance({
        sourceType: "reconstructed",
        sources: [citation, `Two-body motion about the gravitational parameter of "${centre.id}" (catalogue)`],
        accuracy: `${body.accuracy.classification}: ${body.accuracy.statement}`,
        notes: "Geometric position about the Sun's centre; no light-time. Elements are osculating at the epoch.",
        accuracyClass: body.accuracy.classification,
        maxErrorFraction:
          body.accuracy.classification === "approximate" ? APPROXIMATE_LIMIT_FRACTION : INDICATIVE_LIMIT_FRACTION,
      }),
      validUtc: Object.freeze({
        startUtcMs: Date.parse(body.accuracy.valid.start as string),
        endUtcMs: Date.parse(body.accuracy.valid.end as string),
      }),
      orientationLimitations: Object.freeze([
        `Unperturbed two-body motion about the Sun from osculating elements at JD ${body.epoch.jd} ${body.epoch.timeScale}: no planetary perturbations and no non-gravitational forces.`,
        ...body.accuracy.limitations,
      ]),
    }),
  });
  return Object.freeze({
    definition,
    binding: Object.freeze<StateSourceBinding>({ body: body.id, create }),
    sampling,
    epochUtcMs,
    create,
  });
}
