// The Hyades spike's bar (O-103 T-473, owner 2026-12-04: "I want the main cluster /all as a toggle and Fly to core adn fly to earth on the top bar. slider can be another
// button that opens just the slides"): beside the membership toggle (the picker, `membership.ts`), three bar buttons made of existing parts.
// "Fly to core" and "Fly to Earth" are panel buttons whose press the host turns into a camera move (`onFly`): the panel is closed again at once, so the button acts as a button.
// "Sizes" opens a panel holding only the two size sliders (`sizeControls.ts`).
import { explainer, panel, type CameraTarget, type ViewerHandle } from "astraeus";
import { sizeBlock } from "./sizeControls";

export const FLY_CORE_ID = "hyades-fly-core";
export const FLY_EARTH_ID = "hyades-fly-earth";
export const SIZES_PANEL_ID = "hyades-sizes-panel";

const flyPanel = (id: string, label: string, shortLabel: string, words: string) =>
  panel({
    id,
    button: { label, shortLabel },
    title: label,
    blocks: [explainer({ id: `${id}-words`, paragraphs: [words] })],
  });

/** The two fly buttons. */
export const flyCore = flyPanel(FLY_CORE_ID, "Fly to core", "Core", "Flying to the cluster core.");
export const flyEarth = flyPanel(FLY_EARTH_ID, "Fly to Earth", "Earth", "Back to the view from Earth.");
/** The Sizes button and its panel: the two sliders only. */
export const sizesPanel = panel({
  id: SIZES_PANEL_ID,
  button: { label: "Sizes" },
  title: "Star sizes",
  blocks: [sizeBlock],
});

/** The bar's parts, in bar order. */
export const BAR_PARTS = [flyCore, flyEarth, sizesPanel] as const;

/** Where each fly button takes the camera. */
export interface FlyTargets {
  readonly core: CameraTarget;
  readonly earth: CameraTarget;
}

/** Once the viewer is ready: a press on a fly button closes its panel again and moves the camera there (each press, every time). Returns what stops it. */
export function onFly(
  handle: Pick<ViewerHandle, "part" | "setCamera"> & { readonly ready: Promise<void> },
  targets: FlyTargets,
): () => void {
  let stopped = false;
  const stops: (() => void)[] = [];
  void handle.ready.then(
    () => {
      if (stopped) return;
      for (const [part, target] of [
        [flyCore, targets.core],
        [flyEarth, targets.earth],
      ] as const) {
        const control = handle.part(part);
        stops.push(
          control.onOpen(({ open }) => {
            if (!open) return;
            control.setOpen(false);
            handle.setCamera(target);
          }),
        );
      }
    },
    () => undefined,
  );
  return () => {
    stopped = true;
    stops.forEach((stop) => stop());
  };
}
