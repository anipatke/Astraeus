// The live star size controls of the Hyades spike (O-103 T-473, owner 2026-12-04: "Add a live size slider (Recommended)"): two sliders in the bar's Sizes panel (`hyadesBar.ts`) for the ends of the
// shared size scale (`starMapping.ts`: the brightest and the faintest star), which A, B and C all follow (B and C's glow keeps Star Explorer's ratios from the core).
// The shelf has no slider part, so they live in a `customBlock` the host fills. The layer cannot resize points live, so a release reopens the scene with the new sizes in the
// address (`&maxPx=9&minPx=2`), carrying the camera, the variant and the membership like every other switch.
import { customBlock, type CameraPose, type ViewerHandle } from "astraeus";
import { DEFAULT_SIZES, SIZE_RANGES, clampSizes, type StarSizes } from "../../starMapping";

/** The address parameters, one per end of the scale. */
export const SIZE_PARAMS: Readonly<Record<keyof StarSizes, string>> = { maxPx: "maxPx", minPx: "minPx" };
/** The block the sliders live in (one per scene; the host fills it). */
export const sizeBlock = customBlock({ id: "hyades-sizes" });

const LABELS: Readonly<Record<keyof StarSizes, string>> = {
  maxPx: "Brightest star size",
  minPx: "Faintest star size",
};

/** The sizes a page address asks for, held inside the sliders' ranges; a missing one takes the default (9 and 2 px). */
export function sizesFromSearch(search: string): StarSizes {
  const params = new URLSearchParams(search);
  return clampSizes({
    maxPx: params.get(SIZE_PARAMS.maxPx) ?? undefined,
    minPx: params.get(SIZE_PARAMS.minPx) ?? undefined,
  });
}

/** The address `href` with these sizes set (other parameters kept). */
export function sizesAddress(href: string, sizes: StarSizes): string {
  const url = new URL(href);
  for (const key of ["maxPx", "minPx"] as const) url.searchParams.set(SIZE_PARAMS[key], String(sizes[key]));
  return url.toString();
}

const px = (value: number): string => `${value} px`;

/** The block's styles, under its own class, on the viewer's own tokens: a 44 px row per slider, the value beside it. */
const CSS = `
.hyades-sizes { display: grid; gap: 4px; color: var(--astraeus-text); font-size: var(--astraeus-text-s); }
.hyades-sizes label { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; column-gap: 8px; min-height: var(--astraeus-hit, 44px); }
.hyades-sizes input[type="range"] { grid-column: 1 / -1; width: 100%; min-width: 0; min-height: var(--astraeus-hit, 44px); margin: 0; accent-color: var(--astraeus-accent); }
.hyades-sizes output { color: var(--astraeus-muted); font-variant-numeric: tabular-nums; }
.hyades-sizes p { margin: 0; color: var(--astraeus-muted); font-size: var(--astraeus-text-xs); }
`;

/** Fills `element` with the two sliders at `sizes`; a slider's release hands `apply` the new sizes. Returns what empties it. */
export function fillSizeControls(
  element: HTMLElement,
  sizes: StarSizes,
  apply: (sizes: StarSizes) => void,
): () => void {
  const doc = element.ownerDocument;
  const root = doc.createElement("div");
  root.className = "hyades-sizes";
  const style = doc.createElement("style");
  style.textContent = CSS;
  root.append(style);
  const inputs = {} as Record<keyof StarSizes, HTMLInputElement>;
  for (const key of ["maxPx", "minPx"] as const) {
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
    input.addEventListener("input", () => (output.textContent = px(Number(input.value))));
    input.addEventListener("change", () => apply(clampSizes({ maxPx: inputs.maxPx.value, minPx: inputs.minPx.value })));
    inputs[key] = input;
    label.append(name, output, input);
    root.append(label);
  }
  const note = doc.createElement("p");
  note.textContent = `Applies to A, B and C when you let go. Defaults ${px(DEFAULT_SIZES.maxPx)} and ${px(DEFAULT_SIZES.minPx)}.`;
  root.append(note);
  element.append(root);
  return () => root.remove();
}

/** Puts the sliders in the viewer's size block once it is ready; a release hands `open` the new sizes and the camera pose now. Returns what stops it. */
export function onSizeChange(
  handle: Pick<ViewerHandle, "part" | "camera"> & { readonly ready: Promise<void> },
  sizes: StarSizes,
  open: (sizes: StarSizes, camera: CameraPose | undefined) => void,
): () => void {
  let stopped = false;
  let empty: (() => void) | undefined;
  void handle.ready.then(
    () => {
      const element = handle.part(sizeBlock).element;
      if (stopped || element === undefined) return;
      empty = fillSizeControls(element, sizes, (chosen) => {
        if (chosen.maxPx !== sizes.maxPx || chosen.minPx !== sizes.minPx) open(chosen, handle.camera);
      });
    },
    () => undefined,
  );
  return () => {
    stopped = true;
    empty?.();
  };
}
