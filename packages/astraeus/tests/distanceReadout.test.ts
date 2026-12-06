// @vitest-environment happy-dom
// O-112 T-516: the distance readout (scale-aids note, "distanceReadout"): input checks at the call and at build, the text table, the cell written only when the text changes (at most every 100 ms),
// the tile shown only while its switch is on, one tile per view, and the tile and its scene half sharing one id.
import { PerspectiveCamera } from "three";
import { act } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { distanceReadout, earth, KM_PER_PC, readoutTile, Scene, SceneError } from "../src/api";
import { definitionOf } from "../src/api/definitionOf";
import type { AidFrame, SceneAidPart } from "../src/app/aidContract";
import { FloatingOrigin } from "../src/app/floatingOrigin";
import { makeCell, type ShelfSwitches } from "../src/app/shelfContract";
import type { BodyId } from "../src/core/body";
import { readableScale, trueScale, type ScalePolicy } from "../src/presentation/scalePolicy";
import { distanceReadoutView, distanceText, WRITE_MS } from "../src/shelf/distanceReadout/View";
import { $, mountShell, type Mounted } from "./domSetup";

const made = [{ name: "made-up", provides: ["earth"] }] as const;
const aidOf = (part: unknown): SceneAidPart => (part as { aid: SceneAidPart }).aid;
const tile = (input: Record<string, unknown> = {}) =>
  distanceReadout({ id: "far", targets: [{ id: "earth", label: "Earth" }], ...input } as never);

const message = (call: () => unknown): string => {
  try {
    call();
  } catch (error) {
    expect(error).toBeInstanceOf(SceneError);
    return `${(error as SceneError).code}: ${(error as SceneError).message}`;
  }
  return "accepted";
};

describe("distanceReadout refuses bad input at the call (bad-part)", () => {
  const one = { id: "earth", label: "Earth" };
  const rows: readonly (readonly [string, () => unknown, string])[] = [
    ["not an object", () => distanceReadout(null as never), "give an { id, targets } object"],
    ["blank id", () => tile({ id: " " }), "id must be"],
    ["blank label", () => tile({ label: "" }), "label"],
    ["no targets", () => tile({ targets: [] }), "targets must be a non-empty list"],
    ["targets not a list", () => tile({ targets: "earth" }), "targets must be a non-empty list"],
    ["four targets", () => tile({ targets: [one, one, one, one] }), "at most 3"],
    ["blank target id", () => tile({ targets: [{ id: "", label: "x" }] }), "targets[0].id"],
    ["blank target label", () => tile({ targets: [{ id: "earth", label: "" }] }), "targets[0].label"],
    ["unknown units", () => tile({ units: "km" }), 'units must be "pc-ly", "pc" or "ly"'],
  ];
  it.each(rows)("%s", (_name, run, expected) => {
    const result = message(run);
    expect(result).toMatch(/^bad-part: /);
    expect(result).toContain(expected);
  });

  it("accepts three targets and each units", () => {
    for (const units of ["pc-ly", "pc", "ly"])
      expect(message(() => tile({ units, targets: [one, one, one] }))).toBe("accepted");
  });
});

describe("distanceReadout in a scene", () => {
  const scene = (...parts: unknown[]) => new Scene().addBody(earth).addParts(parts as never);

  it("refuses at build a target the scene does not hold (bad-part), and builds one it holds", async () => {
    const bad = tile({ targets: [{ id: "nowhere", label: "Nowhere" }] });
    await expect(definitionOf(scene(bad), [...made]).prepare!()).rejects.toMatchObject({ code: "bad-part" });
    await expect(definitionOf(scene(tile()), [...made]).prepare!()).resolves.toBeUndefined();
  });

  it("is one tile that is also an aid of the same id, on the distanceReadout switch", () => {
    const definition = definitionOf(scene(tile()), [...made]);
    expect(definition.parts!.map(({ kind, id }) => [kind, id])).toEqual([["readoutTile", "far"]]);
    expect(definition.parts![0]).toMatchObject({ switch: "distanceReadout" });
    expect(definition.aids!.makers).toEqual([]);
    expect(aidOf(tile())).toMatchObject({ id: "far", switch: "distanceReadout", refs: ["earth"] });
  });

  it("a second tile in the same view is still refused; a repeated id is duplicate-id", () => {
    expect(
      message(() => definitionOf(scene(tile(), readoutTile({ id: "b", label: "B", value: "1" })), [...made])),
    ).toMatch(/^bad-part: addParts: the readoutTiles "far" and "b" would show in the same view/);
    expect(message(() => scene(tile(), tile()))).toMatch(/^duplicate-id: /);
  });
});

