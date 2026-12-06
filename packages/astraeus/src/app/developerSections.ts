// The Developer drawer's section names (O-112 T-524): the one table the drawer draws its folds and groups by, and `developerTools: { hide }` is checked against.
// Loaded with the drawer (`mount` fetches the drawer's code to check `hide` only when a host gives it). Must not: hold the drawer's controls.
import { DISPLAY_SWITCH_IDS } from "./displaySwitches";
import { LOOK_FIELDS, lookName } from "./look";

// Each `AidId` must be listed (one group per aid): the drawer's types refuse one that is not.
/** The Developer drawer's folds and groups, by name. */
export const DEVELOPER_SECTIONS = [
  "camera",
  "copyViewLink",
  "points",
  "scaleAids",
  "boundarySpheres",
  "distanceLines",
  "timeline",
  "timelineGlow",
  "storyPanels",
  "orbitLines",
  "orbitFineTune",
  "moonsAndRings",
  "smallMoons",
  "moonOrbits",
  "rings",
  "skyAndSun",
  "lighting",
  "sky",
  "sunGlow",
  "labels",
  "skyLineColours",
  "phoneLayout",
  "underTheHood",
] as const;
/** A Developer drawer section name. */
export type DeveloperSection = (typeof DEVELOPER_SECTIONS)[number];

/** What is wrong with `developerTools` (`{ hide }` naming something that is no drawer section, look name or display switch id), or undefined when nothing is. */
export function developerToolsFault(tools: { readonly hide?: unknown } | null): string | undefined {
  const known: readonly string[] = [...DEVELOPER_SECTIONS, ...DISPLAY_SWITCH_IDS, ...LOOK_FIELDS.map(lookName)];
  const hide = tools?.hide ?? [];
  const bad: unknown = Array.isArray(hide) ? hide.find((name) => !known.includes(name as string)) : hide;
  return bad === undefined
    ? undefined
    : `${JSON.stringify(bad)} is not a Developer drawer section, look or switch (known: ${[...new Set(known)].join(", ")})`;
}
