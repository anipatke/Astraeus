// The switch toggles part: buttons for display switches the scene placed. Job: check its input against the switch names and build the descriptor that carries its view. It must not hold a switch state:
// the view reads and sets the viewer's own switches, through the same path as `setSwitch`; whether the scene placed each one is checked at build (`PartPlan.checkSwitches`).
import { DISPLAY_SWITCH_IDS, type DisplaySwitchId } from "../../app/displaySwitches";
import type { ShelfBlock } from "../../app/shelfContract";
import { badPart, checkedId, checkedInput, checkedItems, checkedText, registered, type BlockPart } from "../part";
import { SwitchTogglesView } from "./View";

/** One toggle of `switchToggles`. */
export interface SwitchToggleInput {
  /** The display switch it turns on and off. The scene must have placed it with `setSwitches` (wherever, `"developer"` included), or the build throws `bad-part`. */
  readonly switch: DisplaySwitchId;
  /** What the toggle says. Default: the switch's own label from `setSwitches`, else its built-in one. */
  readonly label?: string;
}

/** What `switchToggles` takes. */
export interface SwitchTogglesInput {
  /** Unique among part and block ids in the scene. */
  readonly id: string;
  /** The toggles, in order; at least one, none twice. */
  readonly switches: readonly SwitchToggleInput[];
}

/** One checked toggle. */
export interface SwitchToggleData {
  readonly id: DisplaySwitchId;
  /** Absent: the viewer's own label for the switch. */
  readonly label?: string;
}
/** The part's own data: what the view reads and the build check names. */
export interface SwitchTogglesData {
  readonly toggles: readonly SwitchToggleData[];
}

/**
 * Buttons for display switches, in a panel: a press sets the switch as `setSwitch` does, and `setSwitch` moves the button. A switch the scene did not place with `setSwitches` is `bad-part` at build.
 * @shelf
 */
export function switchToggles(input: SwitchTogglesInput): BlockPart<"switchToggles"> {
  const who = "switchToggles";
  const fields = checkedInput(input, who, "a { id, switches } object");
  const id = checkedId(fields, who);
  const toggles = checkedItems(fields.switches, who, "switches", "{ switch } objects", (record, at) => {
    if (typeof record.switch !== "string" || !(DISPLAY_SWITCH_IDS as readonly string[]).includes(record.switch))
      throw badPart(
        who,
        `${at}.switch must be one of ${DISPLAY_SWITCH_IDS.join(", ")} (got ${JSON.stringify(record.switch)})`,
      );
    const label = record.label === undefined ? undefined : checkedText(record.label, who, `${at}.label`);
    return Object.freeze({ id: record.switch as DisplaySwitchId, ...(label === undefined ? {} : { label }) });
  });
  const seen = new Set<string>();
  for (const toggle of toggles) {
    if (seen.has(toggle.id)) throw badPart(who, `switches names ${toggle.id} twice`);
    seen.add(toggle.id);
  }
  const block: ShelfBlock = {
    kind: "switchToggles",
    id,
    view: SwitchTogglesView,
    data: Object.freeze({ toggles } satisfies SwitchTogglesData),
  };
  return registered(block) as unknown as BlockPart<"switchToggles">;
}
