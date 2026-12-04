// The cluster's centre and the Moon-size sky circle (kept from the O-103 T-476 scale check when O-104 T-480 removed it): the main-cluster rule (`rowsInsideSphere`, used by `membership.ts`)
// and the Moon figure (used by `moonToggle.ts`). Every mark here is a display aid; the 9 pc rule leaves members out, it never moves one.
import type { SkyFigureInput } from "astraeus";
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
type Vec = readonly [number, number, number];
const unit = (raDeg: number, decDeg: number): Vec => {
  const [ra, dec] = [(raDeg * Math.PI) / 180, (decDeg * Math.PI) / 180];
  return [Math.cos(dec) * Math.cos(ra), Math.cos(dec) * Math.sin(ra), Math.sin(dec)];
};
const add = (a: Vec, b: Vec, k = 1): Vec => [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]];
const scaled = (a: Vec, k: number): Vec => [a[0] * k, a[1] * k, a[2] * k];
const toSky = (v: Vec) => {
  const deg = 180 / Math.PI;
  const r = Math.hypot(...v);
  return { raDeg: (((Math.atan2(v[1], v[0]) * deg) % 360) + 360) % 360, decDeg: Math.asin(v[2] / r) * deg };
};

/** The unit vector from Earth toward the HR24 centre, and the centre itself in pc (EQJ axes, Earth at the origin). */
export const CENTRE_DIRECTION = unit(HR24_CENTRE.raDeg, HR24_CENTRE.decDeg);
export const CENTRE_PC = scaled(CENTRE_DIRECTION, HR24_CENTRE.distPc);

/** Each member's distance from the HR24 centre in pc, from the positions the scene draws. */
export function fromCentrePc(positionsKm: ArrayLike<number>): number[] {
  const out: number[] = [];
  for (let i = 0; i < positionsKm.length; i += 3) {
    const p: Vec = [positionsKm[i]!, positionsKm[i + 1]!, positionsKm[i + 2]!];
    out.push(Math.hypot(...add(scaled(p, 1 / KM_PER_PARSEC), CENTRE_PC, -1)));
  }
  return out;
}

/** The members inside `SPHERE_PC` of the centre: rows left out, none moved. */
export function rowsInsideSphere(rows: readonly MemberRow[]): MemberRow[] {
  const radii = fromCentrePc(catalogueToPositionsKm(memberEntries(rows)));
  return rows.filter((_, k) => radii[k]! <= SPHERE_PC);
}

const AID = "Display aid, not catalogue data, not counted.";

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

/** The Moon marker's radius: half of 0.5 degrees. */
export const MOON_RADIUS_DEG = 0.25;
/** The direction `offsetDeg` from the centre toward the south-west (lower right from Earth). */
function southWestOfCentre(offsetDeg: number): Vec {
  const { north, east } = skyAxes(CENTRE_DIRECTION);
  const away = scaled(add(north, east), -Math.SQRT1_2);
  const r = (offsetDeg * Math.PI) / 180;
  return add(scaled(CENTRE_DIRECTION, Math.cos(r)), away, Math.sin(r));
}
/**
 * A circle the size of the full Moon (0.5 degrees across) `offsetDeg` from the cluster centre's direction toward the south-west, as a sky figure, the Moon toggle's marker (T-473). `where` ends its card's sentence.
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
