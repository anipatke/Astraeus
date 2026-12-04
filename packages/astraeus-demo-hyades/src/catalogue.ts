// Catalogue values (ICRS degrees, parallax in mas) to the positions `Scene.addFixedPoints` takes (EQJ, km, measured from the scene's centre).
// ICRS and EQJ (the mean equator and equinox of J2000) differ by under 0.1 arcsec (the frame bias), far below what this view can show, so the conversion treats them as one frame.

/** One parsec in km (IAU 2015 B2: 648000/pi au; au = 149597870.7 km). */
export const KM_PER_PARSEC = 3.0856775814913673e13;

/** The columns of data/hyades-hr24.json, in row order (the fetch tool owns the list; a test keeps them equal). */
export const MEMBER_COLUMNS = [
  "gaiaDr3",
  "insideTidalRadius",
  "membershipProbability",
  "raDeg",
  "decDeg",
  "parallaxMas",
  "parallaxErrorMas",
  "gMag",
  "bpRp",
] as const;

export type MemberRow = readonly [
  gaiaDr3: string,
  insideTidalRadius: number,
  membershipProbability: number,
  raDeg: number,
  decDeg: number,
  parallaxMas: number,
  parallaxErrorMas: number,
  gMag: number,
  bpRp: number,
];

/** Distance in parsecs from a parallax in mas; no assumed depth: the distance is exactly 1/parallax. */
export function distancePc(parallaxMas: number): number {
  if (!(parallaxMas > 0) || !Number.isFinite(parallaxMas))
    throw new RangeError(`parallax must be a positive number, got ${parallaxMas}`);
  return 1000 / parallaxMas;
}

/** The EQJ position in km of a direction and a distance in parsecs. */
export function eqjKm(raDeg: number, decDeg: number, pc: number): [number, number, number] {
  const ra = (raDeg * Math.PI) / 180;
  const dec = (decDeg * Math.PI) / 180;
  const km = pc * KM_PER_PARSEC;
  return [km * Math.cos(dec) * Math.cos(ra), km * Math.cos(dec) * Math.sin(ra), km * Math.sin(dec)];
}

/** x, y, z per catalogue entry, in km: a flat array ready for `positionsKm`. */
export function catalogueToPositionsKm(
  entries: readonly { raDeg: number; decDeg: number; parallaxMas: number }[],
): Float64Array {
  const out = new Float64Array(entries.length * 3);
  entries.forEach((entry, k) => out.set(eqjKm(entry.raDeg, entry.decDeg, distancePc(entry.parallaxMas)), k * 3));
  return out;
}

/** The member rows of data/hyades-hr24.json as named entries. */
export function memberEntries(rows: readonly MemberRow[]) {
  return rows.map(
    ([
      gaiaDr3,
      insideTidalRadius,
      membershipProbability,
      raDeg,
      decDeg,
      parallaxMas,
      parallaxErrorMas,
      gMag,
      bpRp,
    ]) => ({
      gaiaDr3,
      insideTidalRadius: insideTidalRadius === 1,
      membershipProbability,
      raDeg,
      decDeg,
      parallaxMas,
      parallaxErrorMas,
      gMag,
      bpRp,
    }),
  );
}
