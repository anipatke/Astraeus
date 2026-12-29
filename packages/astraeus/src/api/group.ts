import type { BodyId } from "../core/body";
import { createOrbAstronomyAdapter } from "../core/astronomyAdapter";
import { createListedOrbitGroup, listedGroupProvenance, type ListedMember } from "../core/listedOrbitGroup";
import { createProvenance, type Provenance } from "../core/provenance";
import { createOrbTwoBodyAdapter } from "../core/twoBodyAdapter";
import type { TimeBounds } from "../core/trajectory";
import { catalogue as builtInCatalogue, type BodyCatalogue } from "../assets/catalogue";
import type { GroupLayer } from "../app/experienceDefinition";
import { SceneError } from "./errors";
import { toUtcMs, type TimeInput } from "./time";
import { absentOr, isFlag, isText, isTexts } from "./inputChecks";
import { given } from "./given";

/** One listed orbit of a group: its own id (the record it came from), its shape and orientation, and optionally where along itself it is (`meanAnomalyDeg`). Angles in degrees, length in km. */
export interface GroupOrbitInput {
  /** The orbit's own id, such as the record it was listed under; distinct within the group. */
  readonly id: string;
  readonly semiMajorAxisKm: number;
  /** At least 0 and below 1: a bound orbit. */
  readonly eccentricity: number;
  readonly inclinationDeg: number;
  readonly raanDeg: number;
  readonly argumentOfPeriapsisDeg: number;
  /** The moment the record was measured (its epoch); it places the dot only with `meanAnomalyDeg`. Defaults to the group's reference time. */
  readonly time?: TimeInput;
  /** The mean anomaly in degrees at `time`, as a catalogue lists it (finite; wraps). Give it for every orbit or none: then each dot sits at its record's position. A mix throws `bad-group`. */
  readonly meanAnomalyDeg?: number;
}

/** A stated share of the dots drawn near a body's position along its orbit: a model, not a measurement. */
export interface GroupClumpInput {
  /** A body in the scene to clump near: a catalogued body or one added with `addBodyFromElements` (add it before the group). Only where it is along its orbit about the group's centre at the reference time is used. */
  readonly near: BodyId;
  /** Share of the dots, 0 to 1. */
  readonly fraction: number;
  /** Half-width of the clump in degrees along the orbit, above 0 and at most 180. */
  readonly widthDeg: number;
}

/** A bar on a group's info card: `rate` is the live rate of an activity (`addActivity`; the scene's first when `activity` is absent) against its peak. */
export interface GroupReadoutInput {
  readonly kind: "rate";
  /** The id of an activity added with `addActivity`. */
  readonly activity?: string;
}

/**
 * A group of listed orbits drawn as one set of dots: one dot per orbit, on its own ellipse, one colour and dot size, one menu item and one info card.
 * The group's id joins the camera menu (`focus-<id>`, `follow-<id>`) and may be named by story panels. The orbits' shapes are as listed. Where each dot sits
 * along its orbit is measured when every orbit gives `meanAnomalyDeg`, else a drawing choice (an even spread, shuffled by `seed`); the card says which.
 */
