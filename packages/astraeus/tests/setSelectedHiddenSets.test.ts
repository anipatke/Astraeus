// @vitest-environment happy-dom
// O-108 T-498: a selectable fixed point whose set the showing view hides is hidden too: `setSelected` and `setCamera({ focus })` refuse it, and a view switch that hides it drops the selection (ARCH-03).
// The 3D canvas is a stand-in. Body-set members are named by views as objects themselves, so they need no row here (see the Task's evidence).
import { act, createElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../src/app/AstraeusScene", () => ({ AstraeusScene: () => createElement("div", { "data-testid": "scene" }) }));
vi.mock("../src/assets/sky", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../src/assets/sky")>()),
  loadStarCatalogue: vi.fn().mockResolvedValue(null),
}));

import { earth } from "../src/api/bodies";
import { mount } from "../src/api/mount";
import { Scene } from "../src/api/scene";
import type { FixedPointsInput } from "../src/api";
import type { SelectionChange } from "../src/api/viewerSelection";
import { drawn, pretendScreen } from "./domSetup";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const provenance = {
  sourceType: "illustrative",
  sources: ["Made up"],
  accuracy: "None claimed.",
  notes: "Fixture.",
} as const;
const set = (id: string): FixedPointsInput =>
  ({
    id,
    label: id,
    plane: "EQJ",
    positionsKm: [0, 1e6, 0, 0, 2e6, 0],
    colors: [1, 1, 1, 1, 1, 1],
    sizesPx: [2, 3],
    provenance,
    selectable: [{ index: 0, id: `${id}-pt`, label: `${id} point` }],
  }) as FixedPointsInput;
const scene = () =>
  new Scene()
    .addBody(earth)
    .addFixedPoints(set("sa"))
    .addFixedPoints(set("sb"))
    .setViews(
      [
        { id: "a", label: "View A", objects: ["sa"] },
        { id: "b", label: "View B", objects: ["sb"] },
      ],
      { place: "top-bar" },
    );

let host: HTMLElement;
beforeEach(() => {
  pretendScreen({});
  vi.stubGlobal("fetch", () => Promise.reject(new Error("offline")));
  vi.useFakeTimers({ toFake: ["setInterval", "clearInterval", "performance"] });
  host = document.createElement("div");
  document.body.append(host);
});
afterEach(() => {
  host.remove();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});
const settle = () =>
  act(async () => {
    for (let i = 0; i < 5; i++) await Promise.resolve();
  });
const refused = (call: () => void, code: string) => {
  try {
    call();
  } catch (error) {
    expect((error as { code?: string }).code).toBe(code);
    return;
  }
  throw new Error("expected a SceneError");
};

describe("a hidden set's selectable points", () => {
  it("setSelected refuses a point the view hides, accepts it where shown, and a switch that hides it drops it", async () => {
    const m = mount(host, scene());
    await drawn({ ready: m.ready });
    const heard: SelectionChange[] = [];
    m.onSelect((c) => heard.push(c));
    act(() => m.setView("a"));
    refused(() => m.setSelected("sb-pt"), "bad-selection");
    expect(m.selected).toBe("earth"); // the opening selection, unchanged
    expect(host.querySelector(".info-panel")?.textContent ?? "").not.toContain("sb point");
    act(() => m.setView("b"));
    act(() => m.setSelected("sb-pt"));
    await settle();
    expect(m.selected).toBe("sb-pt");
    expect(host.querySelector(".info-panel")?.textContent).toContain("sb point");
    act(() => m.setView("a"));
    await settle();
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(m.selected).not.toBe("sb-pt");
    expect(heard.map((c) => [c.object, c.cause])[0]).toEqual(["sb-pt", "host"]);
    expect(heard.at(-1)?.object).not.toBe("sb-pt");
    m.unmount();
  });

  it("setCamera({ focus }) on a hidden set's point throws bad-camera, and works where shown", async () => {
    const m = mount(host, scene());
    await drawn({ ready: m.ready });
    act(() => m.setView("a"));
    refused(() => m.setCamera({ focus: "sb-pt" }), "bad-camera");
    act(() => m.setView("b"));
    expect(() => m.setCamera({ focus: "sb-pt" })).not.toThrow();
    m.unmount();
  });
});
