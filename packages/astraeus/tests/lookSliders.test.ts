// @vitest-environment happy-dom
// O-106 T-491: the `lookSliders` part (TEST-01, TEST-03, API-04, API-05). One table of inputs (the default block, renamed entries, re-ranged entries, and the bad ones), then a live viewer on a made-up scene:
// a slider move changes `handle.look` at once, and a `setLook` from code moves the slider. The scene component is a stand-in; the part's own view and the viewer's look path are real.
import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../src/app/AstraeusScene", () => ({
  AstraeusScene: () => createElement("div", { "data-testid": "scene" }),
}));
vi.mock("../src/assets/sky", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../src/assets/sky")>()),
  loadStarCatalogue: vi.fn().mockResolvedValue(null),
}));

import { Scene, SceneError, earth, lookSliders, panel, sun } from "astraeus";
import { mount } from "../src/api/mount";
import { blockOf } from "../src/shelf/part";
import type { LookSlidersData } from "../src/shelf/lookSliders/factory";
import { pretendScreen } from "./domSetup";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = false;

type Row = readonly [
  string,
  Record<string, unknown>,
  readonly (readonly [string, string, number, number, number])[] | RegExp,
];
const POINT_DEFAULTS = [
  ["pointMaxPx", "Largest point", 0, 32, 0.25],
  ["pointMinPx", "Smallest point", 0, 32, 0.25],
  ["pointBrightness", "Point brightness", 0, 2, 0.05],
] as const;
const ROWS: readonly Row[] = [
  ["the default block", {}, POINT_DEFAULTS],
  [
    "renamed entries",
    {
      sliders: [
        { look: "pointMaxPx", label: "Big" },
        { look: "pointBrightness", label: "Glow" },
      ],
    },
    [
      ["pointMaxPx", "Big", 0, 32, 0.25],
      ["pointBrightness", "Glow", 0, 2, 0.05],
    ],
  ],
  [
    "re-ranged entries",
    {
      sliders: [
        { look: "pointMaxPx", low: 4, high: 16 },
        { look: "starBrightness", label: "Stars", high: 1 },
      ],
    },
    [
      ["pointMaxPx", "Largest point", 4, 16, 0.25],
      ["starBrightness", "Stars", 0, 1, 0.02],
    ],
  ],
  [
    "a look that is not a number",
    { sliders: [{ look: "milkyWay", label: "Sky" }] },
    /sliders\[0\]\.look must name a look/,
  ],
  ["a look that does not exist", { sliders: [{ look: "nope", label: "X" }] }, /sliders\[0\]\.look must name a look/],
  ["low above high", { sliders: [{ look: "pointMaxPx", low: 9, high: 3 }] }, /sliders\[0\]\.low must be below/],
  [
    "a range outside the look's own",
    { sliders: [{ look: "pointBrightness", high: 5 }] },
    /must lie within pointBrightness/,
  ],
  ["a look with no plain label", { sliders: [{ look: "starBrightness" }] }, /label is needed for starBrightness/],
  ["a blank label", { sliders: [{ look: "pointMaxPx", label: " " }] }, /label must be a non-empty string/],
  ["a look twice", { sliders: [{ look: "pointMaxPx" }, { look: "pointMaxPx" }] }, /names pointMaxPx twice/],
  [
    "the Sun's size and smallest size",
    {
      sliders: [
        { look: "sunGlow.sizePx", label: "Sun size" },
        { look: "sunGlow.minPx", label: "Smallest Sun" },
      ],
    },
    [
      ["sunGlow.sizePx", "Sun size", 0, 400, 4],
      ["sunGlow.minPx", "Smallest Sun", 0, 400, 4],
    ],
  ],
  [
    "the Sun's falloff, which is not a range",
    { sliders: [{ look: "sunGlow.falloff", label: "Far" }] },
    /sliders\[0\]\.look must name a look/,
  ],
  [
    "the aid opacity and grid spacing",
    {
      sliders: [
        { look: "distanceShells.opacity", label: "Rings" },
        { look: "floorGrid.spacing", label: "Grid" },
      ],
    },
    [
      ["distanceShells.opacity", "Rings", 0, 1, 0.01],
      ["floorGrid.spacing", "Grid", 0.25, 4, 0.25],
    ],
  ],
  ["no sliders", { sliders: [] }, /sliders must be a non-empty list/],
];

