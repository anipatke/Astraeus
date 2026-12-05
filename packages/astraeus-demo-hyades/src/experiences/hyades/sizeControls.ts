// The live star size controls of the Hyades demo (O-103 T-473, owner 2026-12-04: "Add a live size slider (Recommended)"; rebuilt at O-104 T-480 on the engine's look settings, and at O-106 T-491 on the
// engine's `lookSliders` part): the labels and ranges of the sliders in the bar's Sizes panel (`hyadesBar.ts`) for the sizes of the brightest and the faintest star, which are the engine's `pointMaxPx`
// (weight 1) and `pointMinPx` (weight 0) looks, and the stars' brightness (`pointBrightness`). The part draws them and keeps them and the looks in step; no address keys of its own (the engine's
// `pointmax`, `pointmin` and `pointbrightness` keys carry the same looks).
import { Scene, lookSliders } from "astraeus";

/** The looks the Sizes sliders move and a rebuild carries: the two ends of the scale, in CSS px (`pointMaxPx`, `pointMinPx`), and the stars' brightness (`pointBrightness`). */
export interface PointSizes {
  readonly pointMaxPx: number;
  readonly pointMinPx: number;
  /** Carried when the look holds it (the viewer's `look` always does). */
  readonly pointBrightness?: number;
}
/** The sizes and brightness out of a look (the viewer's `look`), for a rebuild to carry; absent: none to carry. */
export function pointSizesOf(look: Partial<PointSizes> | undefined): PointSizes | undefined {
  return look?.pointMaxPx === undefined || look.pointMinPx === undefined
    ? undefined
    : {
        pointMaxPx: look.pointMaxPx,
        pointMinPx: look.pointMinPx,
        ...(look.pointBrightness === undefined ? {} : { pointBrightness: look.pointBrightness }),
      };
}
/** The engine's defaults, read from a fresh scene's looks (T-482), not repeated here. */
export const DEFAULT_POINT_SIZES: PointSizes = (({ pointMaxPx, pointMinPx }) => ({ pointMaxPx, pointMinPx }))(
  new Scene().look,
);
/** The ranges the sliders offer (CSS px); each slider keeps the look's own step. */
export const SIZE_RANGES = {
  pointMaxPx: { low: 4, high: 16 },
  pointMinPx: { low: 0.5, high: 4 },
} as const;

/** The block the sliders live in, with this demo's words and ranges. */
export const sizeBlock = lookSliders({
  id: "hyades-sizes",
  sliders: [
    { look: "pointMaxPx", label: "Brightest star size", ...SIZE_RANGES.pointMaxPx },
    { look: "pointMinPx", label: "Faintest star size", ...SIZE_RANGES.pointMinPx },
    { look: "pointBrightness", label: "Star brightness" },
  ],
});
