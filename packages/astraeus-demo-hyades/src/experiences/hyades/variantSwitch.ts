// The A/B/C switch of the Hyades spike (O-103 T-473): the viewer's picker (an existing Astraeus control) offers the three renderers; a press reports the camera pose with it,
// and the host opens the chosen variant with that pose as its start view (`buildHyadesScene(..., { startView })`), so the switch keeps the camera.
// The engine's sets cannot be shown or hidden at runtime, so a switch is a new scene, mounted where the old one stood.
import type { CameraPose, PickerInput, ViewerHandle } from "astraeus";
import { VARIANTS, type Variant } from "../../starGlow";

/** The picker's id, and the page address parameter that carries the variant. */
export const VARIANT_PARAM = "variant";

const LABELS: Readonly<Record<Variant, string>> = {
  A: "A: plain dots",
  B: "B: Star Explorer glow",
  C: "C: dots + glow on the brightest",
};

/** The switch: A, B and C, with `variant` pressed. */
export function variantPicker(variant: Variant): PickerInput {
  return {
    id: VARIANT_PARAM,
    label: "Star renderer",
    options: VARIANTS.map((value) => ({ value, label: LABELS[value], shortLabel: value })),
    value: variant,
  };
}

/** The variant a page address asks for (`?variant=B`); anything else is A. */
export function variantFromSearch(search: string): Variant {
  const asked = new URLSearchParams(search).get(VARIANT_PARAM);
  return VARIANTS.find((variant) => variant === asked) ?? "A";
}

/** Listens to the switch: a press hands `open` the variant chosen and the camera pose at that moment (undefined before the first frame). Returns the function that stops it. */
export function onVariantPick(
  handle: Pick<ViewerHandle, "onPick" | "camera">,
  open: (variant: Variant, camera: CameraPose | undefined) => void,
): () => void {
  return handle.onPick(({ picker, value }) => {
    const variant = VARIANTS.find((candidate) => candidate === value);
    if (picker === VARIANT_PARAM && variant !== undefined) open(variant, handle.camera);
  });
}
