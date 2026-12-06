// Looks are public settings (O-056 T-261): the set look and the address override each reach the reader, with the address over the look over the default.
import { describe, expect, it, vi } from "vitest";
import { Scene } from "../src/api/scene";
import { earth } from "../src/api/bodies";
import { glowLookOf, markerSettingsOf, DEFAULT_BODY_MARKER } from "../src/app/bodyDraw";
import { featureMinBodyPxOf, DEFAULT_FEATURE_MIN_BODY_PX } from "../src/app/FeatureMarkers";
import {
  LOOK_FIELDS,
  aidLookOf,
  lookName,
  lookWith,
  pointBrightnessOf,
  pointPxOf,
  resolveLook,
  type LookInput,
} from "../src/app/look";
import { labelStyleOf } from "../src/app/labelStyle";
import { timeLookOf } from "../src/app/timeLook";
import { DEFAULT_SKY_COLOURS, skyColoursOf, skyFadeInSecondsOf } from "../src/app/skyFigures";
import { DEFAULT_SKY_FADE_IN_SECONDS } from "../src/presentation/skyTrace";
import { DEFAULT_PHONE_LAYOUT } from "../src/shell/phoneLayout";
import { desktopPicturesOf } from "../src/app/liveLook";
import { BOOT_FADE_DEFAULT_SECONDS, bootFadeSeconds } from "../src/shell/bootLoader";
import { definitionOf } from "../src/api/definitionOf";
import { DEFAULT_INTERFACE_LOOK, interfaceLookOf } from "../src/shell/look/interfaceLook";

const base = { sizePx: 72, brightness: 1, scale: 2.5 };

