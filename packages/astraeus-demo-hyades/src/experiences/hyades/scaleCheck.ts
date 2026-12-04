// The Hyades scale check (O-103 T-476, developer only, `?experience=hyades&scale=...`): is the sparse spread past the bright cluster in the catalogue, the coordinate transform or the camera framing?
// Two views of the real scene, the member positions untouched: side-on (a look-out from a point 1000 pc away, 5 degrees across, so the view is nearly orthographic) with Earth, the
// HR24 centre, a parsec ruler and the 9 pc sphere marked; and from Earth, with degree circles about the centre and a Moon-sized circle. Every mark here is a display aid:
// its own set or sky figure, an "illustrative" provenance, never in the member set or its counts. The "inside 9 pc" choice leaves members out; it never moves one.
import type {
  CameraTarget,
  FixedPointInput,
  FixedPointsInput,
  PickerInput,
  Provenance,
  SkyFigureInput,
  ViewerHandle,
} from "astraeus";
import { KM_PER_PARSEC, catalogueToPositionsKm, memberEntries, type MemberRow } from "../../catalogue";

/** The cluster's centre and size in Hunt & Reffert 2024 (VizieR J/A+A/686/A42/clusters, Name=Melotte_25): ICRS degrees at J2016.0, dist50 and the tidal radius in pc. */
export const HR24_CENTRE = {
  raDeg: 66.70864584,
  decDeg: 16.0807978,
  distPc: 47.19065976,
  tidalRadiusPc: 8.61953181,
} as const;
/** The reference sphere's radius about the centre, in pc (just over HR24's tidal radius). */
export const SPHERE_PC = 9;
/** The radii the counts are taken at, in pc. */
export const COUNT_RADII_PC = [5, 9, 10, 15, 20, 30] as const;

/** The address parameter, and its four choices: which view, and which members. `scale=1` is the side-on view of all 927. */
export const SCALE_PARAM = "scale";
export const SCALE_MODES = ["side-core", "side-all", "earth-core", "earth-all"] as const;
export type ScaleMode = (typeof SCALE_MODES)[number];

/** The scale mode a page address asks for, or undefined (the normal scene). */
export function scaleFromSearch(search: string): ScaleMode | undefined {
  const asked = new URLSearchParams(search).get(SCALE_PARAM);
  if (asked === null) return undefined;
  if (asked === "1") return "side-all";
  return SCALE_MODES.find((mode) => mode === asked);
}
export const isSideOn = (mode: ScaleMode): boolean => mode.startsWith("side");
export const isCoreOnly = (mode: ScaleMode): boolean => mode.endsWith("core");

const LABELS: Readonly<Record<ScaleMode, string>> = {
  "side-core": "Side-on, inside 9 pc",
  "side-all": "Side-on, all 927",
  "earth-core": "From Earth, inside 9 pc",
  "earth-all": "From Earth, all 927",
};
/** The scale view's picker (in place of the renderer switch): a press opens the chosen mode's address. */
export function scalePicker(mode: ScaleMode): PickerInput {
  return {
    id: SCALE_PARAM,
    label: "Scale check",
    options: SCALE_MODES.map((value) => ({ value, label: LABELS[value], shortLabel: LABELS[value] })),
    value: mode,
  };
}

type Vec = readonly [number, number, number];
const unit = (raDeg: number, decDeg: number): Vec => {
  const [ra, dec] = [(raDeg * Math.PI) / 180, (decDeg * Math.PI) / 180];
  return [Math.cos(dec) * Math.cos(ra), Math.cos(dec) * Math.sin(ra), Math.sin(dec)];
};
const add = (a: Vec, b: Vec, k = 1): Vec => [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]];
const scaled = (a: Vec, k: number): Vec => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a: Vec, b: Vec): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const toSky = (v: Vec) => {
  const deg = 180 / Math.PI;
  const r = Math.hypot(...v);
  return { raDeg: (((Math.atan2(v[1], v[0]) * deg) % 360) + 360) % 360, decDeg: Math.asin(v[2] / r) * deg };
};
const kmOf = (pcs: readonly Vec[]): number[] => pcs.flatMap((p) => scaled(p, KM_PER_PARSEC));

/** The unit vector from Earth toward the HR24 centre, and the centre itself in pc (EQJ axes, Earth at the origin). */
export const CENTRE_DIRECTION = unit(HR24_CENTRE.raDeg, HR24_CENTRE.decDeg);
export const CENTRE_PC = scaled(CENTRE_DIRECTION, HR24_CENTRE.distPc);

