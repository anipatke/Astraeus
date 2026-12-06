// @vitest-environment happy-dom
// O-112 I-228 (TEST-01, TEST-03): the four scale aids' display switches in a mounted viewer, one table over the kinds. With the aid added and its switch placed, the handle
// lists the switch, a `switchToggles` row shows and a press sets the switch (the aid's look `on` follows), `setSwitch` moves the row, the readout tile hides while its
// switch is off, and a switch placed "top-bar" draws its bar button. Unit tests fed `present` directly; this mounts the scene so the App binding itself is under test.
import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../src/app/AstraeusScene", () => ({
  AstraeusScene: () => createElement("div", { "data-testid": "scene" }),
}));
vi.mock("../src/assets/sky", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../src/assets/sky")>()),
  loadStarCatalogue: vi.fn().mockResolvedValue(null),
}));

import {
  KM_PER_PC,
  Scene,
  boundarySphere,
  distanceReadout,
  distanceShells,
  floorGrid,
  panel,
  sun,
  switchToggles,
  type FixedPointsInput,
} from "astraeus";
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

type AidKind = "distanceShells" | "boundarySpheres" | "distanceReadout" | "floorGrid";
const aids: readonly (readonly [AidKind, () => unknown])[] = [
  ["distanceShells", () => distanceShells({ id: "rings", shells: [{ radiusKm: 50 * KM_PER_PC, label: "50 pc" }] })],
  ["boundarySpheres", () => boundarySphere({ id: "edge", set: "cluster", radiusKm: 10 * KM_PER_PC, label: "10 pc" })],
  ["distanceReadout", () => distanceReadout({ id: "far", targets: [{ id: "sun", label: "the Sun" }] })],
  ["floorGrid", () => floorGrid({ id: "grid", plane: "galactic", spacingKm: 5 * KM_PER_PC })],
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

  const sceneWith = (kind: AidKind, aid: () => unknown, place: "developer" | "top-bar", toggles?: unknown) =>
    new Scene()
      .addBody(sun)
      .addFixedPoints(cluster)
      .setSwitches({ [kind]: { place, label: `Aid ${kind}` } })
      .addParts([aid(), ...(toggles === undefined ? [] : [toggles])] as never);

  it.each(aids)("%s placed developer: listed, a toggle row sets it, setSwitch moves the row", async (kind, aid) => {
    const shelf = panel({
      id: "p",
      button: { label: "P" },
      title: "P",
      blocks: [switchToggles({ id: "t", switches: [{ switch: kind }] })],
    });
    const mounted = mount(host, sceneWith(kind, aid, "developer", shelf));
    stop = () => mounted.unmount();
    await mounted.ready;
    expect(mounted.switches).toMatchObject({ [kind]: true });
    mounted.part(shelf).setOpen(true);
    const row = () => host.querySelector<HTMLButtonElement>(`.shelf-switch-toggles [data-display-switch="${kind}"]`);
    const tile = () => host.querySelector('[data-area="tile"]');
    await vi.waitFor(() => expect(row()).not.toBeNull());
    expect(row()!.getAttribute("aria-pressed")).toBe("true");
    if (kind === "distanceReadout") expect(tile()).not.toBeNull();
    row()!.click();
    expect(mounted.switches![kind]).toBe(false);
    expect(mounted.look![kind].on).toBe(false);
    await vi.waitFor(() => expect(row()!.getAttribute("aria-pressed")).toBe("false"));
    if (kind === "distanceReadout") await vi.waitFor(() => expect(tile()).toBeNull());
    mounted.setSwitch(kind, true);
    await vi.waitFor(() => expect(row()!.getAttribute("aria-pressed")).toBe("true"));
    expect(mounted.look![kind].on).toBe(true);
    if (kind === "distanceReadout") await vi.waitFor(() => expect(tile()).not.toBeNull());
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
