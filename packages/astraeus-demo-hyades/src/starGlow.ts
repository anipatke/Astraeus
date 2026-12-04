// The Hyades spike's three renderers as `addFixedPoints` sets (O-103 T-473): A plain dots, B Star Explorer's glow on every star, C plain dots with the glow on a curated few.
// The glow's sizes, opacities and twinkle are Star Explorer's (the owner's own project), src/features/starMap/starGlow.ts and StarGlow.tsx, ported unchanged where the batched layer allows;
// the adaptations (one batched set per picture instead of three sprites per star, sizes from the shared mapping, the twinkle's shape, no focus softness) are listed in T-473's Drift Notes.
// Every size and colour comes out of the shared mapping (`starMapping.ts`), so all three variants have the same exposure.
import type { FixedPointInput, FixedPointsInput, Provenance } from "astraeus";
import { DEFAULT_SIZES, dotsFromPhotometry, rgbFromBpRp, sizePxFromG, type StarSizes } from "./starMapping";
import type { StarPictures } from "./starGlowTextures";

/** Star Explorer's ratios: the halo is 5 times the core, the spikes 1.8 times the halo. */
export const HALO_TO_CORE_SIZE = 5;
export const SPIKES_TO_HALO_SIZE = 1.8;
/** Star Explorer's opacities (its core is drawn at full opacity, white). */
export const HALO_BASE_OPACITY = 0.9;
export const SPIKE_BASE_OPACITY = 0.8;
/** Star Explorer's twinkle: brightness drifts by at most this fraction; its faster wave turns at this rate (radians per second). */
export const TWINKLE_AMOUNT = 0.14;
export const TWINKLE_FAST_RATE = 2.3;
/** The layer's flicker with Star Explorer's amount over the period of its faster wave (the layer has one wave per point; see Drift Notes). Off under reduced motion (the layer's rule). */
export const TWINKLE = { amountFraction: TWINKLE_AMOUNT, periodSeconds: (2 * Math.PI) / TWINKLE_FAST_RATE } as const;
/**
 * Spikes only on the brightest stars, as Star Explorer keeps them for "the handful of genuinely bright stars" (its luminosity ≥ 2 on its own scale).
 * Here: G at or brighter than 4, which in the Hyades is the five giants and θ² Tau (γ, δ¹, ε, θ¹, θ²) plus Aldebaran.
 */
export const SPIKE_MAX_G_MAG = 4;
/** Variant C draws the glow on at most this fraction of the rendered stars (rounded down). */
export const RICH_FRACTION = 0.05;

export type Variant = "A" | "B" | "C";
export const VARIANTS: readonly Variant[] = ["A", "B", "C"];

/** Stars to draw: x, y, z in km per star (EQJ, from the scene's centre), and each star's Gaia G and BP-RP. A `SyntheticStressSet` has this shape. */
export interface Stars {
  readonly positionsKm: Float64Array;
  readonly gMag: ArrayLike<number>;
  readonly bpRp: ArrayLike<number>;
}

/** What names a group of stars: the base set's id and label (the menu item and focus target), its provenance and the stars a tap can select (indices into the stars). */
export interface StarGroup {
  readonly id: string;
  readonly label: string;
  readonly provenance: Provenance;
  readonly selectable?: readonly FixedPointInput[];
  /** Whether the base set is an Object menu item with its own label (default true). The glow's extra sets never are. */
  readonly listed?: boolean;
}

const toLinear = (c: number): number => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toSrgb = (c: number): number => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);

/** The sRGB colour whose light is `opacity` times the given one's: with additive blending that is the same as drawing it at that opacity. */
export function dimmedSrgb(rgb: readonly number[], opacity: number): [number, number, number] {
  return [
    toSrgb(toLinear(rgb[0]!) * opacity),
    toSrgb(toLinear(rgb[1]!) * opacity),
    toSrgb(toLinear(rgb[2]!) * opacity),
  ];
}

/** The largest number of stars variant C may draw with the glow, for this many rendered stars. */
export function richCeiling(rendered: number): number {
  return Math.floor(RICH_FRACTION * rendered);
}

