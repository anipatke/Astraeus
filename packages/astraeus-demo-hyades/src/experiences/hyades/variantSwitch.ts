// The Hyades spike's renderer choice (O-103 T-473). The owner chose C ("C is the design we want", 2026-12-04) and took the A/B/C switch off the bar; A and B stay reachable
// by address (`&variant=A|B`) for T-474's benchmark and the review. The engine cannot show or hide sets at runtime, so each variant is its own scene.
import { VARIANTS, type Variant } from "../../starGlow";

/** The page address parameter that carries the variant. */
export const VARIANT_PARAM = "variant";
/** The variant the page opens without one: C, the owner's choice. */
export const DEFAULT_VARIANT: Variant = "C";

/** The variant a page address asks for (`?variant=A`); anything else is C. */
export function variantFromSearch(search: string): Variant {
  const asked = new URLSearchParams(search).get(VARIANT_PARAM);
  return VARIANTS.find((variant) => variant === asked) ?? DEFAULT_VARIANT;
}
