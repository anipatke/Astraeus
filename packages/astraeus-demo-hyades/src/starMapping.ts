// The one place the Hyades demo turns a star's magnitude and colour into a dot's size weight and colour (O-103). The weight (0 faint to 1 bright) is the engine's `sizeWeights`;
// the engine turns it into pixels through the look settings `pointMaxPx` and `pointMinPx` (6 and 1 by default; O-104 T-479).
// Inputs are on the Gaia G / BP-RP scale. A star without Gaia photometry (Aldebaran, saturated in Gaia) is first put on that scale by `gaiaFromJohnson`.

/** The G magnitude drawn at weight 1 (the brightest Hyades member in the snapshot is G 3.28). */
export const BRIGHTEST_G_MAG = 3;
/** The G magnitude drawn at weight 0 (the faintest member in the snapshot is G 20.6; the spike's dots never go below this size). */
export const FAINTEST_G_MAG = 15;

/** Size weight from G: linear in magnitude between the two limits above, clamped, 0 (faint) to 1 (bright). */
export function sizeWeightFromG(gMag: number): number {
  return Math.min(1, Math.max(0, (FAINTEST_G_MAG - gMag) / (FAINTEST_G_MAG - BRIGHTEST_G_MAG)));
}

/** BP-RP stops and the sRGB colour (0 to 1) drawn at each: blue-white for hot stars through white and yellow to orange-red; linear between stops, held outside. A display choice, not a measured colour. */
export const COLOUR_STOPS: readonly (readonly [bpRp: number, rgb: readonly [number, number, number]])[] = [
  [-0.2, [0.6, 0.72, 1.0]],
  [0.3, [0.8, 0.87, 1.0]],
  [0.8, [1.0, 0.96, 0.9]],
  [1.2, [1.0, 0.87, 0.62]],
  [2.0, [1.0, 0.68, 0.38]],
  [3.5, [1.0, 0.48, 0.28]],
];

/** sRGB colour from BP-RP. */
export function rgbFromBpRp(bpRp: number): [number, number, number] {
  const first = COLOUR_STOPS[0]!;
  const last = COLOUR_STOPS[COLOUR_STOPS.length - 1]!;
  if (bpRp <= first[0]) return [...first[1]];
  if (bpRp >= last[0]) return [...last[1]];
  for (let k = 1; k < COLOUR_STOPS.length; k += 1) {
    const [x1, c1] = COLOUR_STOPS[k]!;
    if (bpRp > x1) continue;
    const [x0, c0] = COLOUR_STOPS[k - 1]!;
    const t = (bpRp - x0) / (x1 - x0);
    return [c0[0] + (c1[0] - c0[0]) * t, c0[1] + (c1[1] - c0[1]) * t, c0[2] + (c1[2] - c0[2]) * t];
  }
  return [...last[1]];
}

/** Evaluates c0 + c1 x + c2 x^2 + ... */
const polynomial = (coefficients: readonly number[], x: number): number =>
  coefficients.reduceRight((sum, c) => sum * x + c, 0);

/**
 * Gaia G and BP-RP from Johnson V and B-V, for a star Gaia did not measure (Aldebaran, HIP 21421: V 0.87, B-V 1.538).
 * Source: Gaia DR3 documentation, "Photometric relationships with other photometric systems" (Table 5.9; the Riello et al. 2021 Gaia EDR3 photometric calibration, A&A 649, A3):
 *   BP-RP = 0.06483 + 1.575 x - 0.7815 x^2 + 0.5707 x^3 - 0.176 x^4 + 0.01916 x^5, x = B-V (valid -0.5 to 3.5, scatter 0.066);
 *   G-V   = -0.02704 + 0.01424 y - 0.2156 y^2 + 0.01426 y^3, y = BP-RP (valid -0.5 to 5.0, scatter 0.030).
 * Coefficients were read from that page by a summarising tool and not compared with the printed table: check them before any use outside this spike. The result is approximate (about 0.07 mag in colour).
 */
export function gaiaFromJohnson(vMag: number, bMinusV: number): { gMag: number; bpRp: number } {
  if (!(bMinusV > -0.5 && bMinusV < 3.5)) throw new RangeError(`B-V ${bMinusV} is outside the relation's range`);
  const bpRp = polynomial([0.06483, 1.575, -0.7815, 0.5707, -0.176, 0.01916], bMinusV);
  const gMag = vMag + polynomial([-0.02704, 0.01424, -0.2156, 0.01426], bpRp);
  return { gMag, bpRp };
}

/** Per-star colours (r, g, b) and size weights for a list of G and BP-RP values, in the layouts `addFixedPoints` takes. */
export function dotsFromPhotometry(stars: readonly { gMag: number; bpRp: number }[]): {
  colors: Float32Array;
  sizeWeights: Float32Array;
} {
  const colors = new Float32Array(stars.length * 3);
  const sizeWeights = new Float32Array(stars.length);
  stars.forEach((star, k) => {
    colors.set(rgbFromBpRp(star.bpRp), k * 3);
    sizeWeights[k] = sizeWeightFromG(star.gMag);
  });
  return { colors, sizeWeights };
}