function starsAt(stars: Stars, indices: readonly number[]): Stars {
  const positionsKm = new Float64Array(indices.length * 3);
  indices.forEach((i, k) => positionsKm.set(stars.positionsKm.subarray(i * 3, i * 3 + 3), k * 3));
  return {
    positionsKm,
    gMag: indices.map((i) => stars.gMag[i]!),
    bpRp: indices.map((i) => stars.bpRp[i]!),
  };
}

const photometry = (stars: Stars) => Array.from(stars.gMag, (gMag, k) => ({ gMag, bpRp: stars.bpRp[k]! }));

/** What every set shares: the frame and the group's provenance. */
const shared = (group: StarGroup) => ({ plane: "EQJ", provenance: group.provenance }) as const;
/** A set that only adds to another set's look: no menu item, no label. */
const unlisted = { listed: false } as const;
const listing = (group: StarGroup) => (group.listed === false ? unlisted : {});

/** Variant A's set: one plain round dot per star, sized and coloured by the shared mapping. */
export function dotSet(group: StarGroup, stars: Stars, sizes: StarSizes = DEFAULT_SIZES): FixedPointsInput {
  return {
    ...shared(group),
    ...listing(group),
    id: group.id,
    label: group.label,
    positionsKm: stars.positionsKm,
    ...dotsFromPhotometry(photometry(stars), sizes),
    ...(group.selectable === undefined ? {} : { selectable: group.selectable }),
  };
}

/**
 * Star Explorer's glow on every one of `stars`, as at most three batched sets in its draw order: halo (star colour at 0.9, 5 × core, twinkling),
 * spikes (star colour at 0.8, 1.8 × halo, only stars at or brighter than G 4, steady as in Star Explorer) and core (white, the shared mapping's dot size, twinkling).
 * `coreId` and `coreLabel` name the core set, which carries `selectable`; it is the group's base set (listed as the group says) when
 * `coreIsBase`, else unlisted like the halo (`<prefix>-halo`) and spikes (`<prefix>-spikes`). No star bright enough: no spikes set.
 */
export function glowSets(
  stars: Stars,
  pictures: StarPictures,
  names: { readonly prefix: string; readonly coreId: string; readonly coreLabel: string; readonly coreIsBase: boolean },
  group: StarGroup,
  selectable?: readonly FixedPointInput[],
  sizes: StarSizes = DEFAULT_SIZES,
): FixedPointsInput[] {
  const core = Array.from(stars.gMag, (gMag) => sizePxFromG(gMag, sizes));
  const colours = Array.from(stars.bpRp, rgbFromBpRp);
  const look = { ...shared(group), blending: "additive" } as const;
  const halo: FixedPointsInput = {
    ...look,
    ...unlisted,
    id: `${names.prefix}-halo`,
    label: `${group.label}: halo`,
    positionsKm: stars.positionsKm,
    colors: colours.flatMap((rgb) => dimmedSrgb(rgb, HALO_BASE_OPACITY)),
    sizesPx: core.map((size) => size * HALO_TO_CORE_SIZE),
    picture: pictures.halo,
    flicker: TWINKLE,
  };
  const spiky = core.flatMap((_, k) => (stars.gMag[k]! <= SPIKE_MAX_G_MAG ? [k] : []));
  const spikes: FixedPointsInput[] =
    spiky.length === 0
      ? []
      : [
          {
            ...look,
            ...unlisted,
            id: `${names.prefix}-spikes`,
            label: `${group.label}: spikes`,
            positionsKm: starsAt(stars, spiky).positionsKm,
            colors: spiky.flatMap((k) => dimmedSrgb(colours[k]!, SPIKE_BASE_OPACITY)),
            sizesPx: spiky.map((k) => core[k]! * HALO_TO_CORE_SIZE * SPIKES_TO_HALO_SIZE),
            picture: pictures.spikes,
          },
        ];
  const coreSet: FixedPointsInput = {
    ...look,
    ...(names.coreIsBase ? listing(group) : unlisted),
    id: names.coreId,
    label: names.coreLabel,
    positionsKm: stars.positionsKm,
    colors: core.flatMap(() => [1, 1, 1]),
    sizesPx: core,
    picture: pictures.core,
    flicker: TWINKLE,
    ...(selectable === undefined ? {} : { selectable }),
  };
  return [halo, ...spikes, coreSet];
}

