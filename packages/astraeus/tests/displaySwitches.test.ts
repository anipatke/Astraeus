// @vitest-environment happy-dom
// Display switches a story places (O-041 T-170), proved on made-up scenes and a made-up shell (ARCH-03): the Scene call and its refusals, each place, each starting state, the
// switch and the Developer drawer's own buttons staying in step, and the top bar and phone drawer showing them.
import { afterEach, describe, expect, it, vi } from "vitest";
import { Scene, SceneError, earth, moon } from "astraeus";
import {
  displaySwitchItems,
  labelsOn,
  orbitLinesOn,
  orbitStart,
  skyLineStart,
  type SwitchBindings,
} from "../src/app/displaySwitches";
import { aidLookOf } from "../src/app/look";
import { DEFAULT_SKY_LINES, type SkyLineSwitches } from "../src/app/skyFigures";
import { hiddenLabelsFrom, unnamedPointIds } from "../src/app/App";
import type { DisplaySwitchItem } from "../src/shell/DisplaySwitches";
import { $, byLabel, mountShell, press, pressKey, type Mounted } from "./domSetup";
import { definitionOf } from "../src/api/definitionOf";

const codeOf = (fn: () => unknown) => {
  try {
    fn();
  } catch (error) {
    return error instanceof SceneError ? error.code : String(error);
  }
  return "no error";
};
const noSkyLines: SwitchBindings["skyLines"] = {
  figures: false,
  boundaries: false,
  on: DEFAULT_SKY_LINES,
  set: () => undefined,
};
const base = () => new Scene().addBody(earth).addBody(moon, { orbit: true });

describe("Scene.setSwitches", () => {
  it("places nothing by default, so the definition carries no switches", () => {
    expect(definitionOf(base()).displaySwitches).toBeUndefined();
  });
  it.each(["top-bar", "panel", "developer"] as const)("accepts the place %s", (place) => {
    expect(definitionOf(base().setSwitches({ orbitLines: { place } })).displaySwitches).toEqual({
      orbitLines: { place },
    });
  });
  it.each([true, false])("keeps a starting state of %s", (on) => {
    expect(definitionOf(base().setSwitches({ milkyWay: { place: "panel", on } })).displaySwitches?.milkyWay).toEqual({
      place: "panel",
      on,
    });
  });
  it("lays later calls over earlier ones, switch by switch", () => {
    const placed = definitionOf(
      base()
        .setSwitches({ orbitLines: { place: "top-bar" }, labels: { place: "panel" } })
        .setSwitches({ labels: { place: "developer", on: false } }),
    ).displaySwitches;
    expect(placed).toEqual({ orbitLines: { place: "top-bar" }, labels: { place: "developer", on: false } });
  });
  it.each([
    ["a switch that does not exist", () => base().setSwitches({ stars: { place: "panel" } } as never)],
    ["a place that does not exist", () => base().setSwitches({ labels: { place: "sidebar" } } as never)],
    ["no place", () => base().setSwitches({ labels: {} } as never)],
    ["a switch that is not an object", () => base().setSwitches({ labels: "top-bar" } as never)],
    [
      "a starting state that is not true or false",
      () => base().setSwitches({ labels: { place: "panel", on: "yes" } } as never),
    ],
    ["no object at all", () => base().setSwitches(undefined as never)],
  ])("refuses %s with bad-switch", (_name, call) => {
    expect(codeOf(call)).toBe("bad-switch");
  });
  it("names the offending switch in the message", () => {
    expect(() => base().setSwitches({ labels: { place: "sidebar" } } as never)).toThrow(
      /labels\.place must be one of top-bar, panel, developer/,
    );
  });
});