export interface GroupInput {
  /** The group's id: its menu item, camera target and panel `object`. Not shared with any body, path or other group. */
  readonly id: string;
  /** The listed orbits; at least one, ids distinct. */
  readonly orbits: readonly GroupOrbitInput[];
  /** Name on the menu and info card; the id when absent. */
  readonly label?: string;
  /** The body the orbits circle; the scene's centre (its first body) when absent. It must be in the scene. */
  readonly center?: BodyId;
  /** The plane the elements are given in: "ecliptic-j2000" or "EQJ" (the equator of J2000). Required: a group that does not say throws `bad-group`. */
  readonly plane: "ecliptic-j2000" | "EQJ";
  /**
   * False starts the group's name off (the group stays in the menu and selectable; the viewer's labels switch can turn it on). Default true.
   * A group that a host label (`addLabels`) is anchored on draws no name of its own while that label is in the scene.
   */
  readonly showLabel?: boolean;
  /** The dots' colour as a CSS hex colour such as "#9de3a8"; default "#9de3a8". */
  readonly color?: string;
  /** Dot size in screen pixels; default 2.5. */
  readonly dotSizePx?: number;
  /** The moment each orbit's dot is placed from (then it moves by two-body motion); the scene's opening time when absent. */
  readonly referenceTime?: TimeInput;
  /** A whole number from 0 to 4294967295 that shuffles which orbit takes which place along its orbit; the same seed gives the same picture. Default 0. Not with `meanAnomalyDeg` (`bad-group`). */
  readonly seed?: number;
  /** Draws a share of the dots near a body's position along its orbit. Not with `meanAnomalyDeg` (`bad-group`). */
  readonly clump?: GroupClumpInput;
  /** How often, in simulated milliseconds, the dots are placed again exactly; between fills the picture blends the two nearest. Presentation only. Default five minutes. */
  readonly refillAfterMs?: number;
  /** Milliseconds of each frame the dots layer may spend computing the next fill ahead of time, so a large group does not hitch; 0 or a positive number. 0 makes every fill whole in one frame. Presentation only. Default 8. */
  readonly refillSliceMs?: number;
  /**
   * Where the orbit list came from. With `meanAnomalyDeg` the card keeps this, with a note that each position comes from its record's mean anomaly.
   * Otherwise the group's own card shows `sourceType` "illustrative", because the position along each orbit is a drawing choice;
   * the orbits' `sourceType` here is kept in the accuracy line as "Orbit elements are as listed (<sourceType>); the position along each orbit is illustrative."
   * Your `sources` stay, and the group appends this note to your `notes`: "Each orbit's shape and orientation come from its record, but the records give no
   * position along the orbit: that position is an even spread of mean anomaly at the reference time, a drawing choice (illustrative), advanced by unperturbed
   * two-body motion about the centre." (plus a sentence naming the clump, when `clump` is set). Defaults to an "as supplied" notice.
   */
  readonly provenance?: Provenance;
  /** One or two plain sentences for the info card; a count and placement sentence when absent. */
  readonly description?: string;
  /** Limits of the list, shown first on the info card; the group adds its own placement and motion limits. */
  readonly knownLimitations?: readonly string[];
  /** Bars for the info card, in order. Absent: none. */
  readonly readouts?: readonly GroupReadoutInput[];
}

/** A validated group, built into a draw layer once the scene's centre and opening time are known. */
export interface PlannedGroup {
  readonly id: string;
  readonly label: string;
  readonly input: GroupInput;
}

const GROUP_COLOR = "#9de3a8";
/** A hex colour as `addGroup` (and `setGroupLook`) takes it: `#rgb` or `#rrggbb`. */
export const HEX = /^#[0-9a-fA-F]{3}([0-9a-fA-F]{3})?$/;
const bad = (id: unknown, message: string): SceneError =>
  new SceneError("bad-group", `addGroup("${String(id)}"): ${message}`);

function checkPlane(id: string, plane: unknown): void {
  if (plane !== "ecliptic-j2000" && plane !== "EQJ")
    throw bad(
      id,
      `plane must be "ecliptic-j2000" or "EQJ", got ${plane === undefined ? "nothing" : JSON.stringify(plane)}; say which plane the elements are given in`,
    );
}

/** `seed` and `clump` place made-up positions, so a measured group takes neither. */
function refuseShaping(id: string, input: GroupInput): void {
  if (input.seed !== undefined)
    throw bad(
      id,
      "seed only shuffles illustrative positions; every orbit gives meanAnomalyDeg, so the positions are measured: drop seed",
    );
  if (input.clump !== undefined)
    throw bad(
      id,
      "clump only shapes illustrative positions; every orbit gives meanAnomalyDeg, so the positions are measured: drop clump",
    );
}

/** Checks what can be checked before the scene is complete; the centre, the clump body and the id clash with other things are checked at build. */
export function planGroup(input: GroupInput, catalogue: BodyCatalogue = builtInCatalogue): PlannedGroup {
  const id = input?.id;
  if (!isText(id)) throw bad(id, "the group needs a non-empty id");
  checkPlane(id, input.plane);
  const measured = checkOrbits(id, input.orbits);
  if (measured) refuseShaping(id, input);
  if (!absentOr(input.showLabel, isFlag)) throw bad(id, "showLabel must be true or false");
  checkLook(id, input);
  if (input.clump !== undefined) checkClump(id, input.clump, catalogue);
  checkReadouts(id, input.readouts);
  if (input.center !== undefined && !catalogue.has(input.center))
    throw new SceneError(
      "unknown-body",
      `addGroup("${id}"): centre "${String(input.center)}" is not a catalogued body`,
    );
  return { id, label: input.label ?? id, input };
}

