// The look sliders part: live sliders bound to numeric looks. Job: check its input against the look table (`LOOK_FIELDS`) and build the descriptor that carries its view. It must not hold a look value
// or name a dataset: the viewer's own looks are read and set live by the view, through the same path as `setLook`.
import { LOOK_FIELDS, POINT_LOOK_STEPS, lookName, type LookField } from "../../app/look";
import type { ShelfBlock } from "../../app/shelfContract";
import { badPart, checkedId, checkedInput, checkedItems, checkedText, registered, type BlockPart } from "../part";
import { LookSlidersView } from "./View";

/** One slider of `lookSliders`. */
export interface LookSliderInput {
  /** The numeric look it sets, named as in `LookInput` (`pointMaxPx`, `sunGlow.sizePx`); any other look is `bad-part`. */
  readonly look: string;
  /** What the slider says; needed except for the three point looks. */
  readonly label?: string;
  /** Lowest value. Default: the look's own. */
  readonly low?: number;
  /** Highest value. Default: the look's own. */
  readonly high?: number;
}

/** What `lookSliders` takes. */
export interface LookSlidersInput {
  /** Unique among part and block ids in the scene. */
  readonly id: string;
  /** The sliders, in order. Default: the three point looks. */
  readonly sliders?: readonly LookSliderInput[];
}

/** One checked slider: what the view draws and which look it moves. */
export interface LookSliderData {
  readonly name: string;
  readonly path: readonly [string] | readonly [string, string];
  readonly label: string;
  readonly min: number;
  readonly max: number;
  readonly step: number;
  /** The value's unit text after the number ("px"), or empty. */
  readonly unit: string;
}
/** The part's own data: what the view reads. */
export interface LookSlidersData {
  readonly sliders: readonly LookSliderData[];
}

const PLAIN_LABELS: Readonly<Record<string, string>> = {
  pointMaxPx: "Largest point",
  pointMinPx: "Smallest point",
  pointBrightness: "Point brightness",
};
const DEFAULT_LOOKS: readonly LookSliderInput[] = Object.keys(PLAIN_LABELS).map((look) => ({ look }));

const fieldNamed = (name: string): LookField | undefined =>
  LOOK_FIELDS.find((field) => field.spec.kind === "range" && lookName(field) === name);

function checkedNumber(value: unknown, at: string, who: string, field: string): number {
  if (typeof value !== "number" || !Number.isFinite(value))
    throw badPart(who, `${at}.${field} must be a finite number`);
  return value;
}

function checkedSlider(record: Record<string, unknown>, at: string, who: string): LookSliderData {
  const name = typeof record.look === "string" ? record.look : "";
  const field = fieldNamed(name);
  if (field === undefined || field.spec.kind !== "range")
    throw badPart(
      who,
      `${at}.look must name a look that takes a number in a range, such as ${LOOK_FIELDS.filter(
        (one) => one.spec.kind === "range",
      )
        .slice(0, 3)
        .map(lookName)
        .join(", ")} (got ${JSON.stringify(record.look)})`,
    );
  const label = record.label === undefined ? PLAIN_LABELS[name] : checkedText(record.label, who, `${at}.label`);
  if (label === undefined) throw badPart(who, `${at}.label is needed for ${name}: say what the slider moves`);
  const { min: lowest, max: highest } = field.spec;
  const min = record.low === undefined ? lowest : checkedNumber(record.low, at, who, "low");
  const max = record.high === undefined ? highest : checkedNumber(record.high, at, who, "high");
  if (min < lowest || max > highest)
    throw badPart(who, `${at} range ${min} to ${max} must lie within ${name}'s own range, ${lowest} to ${highest}`);
  if (min >= max) throw badPart(who, `${at}.low must be below ${at}.high`);
  // The look's own notch, kept when the range is narrowed.
  const step = (POINT_LOOK_STEPS as Readonly<Record<string, number>>)[name] ?? (highest - lowest) / 100;
  return Object.freeze({
    name,
    path: field.path,
    label,
    min,
    max,
    step,
    unit: /Px$/.test(name) ? " px" : "",
  });
}

/**
 * Live sliders for numeric looks, in a panel: a move sets the look as `setLook` does, and `setLook` moves the slider.
 * @shelf
 */
export function lookSliders(input: LookSlidersInput): BlockPart<"lookSliders"> {
  const who = "lookSliders";
  const fields = checkedInput(input, who, "a { id } object");
  const id = checkedId(fields, who);
  const sliders = checkedItems(
    fields.sliders === undefined ? DEFAULT_LOOKS : fields.sliders,
    who,
    "sliders",
    "{ look } objects",
    (record, at) => checkedSlider(record, at, who),
  );
  const seen = new Set<string>();
  for (const slider of sliders) {
    if (seen.has(slider.name)) throw badPart(who, `sliders names ${slider.name} twice`);
    seen.add(slider.name);
  }
  const block: ShelfBlock = {
    kind: "lookSliders",
    id,
    view: LookSlidersView,
    data: Object.freeze({ sliders } satisfies LookSlidersData),
  };
  return registered(block) as unknown as BlockPart<"lookSliders">;
}
