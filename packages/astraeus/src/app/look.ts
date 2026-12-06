/**
 * The looks (O-056 T-261, review F11): presentation settings that change how the scene is drawn, never where anything is. Each has a default, is set when building
 * (`Scene.setLook`, type `LookInput` in `api/look.ts`) and may be overridden by the page address when the host turned `address` on. This is the one table that maps each address
 * parameter to its `LookInput` key and parser; every reader takes the resolved `LookInput` from `resolveLook`, so none parses the address itself. Precedence: address over `setLook` over default.
 */
import type { LookInput } from "../api/look";
import { PHONE_LAYOUT_LIMITS } from "../shell/phoneLayout";
import { GLOW_FALLOFFS, LABEL_SIZE_LIMITS, TIME_PRECISIONS } from "../presentation/lookValues";
import { INTERFACE_LOOK_LIMITS } from "../shell/look/interfaceLook";
export type { LookInput } from "../api/look";

/** The address parameters that set a look. */
export type LookParam =
  | "stars"
  | "milkyway"
  | "milkywaybrightness"
  | "sky"
  | "sunglow"
  | "sunbrightness"
  | "sunglowscale"
  | "sunglowfalloff"
  | "sunglowmin"
  | "markerpx"
  | "featurepx"
  | "loadfade"
  | "desktop"
  | "pointmax"
  | "pointmin"
  | "pointbrightness"
  | "shells"
  | "shellsopacity"
  | "boundary"
  | "boundaryopacity"
  | "distances"
  | "grid"
  | "gridopacity"
  | "gridspacing";

/** How a look is written: a number in a range, an `on`/`off` switch, a switch the address can only turn off, a CSS colour text or a font-family text. */
export type LookKind =
  | { readonly kind: "range"; readonly min: number; readonly max: number }
  | { readonly kind: "onoff" }
  | { readonly kind: "offOnly" }
  | { readonly kind: "colour" }
  | { readonly kind: "font" }
  | { readonly kind: "zone" }
  | { readonly kind: "choice"; readonly values: readonly string[] };

/** One look: where it sits in `LookInput` (`["sunGlow", "sizePx"]` for a nested one), its address parameter (null: the look has none, it is set only with `setLook`) and how it is written. */
export interface LookField {
  readonly path: readonly [string] | readonly [string, string];
  readonly param: LookParam | null;
  readonly spec: LookKind;
}

const range = (path: LookField["path"], param: LookParam | null, min: number, max: number): LookField => ({
  path,
  param,
  spec: { kind: "range", min, max },
});
const colour = (name: string): LookField => ({ path: ["skyLines", name], param: null, spec: { kind: "colour" } });
const interfaceColour = (name: string): LookField => ({
  path: ["interface", name],
  param: null,
  spec: { kind: "colour" },
});

/** The largest fixed-point size a look may set, in CSS px (the drawer's sliders reach it too). */
export const POINT_PX_LIMIT = 32;

