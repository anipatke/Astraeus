import type { DisplaySwitchItem } from "../shell/DisplaySwitches";
import type { OrbitLook } from "../assets/orbitLook";
import type { BodySetLook } from "./bodySet";
import { keepLast } from "./keepLast";
import { AID_IDS, type AidId } from "./look";
import type { SkyLineSwitches } from "./skyFigures";

/** The display switches a story can place. Each one drives the same state as its Developer-drawer buttons, so the two never disagree. */
export const DISPLAY_SWITCH_IDS = [
  "orbitLines",
  "labels",
  "milkyWay",
  "skyFigures",
  "skyBoundaries",
  "ecliptic",
  "celestialEquator",
  ...AID_IDS,
] as const;
/** The name of one display switch: "orbitLines", "labels", "milkyWay", "skyFigures", "skyBoundaries", "ecliptic", "celestialEquator", "boundarySpheres" or "distanceLines" (a key of `SwitchesInput`). */
export type DisplaySwitchId = (typeof DISPLAY_SWITCH_IDS)[number];

/** Where a switch shows: a button in the top bar, a row in the story switch panel opened from the bar, or only in the Developer drawer (where every switch stays). */
export const DISPLAY_SWITCH_PLACES = ["top-bar", "panel", "developer"] as const;
/** Where a switch shows: "top-bar", "panel" or "developer". */
export type DisplaySwitchPlace = (typeof DISPLAY_SWITCH_PLACES)[number];

/** One switch's placement, and whether it starts on (absent: the scene's own start, which is on). */
export interface DisplaySwitchSetting {
  readonly place: DisplaySwitchPlace;
  readonly on?: boolean;
  /** The switch's own name in the top bar and the switch panel; absent: the built-in one. */
  readonly label?: string;
}
export type DisplaySwitchSettings = Readonly<Partial<Record<DisplaySwitchId, DisplaySwitchSetting>>>;

export const DISPLAY_SWITCH_LABELS: Readonly<Record<DisplaySwitchId, string>> = {
  orbitLines: "Orbit lines",
  labels: "Labels",
  milkyWay: "Milky Way",
  skyFigures: "Sky figures",
  skyBoundaries: "Sky outlines",
  ecliptic: "Ecliptic",
  celestialEquator: "Celestial equator",
  boundarySpheres: "Boundary spheres",
  distanceLines: "Distance line",
};

/** Orbit lines are on while the ring, the trailing arc or the moon orbits show: the Developer buttons for any of them keep the switch in step. */
export function orbitLinesOn(orbit: Pick<OrbitLook, "baseOn" | "arcOn"> | null, moonOrbitsOn: boolean | null): boolean {
  return (orbit !== null && (orbit.baseOn || orbit.arcOn)) || moonOrbitsOn === true;
}

const anyShown = keepLast<boolean>();

/** Labels are on while anchor labels or any object's name shows. The sets are never edited in place, so the answer is kept for each. */
export function labelsOn(
  objectIds: readonly string[],
  hidden: ReadonlySet<string>,
  anchorLabels: boolean | null,
): boolean {
  return anchorLabels === true || anyShown(hidden, [objectIds], () => objectIds.some((id) => !hidden.has(id)));
}

/** The orbit-line state a start of `on` leaves; undefined: the scene's own start (on). */
export function orbitStart(
  setting: DisplaySwitchSetting | undefined,
): { readonly look: Pick<OrbitLook, "baseOn" | "arcOn">; readonly moonOrbitsOn: false } | undefined {
  return setting?.on === false ? { look: { baseOn: false, arcOn: false }, moonOrbitsOn: false } : undefined;
}

/** The pieces of live state the switches read and write; the setters write the scene's controls and the Developer drawer's state together. */
export interface SwitchBindings {
  readonly settings: DisplaySwitchSettings | undefined;
  readonly orbit: {
    readonly present: boolean;
    readonly look: Pick<OrbitLook, "baseOn" | "arcOn">;
    readonly set: (change: Partial<OrbitLook>) => void;
  };
  readonly moons: {
    readonly present: boolean;
    readonly look: Pick<BodySetLook, "orbitsOn">;
    readonly set: (change: Partial<BodySetLook>) => void;
  };
  readonly sky: { readonly present: boolean; readonly on: boolean; readonly set: (on: boolean) => void };
  /** The sky lines: which kinds the scene has figures of (the ecliptic and the equator are always there), the state now, and a setter for one. */
  readonly skyLines: {
    readonly figures: boolean;
    readonly boundaries: boolean;
    readonly on: Readonly<SkyLineSwitches>;
    readonly set: (key: keyof SkyLineSwitches, on: boolean) => void;
  };
  /** The scale aids: the kinds the scene has an aid of, their looks now, and a setter for one's `on`. */
  readonly aids?: {
    readonly present: ReadonlySet<AidId>;
    readonly look: Readonly<Partial<Record<AidId, { readonly on: boolean }>>>;
    readonly set: (id: AidId, on: boolean) => void;
  };
  readonly labels: {
    readonly objectIds: readonly string[];
    /** The ids the switch leaves off when it turns on (`unnamedPointIds`). */
    readonly unnamed: readonly string[];
    readonly hidden: ReadonlySet<string>;
    readonly setHidden: (hidden: ReadonlySet<string>) => void;
    readonly anchorsPresent: boolean;
    readonly anchors: boolean;
    readonly setAnchors: (on: boolean) => void;
  };
}