/** Checks ids and the all-or-none mean anomaly rule; returns whether the group has measured positions. */
function checkOrbits(id: string, orbits: readonly GroupOrbitInput[]): boolean {
  if (!Array.isArray(orbits) || orbits.length === 0)
    throw bad(id, "the group needs at least one orbit; the list is empty");
  const measured = orbits.some((orbit) => orbit?.meanAnomalyDeg !== undefined);
  const seen = new Set<string>();
  for (const orbit of orbits) {
    if (!isText(orbit?.id)) throw bad(id, "every orbit needs a non-empty id");
    if (seen.has(orbit.id)) throw bad(id, `orbit "${orbit.id}" appears twice`);
    seen.add(orbit.id);
    if (measured) checkAnomaly(id, orbit);
  }
  return measured;
}

/** One orbit's place in a group whose positions are measured. */
function checkAnomaly(id: string, orbit: GroupOrbitInput): void {
  const m = orbit.meanAnomalyDeg;
  if (m === undefined)
    throw bad(
      id,
      `orbit "${orbit.id}" gives no meanAnomalyDeg while others do; give it for every orbit (measured positions) or for none (illustrative positions)`,
    );
  if (!(typeof m === "number" && Number.isFinite(m)))
    throw bad(id, `orbit "${orbit.id}" meanAnomalyDeg must be a finite number of degrees, got ${String(m)}`);
}

/** Whether every orbit of a (planned) group gives its mean anomaly: measured positions. */
function isMeasured(input: GroupInput): boolean {
  return input.orbits[0]?.meanAnomalyDeg !== undefined;
}

const positive = (value: number | undefined): boolean => value === undefined || (Number.isFinite(value) && value > 0);

function checkLook(id: string, input: GroupInput): void {
  if (input.color !== undefined && !(typeof input.color === "string" && HEX.test(input.color)))
    throw bad(id, `color "${String(input.color)}" is not a hex colour such as "#9de3a8"`);
  if (!positive(input.dotSizePx)) throw bad(id, "dotSizePx must be above 0");
  if (!positive(input.refillAfterMs)) throw bad(id, "refillAfterMs must be above 0");
  if (input.refillSliceMs !== undefined && !(Number.isFinite(input.refillSliceMs) && input.refillSliceMs >= 0))
    throw bad(id, "refillSliceMs must be 0 or above");
  if (!absentOr(input.knownLimitations, isTexts)) throw bad(id, "knownLimitations must be a list of non-empty texts");
}

function checkReadouts(id: string, readouts: readonly GroupReadoutInput[] | undefined): void {
  if (readouts === undefined) return;
  if (!Array.isArray(readouts)) throw new SceneError("bad-readout", `addGroup("${id}"): readouts must be a list`);
  for (const spec of readouts) {
    if (spec?.kind !== "rate")
      throw new SceneError("bad-readout", `addGroup("${id}"): readout kind "${String(spec?.kind)}" is not one of rate`);
    if (spec.activity !== undefined && (typeof spec.activity !== "string" || spec.activity === ""))
      throw new SceneError(
        "bad-readout",
        `addGroup("${id}"): readout rate needs \`activity\` to be the id of an activity`,
      );
  }
}

function checkClump(id: string, clump: GroupClumpInput, catalogue: BodyCatalogue): void {
  if (typeof clump.near !== "string" || !catalogue.has(clump.near) || catalogue.get(clump.near).source === undefined)
    throw bad(id, `clump.near "${String(clump?.near)}" is not a catalogued body with a position`);
  if (!(clump.fraction >= 0 && clump.fraction <= 1))
    throw bad(id, `clump.fraction must be from 0 to 1, got ${String(clump.fraction)}`);
  if (!(clump.widthDeg > 0 && clump.widthDeg <= 180))
    throw bad(id, `clump.widthDeg must be above 0 and at most 180, got ${String(clump.widthDeg)}`);
}

const MEASURED_PLACEMENT_LIMIT =
  "Each dot's position comes from its record's mean anomaly by unperturbed two-body motion from the record's epoch; perturbations are ignored, so a dot drifts from the true position the further the time is from that epoch.";
const PLACEMENT_LIMIT =
  "The position of each dot along its orbit is illustrative: the list gives the orbit's shape and orientation, and the dots are spread evenly along them.";