/** Every look. The one table; the order is the order of `LookInput`. */
export const LOOK_FIELDS: readonly LookField[] = [
  range(["starBrightness"], "stars", 0, 2),
  { path: ["milkyWay"], param: "milkyway", spec: { kind: "onoff" } },
  range(["milkyWayBrightness"], "milkywaybrightness", 0, 2),
  { path: ["skyVisible"], param: "sky", spec: { kind: "offOnly" } },
  range(["sunGlow", "sizePx"], "sunglow", 0, 400),
  range(["sunGlow", "brightness"], "sunbrightness", 0, 2),
  range(["sunGlow", "scale"], "sunglowscale", 1, 6),
  // The halo's shrinking with distance (O-108 T-496; address parameters O-109 T-501).
  { path: ["sunGlow", "falloff"], param: "sunglowfalloff", spec: { kind: "choice", values: GLOW_FALLOFFS } },
  range(["sunGlow", "minPx"], "sunglowmin", 0, 400),
  range(["markerSwapRadiusPx"], "markerpx", 0, 100),
  range(["featureMinBodyPx"], "featurepx", 0, 2000),
  range(["loadFadeSeconds"], "loadfade", 0, 3),
  range(["skyFadeInSeconds"], null, 0, 3),
  { path: ["desktopPictures"], param: "desktop", spec: { kind: "onoff" } },
  // Sky line colours and the label font and size have no address parameter (T-296, owner decision): they are set with `setLook` and the Developer drawer only.
  colour("figure"),
  colour("label"),
  colour("boundary"),
  colour("ecliptic"),
  colour("equator"),
  colour("traced"),
  colour("faded"),
  colour("selected"),
  { path: ["labels", "fontFamily"], param: null, spec: { kind: "font" } },
  range(["labels", "sizePx"], null, LABEL_SIZE_LIMITS.min, LABEL_SIZE_LIMITS.max),
  // The zone and precision of the viewer's times (O-074 T-316) have no address parameter either: the address `t` stays UTC.
  { path: ["time", "zone"], param: null, spec: { kind: "zone" } },
  { path: ["time", "precision"], param: null, spec: { kind: "choice", values: TIME_PRECISIONS } },
  // The tallest a phone's information or story sheet grows (O-075 T-317, review F-18): no address parameter; the Developer drawer's "Sheet height" slider is this same value.
  range(["sheetMaxPercent"], null, PHONE_LAYOUT_LIMITS.sheetMaxPercent.min, PHONE_LAYOUT_LIMITS.sheetMaxPercent.max),
  // The viewer's own interface look (O-079 T-330, API-06): per viewer, no address parameter (like `labels` and `time`), so the mapping test holds with `param: null`.
  interfaceColour("panel"),
  interfaceColour("text"),
  interfaceColour("muted"),
  interfaceColour("accent"),
  interfaceColour("border"),
  interfaceColour("data"),
  { path: ["interface", "fontFamily"], param: null, spec: { kind: "font" } },
  range(["interface", "textSizePx"], null, INTERFACE_LOOK_LIMITS.textSizePx.min, INTERFACE_LOOK_LIMITS.textSizePx.max),
  range(["interface", "radiusPx"], null, INTERFACE_LOOK_LIMITS.radiusPx.min, INTERFACE_LOOK_LIMITS.radiusPx.max),
  range(["interface", "motionMs"], null, INTERFACE_LOOK_LIMITS.motionMs.min, INTERFACE_LOOK_LIMITS.motionMs.max),
  // The fixed points' sizes for weight 1 and 0 (O-104 T-479, I-213): live, with Developer drawer sliders.
  range(["pointMaxPx"], "pointmax", 0, POINT_PX_LIMIT),
  range(["pointMinPx"], "pointmin", 0, POINT_PX_LIMIT),
  // The fixed points' brightness (T-486): live, with a Developer drawer slider.
  range(["pointBrightness"], "pointbrightness", 0, 2),
  // The scale aids (O-112 T-511): one switch each, with the look's `on` as its state; the opacities and the grid's spacing multiplier are live sliders.
  { path: ["distanceShells", "on"], param: "shells", spec: { kind: "onoff" } },
  range(["distanceShells", "opacity"], "shellsopacity", 0, 1),
  { path: ["boundarySpheres", "on"], param: "boundary", spec: { kind: "onoff" } },
  range(["boundarySpheres", "opacity"], "boundaryopacity", 0, 1),
  { path: ["distanceReadout", "on"], param: "distances", spec: { kind: "onoff" } },
  { path: ["floorGrid", "on"], param: "grid", spec: { kind: "onoff" } },
  range(["floorGrid", "opacity"], "gridopacity", 0, 1),
  range(["floorGrid", "spacing"], "gridspacing", 0.25, 4),
];

/** What each scale aid's look holds besides `on`, with its default (the one table the four aid switches, `aidLookOf` and the reads derive from). */
export const AID_LOOK_DEFAULTS = {
  distanceShells: { opacity: 0.35 },
  boundarySpheres: { opacity: 0.25 },
  distanceReadout: {},
  floorGrid: { opacity: 0.3, spacing: 1 },
} as const;
export type AidId = keyof typeof AID_LOOK_DEFAULTS;
export const AID_IDS = Object.keys(AID_LOOK_DEFAULTS) as AidId[];
export type AidLookRead = { readonly [id in AidId]: { readonly on: boolean } & (typeof AID_LOOK_DEFAULTS)[id] };

