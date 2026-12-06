// @vitest-environment happy-dom
// O-112 T-512: the `switchToggles` part (TEST-01, TEST-03, API-04, API-05). The bad inputs, then a live viewer on a made-up scene: a press sets the switch (read and heard as a visitor's),
// `setSwitch` from code moves the toggle, a toggle for a switch the scene did not place is refused at build, and a placed switch with nothing to show draws no row.
import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../src/app/AstraeusScene", () => ({
  AstraeusScene: () => createElement("div", { "data-testid": "scene" }),
}));
vi.mock("../src/assets/sky", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../src/assets/sky")>()),
  loadStarCatalogue: vi.fn().mockResolvedValue(null),
}));

import { Scene, SceneError, earth, panel, switchToggles } from "astraeus";
import { mount } from "../src/api/mount";
import { blockOf } from "../src/shelf/part";
import type { SwitchTogglesData } from "../src/shelf/switchToggles/factory";
import { pretendScreen } from "./domSetup";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = false;

const refusal = (make: () => unknown): SceneError => {
  try {
    make();
  } catch (caught) {
    return caught as SceneError;
  }
  throw new Error("accepted");
};

describe("switchToggles input", () => {
  it.each([
    ["an unknown switch", { switches: [{ switch: "nope" }] }, /switches\[0\]\.switch must be one of orbitLines/],
    ["no switches", { switches: [] }, /switches must be a non-empty list/],
    ["a switch twice", { switches: [{ switch: "labels" }, { switch: "labels" }] }, /switches names labels twice/],
    ["a blank label", { switches: [{ switch: "labels", label: " " }] }, /switches\[0\]\.label must be a non-empty/],
  ] as const)("%s is bad-part at the call", (_name, change, expected) => {
    const error = refusal(() => switchToggles({ id: "t", ...change } as never));
    expect(error.code).toBe("bad-part");
    expect(error.message).toMatch(expected);
  });

  it("keeps the order and an own label", () => {
    const { toggles } = blockOf(
      switchToggles({ id: "t", switches: [{ switch: "boundarySpheres", label: "Spheres" }, { switch: "labels" }] }),
    ).data as SwitchTogglesData;
    expect(toggles).toEqual([{ id: "boundarySpheres", label: "Spheres" }, { id: "labels" }]);
  });
});

describe("switchToggles in a viewer", () => {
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

  it("a press sets the switch and is heard; setSwitch from code moves the toggle", async () => {
    const toggles = switchToggles({ id: "t", switches: [{ switch: "labels" }] });
    const shelf = panel({ id: "p", button: { label: "P" }, title: "P", blocks: [toggles] });
    const scene = new Scene()
      .addBody(earth)
      .setSwitches({ labels: { place: "developer", label: "Names" } })
      .addParts([shelf]);
    const mounted = mount(host, scene);
    stop = () => mounted.unmount();
    await mounted.ready;
    const heard: { origin: string; labels: boolean | undefined }[] = [];
    mounted.onChange((change) => heard.push({ origin: change.cause, labels: change.switches?.labels }));
    mounted.part(shelf).setOpen(true);
    const button = () => host.querySelector<HTMLButtonElement>('[data-display-switch="labels"]')!;
    await vi.waitFor(() => expect(button()).not.toBeNull());
    expect(button().textContent).toBe("Names");
    expect(button().getAttribute("aria-pressed")).toBe("true");
    button().click();
    expect(mounted.switches!.labels).toBe(false);
    await vi.waitFor(() => expect(button().getAttribute("aria-pressed")).toBe("false"));
    await vi.waitFor(() => expect(heard.some((one) => one.origin === "visitor" && one.labels === false)).toBe(true));
    mounted.setSwitch("labels", true);
    await vi.waitFor(() => expect(button().getAttribute("aria-pressed")).toBe("true"));
    await vi.waitFor(() => expect(heard.some((one) => one.origin === "host" && one.labels === true)).toBe(true));
  });

  it("a switch the scene did not place is refused at build, naming the toggle", async () => {
    const toggles = switchToggles({ id: "t", switches: [{ switch: "boundarySpheres" }] });
    const shelf = panel({ id: "p", button: { label: "P" }, title: "P", blocks: [toggles] });
    const scene = new Scene().addBody(earth).addParts([shelf]);
    const error = await Promise.resolve()
      .then(() => {
        const mounted = mount(host, scene);
        stop = () => mounted.unmount();
        return mounted.ready;
      })
      .then(
        () => undefined,
        (caught: unknown) => caught,
      );
    expect(error).toBeInstanceOf(SceneError);
    expect((error as SceneError).code).toBe("bad-part");
    expect((error as SceneError).message).toMatch(/switchToggles "t".*"boundarySpheres"/);
  });

  it("a placed switch with nothing to show draws no row", async () => {
    const toggles = switchToggles({ id: "t", switches: [{ switch: "boundarySpheres" }, { switch: "labels" }] });
    const shelf = panel({ id: "p", button: { label: "P" }, title: "P", blocks: [toggles] });
    const scene = new Scene()
      .addBody(earth)
      .setSwitches({ boundarySpheres: { place: "developer" }, labels: { place: "developer" } })
      .addParts([shelf]);
    const mounted = mount(host, scene);
    stop = () => mounted.unmount();
    await mounted.ready;
    mounted.part(shelf).setOpen(true);
    await vi.waitFor(() => expect(host.querySelector('[data-display-switch="labels"]')).not.toBeNull());
    expect(host.querySelector('[data-display-switch="boundarySpheres"]')).toBeNull();
  });
});