/**
 * The side-on frame: the camera looks along -`toward`, the direction of increasing right ascension at the centre (east), so the Earth-centre line lies across the view (tilted by the
 * centre's declination, 16 degrees). `across` and `up` span the picture plane, which holds Earth and the centre: the ruler and the sphere outline lie in it and read at true scale.
 */
const TOWARD: Vec = [-Math.sin((HR24_CENTRE.raDeg * Math.PI) / 180), Math.cos((HR24_CENTRE.raDeg * Math.PI) / 180), 0];
const UP: Vec = (() => {
  const v = add([0, 0, 1], TOWARD, -TOWARD[2]);
  return scaled(v, 1 / Math.hypot(...v));
})();
const ACROSS: Vec = [
  TOWARD[1] * UP[2] - TOWARD[2] * UP[1],
  TOWARD[2] * UP[0] - TOWARD[0] * UP[2],
  TOWARD[0] * UP[1] - TOWARD[1] * UP[0],
];
/** How far the side-on camera stands from the picture plane, in pc, and its field of view (the look-out's narrowest). */
export const SIDE_ON_DISTANCE_PC = 1000;
export const SIDE_ON_FOV_DEG = 5;
/** Where the side-on view is aimed: the middle of Earth and the farthest member across the picture (Earth at -22.7 pc, the farthest member at +79.8 pc from the Earth-centre midpoint). */
const AIM_ACROSS_PC = 28.6;
const AIM_PC = add(scaled(CENTRE_PC, 0.5), ACROSS, AIM_ACROSS_PC);
export const VANTAGE_PC = add(AIM_PC, TOWARD, SIDE_ON_DISTANCE_PC);
export const SIDE_ON_DIRECTION = toSky(scaled(TOWARD, -1));

/** The ids of the display aids. */
export const VANTAGE_ID = "scale-aid-vantage";
export const MARKS_ID = "scale-aid-marks";
export const RULER_ID = "scale-aid-ruler";
export const SPHERE_ID = "scale-aid-sphere";
export const CENTRE_MARK_ID = "scale-centre";

/** The side-on camera: standing at the vantage point, looking at the aim point. */
export const SIDE_ON_CAMERA: CameraTarget = {
  lookOut: VANTAGE_ID,
  direction: { raDeg: SIDE_ON_DIRECTION.raDeg, decDeg: SIDE_ON_DIRECTION.decDeg },
  fovDeg: SIDE_ON_FOV_DEG,
};
/** The Earth view of the scale check: from Earth, centred on the HR24 centre, wide enough for the 20 degree circle. */
export const EARTH_SCALE_VIEW = {
  direction: { raDeg: HR24_CENTRE.raDeg, decDeg: HR24_CENTRE.decDeg },
  fovDeg: 45,
} as const;

/** What the scale check measures from the member positions (km, Earth at the origin), all in pc. */
export interface ScaleMeasures {
  readonly members: number;
  readonly withinPc: Readonly<Record<number, number>>;
  /** Members flagged inside HR24's tidal radius. */
  readonly insideTidalRadius: number;
  /** The six members farthest from the centre: id, from the centre and from Earth (pc), membership probability. */
  readonly outermost: readonly { id: string; fromCentrePc: number; fromEarthPc: number; probability: number }[];
}

/** Each member's distance from the HR24 centre in pc, from the positions the scene draws. */
export function fromCentrePc(positionsKm: ArrayLike<number>): number[] {
  const out: number[] = [];
  for (let i = 0; i < positionsKm.length; i += 3) {
    const p: Vec = [positionsKm[i]!, positionsKm[i + 1]!, positionsKm[i + 2]!];
    out.push(Math.hypot(...add(scaled(p, 1 / KM_PER_PARSEC), CENTRE_PC, -1)));
  }
  return out;
}

/** The counts and the outermost members of `rows`, from the positions the scene draws for them. */
export function scaleMeasures(rows: readonly MemberRow[]): ScaleMeasures {
  const entries = memberEntries(rows);
  const positions = catalogueToPositionsKm(entries);
  const radii = fromCentrePc(positions);
  const withinPc: Record<number, number> = {};
  for (const r of COUNT_RADII_PC) withinPc[r] = radii.filter((d) => d <= r).length;
  const outermost = radii
    .map((fromCentre, k) => ({
      id: entries[k]!.gaiaDr3,
      fromCentrePc: fromCentre,
      fromEarthPc: Math.hypot(positions[k * 3]!, positions[k * 3 + 1]!, positions[k * 3 + 2]!) / KM_PER_PARSEC,
      probability: entries[k]!.membershipProbability,
    }))
    .sort((a, b) => b.fromCentrePc - a.fromCentrePc)
    .slice(0, 6);
  return {
    members: rows.length,
    withinPc,
    insideTidalRadius: entries.filter((entry) => entry.insideTidalRadius).length,
    outermost,
  };
}