/** The aid looks in force, defaults filled in: a look's `on`, else the switch's start (`on` of `setSwitches`), else on. */
export function aidLookOf(
  look: LookInput,
  starts: Readonly<Partial<Record<string, { readonly on?: boolean }>>> | undefined,
): AidLookRead {
  return Object.fromEntries(
    AID_IDS.map((id) => [id, { ...AID_LOOK_DEFAULTS[id], ...look[id], on: look[id]?.on ?? starts?.[id]?.on ?? true }]),
  ) as AidLookRead;
}

/** The slider step the looks with a notch move by (the Developer drawer's Points fold and the `lookSliders` part share it, STYLE-07). */
export const LOOK_STEPS = {
  pointMaxPx: 0.25,
  pointMinPx: 0.25,
  pointBrightness: 0.05,
  "floorGrid.spacing": 0.25,
} as const;

/** The fixed points' sizes in force (a look, or the live controls, which hold the same keys), defaults filled in. */
export const pointPxOf = (look: Pick<LookInput, "pointMaxPx" | "pointMinPx">) => ({
  pointMaxPx: look.pointMaxPx ?? 6,
  pointMinPx: look.pointMinPx ?? 1,
});

/** The fixed points' brightness in force (a look, or the live controls), default 1 filled in. */
export const pointBrightnessOf = (look: Pick<LookInput, "pointBrightness">) => ({
  pointBrightness: look.pointBrightness ?? 1,
});

/** The name a look is called in a message: `sunGlow.sizePx`. */
export const lookName = (field: LookField): string => field.path.join(".");

type Tree = Record<string, unknown>;

/** The value a look has in `look`, or undefined. */
export function lookValue(look: LookInput, field: LookField): number | boolean | string | undefined {
  const [first, second] = field.path;
  const top = (look as Tree)[first];
  return (second === undefined ? top : (top as Tree | undefined)?.[second]) as number | boolean | string | undefined;
}

function withValue(look: LookInput, field: LookField, value: number | boolean | string): LookInput {
  const [first, second] = field.path;
  const copy: Tree = { ...(look as Tree) };
  copy[first] = second === undefined ? value : { ...((copy[first] as Tree | undefined) ?? {}), [second]: value };
  return copy as LookInput;
}

/** Sets a look in a copy of `look` (used by `Scene.setLook` to build the checked look). */
export const lookWith = withValue;

function rawParam(search: string, param: LookParam): string | null {
  return new URLSearchParams(search).get(param);
}

/** What one address parameter says: the value, or undefined when it is absent or unusable (an unusable number warns on the console, never throws). */
function fromAddress(search: string, field: LookField): number | boolean | string | undefined {
  if (field.param === null) return undefined;
  const raw = rawParam(search, field.param);
  if (raw === null) return undefined;
  const { spec } = field;
  if (spec.kind === "colour" || spec.kind === "font" || spec.kind === "zone") return undefined;
  if (spec.kind === "choice") {
    if (spec.values.includes(raw)) return raw;
    console.warn(`?${field.param}=${raw} ignored: the value must be one of ${spec.values.join(", ")}`);
    return undefined;
  }
  if (spec.kind === "onoff") return raw === "on" ? true : raw === "off" ? false : undefined;
  if (spec.kind === "offOnly") return raw === "off" ? false : undefined;
  const value = raw.trim() === "" ? Number.NaN : Number(raw);
  if (!Number.isFinite(value) || value < spec.min || value > spec.max) {
    console.warn(`?${field.param}=${raw} ignored: the value must be a number from ${spec.min} to ${spec.max}`);
    return undefined;
  }
  return value;
}

/** The looks in force: `base` (what the scene set) with the address text laid over it (`search` is empty when the host's `address` option is off). Pure; a live change (T-262) resolves a new base the same way. */
export function resolveLook(base: LookInput | undefined, search: string): LookInput {
  let look: LookInput = base ?? {};
  for (const field of LOOK_FIELDS) {
    const asked = fromAddress(search, field);
    if (asked !== undefined) look = withValue(look, field, asked);
  }
  return look;
}
