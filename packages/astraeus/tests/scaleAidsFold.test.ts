// @vitest-environment happy-dom
// O-112 T-523 (TEST-01, TEST-03): the Developer drawer's "Scale aids" fold. It shows only when the scene holds an aid, with each present kind's on/off and opacity slider;
// the controls are the live switches and looks (a press sets the switch, `setSwitch` and `setLook` move the drawer). The scene component is a stand-in that records the live controls.
import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const sceneProps = vi.hoisted(() => ({ controls: null as null | import("../src/app/AstraeusScene").SceneControls }));
vi.mock("../src/app/AstraeusScene", () => ({
  AstraeusScene: (props: { controls: import("../src/app/AstraeusScene").SceneControls }) => {
    sceneProps.controls = props.controls;
    return createElement("div", { "data-testid": "scene" });
  },
}));
vi.mock("../src/assets/sky", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../src/assets/sky")>()),
  loadStarCatalogue: vi.fn().mockResolvedValue(null),
}));

import { KM_PER_PC, Scene, boundarySphere, distanceLine, sun, type FixedPointsInput } from "astraeus";
import { mount } from "../src/api/mount";
import { pretendScreen } from "./domSetup";
import { waitForDeveloperDrawer } from "./helpers/developerDrawer";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = false;

const cluster: FixedPointsInput = {
  id: "cluster",
  label: "Cluster",
  plane: "EQJ",
  positionsKm: [80 * KM_PER_PC, 0, 0, 82 * KM_PER_PC, 1 * KM_PER_PC, 0],
  colors: [1, 1, 1, 1, 1, 1],
  sizesPx: [2, 3],
  provenance: { sourceType: "illustrative", sources: ["Made up"], accuracy: "None claimed.", notes: "Fixture." },
} as FixedPointsInput;
const sphere = () => boundarySphere({ id: "edge", set: "cluster", radiusKm: 10 * KM_PER_PC, label: "10 pc" });
const line = () => distanceLine({ id: "span", to: { set: "cluster" } });

const KINDS = [
  ["both aids", [sphere, line], ["distanceLines", "boundarySpheres"]],
  ["only the line", [line], ["distanceLines"]],
  ["only the sphere", [sphere], ["boundarySpheres"]],
  ["no aid", [], []],
] as const;

let host: HTMLElement;
let stop: () => void;
beforeEach(() => {
  pretendScreen({});
  window.localStorage.clear();
  sceneProps.controls = null;
  host = document.createElement("div");
  document.body.append(host);
  stop = () => undefined;
});
afterEach(() => {
  stop();
  host.remove();
});

async function open(parts: readonly (() => unknown)[], listed = false) {
  const scene = new Scene().addBody(sun).addFixedPoints(cluster);
  // The handle lists only switches the scene places; "developer" keeps them to the drawer.
  if (listed) scene.setSwitches({ boundarySpheres: { place: "developer" }, distanceLines: { place: "developer" } });
  if (parts.length > 0) scene.addParts(parts.map((part) => part()) as never);
  const mounted = mount(host, scene, { developerTools: true });
  stop = () => mounted.unmount();
  await mounted.ready;
  await vi.waitFor(() => expect(host.querySelector(".astraeus-shell")).not.toBeNull());
  host.querySelector<HTMLButtonElement>('button[aria-label="Developer mode"]')!.click();
  await waitForDeveloperDrawer(host);
  return mounted;
}
const fold = () => host.querySelector<HTMLElement>('.dev-group[data-fold="scaleAids"]');
const openFold = async () => {
  await vi.waitFor(() => {
    const toggle = fold()!.querySelector<HTMLButtonElement>("button[aria-expanded]")!;
    if (toggle.getAttribute("aria-expanded") === "false") toggle.click();
    expect(fold()!.querySelectorAll("[data-setting-group]").length).toBeGreaterThan(0);
  });
};
const groupKinds = () =>
  [...fold()!.querySelectorAll<HTMLElement>("[data-setting-group]")]
    .map((group) => group.dataset.settingGroup!.replace("aid-", ""))
    .sort();
const slide = (label: string, value: string) => {
  const input = fold()!.querySelector<HTMLInputElement>(`input[aria-label="${label}"]`)!;
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(input) as object, "value")?.set?.call(input, value);
  input.dispatchEvent(new window.Event("input", { bubbles: true }));
  input.dispatchEvent(new window.Event("change", { bubbles: true }));
};
const button = (label: string) =>
  [...fold()!.querySelectorAll<HTMLButtonElement>("button[aria-pressed]")].find((b) => b.textContent === label)!;

describe("the Developer drawer's Scale aids fold", () => {
  it.each(KINDS)("%s: the fold holds a switch and a slider for each kind present", async (_name, parts, kinds) => {
    await open(parts);
    if (kinds.length === 0) {
      expect(fold()).toBeNull();
      return;
    }
    await openFold();
    expect(groupKinds()).toEqual([...kinds].sort());
    expect(fold()!.querySelectorAll("button[aria-pressed]")).toHaveLength(kinds.length);
    expect(fold()!.querySelectorAll('input[type="range"]')).toHaveLength(kinds.length);
  });

  // T-524 (found in T-523): the aid is present, so its drawer controls work although the scene never places its switch, as the Milky Way and Points controls do.
  it("an aid whose switch the scene never places: its drawer button and slider still work", async () => {
    const mounted = await open([sphere, line]);
    await openFold();
    expect(button("Boundary spheres").getAttribute("aria-pressed")).toBe("true");
    button("Boundary spheres").click();
    await vi.waitFor(() => expect(button("Boundary spheres").getAttribute("aria-pressed")).toBe("false"));
    expect(sceneProps.controls!.aidLook!.boundarySpheres.on).toBe(false);
    expect(mounted.look?.boundarySpheres?.on).toBe(false);
    slide("Distance line opacity", "0.4");
    await vi.waitFor(() => expect(sceneProps.controls!.aidLook!.distanceLines.opacity).toBe(0.4));
    expect(fold()!.querySelector('[data-testid="aid-distanceLines-opacity-value"]')!.textContent).toBe("0.40");
  });

  it("a press sets the switch; setSwitch and setLook move the drawer's controls", async () => {
    const mounted = await open([sphere, line], true);
    await openFold();
    expect(button("Distance line").getAttribute("aria-pressed")).toBe("true");
    button("Distance line").click();
    await vi.waitFor(() => expect(mounted.switches!.distanceLines).toBe(false));
    expect(sceneProps.controls!.aidLook!.distanceLines.on).toBe(false);
    expect(button("Distance line").getAttribute("aria-pressed")).toBe("false");

    mounted.setSwitch("boundarySpheres", false);
    await vi.waitFor(() => expect(button("Boundary spheres").getAttribute("aria-pressed")).toBe("false"));

    slide("Boundary spheres opacity", "0.5");
    await vi.waitFor(() => expect(sceneProps.controls!.aidLook!.boundarySpheres.opacity).toBe(0.5));
    mounted.setLook({ distanceLines: { opacity: 0.3 } });
    await vi.waitFor(() =>
      expect(fold()!.querySelector<HTMLInputElement>('input[aria-label="Distance line opacity"]')!.value).toBe("0.3"),
    );
  });
});