/** The members inside `SPHERE_PC` of the centre: rows left out, none moved. */
export function rowsInsideSphere(rows: readonly MemberRow[]): MemberRow[] {
  const radii = fromCentrePc(catalogueToPositionsKm(memberEntries(rows)));
  return rows.filter((_, k) => radii[k]! <= SPHERE_PC);
}

/** The side-on perspective error: a point `depthPc` nearer the camera than the picture plane reads larger than the ruler by this fraction. */
export const perspectiveError = (depthPc: number): number =>
  Math.abs(depthPc) / (SIDE_ON_DISTANCE_PC - Math.abs(depthPc));
/** Each member's depth toward the side-on camera from the picture plane, in pc. */
export function sideOnDepthsPc(positionsKm: ArrayLike<number>): number[] {
  const out: number[] = [];
  for (let i = 0; i < positionsKm.length; i += 3) {
    const p: Vec = [positionsKm[i]!, positionsKm[i + 1]!, positionsKm[i + 2]!];
    out.push(dot(add(scaled(p, 1 / KM_PER_PARSEC), AIM_PC, -1), TOWARD));
  }
  return out;
}

/** Where each point falls in the side-on picture: across and up from its middle, in frame half-heights (inside the frame: |up| <= 1, |across| <= the aspect ratio). */
export function sideOnFrame(positionsKm: ArrayLike<number>): { across: number[]; up: number[] } {
  const halfTan = Math.tan((SIDE_ON_FOV_DEG * Math.PI) / 360);
  const across: number[] = [];
  const up: number[] = [];
  for (let i = 0; i < positionsKm.length; i += 3) {
    const w = add(
      scaled([positionsKm[i]!, positionsKm[i + 1]!, positionsKm[i + 2]!], 1 / KM_PER_PARSEC),
      VANTAGE_PC,
      -1,
    );
    const ahead = -dot(w, TOWARD) * halfTan;
    across.push(dot(w, ACROSS) / ahead);
    up.push(dot(w, UP) / ahead);
  }
  return { across, up };
}

const aidProvenance: Provenance = {
  sourceType: "illustrative",
  sources: [
    "Display aid of the scale check, placed from the Hunt & Reffert 2024 cluster centre (VizieR J/A+A/686/A42/clusters, Melotte_25: RA 66.70864584, Dec 16.08079780, dist50 47.19 pc)",
  ],
  accuracy: "A drawing aid, not a star: exact where it marks a measured place (Earth, the centre), otherwise a guide.",
  notes: "Not catalogue data and never counted with the members.",
};
const AID = "Display aid, not catalogue data, not counted.";
const set = (input: Omit<FixedPointsInput, "plane" | "provenance" | "listed">): FixedPointsInput => ({
  ...input,
  plane: "EQJ",
  listed: false,
  provenance: aidProvenance,
});
const fmt = (value: number, digits = 1): string => value.toFixed(digits);

/** The centre mark's card: what is shown, the counts by radius and the outermost members (pc). */
export function centreDescription(shown: number, all: ScaleMeasures): string {
  const counts = COUNT_RADII_PC.map((r) => `${all.withinPc[r]} within ${r}`).join(", ");
  const far = all.outermost[0]!;
  return (
    `${AID} The Hunt & Reffert 2024 cluster centre, ${fmt(HR24_CENTRE.distPc, 2)} pc from Earth. Shown: ${shown} of the ${all.members} members. ` +
    `Counts by distance from the centre (pc): ${counts}; ${all.insideTidalRadius} flagged inside the ${fmt(HR24_CENTRE.tidalRadiusPc, 2)} pc tidal radius. ` +
    `Outermost member: ${fmt(far.fromCentrePc)} pc from the centre, ${fmt(far.fromEarthPc)} pc from Earth (Gaia DR3 ${far.id}, membership probability ${fmt(far.probability, 2)}). Aldebaran is foreground and not counted.`
  );
}