/** Each look: a value to set, a different value the address asks, and the reader that must show it. */
const CASES: readonly {
  readonly key: string;
  readonly set: number | boolean | string;
  readonly param: string | null;
  readonly asked: string;
  readonly askedValue: number | boolean | string;
  readonly read: (look: LookInput) => unknown;
  readonly defaultRead: unknown;
}[] = [
  {
    key: "starBrightness",
    set: 1.4,
    param: "stars",
    asked: "0.5",
    askedValue: 0.5,
    read: (l) => l.starBrightness,
    defaultRead: undefined,
  },
  {
    key: "milkyWay",
    set: true,
    param: "milkyway",
    asked: "off",
    askedValue: false,
    read: (l) => l.milkyWay,
    defaultRead: undefined,
  },
  {
    key: "milkyWayBrightness",
    set: 1.2,
    param: "milkywaybrightness",
    asked: "0.3",
    askedValue: 0.3,
    read: (l) => l.milkyWayBrightness,
    defaultRead: undefined,
  },
  {
    key: "skyVisible",
    set: true,
    param: "sky",
    asked: "off",
    askedValue: false,
    read: (l) => l.skyVisible,
    defaultRead: undefined,
  },
  {
    key: "sunGlow.sizePx",
    set: 100,
    param: "sunglow",
    asked: "200",
    askedValue: 200,
    read: (l) => glowLookOf(l, base).sizePx,
    defaultRead: 72,
  },
  {
    key: "sunGlow.brightness",
    set: 1.5,
    param: "sunbrightness",
    asked: "0.5",
    askedValue: 0.5,
    read: (l) => glowLookOf(l, base).brightness,
    defaultRead: 1,
  },
  {
    key: "sunGlow.scale",
    set: 4,
    param: "sunglowscale",
    asked: "5",
    askedValue: 5,
    read: (l) => glowLookOf(l, base).scale,
    defaultRead: 2.5,
  },
  // The Sun glow's falloff with distance (O-108 T-496; address parameters O-109 T-501).
  {
    key: "sunGlow.falloff",
    set: "distance",
    param: "sunglowfalloff",
    asked: "distance",
    askedValue: "distance",
    read: (l) => glowLookOf(l, base).falloff ?? "fixed",
    defaultRead: "fixed",
  },
  {
    key: "sunGlow.minPx",
    set: 9,
    param: "sunglowmin",
    asked: "9",
    askedValue: 9,
    read: (l) => glowLookOf(l, base).minPx ?? 4,
    defaultRead: 4,
  },
  {
    key: "markerSwapRadiusPx",
    set: 5,
    param: "markerpx",
    asked: "9",
    askedValue: 9,
    read: (l) => markerSettingsOf(l).minSpherePx,
    defaultRead: DEFAULT_BODY_MARKER.minSpherePx,
  },
  {
    key: "featureMinBodyPx",
    set: 80,
    param: "featurepx",
    asked: "120",
    askedValue: 120,
    read: featureMinBodyPxOf,
    defaultRead: DEFAULT_FEATURE_MIN_BODY_PX,
  },
  {
    key: "loadFadeSeconds",
    set: 1,
    param: "loadfade",
    asked: "2",
    askedValue: 2,
    read: bootFadeSeconds,
    defaultRead: BOOT_FADE_DEFAULT_SECONDS,
  },
  {
    key: "skyFadeInSeconds",
    set: 1,
    param: null,
    asked: "2",
    askedValue: 1,
    read: skyFadeInSecondsOf,
    defaultRead: DEFAULT_SKY_FADE_IN_SECONDS,
  },
  {
    key: "desktopPictures",
    set: true,
    param: "desktop",
    asked: "off",
    askedValue: false,
    read: (l) => desktopPicturesOf({}, l),
    defaultRead: false,
  },
  // No address parameter (T-296, owner decision): `param: null` means the address cannot reach the look, and the test checks that it cannot.
  ...(["figure", "label", "boundary", "ecliptic", "equator", "traced", "faded", "selected"] as const).map((name) => ({
    key: `skyLines.${name}`,
    set: "#123456",
    param: null,
    asked: "#abcdef",
    askedValue: "#123456",
    read: (l: LookInput) => skyColoursOf(l)[name],
    defaultRead: DEFAULT_SKY_COLOURS[name],
  })),
  {
    key: "labels.fontFamily",
    set: "Georgia, serif",
    param: null,
    asked: "x",
    askedValue: "Georgia, serif",
    read: (l) => labelStyleOf(l).fontFamily,
    defaultRead: "inherit",
  },
  {
    key: "labels.sizePx",
    set: 16,
    param: null,
    asked: "20",
    askedValue: 16,
    read: (l) => labelStyleOf(l).sizePx,
    defaultRead: 12,
  },
  {
    key: "time.zone",
    set: "Australia/Sydney",
    param: null,
    asked: "local",
    askedValue: "Australia/Sydney",
    read: (l) => timeLookOf(l).zone,
    defaultRead: "UTC",
  },
  {
    key: "time.precision",
    set: "day",
    param: null,
    asked: "minute",
    askedValue: "day",
    read: (l) => timeLookOf(l).precision,
    defaultRead: "second",
  },
  // The phone sheet's height cap (O-075 T-317): no address parameter; the same value the Developer drawer's "Sheet height" slider holds.
  {
    key: "sheetMaxPercent",
    set: 70,
    param: null,
    asked: "80",
    askedValue: 70,
    read: (l) => l.sheetMaxPercent ?? DEFAULT_PHONE_LAYOUT.sheetMaxPercent,
    defaultRead: 50,
  },
  // The viewer's own interface look (O-079 T-330, API-06): per viewer, no address parameter, the same table and the same checks as every look above.
  ...(["panel", "text", "muted", "accent", "border", "data"] as const).map((name) => ({
    key: `interface.${name}`,
    set: "#123456",
    param: null,
    asked: "#abcdef",
    askedValue: "#123456",
    read: (l: LookInput) => interfaceLookOf(l)[name],
    defaultRead: DEFAULT_INTERFACE_LOOK[name],
  })),
  {
    key: "interface.fontFamily",
    set: "Georgia, serif",
    param: null,
    asked: "x",
    askedValue: "Georgia, serif",
    read: (l) => interfaceLookOf(l).fontFamily,
    defaultRead: DEFAULT_INTERFACE_LOOK.fontFamily,
  },
  {
    key: "interface.textSizePx",
    set: 16,
    param: null,
    asked: "12",
    askedValue: 16,
    read: (l) => interfaceLookOf(l).textSizePx,
    defaultRead: 14,
  },
  {
    key: "interface.radiusPx",
    set: 8,
    param: null,
    asked: "4",
    askedValue: 8,
    read: (l) => interfaceLookOf(l).radiusPx,
    defaultRead: 12,
  },
  {
    key: "interface.motionMs",
    set: 100,
    param: null,
    asked: "0",
    askedValue: 100,
    read: (l) => interfaceLookOf(l).motionMs,
    defaultRead: 240,
  },
  {
    key: "pointMaxPx",
    set: 9,
    param: "pointmax",
    asked: "12",
    askedValue: 12,
    read: (l) => pointPxOf(l).pointMaxPx,
    defaultRead: 6,
  },
  {
    key: "pointMinPx",
    set: 2,
    param: "pointmin",
    asked: "0.5",
    askedValue: 0.5,
    read: (l) => pointPxOf(l).pointMinPx,
    defaultRead: 1,
  },
  {
    key: "pointBrightness",
    set: 1.5,
    param: "pointbrightness",
    asked: "0.25",
    askedValue: 0.25,
    read: (l) => pointBrightnessOf(l).pointBrightness,
    defaultRead: 1,
  },
  {
    key: "distanceShells.on",
    set: false,
    param: "shells",
    asked: "on",
    askedValue: true,
    read: (l) => aidLookOf(l, undefined).distanceShells.on,
    defaultRead: true,
  },
  {
    key: "distanceShells.opacity",
    set: 0.5,
    param: "shellsopacity",
    asked: "0.8",
    askedValue: 0.8,
    read: (l) => aidLookOf(l, undefined).distanceShells.opacity,
    defaultRead: 0.35,
  },
  {
    key: "boundarySpheres.on",
    set: false,
    param: "boundary",
    asked: "on",
    askedValue: true,
    read: (l) => aidLookOf(l, undefined).boundarySpheres.on,
    defaultRead: true,
  },
  {
    key: "boundarySpheres.opacity",
    set: 0.5,
    param: "boundaryopacity",
    asked: "0.8",
    askedValue: 0.8,
    read: (l) => aidLookOf(l, undefined).boundarySpheres.opacity,
    defaultRead: 0.25,
  },
  {
    key: "distanceReadout.on",
    set: false,
    param: "distances",
    asked: "on",
    askedValue: true,
    read: (l) => aidLookOf(l, undefined).distanceReadout.on,
    defaultRead: true,
  },
  {
    key: "floorGrid.on",
    set: false,
    param: "grid",
    asked: "on",
    askedValue: true,
    read: (l) => aidLookOf(l, undefined).floorGrid.on,
    defaultRead: true,
  },
  {
    key: "floorGrid.opacity",
    set: 0.5,
    param: "gridopacity",
    asked: "0.8",
    askedValue: 0.8,
    read: (l) => aidLookOf(l, undefined).floorGrid.opacity,
    defaultRead: 0.3,
  },
  {
    key: "floorGrid.spacing",
    set: 2,
    param: "gridspacing",
    asked: "0.5",
    askedValue: 0.5,
    read: (l) => aidLookOf(l, undefined).floorGrid.spacing,
    defaultRead: 1,
  },
];

