// The live star size controls of the Hyades demo (O-103 T-473, owner 2026-12-04: "Add a live size slider (Recommended)"; rebuilt at O-104 T-480 on the engine's look settings): two sliders in the
// bar's Sizes panel (`hyadesBar.ts`) for the sizes of the brightest and the faintest star, which are the engine's `pointMaxPx` (weight 1) and `pointMinPx` (weight 0) looks. The demo's sets
// use size weights, so a slider calls `setLook` and the viewer redraws at once: no reopen, no address keys of its own (the engine's `pointmax` and `pointmin` keys carry the same looks).
// The shelf has no slider part, so the sliders live in a `customBlock` the host fills; the engine's Developer drawer has the same two sliders ("Largest point (px)", "Smallest point (px)").
import { Scene, customBlock, type ViewerHandle } from "astraeus";

/** The block the sliders live in (one per scene; the host fills it). */
export const sizeBlock = customBlock({ id: "hyades-sizes" });

/** The two ends of the scale, in CSS px: the engine's `pointMaxPx` and `pointMinPx` looks. */
export interface PointSizes {
  readonly pointMaxPx: number;
  readonly pointMinPx: number;
}
/** The two sizes out of a look (the viewer's `look`), for a rebuild to carry; absent: none to carry. */
export function pointSizesOf(look: Partial<PointSizes> | undefined): PointSizes | undefined {
  return look?.pointMaxPx === undefined || look.pointMinPx === undefined
    ? undefined
    : { pointMaxPx: look.pointMaxPx, pointMinPx: look.pointMinPx };
}
/** The engine's defaults, read from a fresh scene's looks (T-482), not repeated here. */
export const DEFAULT_POINT_SIZES: PointSizes = (({ pointMaxPx, pointMinPx }) => ({ pointMaxPx, pointMinPx }))(
  new Scene().look,
);
/** The ranges the sliders offer (CSS px) and their step. */
export const SIZE_RANGES = {
  pointMaxPx: { low: 4, high: 16, step: 0.5 },
  pointMinPx: { low: 0.5, high: 4, step: 0.25 },
} as const;

const LABELS: Readonly<Record<keyof PointSizes, string>> = {
  pointMaxPx: "Brightest star size",
  pointMinPx: "Faintest star size",
};

const px = (value: number): string => `${value} px`;

/** The block's styles, under its own class, on the viewer's own tokens: a 44 px row per slider, the value beside it. */
const CSS = `
.hyades-sizes { display: grid; gap: 4px; color: var(--astraeus-text); font-size: var(--astraeus-text-s); }
.hyades-sizes label { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; column-gap: 8px; min-height: var(--astraeus-hit, 44px); }
.hyades-sizes input[type="range"] { grid-column: 1 / -1; width: 100%; min-width: 0; min-height: var(--astraeus-hit, 44px); margin: 0; accent-color: var(--astraeus-accent); }
.hyades-sizes output { color: var(--astraeus-muted); font-variant-numeric: tabular-nums; }
.hyades-sizes p { margin: 0; color: var(--astraeus-muted); font-size: var(--astraeus-text-xs); }
`;

/** Fills `element` with the two sliders at `sizes`; a move of either hands `apply` both values at once. Returns what empties it. */
export function fillSizeControls(
  element: HTMLElement,
  sizes: PointSizes,
  apply: (sizes: PointSizes) => void,
): () => void {
  const doc = element.ownerDocument;
  const root = doc.createElement("div");
  root.className = "hyades-sizes";
  const style = doc.createElement("style");
  style.textContent = CSS;
  root.append(style);
  const inputs = {} as Record<keyof PointSizes, HTMLInputElement>;
  for (const key of ["pointMaxPx", "pointMinPx"] as const) {
    const { low, high, step } = SIZE_RANGES[key];
    const label = doc.createElement("label");
    const name = doc.createElement("span");
    name.textContent = LABELS[key];
    const output = doc.createElement("output");
    output.textContent = px(sizes[key]);
    const input = doc.createElement("input");
    Object.assign(input, {
      type: "range",
      min: String(low),
      max: String(high),
      step: String(step),
      value: String(sizes[key]),
    });
    input.setAttribute("aria-label", `${LABELS[key]} in px`);
    input.dataset.size = key;
    input.addEventListener("input", () => {
      output.textContent = px(Number(input.value));
      apply({ pointMaxPx: Number(inputs.pointMaxPx.value), pointMinPx: Number(inputs.pointMinPx.value) });
    });
    inputs[key] = input;
    label.append(name, output, input);
    root.append(label);
  }
  const note = doc.createElement("p");
  note.textContent = `Applies as you move. Defaults ${px(DEFAULT_POINT_SIZES.pointMaxPx)} and ${px(DEFAULT_POINT_SIZES.pointMinPx)}.`;
  root.append(note);
  element.append(root);
  return () => root.remove();
}

/** Puts the sliders in the viewer's size block once it is ready, at the looks in force; a move sets both looks live (`setLook`, the rest of the look kept). Returns what stops it. */
export function onSizeChange(
  handle: Pick<ViewerHandle, "part" | "look" | "setLook"> & { readonly ready: Promise<void> },
): () => void {
  let stopped = false;
  let empty: (() => void) | undefined;
  void handle.ready.then(
    () => {
      const element = handle.part(sizeBlock).element;
      if (stopped || element === undefined) return;
      const { pointMaxPx, pointMinPx } = handle.look ?? DEFAULT_POINT_SIZES;
      empty = fillSizeControls(element, { pointMaxPx, pointMinPx }, (chosen) =>
        handle.setLook({ ...handle.look, ...chosen }),
      );
    },
    () => undefined,
  );
  return () => {
    stopped = true;
    empty?.();
  };
}