/** The side-on aids: the camera's standing point, Earth and centre marks, the parsec ruler and the 9 pc sphere's outline. */
export function sideOnAidSets(shown: number, all: ScaleMeasures): FixedPointsInput[] {
  const vantage = set({
    id: VANTAGE_ID,
    label: "Scale check: side-on camera point",
    positionsKm: kmOf([VANTAGE_PC]),
    colors: [0, 0, 0],
    sizesPx: [1],
  });
  const marks = set({
    id: MARKS_ID,
    label: "Scale check: Earth and centre marks",
    positionsKm: kmOf([[0, 0, 0], CENTRE_PC]),
    colors: [0.35, 1, 0.45, 1, 0.3, 0.3],
    sizesPx: [9, 9],
    selectable: [
      {
        index: 0,
        id: "scale-earth",
        label: "Earth (aid)",
        description: `${AID} Earth, where the star positions are measured from.`,
        showLabel: true,
      },
      {
        index: 1,
        id: CENTRE_MARK_ID,
        label: "Cluster centre (aid)",
        description: centreDescription(shown, all),
        showLabel: true,
      },
    ],
  });
  // One tick per parsec from Earth to the centre, larger every 10 pc.
  const ticks = Array.from({ length: Math.floor(HR24_CENTRE.distPc) }, (_, k) => k + 1);
  const ruler = set({
    id: RULER_ID,
    label: "Scale check: parsec ruler",
    positionsKm: kmOf(ticks.map((pc) => scaled(CENTRE_DIRECTION, pc))),
    colors: ticks.flatMap(() => [0.35, 0.85, 1]),
    sizesPx: ticks.map((pc) => (pc % 10 === 0 ? 7 : 3)),
    selectable: ticks
      .filter((pc) => pc % 10 === 0)
      .map((pc): FixedPointInput => ({
        index: pc - 1,
        id: `scale-ruler-${pc}pc`,
        label: `${pc} pc`,
        description: `${AID} A parsec ruler from Earth toward the cluster centre: a tick each parsec, larger every 10 pc. This tick is ${pc} pc (${fmt(pc * 3.2616)} ly) from Earth.`,
        showLabel: true,
      })),
  });
  // The 9 pc sphere's outline as the side-on camera sees it: the circle in the picture plane about the centre.
  const steps = 180;
  const outline = Array.from({ length: steps }, (_, k): Vec => {
    const t = (2 * Math.PI * k) / steps;
    return add(add(CENTRE_PC, ACROSS, SPHERE_PC * Math.sin(t)), UP, SPHERE_PC * Math.cos(t));
  });
  const sphere = set({
    id: SPHERE_ID,
    label: "Scale check: 9 pc sphere",
    positionsKm: kmOf(outline),
    colors: outline.flatMap(() => [1, 0.75, 0.25]),
    sizesPx: outline.map(() => 2),
    selectable: [
      {
        index: 0,
        id: "scale-sphere-edge",
        label: "9 pc sphere (aid)",
        description: `${AID} The outline of a sphere of radius 9 pc about the cluster centre (HR24's tidal radius is ${fmt(HR24_CENTRE.tidalRadiusPc, 2)} pc). Seen from Earth it spans 22.0 degrees.`,
        showLabel: true,
      },
    ],
  });
  return [vantage, marks, ruler, sphere];
}

/** North and east on the sky at a direction (unit vectors). */
function skyAxes(about: Vec): { north: Vec; east: Vec } {
  const up = add([0, 0, 1], about, -about[2]);
  const north = scaled(up, 1 / Math.hypot(...up));
  const east: Vec = [
    north[1] * about[2] - north[2] * about[1],
    north[2] * about[0] - north[0] * about[2],
    north[0] * about[1] - north[1] * about[0],
  ];
  return { north, east };
}

/** A small circle on the sky of radius `radiusDeg` about `about` (default the centre's direction), as a closed figure of 96 segments, its label at the top. */
function skyCircle(
  id: string,
  label: string,
  radiusDeg: number,
  color: string,
  description: string,
  about: Vec = CENTRE_DIRECTION,
): SkyFigureInput {
  const rho = (radiusDeg * Math.PI) / 180;
  const { north, east } = skyAxes(about);
  const at = (t: number) =>
    toSky(add(scaled(about, Math.cos(rho)), add(scaled(north, Math.cos(t)), east, Math.sin(t)), Math.sin(rho)));
  const steps = 96;
  const points = Array.from({ length: steps }, (_, k) => at((2 * Math.PI * k) / steps));
  return {
    id,
    label,
    segments: points.map((p, k) => [p, points[(k + 1) % steps]!] as const),
    labelAt: at(0),
    color,
    labelColor: color,
    description: `${AID} ${description}`,
  };
}

