// @vitest-environment happy-dom
// A body's picture is fetched only once the body is first drawn as a disc (T-505): the scene reports each disc through the marker rule's own
// decision, and BodyView hands the surface its picture only after that.
import { createElement, act } from "react";
import { createRoot } from "react-dom/client";
import { Group, PerspectiveCamera } from "three";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@react-three/fiber", () => ({ useFrame: () => undefined }));
const mesh = vi.hoisted(() => ({ urls: [] as (string | undefined)[] }));
vi.mock("../src/app/BodyMesh", () => ({
  BodyMesh: (props: { textureUrl?: string }) => {
    mesh.urls.push(props.textureUrl);
    return null;
  },
}));

import { BodyView } from "../src/app/BodyView";
import { catalogue } from "../src/assets/catalogue";
import type { BodyId } from "../src/core/body";
import { readableScale, createSolarSystemScale } from "../src/presentation/scalePolicy";
import { swapSmallBodiesToMarkers, type BodyRefs } from "../src/app/sceneBodies";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const sun = catalogue.get("sun");
const earth = catalogue.get("earth");

describe("which bodies are reported as discs", () => {
  const run = (minSpherePx: number, onDisc: (id: BodyId) => void) => {
    const camera = new PerspectiveCamera(45, 1, 0.1, 1e9);
    camera.position.set(0, 0, 10);
    const groups = new Map<BodyId, Group>([
      ["sun", new Group()],
      ["earth", new Group()],
    ]);
    const refs: BodyRefs = { groups, orients: new Map(), parts: new Map(), onDisc };
    swapSmallBodiesToMarkers([sun, earth], refs, camera, 45, 600, readableScale, { minSpherePx, markerPx: 6 });
  };
  it("reports a body without a stand-in dot (the Sun) as a disc only when it clears the swap size", () => {
    const told = vi.fn();
    run(1e6, told);
    expect(told).not.toHaveBeenCalled();
    run(0, told);
    expect(told.mock.calls.map(([id]) => id).sort()).toEqual(["earth", "sun"]);
  });
});

describe("BodyView picture", () => {
  let root = createRoot(document.createElement("div"));
  afterEach(() => act(() => root.unmount()));
  const policy = createSolarSystemScale({ exaggeration: {}, defaultExaggeration: 1 });
  const show = (pictureWanted?: boolean) => {
    mesh.urls.length = 0;
    root = createRoot(document.createElement("div"));
    act(() =>
      root.render(
        createElement(BodyView, {
          asset: earth,
          policy,
          layer: 1,
          markerLayer: 2,
          ...(pictureWanted === undefined ? {} : { pictureWanted }),
        }),
      ),
    );
    return mesh.urls.at(-1);
  };
  it("gives the surface no picture until the body has been drawn as a disc, then gives it", () => {
    expect(show(false)).toBeUndefined();
    expect(show(true)).toMatch(/\S/);
    expect(show()).toMatch(/\S/);
  });
});
