// The one place the Hyades spike turns a star's magnitude and colour into a dot's size and colour (O-103). Variant A (T-472) uses it as is; variants B and C (T-473) reuse these
// constants and functions unchanged, so every variant has the same "exposure" and only the way the light is drawn differs.
// Inputs are on the Gaia G / BP-RP scale. A star without Gaia photometry (Aldebaran, saturated in Gaia) is first put on that scale by `gaiaFromJohnson`.

/** Size of the brightest dot, in CSS px (a star at or brighter than `BRIGHTEST_G_MAG`). 9 until the owner tuned it: "I think for this demo 6px and 1px looks good" (2026-12-04). */
export const MAX_SIZE_PX = 6;
/** Size of the faintest dot, in CSS px (a star at or fainter than `FAINTEST_G_MAG`). 2 until the same tuning. */
export const MIN_SIZE_PX = 1;
/** The G magnitude drawn at `MAX_SIZE_PX` (the brightest Hyades member in the snapshot is G 3.28). */
export const BRIGHTEST_G_MAG = 3;
/** The G magnitude drawn at `MIN_SIZE_PX` (the faintest member in the snapshot is G 20.6; the spike's dots never go below this size). */
export const FAINTEST_G_MAG = 15;

/** The two ends of the size scale, in CSS px: the owner tunes them live (T-473, "Add a live size slider"); every variant takes them from here. */
export interface StarSizes {
  readonly maxPx: number;
  readonly minPx: number;
}
export const DEFAULT_SIZES: StarSizes = { maxPx: MAX_SIZE_PX, minPx: MIN_SIZE_PX };
/** The ranges the size controls offer (CSS px) and their step. */
export const SIZE_RANGES = {
  maxPx: { low: 4, high: 16, step: 0.5 },
  minPx: { low: 0.5, high: 4, step: 0.25 },
} as const;

/** Sizes held inside their ranges, on their steps; a missing or non-numeric value takes the default. */
export function clampSizes(sizes: { readonly maxPx?: unknown; readonly minPx?: unknown }): StarSizes {
  const one = (key: keyof StarSizes): number => {
    const { low, high, step } = SIZE_RANGES[key];
    const value = Number(sizes[key]);
    if (sizes[key] === undefined || sizes[key] === null || sizes[key] === "" || !Number.isFinite(value))
      return DEFAULT_SIZES[key];
    return Math.min(high, Math.max(low, Math.round(value / step) * step));
  };
  return { maxPx: one("maxPx"), minPx: one("minPx") };
}

/** Dot size in CSS px from G: linear in magnitude between the two limits above, clamped, between `sizes.minPx` (faint) and `sizes.maxPx` (bright). */
export function sizePxFromG(gMag: number, sizes: StarSizes = DEFAULT_SIZES): number {
  const fraction = (FAINTEST_G_MAG - gMag) / (FAINTEST_G_MAG - BRIGHTEST_G_MAG);
  return sizes.minPx + (sizes.maxPx - sizes.minPx) * Math.min(1, Math.max(0, fraction));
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

/** Per-star colours (r, g, b) and sizes (px) for a list of G and BP-RP values, in the layouts `addFixedPoints` takes. */
export function dotsFromPhotometry(
  stars: readonly { gMag: number; bpRp: number }[],
  sizes: StarSizes = DEFAULT_SIZES,
): {
  colors: Float32Array;
  sizesPx: Float32Array;
} {
  const colors = new Float32Array(stars.length * 3);
  const sizesPx = new Float32Array(stars.length);
  stars.forEach((star, k) => {
    colors.set(rgbFromBpRp(star.bpRp), k * 3);
    sizesPx[k] = sizePxFromG(star.gMag, sizes);
  });
  return { colors, sizesPx };
}