/** The 9 pc sphere's angular radius from Earth, in degrees. */
export const SPHERE_RADIUS_DEG = (Math.asin(SPHERE_PC / HR24_CENTRE.distPc) * 180) / Math.PI;
/** The Moon marker's radius: half of 0.5 degrees. */
export const MOON_RADIUS_DEG = 0.25;
/** The direction `offsetDeg` from the centre toward the south-west (lower right from Earth). */
function southWestOfCentre(offsetDeg: number): Vec {
  const { north, east } = skyAxes(CENTRE_DIRECTION);
  const away = scaled(add(north, east), -Math.SQRT1_2);
  const r = (offsetDeg * Math.PI) / 180;
  return add(scaled(CENTRE_DIRECTION, Math.cos(r)), away, Math.sin(r));
}
/** Where the scale check's Moon marker stands: 17.5 degrees from the centre toward the south-west (lower right from Earth), between the 15 and 20 degree circles where few stars fall. */
const MOON_OFFSET_DEG = 17.5;
const MOON_DIRECTION: Vec = southWestOfCentre(MOON_OFFSET_DEG);
export const MOON_CENTRE = toSky(MOON_DIRECTION);

/**
 * A circle the size of the full Moon (0.5 degrees across) `offsetDeg` from the cluster centre's direction toward the south-west, as a sky figure: the scale check's marker
 * and the normal scene's Moon toggle (T-473) share it. `where` ends its card's sentence.
 */
export function moonFigure(id: string, label: string, offsetDeg: number, where: string): SkyFigureInput {
  return skyCircle(
    id,
    label,
    MOON_RADIUS_DEG,
    "#ffffff",
    `A circle the size of the full Moon (half a degree across), ${offsetDeg} degrees from the cluster centre's direction, ${where}.`,
    southWestOfCentre(offsetDeg),
  );
}

/** The Earth-view aids: circles every 5 degrees about the centre direction, the 9 pc sphere's edge (22.0 degrees across) and a Moon-sized circle beside them. */
export function earthAidFigures(): SkyFigureInput[] {
  const grid = [5, 10, 15, 20].map((r) =>
    skyCircle(
      `scale-sky-${r}deg`,
      `${r}° (aid)`,
      r,
      "#7d8ea3",
      `A circle ${r} degrees from the cluster centre's direction.`,
    ),
  );
  return [
    ...grid,
    skyCircle(
      "scale-sky-sphere",
      "9 pc sphere edge, 22.0° across (aid)",
      SPHERE_RADIUS_DEG,
      "#ffbf40",
      `The edge of a 9 pc sphere about the cluster centre as seen from Earth: ${fmt(2 * SPHERE_RADIUS_DEG)} degrees across; its near side is ${fmt(HR24_CENTRE.distPc - SPHERE_PC)} pc away.`,
    ),
    moonFigure("scale-sky-moon", "Moon size, 0.5° (aid)", MOON_OFFSET_DEG, "where few stars fall"),
  ];
}

/** Turns the viewer side-on once the aid sets are drawn: retried until the camera stands at the vantage point (the sets load after `ready`). Returns what stops it. */
export function showSideOn(
  handle: Pick<ViewerHandle, "camera" | "setCamera"> & { readonly ready: Promise<void> },
): () => void {
  let stopped = false;
  let tries = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const attempt = () => {
    const now = handle.camera;
    if (stopped || (now !== undefined && "lookOut" in now && now.lookOut === VANTAGE_ID)) return;
    try {
      handle.setCamera(SIDE_ON_CAMERA);
    } catch {
      // Not drawn yet: the next try.
    }
    tries += 1;
    if (tries < 40) timer = setTimeout(attempt, 250);
  };
  void handle.ready.then(attempt, () => undefined);
  return () => {
    stopped = true;
    clearTimeout(timer);
  };
}

/** Listens to the scale picker: a press hands `open` the mode chosen. Returns the function that stops it. */
export function onScalePick(handle: Pick<ViewerHandle, "onPick">, open: (mode: ScaleMode) => void): () => void {
  return handle.onPick(({ picker, value }) => {
    const mode = SCALE_MODES.find((candidate) => candidate === value);
    if (picker === SCALE_PARAM && mode !== undefined) open(mode);
  });
}