describe("switches and the Developer drawer share one state", () => {
  const make = (
    over: {
      orbit?: { baseOn: boolean; arcOn: boolean };
      moons?: boolean;
      sky?: boolean;
      hidden?: string[];
      unnamed?: string[];
      anchors?: boolean;
    } = {},
  ) => {
    const state = {
      orbit: over.orbit ?? { baseOn: true, arcOn: true },
      moons: over.moons ?? true,
      sky: over.sky ?? true,
      hidden: new Set(over.hidden ?? []),
      anchors: over.anchors ?? false,
    };
    const bindings = (): SwitchBindings => ({
      settings: { orbitLines: { place: "top-bar" }, labels: { place: "panel" }, milkyWay: { place: "developer" } },
      skyLines: noSkyLines,
      orbit: {
        present: true,
        look: state.orbit,
        set: (change) => {
          state.orbit = { ...state.orbit, ...change };
        },
      },
      moons: {
        present: true,
        look: { orbitsOn: state.moons },
        set: (change) => {
          state.moons = change.orbitsOn ?? state.moons;
        },
      },
      sky: {
        present: true,
        on: state.sky,
        set: (on) => {
          state.sky = on;
        },
      },
      labels: {
        objectIds: ["earth", "moon", ...(over.unnamed ?? [])],
        unnamed: over.unnamed ?? [],
        hidden: state.hidden,
        setHidden: (hidden) => {
          state.hidden = new Set(hidden);
        },
        anchorsPresent: true,
        anchors: state.anchors,
        setAnchors: (on) => {
          state.anchors = on;
        },
      },
    });
    return { state, items: () => displaySwitchItems(bindings()) };
  };
  const item = (items: readonly DisplaySwitchItem[], id: string) => items.find((candidate) => candidate.id === id)!;

  it("shows only the top-bar and panel switches, in a fixed order", () => {
    expect(
      make()
        .items()
        .map(({ id, place }) => [id, place]),
    ).toEqual([
      ["orbitLines", "top-bar"],
      ["labels", "panel"],
    ]);
  });
  it("turns the orbit ring, trailing arc and moon orbits off and on together", () => {
    const { state, items } = make();
    item(items(), "orbitLines").onToggle();
    expect(state.orbit).toEqual({ baseOn: false, arcOn: false });
    expect(state.moons).toBe(false);
    expect(item(items(), "orbitLines").on).toBe(false);
    item(items(), "orbitLines").onToggle();
    expect(state.orbit).toEqual({ baseOn: true, arcOn: true });
    expect(state.moons).toBe(true);
  });
  it("follows a Developer button: one orbit layer still on keeps the switch on, all off turns it off", () => {
    expect(item(make({ orbit: { baseOn: false, arcOn: true }, moons: false }).items(), "orbitLines").on).toBe(true);
    expect(item(make({ orbit: { baseOn: false, arcOn: false }, moons: false }).items(), "orbitLines").on).toBe(false);
    expect(orbitLinesOn({ baseOn: false, arcOn: false }, true)).toBe(true);
  });
  it("turns every label and the anchor labels off and on, and follows the Developer buttons", () => {
    const { state, items } = make();
    item(items(), "labels").onToggle();
    expect([...state.hidden].sort()).toEqual(["earth", "moon"]);
    expect(state.anchors).toBe(false);
    expect(item(items(), "labels").on).toBe(false);
    item(items(), "labels").onToggle();
    expect(state.hidden.size).toBe(0);
    expect(state.anchors).toBe(true);
    expect(labelsOn(["earth", "moon"], new Set(["earth", "moon"]), true)).toBe(true);
    expect(item(make({ hidden: ["earth"] }).items(), "labels").on).toBe(true);
  });
  it("names no selectable point that asked for no name, and still turns one named by hand off (O-114)", () => {
    const { state, items } = make({ hidden: ["earth", "moon", "star"], unnamed: ["star"] });
    expect(item(items(), "labels").on).toBe(false);
    item(items(), "labels").onToggle();
    expect([...state.hidden]).toEqual(["star"]);
    expect(item(items(), "labels").on).toBe(true);
    state.hidden = new Set(); // the star named by `?labels=star:on` or the Developer drawer
    item(items(), "labels").onToggle();
    expect([...state.hidden].sort()).toEqual(["earth", "moon", "star"]);
  });
  it("looks through the names once for each hidden set, however often it is asked (O-114)", () => {
    const ids = ["a", "b"];
    const hidden = new Set(ids);
    const asked = vi.spyOn(hidden, "has");
    for (let i = 0; i < 5; i++) expect(labelsOn(ids, hidden, null)).toBe(false);
    expect(asked).toHaveBeenCalledTimes(2);
    expect(labelsOn(["a", "b", "c"], hidden, null)).toBe(true);
    expect(labelsOn(ids, new Set(["a"]), null)).toBe(true);
  });
  it("counts as unnamed only a fixed-point set's member with showLabel false: a body or group that starts off still switches on (O-114)", () => {
    const objects = [
      { id: "body", showLabel: false },
      { id: "set", showLabel: false },
      { id: "star", memberOf: "set", showLabel: false },
      { id: "named-star", memberOf: "set", showLabel: true },
    ] as unknown as Parameters<typeof unnamedPointIds>[0];
    expect(unnamedPointIds(objects)).toEqual(["star"]);
  });
  it("leaves out a switch the scene has nothing for", () => {
    const bindings = make().items;
    const none = displaySwitchItems({
      settings: { orbitLines: { place: "top-bar" }, milkyWay: { place: "panel" } },
      orbit: { present: false, look: { baseOn: true, arcOn: true }, set: () => undefined },
      moons: { present: false, look: { orbitsOn: true }, set: () => undefined },
      sky: { present: false, on: true, set: () => undefined },
      skyLines: noSkyLines,
      labels: {
        objectIds: [],
        unnamed: [],
        hidden: new Set(),
        setHidden: () => undefined,
        anchorsPresent: false,
        anchors: false,
        setAnchors: () => undefined,
      },
    });
    expect(bindings().length).toBe(2);
    expect(none).toEqual([]);
  });
  it("starts orbit lines off only when asked, and hides labels at the start through the same address rule", () => {
    expect(orbitStart({ place: "panel", on: false })?.look).toEqual({ baseOn: false, arcOn: false });
    expect(orbitStart({ place: "panel", on: true })).toBeUndefined();
    expect(orbitStart(undefined)).toBeUndefined();
    const objects = [
      { id: "earth", showLabel: false },
      { id: "moon", showLabel: false },
    ];
    expect([...hiddenLabelsFrom("", objects)].sort()).toEqual(["earth", "moon"]);
    expect([...hiddenLabelsFrom("?labels=moon:on", objects)]).toEqual(["earth"]);
  });
});