/** Variant B: the glow on every star (three sets however many stars); the core set takes the group's id and the selectable stars. */
export function richSets(
  group: StarGroup,
  stars: Stars,
  pictures: StarPictures,
  sizes: StarSizes = DEFAULT_SIZES,
): FixedPointsInput[] {
  return glowSets(
    stars,
    pictures,
    { prefix: group.id, coreId: group.id, coreLabel: group.label, coreIsBase: true },
    group,
    group.selectable,
    sizes,
  );
}

/**
 * Variant C: every star as a plain dot (the group's id and selectable stars), and the glow on the stars at `richIndices` only (`<id>-rich-*` sets).
 * More than `richCeiling(rendered)` rich stars, or an index that is not a star, throws a RangeError. None: the dots alone.
 */
export function hybridSets(
  group: StarGroup,
  stars: Stars,
  richIndices: readonly number[],
  pictures: StarPictures,
  sizes: StarSizes = DEFAULT_SIZES,
): FixedPointsInput[] {
  const rendered = stars.gMag.length;
  if (richIndices.length > richCeiling(rendered))
    throw new RangeError(
      `${richIndices.length} rich stars is more than ${richCeiling(rendered)} (5% of ${rendered} rendered)`,
    );
  if (
    new Set(richIndices).size !== richIndices.length ||
    richIndices.some((i) => !(Number.isInteger(i) && i >= 0 && i < rendered))
  )
    throw new RangeError("rich indices must be distinct star indices");
  const prefix = `${group.id}-rich`;
  const rich =
    richIndices.length === 0
      ? []
      : glowSets(
          starsAt(stars, richIndices),
          pictures,
          { prefix, coreId: `${prefix}-core`, coreLabel: `${group.label}: core`, coreIsBase: false },
          group,
          undefined,
          sizes,
        );
  return [dotSet(group, stars, sizes), ...rich];
}

/** The indices of the stars at or brighter than `limitG`, in star order (the Hyades curated subset: G ≤ 6). */
export function indicesAtOrBrighter(gMag: ArrayLike<number>, limitG: number): number[] {
  return Array.from(gMag, (g, k) => (g <= limitG ? k : -1)).filter((k) => k >= 0);
}

/** Variant C's curated subset: the stars at or brighter than `limitG`, the brightest first, at most `richCeiling(rendered)` of them; in star order. */
export function curatedRichIndices(gMag: ArrayLike<number>, limitG: number): number[] {
  const candidates = indicesAtOrBrighter(gMag, limitG);
  const keep = new Set(
    brightestIndices(
      candidates.map((k) => gMag[k]!),
      Math.min(candidates.length, richCeiling(gMag.length)),
    ).map((j) => candidates[j]!),
  );
  return candidates.filter((k) => keep.has(k));
}

/** The indices of the `count` brightest stars (smallest G; ties by index): the stress-count hook for variant C (0, 50, 100, 250, or 500 at 10,000). */
export function brightestIndices(gMag: ArrayLike<number>, count: number): number[] {
  if (!Number.isInteger(count) || count < 0 || count > gMag.length)
    throw new RangeError(`count must be a whole number from 0 to ${gMag.length}`);
  return Array.from(gMag, (g, k) => [g, k] as const)
    .sort((a, b) => a[0] - b[0] || a[1] - b[1])
    .slice(0, count)
    .map(([, k]) => k)
    .sort((a, b) => a - b);
}

/** The sets one variant draws for a group: A dots, B the glow on every star, C dots plus the glow on `richIndices`; all sized by `sizes`. */
export function variantSets(
  variant: Variant,
  group: StarGroup,
  stars: Stars,
  pictures: StarPictures,
  richIndices: readonly number[] = [],
  sizes: StarSizes = DEFAULT_SIZES,
): FixedPointsInput[] {
  if (variant === "A") return [dotSet(group, stars, sizes)];
  if (variant === "B") return richSets(group, stars, pictures, sizes);
  return hybridSets(group, stars, richIndices, pictures, sizes);
}
