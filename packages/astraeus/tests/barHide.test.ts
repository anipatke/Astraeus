// @vitest-environment happy-dom
// O-113 T-527 (TEST-01, API-02): `bar: { hide }` leaves the Info button and the "Select object" list out of the bar and the phone Menu, through `mount` and `<AstraeusScene>`
// (one table over [], each name, both, and an unknown name, at 375 and 1280 px layouts); the bar's parts (and so its fit-rule ghosts) are not made for a hidden item.
// Also `formatDistance` against what a boundarySphere shows, and `KM_PER_LY` pinned. The scene component is a stand-in.
import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../src/app/AstraeusScene", () => ({ AstraeusScene: () => createElement("div", { "data-testid": "scene" }) }));
vi.mock("../src/assets/sky", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../src/assets/sky")>()),
  loadStarCatalogue: vi.fn().mockResolvedValue(null),
}));

import { BAR_HIDEABLE, KM_PER_LY, KM_PER_PC, Scene, SceneError, earth, formatDistance, moon } from "astraeus";
import { mount } from "../src/api/mount";
import { AstraeusScene as ReactScene } from "../src/api/AstraeusScene";
import { boundarySphere, sun, type FixedPointsInput } from "astraeus";
import { definitionOf } from "../src/api/definitionOf";
import { objectControlParts } from "../src/shell/ObjectControls";
import { syntheticDefinition } from "./synthetic/syntheticDefinition";
import { pretendScreen } from "./domSetup";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = false;

const T0 = Date.parse("2026-03-01T00:00:00Z");
const scene = () => new Scene().setTime(T0).addBody(earth).addBody(moon, { orbit: true });

let host: HTMLElement;
let stop: () => void;
beforeEach(() => {
  window.localStorage.clear();
  host = document.createElement("div");
  document.body.append(host);
  stop = () => undefined;
});
afterEach(() => {
  stop();
  host.remove();
});

type Path = "mount" | "AstraeusScene";
async function open(path: Path, bar: unknown): Promise<void> {
  const options = { bar } as never;
  if (path === "mount") {
    const mounted = mount(host, scene(), options);
    stop = () => mounted.unmount();
    await mounted.ready;
  } else {
    const root = createRoot(host);
    stop = () => flushSync(() => root.unmount());
    await new Promise<void>((resolve, reject) =>
      flushSync(() =>
        root.render(
          createElement(ReactScene, {
            scene: scene(),
            onReady: () => resolve(),
            onError: reject,
            ...(options as object),
          }),
        ),
      ),
    );
  }
  await vi.waitFor(() => expect(host.querySelector(".astraeus-shell")).not.toBeNull());
}

const rows: readonly (readonly [string, readonly string[], boolean, boolean])[] = [
  ["no bar option", [], true, true],
  ["an empty list", [], true, true],
  ["info", ["info"], true, false],
  ["picker", ["picker"], false, true],
  ["both", ["info", "picker"], false, false],
];
const layouts = [
  ["375x667 phone", true],
  ["1280x720 wide", false],
] as const;

describe.each(["mount", "AstraeusScene"] as const)("bar.hide through %s", (path) => {
  describe.each(layouts)("at %s", (_name, phone) => {
    it.each(rows)("%s: picker shown %s, info shown %s", async (name, hide, picker, info) => {
      pretendScreen({ phone });
      await open(path, name === "no bar option" ? undefined : { hide });
      expect(host.querySelector("select.object-picker") !== null).toBe(picker);
      expect(host.querySelector(".object-info-toggle") !== null).toBe(info);
      // The other controls stay: the camera buttons are still drawn.
      expect(host.querySelector("[data-camera-preset]")).not.toBeNull();
    });
  });

  it("refuses an unknown name with bad-look, naming it and the known names, and draws nothing", async () => {
    pretendScreen({ phone: false });
    const refused = await open(path, { hide: ["info", "scale"] }).then(
      () => undefined,
      (error: unknown) => error,
    );
    expect(refused).toBeInstanceOf(SceneError);
    expect((refused as SceneError).code).toBe("bad-look");
    const message = (refused as SceneError).message;
    expect(message).toContain('"scale"');
    for (const known of BAR_HIDEABLE) expect(message).toContain(known);
    expect(host.querySelector(".astraeus-shell")).toBeNull();
  });
});

describe("the bar's parts for a hidden item", () => {
  const input = (hidden?: readonly ("picker" | "info")[]) => {
    const experience = syntheticDefinition.experience;
    return {
      experience,
      timeUtcMs: syntheticDefinition.clock.startUtcMs,
      selectedObjectId: experience.objects[0]!.id,
      activePresetId: null,
      onSelectObject: () => undefined,
      onCameraPreset: () => undefined,
      infoOpen: false,
      onToggleInfo: () => undefined,
      infoPanelId: "info",
      hidden,
    };
  };
  it.each([
    [undefined, true, true],
    [[], true, true],
    [["info"], true, false],
    [["picker"], false, true],
    [["info", "picker"], false, false],
  ] as const)("hidden %j: picker part %s, info part %s (ghosts go with the parts)", (hidden, picker, info) => {
    const parts = objectControlParts(input(hidden));
    expect(parts.some((part) => part.id === "picker")).toBe(picker);
    expect(parts.some((part) => part.id === "info")).toBe(info);
    expect(parts.some((part) => part.group === "camera")).toBe(true);
  });
});

describe("formatDistance and KM_PER_LY", () => {
  it("pins the light-year", () => {
    expect(KM_PER_LY).toBe(299_792.458 * 86_400 * 365.25);
    expect(KM_PER_LY).toBeCloseTo(9.4607304725808e12, -2);
  });
  it.each([2.54 * KM_PER_LY, 33 * KM_PER_LY, 3 * KM_PER_PC])(
    "equals the text a boundarySphere shows for radius %s km",
    (radiusKm) => {
      const stars = {
        id: "stars",
        label: "Stars",
        plane: "EQJ",
        positionsKm: [2e6, 0, 0, 0, 4e6, 0],
        colors: [1, 1, 1, 1, 1, 1],
        sizesPx: [2, 3],
        provenance: { sourceType: "illustrative", sources: ["Made up"], accuracy: "None.", notes: "Made up." },
      } as FixedPointsInput;
      for (const units of ["ly", "pc"] as const) {
        const part = boundarySphere({ id: "edge", set: "stars", radiusKm, units, label: "L" });
        const labels = definitionOf(
          new Scene()
            .addBody(sun)
            .addFixedPoints(stars)
            .addParts([part] as never),
        ).labels!;
        expect(labels.find((l) => l.id === "edge-label")!.label).toBe(`L · ${formatDistance(radiusKm, units)}`);
      }
    },
  );
  it.each([
    [1 * KM_PER_LY, "ly", "1 light-year"],
    [153 * KM_PER_LY, "ly", "153 light-years"],
    [2.46 * KM_PER_LY, "ly", "2.5 light-years"],
    [47 * KM_PER_PC, "pc", "47 parsecs"],
    [KM_PER_PC, "pc", "1 parsec"],
  ] as const)("%s %s reads %s", (km, units, text) => {
    expect(formatDistance(km, units)).toBe(text);
  });
});