describe("looks are public settings", () => {
  it("covers every look in the table", () => {
    expect(CASES.map((c) => c.key)).toEqual(LOOK_FIELDS.map(lookName));
    expect(CASES.map((c) => c.param)).toEqual(LOOK_FIELDS.map((f) => f.param));
  });

  it.each(CASES)("$key: default, then the scene's look, then the address over it", (c) => {
    expect(c.read(resolveLook(undefined, ""))).toBe(c.defaultRead);
    const field = LOOK_FIELDS.find((f) => lookName(f) === c.key)!;
    const set = lookWith({}, field, c.set);
    expect(c.read(resolveLook(set, ""))).toBe(c.set);
    // a look with no address parameter ignores the address: any parameter named like it, or like its key, leaves the set value alone
    const search =
      c.param === null ? `?${c.key}=${c.asked}&${c.key.split(".").pop()}=${c.asked}` : `?${c.param}=${c.asked}`;
    expect(c.read(resolveLook(set, search))).toBe(c.askedValue);
  });

  // O-112 T-511: the aid looks' bad values keep the scene's look and warn once; a switch's start sits between the look and the default.
  it.each([["?gridspacing=0.2"], ["?gridspacing=5"], ["?gridopacity=2"], ["?gridopacity="]] as const)(
    "%s keeps the scene's floor grid look and warns",
    (search) => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
      expect(resolveLook({ floorGrid: { spacing: 2, opacity: 0.5 } }, search).floorGrid).toEqual({
        spacing: 2,
        opacity: 0.5,
      });
      expect(warn).toHaveBeenCalledTimes(1);
      warn.mockRestore();
    },
  );
  it("starts an aid switch by the look, else setSwitches.on, else on", () => {
    const starts = { floorGrid: { on: false }, distanceShells: { on: false } };
    expect(aidLookOf({}, starts).floorGrid.on).toBe(false);
    expect(aidLookOf({ floorGrid: { on: true } }, starts).floorGrid.on).toBe(true);
    expect(aidLookOf({}, starts).boundarySpheres.on).toBe(true);
    expect(aidLookOf({ floorGrid: { spacing: 2 } }, undefined).floorGrid).toEqual({
      on: true,
      opacity: 0.3,
      spacing: 2,
    });
  });

  // O-109 T-501: the Sun glow's two newer looks, a word and a number, read from the address like `sunglow`; bad values keep the scene's look and warn once.
  it.each([
    ["?sunglowfalloff=distance", { sunGlow: { falloff: "fixed", minPx: 6 } }, { falloff: "distance", minPx: 6 }, 0],
    ["?sunglowfalloff=fixed", { sunGlow: { falloff: "distance" } }, { falloff: "fixed" }, 0],
    ["?sunglowmin=0", { sunGlow: { minPx: 6 } }, { minPx: 0 }, 0],
    ["?sunglowmin=400", { sunGlow: { minPx: 6 } }, { minPx: 400 }, 0],
    ["?sunglowmin=8&sunglowfalloff=distance", {}, { minPx: 8, falloff: "distance" }, 0],
    ["?sunglowfalloff=near", { sunGlow: { falloff: "distance" } }, { falloff: "distance" }, 1],
    ["?sunglowfalloff=", { sunGlow: { falloff: "distance" } }, { falloff: "distance" }, 1],
    ["?sunglowmin=401", { sunGlow: { minPx: 6 } }, { minPx: 6 }, 1],
    ["?sunglowmin=-1", { sunGlow: { minPx: 6 } }, { minPx: 6 }, 1],
    ["?sunglowmin=big", { sunGlow: { minPx: 6 } }, { minPx: 6 }, 1],
    ["?sunglowmin=", { sunGlow: { minPx: 6 } }, { minPx: 6 }, 1],
  ] as const)("%s over %j gives %j (%d warning)", (search, set, expected, warnings) => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    expect(resolveLook(set as LookInput, search).sunGlow).toMatchObject(expected);
    expect(warn).toHaveBeenCalledTimes(warnings);
    warn.mockRestore();
  });

  it("an unusable address value keeps the scene's look and warns", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    expect(resolveLook({ starBrightness: 1.4 }, "?stars=9").starBrightness).toBe(1.4);
    expect(warn).toHaveBeenCalledTimes(1);
    warn.mockRestore();
  });
});