describe("the readout text", () => {
  const pc = (n: number) => n * KM_PER_PC;
  const rows: readonly (readonly [string, number, "pc-ly" | "pc" | "ly", string])[] = [
    ["both units", pc(27), "pc-ly", "27 pc · 88 ly"],
    ["one decimal from 1 pc", pc(1.5), "pc-ly", "1.5 pc · 4.9 ly"],
    ["two decimals under 1 pc", pc(0.25), "pc-ly", "0.25 pc · 0.82 ly"],
    ["thousands grouped", pc(1234.4), "pc-ly", "1,234 pc · 4,026 ly"],
    ["pc only", pc(27), "pc", "27 pc"],
    ["ly only", pc(27), "ly", "88 ly"],
    ["au under 0.01 pc", 149_597_870.7 * 1000, "pc-ly", "1,000 au"],
    ["au under 0.01 pc, pc units", 149_597_870.7 * 5, "pc", "5 au"],
    ["au just under the line", pc(0.0099), "ly", "2,042 au"],
    ["0.01 pc is not au", pc(0.01), "pc-ly", "0.01 pc · 0.03 ly"],
    ["not a number", Number.NaN, "pc-ly", "—"],
    ["infinite", Number.POSITIVE_INFINITY, "pc", "—"],
  ];
  it.each(rows)("%s", (_name, km, units, text) => expect(distanceText(km, units)).toBe(text));
});