function setOrbitLines(bindings: SwitchBindings, on: boolean): void {
  if (bindings.orbit.present) bindings.orbit.set({ baseOn: on, arcOn: on });
  if (bindings.moons.present) bindings.moons.set({ orbitsOn: on });
}

function setLabels(bindings: SwitchBindings, on: boolean): void {
  const { labels } = bindings;
  labels.setHidden(on ? new Set(labels.unnamed) : new Set(labels.objectIds));
  if (labels.anchorsPresent) labels.setAnchors(on);
}

/** One sky-line switch: `applies` says whether the scene has anything of that kind; the state and the toggle are the live sky-line switches'. */
function skyLineState(
  bindings: SwitchBindings,
  key: keyof SkyLineSwitches,
  applies: boolean,
): { readonly applies: boolean; readonly on: boolean; readonly toggle: () => void } {
  const on = bindings.skyLines.on[key];
  return { applies, on, toggle: () => bindings.skyLines.set(key, !on) };
}

/** The sky lines' starting state: the defaults, with a story's `on` laid over the ones it named. */
export function skyLineStart(
  settings: DisplaySwitchSettings | undefined,
  defaults: Readonly<SkyLineSwitches>,
): SkyLineSwitches {
  const pick = (id: DisplaySwitchId, fallback: boolean): boolean => settings?.[id]?.on ?? fallback;
  return {
    figures: pick("skyFigures", defaults.figures),
    boundaries: pick("skyBoundaries", defaults.boundaries),
    ecliptic: pick("ecliptic", defaults.ecliptic),
    celestialEquator: pick("celestialEquator", defaults.celestialEquator),
  };
}

/** The switches to draw in the top bar and the switch panel: the placed ones the scene has something for, in the order orbit lines, labels, Milky Way, sky figures, sky outlines, ecliptic, celestial equator, then the scale aids. */
export function displaySwitchItems(bindings: SwitchBindings): readonly DisplaySwitchItem[] {
  const { settings } = bindings;
  if (settings === undefined) return [];
  const orbitOn = orbitLinesOn(
    bindings.orbit.present ? bindings.orbit.look : null,
    bindings.moons.present ? bindings.moons.look.orbitsOn : null,
  );
  const labelsNow = labelsOn(
    bindings.labels.objectIds,
    bindings.labels.hidden,
    bindings.labels.anchorsPresent ? bindings.labels.anchors : null,
  );
  type State = { readonly applies: boolean; readonly on: boolean; readonly toggle: () => void };
  const aids = Object.fromEntries(
    AID_IDS.map((id) => {
      const on = bindings.aids?.look[id]?.on ?? true;
      return [id, { applies: bindings.aids?.present.has(id) === true, on, toggle: () => bindings.aids?.set(id, !on) }];
    }),
  ) as Record<AidId, State>;
  const state: Record<DisplaySwitchId, State> = {
    orbitLines: {
      applies: bindings.orbit.present || bindings.moons.present,
      on: orbitOn,
      toggle: () => setOrbitLines(bindings, !orbitOn),
    },
    labels: {
      applies: bindings.labels.objectIds.length > bindings.labels.unnamed.length || bindings.labels.anchorsPresent,
      on: labelsNow,
      toggle: () => setLabels(bindings, !labelsNow),
    },
    milkyWay: { applies: bindings.sky.present, on: bindings.sky.on, toggle: () => bindings.sky.set(!bindings.sky.on) },
    skyFigures: skyLineState(bindings, "figures", bindings.skyLines.figures),
    skyBoundaries: skyLineState(bindings, "boundaries", bindings.skyLines.boundaries),
    ecliptic: skyLineState(bindings, "ecliptic", true),
    celestialEquator: skyLineState(bindings, "celestialEquator", true),
    ...aids,
  };
  return DISPLAY_SWITCH_IDS.flatMap((id) => {
    const place = settings[id]?.place;
    if ((place !== "top-bar" && place !== "panel") || !state[id].applies) return [];
    return [
      {
        id,
        label: settings[id]?.label ?? DISPLAY_SWITCH_LABELS[id],
        place,
        on: state[id].on,
        onToggle: state[id].toggle,
      },
    ];
  });
}

/** The settings with every placed switch counted as shown: a host reads and sets a switch placed only in the Developer drawer too. */
export function hostReachable(settings: DisplaySwitchSettings | undefined): DisplaySwitchSettings | undefined {
  if (settings === undefined) return undefined;
  return Object.fromEntries(Object.entries(settings).map(([id, setting]) => [id, { ...setting, place: "panel" }]));
}
