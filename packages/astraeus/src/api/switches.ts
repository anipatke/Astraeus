import {
  DISPLAY_SWITCH_IDS,
  DISPLAY_SWITCH_PLACES,
  type DisplaySwitchId,
  type DisplaySwitchPlace,
  type DisplaySwitchSettings,
} from "../app/displaySwitches";
import { SceneError } from "./errors";
import { absentOr, isFlag, isObject } from "./inputChecks";
import { given } from "./given";

/**
 * Where each display switch shows, and whether it starts on. `orbitLines` is the orbit ring, the trailing arc and the moon orbits as one switch; `labels` is body labels and
 * anchor labels (it never turns on the name of a fixed-point set's selectable point without `showLabel: true`); `milkyWay` is the sky picture. `place` is `"top-bar"` (a button in the bar), `"panel"` (a row in one switch panel opened from the bar) or `"developer"`
 * (only in the Developer drawer, where every switch stays). `on` is the starting state (default on).
 */
export type SwitchesInput = {
  readonly [id in DisplaySwitchId]?: {
    readonly place: DisplaySwitchPlace;
    readonly on?: boolean;
    readonly label?: string;
  };
};

function checkSetting(id: string, setting: unknown, bad: (message: string) => SceneError): void {
  if (!(DISPLAY_SWITCH_IDS as readonly string[]).includes(id))
    throw bad(`"${id}" is not a switch (known: ${DISPLAY_SWITCH_IDS.join(", ")})`);
  if (!isObject(setting) || !(DISPLAY_SWITCH_PLACES as readonly unknown[]).includes(setting.place))
    throw bad(
      `${id}.place must be one of ${DISPLAY_SWITCH_PLACES.join(", ")}, got ${JSON.stringify((setting as { place?: unknown } | null)?.place)}`,
    );
  if (!absentOr(setting.on, isFlag)) throw bad(`${id}.on must be true or false, got ${JSON.stringify(setting.on)}`);
  if (setting.label !== undefined && (typeof setting.label !== "string" || setting.label.trim() === ""))
    throw bad(`${id}.label must be a non-empty text, got ${JSON.stringify(setting.label)}`);
}

/** Checks a `setSwitches` argument against the switch names and places; returns the settings laid over the ones already set. */
export function switchesOf(input: SwitchesInput, known: DisplaySwitchSettings = {}): DisplaySwitchSettings {
  const bad = (message: string) => new SceneError("bad-switch", `setSwitches: ${message}`);
  if (typeof input !== "object" || input === null || Array.isArray(input))
    throw bad(
      `give an object such as { orbitLines: { place: "top-bar" } } (switches: ${DISPLAY_SWITCH_IDS.join(", ")})`,
    );
  const settings: Record<string, { place: DisplaySwitchPlace; on?: boolean; label?: string }> = { ...known };
  for (const [id, setting] of Object.entries(input)) {
    checkSetting(id, setting, bad);
    settings[id] = {
      place: setting.place,
      ...given({ on: setting.on }),
      ...(setting.label === undefined ? {} : { label: setting.label.trim() }),
    };
  }
  return settings;
}