describe("the scene half writes the tile's cell", () => {
  const at = (x: number, y = 0, z = 0): [number, number, number] => [x, y, z];
  const setup = (
    targets = [
      { id: "earth", label: "the core" },
      { id: "moon", label: "Moon" },
    ],
  ) => {
    const cell = makeCell({ value: "—", facts: [] });
    let writes = 0;
    cell.subscribe(() => (writes += 1));
    let clock = 0;
    const camera = new PerspectiveCamera();
    const positions: Record<string, [number, number, number]> = { earth: at(0), moon: at(0, 0, 0) };
    const base = {
      timeUtcMs: 0,
      origin: new FloatingOrigin(),
      camera,
      policy: trueScale,
      centre: "earth" as BodyId,
      fixedSet: () => undefined,
      look: undefined,
      widthPx: 1,
      heightPx: 1,
      up: at(0, 1, 0),
    };
    const frame = (over: Partial<AidFrame> = {}): AidFrame => ({
      ...base,
      absoluteOf: (id) => positions[id]!,
      cell: () => cell,
      ...over,
    });
    const view = distanceReadoutView({ tile: "far", targets, units: "pc-ly" }, () => clock);
    return { cell, writes: () => writes, view, frame, positions, camera, advance: (ms: number) => (clock += ms), base };
  };
  // Render x units: trueScale is 1/6371.0084 units per km, so a distance of `pc` parsecs is KM_PER_PC / that much in x.
  const unitsFor = (pc: number) => pc * KM_PER_PC * trueScale.linearUnitsPerKm!;

  it("writes the first target as the value and the others as facts", () => {
    const s = setup();
    s.positions.earth = at(unitsFor(27));
    s.positions.moon = at(unitsFor(0.005));
    s.view.frame(s.frame());
    expect(s.cell.get()).toMatchObject({
      value: "27 pc · 88 ly from the core",
      facts: [{ label: "Moon", value: "1,031 au" }],
    });
  });

  it("measures from the camera, floating origin included", () => {
    const s = setup([{ id: "earth", label: "the core" }]);
    s.positions.earth = at(unitsFor(10));
    s.camera.position.set(unitsFor(4), 0, 0);
    s.base.origin.set(at(unitsFor(1)));
    s.view.frame(s.frame());
    expect((s.cell.get() as { value: string }).value).toBe("5 pc · 16 ly from the core");
  });

  it("writes only when the text changes, and at most every 100 ms", () => {
    const s = setup([{ id: "earth", label: "the core" }]);
    s.positions.earth = at(unitsFor(27));
    s.view.frame(s.frame());
    expect(s.writes()).toBe(1);
    s.advance(WRITE_MS);
    s.view.frame(s.frame()); // same text
    s.advance(WRITE_MS);
    s.positions.earth = at(unitsFor(27.001)); // same rounded text
    s.view.frame(s.frame());
    expect(s.writes()).toBe(1);
    s.advance(WRITE_MS);
    s.positions.earth = at(unitsFor(30));
    s.view.frame(s.frame());
    expect(s.writes()).toBe(2);
    s.positions.earth = at(unitsFor(40)); // inside the window: not even measured
    s.advance(WRITE_MS - 1);
    s.view.frame(s.frame());
    expect(s.writes()).toBe(2);
    s.advance(1);
    s.view.frame(s.frame());
    expect(s.writes()).toBe(3);
  });

  const bent: ScalePolicy = { ...trueScale, linearUnitsPerKm: undefined };
  it("says — under a scale that is not linear, and for an object that cannot be placed", () => {
    const s = setup();
    s.view.frame(s.frame({ policy: bent }));
    expect(s.cell.get()).toMatchObject({ value: "—", facts: [{ label: "Moon", value: "—" }] });
    const t = setup();
    t.view.frame(
      t.frame({
        absoluteOf: () => {
          throw new Error("not placed");
        },
      }),
    );
    expect((t.cell.get() as { value: string }).value).toBe("—");
    expect(readableScale.linearUnitsPerKm).toBeGreaterThan(0);
  });

  it("is quiet without a cell, and draws nothing", () => {
    const s = setup();
    expect(s.view.frame(s.frame({ cell: undefined }))).toBe(false);
    expect(s.view.group.children).toHaveLength(0);
    expect(s.view.group.name).toBe("aid-distance-readout");
  });
});

describe("the tile shows only while its switch is on", () => {
  let m: Mounted;
  afterEach(() => m.unmount());
  const part = definitionOf(new Scene().addBody(earth).addParts([tile()]), [...made]).parts![0]!;
  const switchesOf = (start: boolean) => {
    let on: Readonly<Record<string, boolean>> = { distanceReadout: start };
    const listeners = new Set<() => void>();
    const switches: ShelfSwitches = {
      read: () => on,
      labelOf: (id) => id,
      set: (id, value) => {
        on = { ...on, [id]: value };
        for (const listener of [...listeners]) listener();
      },
      subscribe: (listener) => (listeners.add(listener), () => listeners.delete(listener)),
    };
    return switches;
  };
  const area = () => m.container.querySelector<HTMLElement>('[data-area="tile"]');

  it("hidden while off, shown when turned on, hidden again when turned off", () => {
    const switches = switchesOf(false);
    m = mountShell({ shelfParts: [part], shelfRuntime: { element: () => undefined, switches } });
    expect(area()).toBeNull();
    act(() => switches.set("distanceReadout", true));
    expect($(area()!, "[data-shelf-tile-value]").textContent).toBe("—");
    act(() => switches.set("distanceReadout", false));
    expect(area()).toBeNull();
  });

  it("shown when the runtime has no switches (a bare shell)", () => {
    m = mountShell({ shelfParts: [part] });
    expect(area()).not.toBeNull();
  });
});
