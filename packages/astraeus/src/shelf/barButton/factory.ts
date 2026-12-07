// The bar button part: a plain button in the bar (or the Menu) that opens nothing. Job: check its input and build the descriptor that carries its label and its control.
// It must not turn the camera, open a panel or keep a list of states: a press is the host's to hear (`onPress`) and the label is the host's to say (`setLabel`).
import type { ShelfBarButton } from "../../app/shelfContract";
import { badPart, checkedId, checkedInput, checkedText, registered, type BlockPart } from "../part";

/** What `barButton` takes: an `id` unique in the scene. */
export interface BarButtonInput {
  readonly id: string;
  readonly label: string;
  /** Shown when the bar is tight. */
  readonly shortLabel?: string;
  /** `"bar"` (default) or `"menu"`: an item in the Menu. */
  readonly place?: "bar" | "menu";
}

/** What `handle.part(barButton)` gives. */
export interface BarButtonControl {
  /** Calls `listener` on each press; returns the stop function. */
  onPress(listener: () => void): () => void;
  /** Sets the labels (a left-out `shortLabel` is cleared), checked as the factory does. */
  setLabel(label: string, shortLabel?: string): void;
}

/** What one viewer's button says. */
export interface BarButtonState {
  readonly label: string;
  readonly shortLabel?: string;
}

const stateOf = (label: unknown, shortLabel: unknown, who: string, prefix: string): BarButtonState =>
  Object.freeze({
    label: checkedText(label, who, `${prefix}label`),
    ...(shortLabel === undefined ? {} : { shortLabel: checkedText(shortLabel, who, `${prefix}shortLabel`) }),
  });

/**
 * A bar button that opens nothing; the host hears presses and sets the label.
 * @shelf
 * @example
 * scene.addParts([barButton({ id: "go", label: "Go to core" })]);
 */
export function barButton(input: BarButtonInput): BlockPart<"barButton"> {
  const who = "barButton";
  const fields = checkedInput(input, who, "an { id, label, shortLabel?, place? } object");
  const id = checkedId(fields, who);
  const start = stateOf(fields.label, fields.shortLabel, who, "");
  const place = fields.place;
  if (place !== undefined && place !== "bar" && place !== "menu")
    throw badPart(who, `place must be "bar" or "menu", not ${JSON.stringify(place)}`);
  const shelf: ShelfBarButton = {
    kind: "barButton",
    id,
    place: place as "bar" | "menu" | undefined,
    view: () => null,
    initial: start,
    control: (link) =>
      ({
        onPress: (listener: () => void) => link.listen(() => listener()),
        setLabel: (label: string, shortLabel?: string) => {
          const call = "BarButtonControl.setLabel";
          const next = stateOf(label, shortLabel, call, "");
          link.cell(call).set(next);
        },
      }) satisfies BarButtonControl,
  };
  return registered(shelf) as unknown as BlockPart<"barButton">;
}