describe("the top bar and the switch panel", () => {
  let m: Mounted;
  afterEach(() => {
    m.unmount();
  });
  const calls: string[] = [];
  const items = (): DisplaySwitchItem[] => [
    {
      id: "orbitLines",
      label: "Orbit lines",
      place: "top-bar",
      on: true,
      onToggle: () => {
        calls.push("orbitLines");
      },
    },
    {
      id: "labels",
      label: "Labels",
      place: "panel",
      on: false,
      onToggle: () => {
        calls.push("labels");
      },
    },
    {
      id: "milkyWay",
      label: "Milky Way",
      place: "panel",
      on: true,
      onToggle: () => {
        calls.push("milkyWay");
      },
    },
  ];

  it("draws nothing extra when no switch is placed", () => {
    m = mountShell();
    expect(m.container.querySelector(".display-switches")).toBeNull();
    expect(m.container.querySelector("[data-display-switch]")).toBeNull();
  });
  it("draws a top-bar switch as a pressed button with its name, and flips it when pressed", () => {
    calls.length = 0;
    m = mountShell({ displaySwitches: items() });
    const button = byLabel(m.container, "Orbit lines");
    expect(button.tagName).toBe("BUTTON");
    expect(button.getAttribute("aria-pressed")).toBe("true");
    press(button);
    expect(calls).toEqual(["orbitLines"]);
    expect(byLabel(m.container, "Orbit lines").getAttribute("aria-pressed")).toBe("false");
  });
  it("keeps panel switches in one panel opened from a Display button, with their pressed states", () => {
    calls.length = 0;
    m = mountShell({ displaySwitches: items() });
    const toggle = byLabel(m.container, "Switch panel");
    const panel = $(m.container, ".switch-panel");
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(panel.hasAttribute("hidden")).toBe(true);
    press(toggle);
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(panel.hasAttribute("hidden")).toBe(false);
    const rows = [...panel.querySelectorAll("button")];
    expect(rows.map((row) => [row.textContent, row.getAttribute("aria-pressed")])).toEqual([
      ["Labels", "false"],
      ["Milky Way", "true"],
    ]);
    press(rows[0]!);
    expect(calls).toEqual(["labels"]);
    expect($(m.container, ".switch-panel button").getAttribute("aria-pressed")).toBe("true");
    pressKey(document, "Escape");
    expect($(m.container, ".switch-panel").hasAttribute("hidden")).toBe(true);
  });
  it("shows a panel switch nowhere in the bar itself, and a bar switch nowhere in the panel", () => {
    m = mountShell({ displaySwitches: items() });
    expect($(m.container, ".switch-panel").querySelector('[data-display-switch="orbitLines"]')).toBeNull();
    expect(m.container.querySelectorAll('.top-bar [data-display-switch="labels"]').length).toBe(1);
    expect(m.container.querySelectorAll(".top-bar > .display-switches > .display-switch").length).toBe(1);
  });
  it("puts the same controls in the phone drawer, closing the drawer after a bar switch", () => {
    m = mountShell({ phone: true, displaySwitches: items() });
    const drawer = $(m.container, ".controls-drawer");
    press($(m.container, "button.bar-menu-button"));
    expect(drawer.getAttribute("data-open")).toBe("true");
    expect(drawer.querySelector('[aria-label="Orbit lines"]')).not.toBeNull();
    expect(drawer.querySelector(".switch-panel")).not.toBeNull();
    press(byLabel(drawer, "Orbit lines"));
    expect(drawer.getAttribute("data-open")).toBe("false");
  });
});

