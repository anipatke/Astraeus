// The Moon reference of the Hyades spike (O-103 T-473, owner 2026-12-04: "I think the moon is a great reference size, but from the earth view only can we add that?").
// A circle the size of the full Moon (T-476's `moonFigure`, one source of truth), just beyond the point of the V, as the scene's one sky figure behind the built-in
// "skyFigures" display switch, named "Moon" (default off, live: no rebuild). The bar's "Moon" text button flips it (`hyadesBar.ts`, `onMoonButton`); the switch itself sits in the Developer drawer. Sky figures sit at infinity, so the circle means "Moon size" only from Earth. The engine cannot
// hide a figure by camera position, so the host keeps it to the Earth view: leaving it turns the switch off, and turning it on away from Earth flies back to the Earth view.
// The state rides in the address (`&moon=1`), so the other switches (which reopen the scene) keep it.
import type { CameraPose, CameraTarget, SkyFigureInput, ViewerHandle } from "astraeus";
import { moonFigure } from "./centre";

/** The address parameter, and the display switch the toggle is. */
export const MOON_PARAM = "moon";
export const MOON_SWITCH = "skyFigures";
export const MOON_FIGURE_ID = "hyades-moon";
/** How far from the cluster centre the circle stands, toward the south-west: just beyond γ Tauri, the point of the V (about 1.8 degrees from the centre), so it sits beside the bright stars it is compared with (T-476's marker stood 17.5 degrees out, past the cluster). */
export const MOON_OFFSET_DEG = 5;

/** The figure: 0.5 degrees across, labelled as an aid. */
export const hyadesMoon: SkyFigureInput = moonFigure(
  MOON_FIGURE_ID,
  "Moon size (aid)",
  MOON_OFFSET_DEG,
  "just beyond the point of the V. A display aid, not a star; true to size only as seen from Earth, which at this scale is the Sun's place",
);

/** Whether the address asks for the Moon (`moon=1`). */
export function moonFromSearch(search: string): boolean {
  return new URLSearchParams(search).get(MOON_PARAM) === "1";
}

/** The address `href` with the Moon on (`moon=1`) or off (the parameter dropped). */
export function moonAddress(href: string, on: boolean): string {
  const url = new URL(href);
  if (on) url.searchParams.set(MOON_PARAM, "1");
  else url.searchParams.delete(MOON_PARAM);
  return url.toString();
}

/** Whether the camera stands at Earth looking out (the only place the Moon circle is true to size). */
export const atEarth = (pose: CameraPose | undefined): boolean =>
  pose !== undefined && "lookOut" in pose && pose.lookOut === "sun";

/**
 * Keeps the Moon to the Earth view: every switch change is recorded (`record`, the address); turned on away from Earth it flies to `earthView` (the poses on the way
 * are let pass); the camera leaving Earth with the Moon on turns it off. Returns what stops it.
 */
export function onMoon(
  handle: Pick<ViewerHandle, "onChange" | "onCameraChange" | "camera" | "switches" | "setSwitch" | "setCamera">,
  earthView: CameraTarget,
  record: (on: boolean) => void,
): () => void {
  let last = handle.switches?.[MOON_SWITCH];
  // While the camera eases back to Earth for the Moon, the poses on the way are not yet at Earth: they must not turn it off.
  let returning = false;
  const stops = [
    handle.onChange((change) => {
      const on = change.switches?.[MOON_SWITCH];
      if (on === undefined || on === last) return;
      last = on;
      record(on);
      if (on && !atEarth(handle.camera)) {
        returning = true;
        handle.setCamera(earthView);
      }
    }),
    handle.onCameraChange((pose) => {
      if (atEarth(pose)) returning = false;
      if (returning || atEarth(pose) || handle.switches?.[MOON_SWITCH] !== true) return;
      handle.setSwitch(MOON_SWITCH, false);
    }),
  ];
  return () => stops.forEach((stop) => stop());
}
