// @vitest-environment happy-dom
// O-112 I-228 (TEST-01, TEST-03): the scale aids' display switches in a mounted viewer, one table over the kinds. With the aid added and its switch placed "panel", the
// handle lists the switch, the Display panel draws its row and a press sets the switch (the aid's look `on` follows), `setSwitch` moves the row, and `on: false` starts it off;
// placed "top-bar" it draws its bar button; placed "developer" it is listed but has no row in the panel. T-522 (owner, 2026-12-06: "just in a settings panel is fine with
// everything else"): the rows are the Display panel's, not a `switchToggles` block's. Unit tests fed `present` directly; this mounts the scene so the App binding is under test.
import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../src/app/AstraeusScene", () => ({
  AstraeusScene: () => createElement("div", { "data-testid": "scene" }),
}));
vi.mock("../src/assets/sky", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../src/assets/sky")>()),
  loadStarCatalogue: vi.fn().mockResolvedValue(null),
}));

import { KM_PER_PC, Scene, boundarySphere, distanceLine, sun, type FixedPointsInput } from "astraeus";
import { mount } from "../src/api/mount";
import { pretendScreen } from "./domSetup";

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

type AidKind = "boundarySpheres" | "distanceLines";
const aids: readonly (readonly [AidKind, () => unknown])[] = [
  ["boundarySpheres", () => boundarySphere({ id: "edge", set: "cluster", radiusKm: 10 * KM_PER_PC, label: "10 pc" })],
  ["distanceLines", () => distanceLine({ id: "span", to: { set: "cluster" } })],
];

describe("an aid's display switch in a mounted viewer", () => {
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

  const sceneWith = (kind: AidKind, aid: () => unknown, place: "developer" | "top-bar" | "panel", on?: boolean) =>
    new Scene()
      .addBody(sun)
      .addFixedPoints(cluster)
      .setSwitches({ [kind]: { place, label: `Aid ${kind}`, ...(on === undefined ? {} : { on }) } })
      .addParts([aid()] as never);
  const panelRow = (kind: AidKind) =>
    host.querySelector<HTMLButtonElement>(`.switch-panel .switch-panel-row[data-display-switch="${kind}"]`);

  it.each(aids)("%s placed panel: listed, its Display row sets it, setSwitch moves the row", async (kind, aid) => {
    const mounted = mount(host, sceneWith(kind, aid, "panel"));
    stop = () => mounted.unmount();
    await mounted.ready;
    expect(mounted.switches).toMatchObject({ [kind]: true });
    await vi.waitFor(() => expect(panelRow(kind)).not.toBeNull());
    host.querySelector<HTMLButtonElement>(".switch-panel-toggle")!.click();
    expect(panelRow(kind)!.textContent).toBe(`Aid ${kind}`);
    expect(panelRow(kind)!.getAttribute("aria-pressed")).toBe("true");
    panelRow(kind)!.click();
    expect(mounted.switches![kind]).toBe(false);
    expect(mounted.look![kind].on).toBe(false);
    await vi.waitFor(() => expect(panelRow(kind)!.getAttribute("aria-pressed")).toBe("false"));
    mounted.setSwitch(kind, true);
    await vi.waitFor(() => expect(panelRow(kind)!.getAttribute("aria-pressed")).toBe("true"));
    expect(mounted.look![kind].on).toBe(true);
  });

  it.each(aids)("%s placed panel with on: false starts off", async (kind, aid) => {
    const mounted = mount(host, sceneWith(kind, aid, "panel", false));
    stop = () => mounted.unmount();
    await mounted.ready;
    expect(mounted.switches).toMatchObject({ [kind]: false });
    expect(mounted.look![kind].on).toBe(false);
    await vi.waitFor(() => expect(panelRow(kind)).not.toBeNull());
    expect(panelRow(kind)!.getAttribute("aria-pressed")).toBe("false");
  });

  it.each(aids)("%s placed developer: listed, no Display row of its own", async (kind, aid) => {
    const mounted = mount(host, sceneWith(kind, aid, "developer"));
    stop = () => mounted.unmount();
    await mounted.ready;
    expect(mounted.switches).toMatchObject({ [kind]: true });
    expect(panelRow(kind)).toBeNull();
    expect(host.querySelector(`.top-bar-button[data-display-switch="${kind}"]`)).toBeNull();
    mounted.setSwitch(kind, false);
    expect(mounted.look![kind].on).toBe(false);
  });

  it.each(aids)("%s placed top-bar draws its bar button", async (kind, aid) => {
    const mounted = mount(host, sceneWith(kind, aid, "top-bar"));
    stop = () => mounted.unmount();
    await mounted.ready;
    const button = () => host.querySelector<HTMLButtonElement>(`.top-bar-button[data-display-switch="${kind}"]`);
    await vi.waitFor(() => expect(button()).not.toBeNull());
    expect(button()!.getAttribute("aria-pressed")).toBe("true");
    button()!.click();
    expect(mounted.switches![kind]).toBe(false);
    await vi.waitFor(() => expect(button()!.getAttribute("aria-pressed")).toBe("false"));
  });
});