describe("the four sky-line switches (O-065 T-295)", () => {
  const sky = (figures: boolean, boundaries: boolean, on: SkyLineSwitches = { ...DEFAULT_SKY_LINES }) => {
    const state = { on };
    const bindings = (): SwitchBindings => ({
      settings: {
        skyFigures: { place: "top-bar" },
        skyBoundaries: { place: "panel" },
        ecliptic: { place: "panel" },
        celestialEquator: { place: "top-bar" },
      },
      orbit: { present: false, look: { baseOn: true, arcOn: true }, set: () => undefined },
      moons: { present: false, look: { orbitsOn: true }, set: () => undefined },
      sky: { present: false, on: true, set: () => undefined },
      skyLines: {
        figures,
        boundaries,
        on: state.on,
        set: (key, value) => {
          state.on = { ...state.on, [key]: value };
        },
      },
      labels: {
        objectIds: [],
        unnamed: [],
        hidden: new Set(),
        setHidden: () => undefined,
        anchorsPresent: false,
        anchors: false,
        setAnchors: () => undefined,
      },
    });
    return { state, items: () => displaySwitchItems(bindings()) };
  };
  it("offers figures and outlines only when the scene has that kind, and the two circles always, in a fixed order", () => {
    expect(
      sky(true, true)
        .items()
        .map(({ id }) => id),
    ).toEqual(["skyFigures", "skyBoundaries", "ecliptic", "celestialEquator"]);
    expect(
      sky(true, false)
        .items()
        .map(({ id }) => id),
    ).toEqual(["skyFigures", "ecliptic", "celestialEquator"]);
    expect(
      sky(false, false)
        .items()
        .map(({ id }) => id),
    ).toEqual(["ecliptic", "celestialEquator"]);
  });
  it("starts with the figures on and the other three off, and each toggles its own state", () => {
    const { state, items } = sky(true, true);
    expect(items().map(({ id, on }) => [id, on])).toEqual([
      ["skyFigures", true],
      ["skyBoundaries", false],
      ["ecliptic", false],
      ["celestialEquator", false],
    ]);
    items()
      .find(({ id }) => id === "ecliptic")!
      .onToggle();
    items()
      .find(({ id }) => id === "skyFigures")!
      .onToggle();
    expect(state.on).toEqual({ figures: false, boundaries: false, ecliptic: true, celestialEquator: false });
  });
  it("takes a story's starting state over the defaults, switch by switch", () => {
    expect(skyLineStart(undefined, DEFAULT_SKY_LINES)).toEqual(DEFAULT_SKY_LINES);
    expect(
      skyLineStart(
        { skyFigures: { place: "panel", on: false }, ecliptic: { place: "panel", on: true } },
        DEFAULT_SKY_LINES,
      ),
    ).toEqual({ figures: false, boundaries: false, ecliptic: true, celestialEquator: false });
  });
  it("is placed through setSwitches like the others and refuses a name it does not know", () => {
    expect(
      definitionOf(
        base().setSwitches({ ecliptic: { place: "panel", on: true }, celestialEquator: { place: "developer" } }),
      ).displaySwitches,
    ).toEqual({ ecliptic: { place: "panel", on: true }, celestialEquator: { place: "developer" } });
    expect(codeOf(() => base().setSwitches({ skyOutlines: { place: "panel" } } as never))).toBe("bad-switch");
  });
});

