// The Hyades spike's bar (O-103 T-473, owner 2026-12-04: "I want the main cluster /all as a toggle and Fly to core adn fly to earth on the top bar. slider can be another
// button that opens just the slides"): beside the membership toggle (the picker, `membership.ts`), three bar buttons made of existing parts.
// "Fly to core" and "Fly to Sun" are panel buttons whose press the host turns into a camera move (`onFly`): the panel is closed again at once, so the button acts as a button.
// "Sizes" opens a panel holding only the two size sliders (`sizeControls.ts`), mapped onto the engine look settings through `setLook`. "Moon" (owner, 2026-12-04: a text button like Fly to core and Sizes, not the switch's icon) is a panel
// button the same way: its press flips the Moon switch (`moonToggle.ts`, placed in the Developer drawer only, so the bar shows this one named button).
import { explainer, panel, type CameraTarget, type ViewerHandle } from "astraeus";
import { MOON_SWITCH } from "./moonToggle";
import { sizeBlock } from "./sizeControls";

export const FLY_CORE_ID = "hyades-fly-core";
export const FLY_EARTH_ID = "hyades-fly-earth";
export const MOON_BUTTON_ID = "hyades-moon-button";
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
export const flyEarth = flyPanel(
  FLY_EARTH_ID,
  "Fly to Sun",
  "Sun",
  "Back to the opening view from the Sun (where Earth is, at this scale).",
);
/** The Moon button: shows or hides the Moon-size circle (Earth view only). */
export const moonButton = flyPanel(
  MOON_BUTTON_ID,
  "Moon",
  "Moon",
  "The Moon-size circle, true to size as seen from Earth (the Sun's place here).",
);
/** The Sizes button and its panel: the two sliders only. */
export const sizesPanel = panel({
  id: SIZES_PANEL_ID,
  button: { label: "Sizes" },
  title: "Star sizes",
  blocks: [sizeBlock],
});

/** The bar's parts, in bar order. */
export const BAR_PARTS = [flyCore, flyEarth, moonButton, sizesPanel] as const;

/** Where each fly button takes the camera. */
export interface FlyTargets {
  readonly core: CameraTarget;
  readonly earth: CameraTarget;
}

/** Once the viewer is ready: each press on one of `presses`' buttons closes its panel again and runs its action (every press, every time). Returns what stops it. */
function onPress(
  handle: Pick<ViewerHandle, "part"> & { readonly ready: Promise<void> },
  presses: readonly (readonly [typeof flyCore, () => void])[],
): () => void {
  let stopped = false;
  const stops: (() => void)[] = [];
  void handle.ready.then(
    () => {
      if (stopped) return;
      for (const [part, act] of presses) {
        const control = handle.part(part);
        stops.push(
          control.onOpen(({ open }) => {
            if (!open) return;
            control.setOpen(false);
            act();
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

/** Once the viewer is ready: a press on a fly button closes its panel again and moves the camera there (each press, every time). Returns what stops it. */
export function onFly(
  handle: Pick<ViewerHandle, "part" | "setCamera"> & { readonly ready: Promise<void> },
  targets: FlyTargets,
): () => void {
  return onPress(handle, [
    [flyCore, () => handle.setCamera(targets.core)],
    [flyEarth, () => handle.setCamera(targets.earth)],
  ]);
}

/** Once the viewer is ready: a press on the Moon button closes its panel again and flips the Moon switch (`onMoon` then keeps it to the Earth view and records it). Returns what stops it. */
export function onMoonButton(
  handle: Pick<ViewerHandle, "part" | "switches" | "setSwitch"> & { readonly ready: Promise<void> },
): () => void {
  return onPress(handle, [[moonButton, () => handle.setSwitch(MOON_SWITCH, handle.switches?.[MOON_SWITCH] !== true)]]);
}