const MOTION_LIMIT = "Motion is unperturbed two-body motion about the centre.";
const CLUMP_LIMIT = (catalogue: BodyCatalogue, near: BodyId, fraction: number): string =>
  `${Math.round(fraction * 100)}% of the dots are drawn near ${catalogue.get(near).definition.label}'s position along its orbit. That clump is a model, not a measurement.`;

const AS_SUPPLIED = createProvenance({
  sourceType: "illustrative",
  sources: ["Supplied by the caller"],
  accuracy: "As supplied; the engine makes no claim.",
  notes: "The orbits were passed to addGroup.",
});

/** The provenance the caller gave a group, else the "as supplied" notice. */
function groupSource(input: GroupInput): Provenance {
  return input.provenance ?? AS_SUPPLIED;
}

/** The provenance a group's card shows (`Scene.groups`): the caller's source with the engine's placement statement (measured or illustrative). */
export function groupCardProvenance(input: GroupInput): Provenance {
  return listedGroupProvenance(groupSource(input), input.clump !== undefined, isMeasured(input));
}

/** The words on a group's card: the caller's, else a sentence stating the count. */
export function groupDescription(input: GroupInput, count: number): string {
  return (
    input.description ??
    `${count} listed orbit${count === 1 ? "" : "s"}, each drawn as one dot. One item stands for the whole group; its focus point is the centroid of the dots.`
  );
}

/** The known limits on a group's card: the caller's, then the engine's own about placement (measured or illustrative), the clump and motion. */
export function groupLimitations(input: GroupInput, catalogue: BodyCatalogue): readonly string[] {
  const clump = input.clump;
  return [
    ...(input.knownLimitations ?? []),
    isMeasured(input) ? MEASURED_PLACEMENT_LIMIT : PLACEMENT_LIMIT,
    ...(clump === undefined ? [] : [CLUMP_LIMIT(catalogue, clump.near, clump.fraction)]),
    MOTION_LIMIT,
  ];
}

/** Builds the draw layer: the listed-orbit group and its one shell item. `center` and `openUtcMs` come from the finished scene; a group error from the engine is renamed `bad-group`. */
export function buildGroupLayer(
  plan: PlannedGroup,
  catalogue: BodyCatalogue,
  center: BodyId,
  openUtcMs: number,
  window: TimeBounds,
): GroupLayer {
  const { id, input } = plan;
  const referenceUtcMs =
    input.referenceTime === undefined ? openUtcMs : toUtcMs(input.referenceTime, `addGroup("${id}") referenceTime`);
  const members = input.orbits.map((orbit): ListedMember => ({
    recordId: orbit.id,
    epochUtcMs:
      orbit.time === undefined ? referenceUtcMs : toUtcMs(orbit.time, `addGroup("${id}") orbit "${orbit.id}" time`),
    elements: {
      semiMajorAxisKm: orbit.semiMajorAxisKm,
      eccentricity: orbit.eccentricity,
      inclinationDeg: orbit.inclinationDeg,
      raanDeg: orbit.raanDeg,
      argumentOfPeriapsisDeg: orbit.argumentOfPeriapsisDeg,
    },
    ...given({ meanAnomalyDeg: orbit.meanAnomalyDeg }),
  }));
  const clump = input.clump;
  try {
    const group = createListedOrbitGroup(
      {
        id,
        center,
        plane: input.plane,
        members,
        phase: {
          referenceUtcMs,
          ...given({ seed: input.seed }),
          ...(clump === undefined
            ? {}
            : {
                concentration: {
                  around: catalogue.get(clump.near).source!.create(createOrbAstronomyAdapter()),
                  fraction: clump.fraction,
                  widthDeg: clump.widthDeg,
                },
              }),
        },
        bounds: window,
        provenance: groupSource(input),
      },
      createOrbTwoBodyAdapter(),
    );
    const color = input.color ?? GROUP_COLOR;
    return {
      group,
      color,
      pointSizePx: input.dotSizePx ?? 2.5,
      ...given({ refillAfterMs: input.refillAfterMs, refillSliceMs: input.refillSliceMs }),
      object: {
        id,
        label: plan.label,
        color,
        labelPriority: 80,
        ...given({ showLabel: input.showLabel }),
        description: groupDescription(input, group.count),
        knownLimitations: groupLimitations(input, catalogue),
      },
    };
  } catch (error) {
    if (error instanceof SceneError) throw error;
    throw bad(id, error instanceof Error ? error.message : String(error));
  }
}