// O-112 T-511: the scale-aid switch (the boundary spheres' only since T-519). The rule is tested directly: the switch shows only when an aid of its kind is present.
describe("aid switches", () => {
  const bindings = (present: boolean, on = true) => {
    const writes: [string, boolean][] = [];
    const quiet = { present: false, look: { orbitsOn: true, baseOn: true, arcOn: true }, set: () => undefined };
    const full = aidLookOf({}, undefined);
    const result: SwitchBindings = {
      settings: { boundarySpheres: { place: "panel" } },
      skyLines: noSkyLines,
      orbit: quiet,
      moons: quiet,
      sky: { present: false, on: false, set: () => undefined },
      aids: {
        present: new Set(present ? (["boundarySpheres"] as const) : []),
        look: { boundarySpheres: { ...full.boundarySpheres, on } },
        set: (id, value) => void writes.push([id, value]),
      },
      labels: {
        objectIds: [],
        unnamed: [],
        hidden: new Set(),
        setHidden: () => undefined,
        anchorsPresent: false,
        anchors: false,
        setAnchors: () => undefined,
      },
    };
    return { result, writes };
  };
  it("shows nowhere while the scene has no boundary sphere", () => {
    expect(displaySwitchItems(bindings(false).result)).toEqual([]);
  });
  it("shows with its label, on by default, and a press sets the opposite", () => {
    const { result, writes } = bindings(true);
    const items = displaySwitchItems(result);
    expect(items.map((item) => [item.id, item.label, item.on])).toEqual([
      ["boundarySpheres", "Boundary spheres", true],
    ]);
    items[0]!.onToggle();
    expect(writes).toEqual([["boundarySpheres", false]]);
  });
  it("a start with on: false reads off", () => {
    expect(displaySwitchItems(bindings(true, false).result).map((item) => [item.id, item.on])).toEqual([
      ["boundarySpheres", false],
    ]);
  });
  it("setSwitches accepts the id with place, label and on: false", () => {
    const scene = base().setSwitches({ boundarySpheres: { place: "developer", label: "Spheres", on: false } });
    expect(definitionOf(scene).displaySwitches).toMatchObject({ boundarySpheres: { on: false, label: "Spheres" } });
  });
});