describe("lookSliders input", () => {
  it.each(ROWS)("%s", (_name, change, expected) => {
    const make = () => lookSliders({ id: "s", ...change } as never);
    if (expected instanceof RegExp) {
      let error: unknown;
      try {
        make();
      } catch (caught) {
        error = caught;
      }
      expect(error).toBeInstanceOf(SceneError);
      expect((error as SceneError).code).toBe("bad-part");
      expect((error as SceneError).message).toMatch(expected);
      return;
    }
    const { sliders } = blockOf(make()).data as LookSlidersData;
    expect(sliders.map((s) => [s.name, s.label, s.min, s.max, s.step])).toEqual(expected);
  });
});

describe("lookSliders in a viewer", () => {
  let host: HTMLElement;
  let stop: () => void;
  beforeEach(() => {
    pretendScreen({});
    host = document.createElement("div");
    document.body.append(host);
    stop = () => undefined;
  });
  afterEach(() => {
    stop();
    host.remove();
  });

  it("a slider move sets the look at once, and a setLook from code moves the slider", async () => {
    const sliders = lookSliders({ id: "s" });
    const shelf = panel({ id: "p", button: { label: "P" }, title: "P", blocks: [sliders] });
    const scene = new Scene().addBody(earth).addParts([shelf]);
    const mounted = mount(host, scene);
    stop = () => mounted.unmount();
    await mounted.ready;
    mounted.part(shelf).setOpen(true);
    await vi.waitFor(() => expect(host.querySelectorAll(".shelf-look-slider input").length).toBe(3));
    const input = (look: string) => host.querySelector<HTMLInputElement>(`[data-look="${look}"] input`)!;
    expect(input("pointMaxPx").value).toBe("6");
    // a move
    const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
    set.call(input("pointMaxPx"), "9.5");
    input("pointMaxPx").dispatchEvent(new Event("input", { bubbles: true }));
    expect(mounted.look!.pointMaxPx).toBe(9.5);
    await vi.waitFor(() => expect(host.querySelector('[data-look="pointMaxPx"] output')!.textContent).toBe("9.50 px"));
    // the other looks were kept
    expect(mounted.look!.pointMinPx).toBe(1);
    // code sets a look: the slider follows
    mounted.setLook({ pointBrightness: 1.5, pointMaxPx: 9.5 });
    await vi.waitFor(() => expect(input("pointBrightness").value).toBe("1.5"));
    expect(host.querySelector('[data-look="pointBrightness"] output')!.textContent).toBe("1.50");
  });
});

describe("lookSliders for the Sun's glow", () => {
  it("a Sun slider reads the glow and moving it sets sunGlow.minPx", async () => {
    pretendScreen({});
    const host = document.createElement("div");
    document.body.append(host);
    const sliders = lookSliders({ id: "s", sliders: [{ look: "sunGlow.minPx", label: "Smallest Sun" }] });
    const shelf = panel({ id: "p", button: { label: "P" }, title: "P", blocks: [sliders] });
    const mounted = mount(host, new Scene().addBody(sun).addParts([shelf]));
    try {
      await mounted.ready;
      mounted.part(shelf).setOpen(true);
      await vi.waitFor(() => expect(host.querySelectorAll(".shelf-look-slider input").length).toBe(1));
      const input = host.querySelector<HTMLInputElement>('[data-look="sunGlow.minPx"] input')!;
      expect(input.value).toBe("4");
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, "20");
      input.dispatchEvent(new Event("input", { bubbles: true }));
      expect(mounted.look!.sunGlow!.minPx).toBe(20);
      expect(mounted.look!.sunGlow!.falloff).toBe("fixed");
    } finally {
      mounted.unmount();
      host.remove();
    }
  });
});

describe("the Sun glow's floor and fade from the page address (O-109 T-501)", () => {
  it("with address on, ?sunglowmin= and ?sunglowfalloff= set the look a viewer shows", async () => {
    pretendScreen({});
    window.history.replaceState(null, "", "/?sunglowmin=8&sunglowfalloff=distance");
    const host = document.createElement("div");
    document.body.append(host);
    const mounted = mount(host, new Scene().addBody(sun), { address: true });
    try {
      await mounted.ready;
      expect(mounted.look!.sunGlow).toMatchObject({ falloff: "distance", minPx: 8 });
    } finally {
      mounted.unmount();
      host.remove();
      window.history.replaceState(null, "", "/");
    }
  });
});