describe("Scene.setLook", () => {
  it("reaches the definition as the scene's look and replaces the whole look", () => {
    const scene = new Scene().addBody(earth).setLook({ starBrightness: 1.4, markerSwapRadiusPx: 5 });
    expect(definitionOf(scene).look).toEqual({ starBrightness: 1.4, markerSwapRadiusPx: 5 });
    scene.setLook({ loadFadeSeconds: 1 });
    expect(definitionOf(scene).look).toEqual({ loadFadeSeconds: 1 });
    expect(definitionOf(new Scene().addBody(earth)).look).toBeUndefined();
  });

  it.each([
    ["an unknown look", { stars: 1 }],
    ["a number out of range", { starBrightness: 2.5 }],
    ["a negative size", { markerSwapRadiusPx: -1 }],
    ["not a number", { sunGlow: { scale: Number.NaN } }],
    ["an unknown glow look", { sunGlow: { size: 1 } }],
    ["glow that is not an object", { sunGlow: 3 }],
    ["a string for a number", { loadFadeSeconds: "1" }],
    ["a number for a switch", { milkyWay: 1 }],
    ["not an object", null],
  ])("%s throws bad-look", (_name, look) => {
    expect(() => new Scene().setLook(look as never)).toThrow(
      expect.objectContaining({ code: "bad-look", name: "SceneError" }),
    );
  });

  it("is frozen after a viewer takes the scene, like every mutator", async () => {
    const { markMounted } = await import("../src/api/sceneFreeze");
    const scene = new Scene().addBody(earth);
    markMounted(scene);
    expect(() => scene.setLook({})).toThrow(expect.objectContaining({ code: "scene-mounted" }));
  });
});
