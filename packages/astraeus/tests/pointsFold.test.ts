// @vitest-environment happy-dom
// O-106 T-486: the Developer drawer's "Points" fold (TEST-01, TEST-03): the two size sliders and the brightness slider show whenever the scene holds a fixed-point set, whatever else it holds,
// and not otherwise. One row per made-up scene kind, on `mount`; the scene component is a stand-in that records the live controls.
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

import { Scene, earth, sun } from "astraeus";
import { mount } from "../src/api/mount";
import { pretendScreen } from "./domSetup";
import { waitForDeveloperDrawer } from "./helpers/developerDrawer";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = false;

const provenance = { sourceType: "illustrative", sources: ["Made up"], accuracy: "None.", notes: "Fixture." } as const;
const points = (id: string) => ({
  id,
  label: id,
  plane: "EQJ" as const,
  positionsKm: [1e6, 0, 0, 0, 1e6, 0],
  colors: [1, 1, 1, 1, 1, 1],
  sizeWeights: [0, 1],
  provenance,
});
const POINT_IDS = ["point-max-value", "point-min-value", "point-brightness-value"];

const KINDS = [
  [
    "the Sun and two sets, sky off",
    () =>
      new Scene().addBody(sun).addFixedPoints(points("a")).addFixedPoints(points("b")).setLook({ skyVisible: false }),
    true,
  ],
  ["Earth and a set, sky on", () => new Scene().addBody(earth).addFixedPoints(points("a")), true],
  ["Earth alone", () => new Scene().addBody(earth), false],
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

describe("the Developer drawer's Points fold", () => {
  it.each(KINDS)("%s", async (_name, scene, shown) => {
    const mounted = mount(host, scene(), { developerTools: true });
    stop = () => mounted.unmount();
    await mounted.ready;
    await vi.waitFor(() => expect(host.querySelector(".astraeus-shell")).not.toBeNull());
    host.querySelector<HTMLButtonElement>('button[aria-label="Developer mode"]')!.click();
    await waitForDeveloperDrawer(host);
    const drawer = host.querySelector<HTMLElement>(".developer-tools")!;
    const fold = drawer.querySelector<HTMLElement>('.dev-group[data-fold="points"]');
    if (!shown) {
      expect(fold).toBeNull();
      return;
    }
    const pointsFold = () => drawer.querySelector<HTMLElement>('.dev-group[data-fold="points"]')!;
    await vi.waitFor(() => {
      const toggle = pointsFold().querySelector<HTMLButtonElement>("button[aria-expanded]")!;
      if (toggle.getAttribute("aria-expanded") === "false") toggle.click(); // a fold that re-mounts while the drawer settles starts closed again
      expect([...pointsFold().querySelectorAll<HTMLElement>("[data-testid]")].map((e) => e.dataset.testid)).toEqual(
        POINT_IDS,
      );
    });
    const input = [...pointsFold().querySelectorAll<HTMLInputElement>("[aria-label]")].find(
      (element) => element.getAttribute("aria-label") === "Point brightness",
    )!;
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(input) as object, "value")?.set?.call(input, "1.5");
    input.dispatchEvent(new window.Event("input", { bubbles: true }));
    input.dispatchEvent(new window.Event("change", { bubbles: true }));
    await vi.waitFor(() => expect(sceneProps.controls!.pointBrightness).toBe(1.5));
  });
});
