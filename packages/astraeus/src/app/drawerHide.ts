// What the host hid from the Developer drawer (O-112 T-524, `developerTools: { hide }`): which sections and controls are left out. Loaded with the drawer.
// Must not: check the names (`checkDeveloperTools` does, at mount) or know the drawer's layout beyond which named parts each section holds.
import { createContext, useContext } from "react";
import type { DeveloperSection } from "./developerSections";
import { AID_IDS, LOOK_FIELDS, lookName } from "./look";

const looksUnder = (top: string) => LOOK_FIELDS.filter(({ path }) => path[0] === top).map(lookName);

/** The named parts of each section that has them: its controls (look names, switch ids) or its inner sections. A section whose present parts are all hidden is left out too. */
export const SECTION_PARTS: Partial<Record<DeveloperSection, readonly string[]>> = {
  points: ["pointMaxPx", "pointMinPx", "pointBrightness"],
  scaleAids: AID_IDS,
  ...Object.fromEntries(AID_IDS.map((id) => [id, [`${id}.on`, `${id}.opacity`]])),
  timeline: ["timelineGlow", "storyPanels"],
  moonsAndRings: ["smallMoons", "moonOrbits", "rings"],
  skyAndSun: ["lighting", "sky", "sunGlow"],
  sky: ["milkyWay", "starBrightness", "milkyWayBrightness"],
  sunGlow: looksUnder("sunGlow"),
  skyLineColours: looksUnder("skyLines"),
};

/** Whether a section or control is left out: named in `hidden`, or a section whose parts are each absent from this scene or left out. */
export function goneOf(hidden: ReadonlySet<string>, absent: ReadonlySet<string>): (name: string) => boolean {
  const gone = (name: string): boolean =>
    hidden.has(name) ||
    (SECTION_PARTS[name as DeveloperSection]?.every((part) => absent.has(part) || gone(part)) ?? false);
  return gone;
}

/** The drawer's `goneOf`, for the settings bodies; outside the drawer nothing is hidden. */
export const DrawerHide = createContext<(name: string) => boolean>(() => false);

/** Whether the control for this look name or switch id is drawn. */
export const useDrawerShown = (): ((setting: string) => boolean) => {
  const gone = useContext(DrawerHide);
  return (setting) => !gone(setting);
};
