// @vitest-environment happy-dom
// One lifecycle contract, run against both embedding paths (`mount` and `<AstraeusScene>`) from one case list (O-054 T-243, API-02), so the two cannot drift apart again.
// A host page is outside React's `act`: nothing here flushes effects for the viewer.
import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const sceneProps = vi.hoisted(() => ({
  latest: null as null | { controls: import("../src/app/AstraeusScene").SceneControls },
}));
vi.mock("../src/app/AstraeusScene", () => ({
  AstraeusScene: (props: NonNullable<typeof sceneProps.latest>) => {
    sceneProps.latest = props;
    return createElement("div", { "data-testid": "scene" });
  },
}));
const prepared = vi.hoisted(() => ({ fail: false, gate: undefined as undefined | Promise<void>, real: false }));
vi.mock("../src/api/prepared", async () => {
  const { syntheticDefinition } = await import("./synthetic/syntheticDefinition");
  const actual = await vi.importActual<typeof import("../src/api/prepared")>("../src/api/prepared");
  return {
    prepareScene: (
      scene: import("../src/api/scene").Scene,
      data?: readonly import("../src/api/scene").DataSource[],
    ) => {
      if (prepared.real) return actual.prepareScene(scene, data);
      return {
        definition: { ...syntheticDefinition },
        ready: prepared.fail ? Promise.reject(new Error("load failed")) : (prepared.gate ?? Promise.resolve()),
      };
    },
  };
});

import { createElement as h } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { AstraeusScene } from "../src/api/AstraeusScene";
import { Scene } from "../src/api/scene";
import { earth } from "../src/api/bodies";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = false;

// O-111 T-508 (audit 1.7c): a throw inside the host's own `onReady` is an error report, never an unhandled rejection.
describe("AstraeusScene: a host onReady that throws", () => {
  const unhandled: unknown[] = [];
  const hear = (cause: unknown): void => void unhandled.push(cause);
  beforeEach(() => {
    unhandled.length = 0;
    process.on("unhandledRejection", hear);
  });
  afterEach(() => {
    process.off("unhandledRejection", hear);
    document.body.replaceChildren();
  });

  const open = (props: Record<string, unknown>) => {
    const root = createRoot(document.body.appendChild(document.createElement("div")));
    flushSync(() => root.render(h(AstraeusScene, { scene: new Scene().addBody(earth), ...props })));
    return root;
  };
  const settle = () => new Promise<void>((resolve) => setTimeout(resolve, 80));

  it("goes to onError when the host gave one", async () => {
    const heard: Error[] = [];
    const root = open({
      onReady: () => {
        throw new Error("host bug");
      },
      onError: (error: Error) => heard.push(error),
    });
    await settle();
    expect(heard.map((error) => error.message)).toEqual(["host bug"]);
    expect(unhandled).toEqual([]);
    root.unmount();
  });

  it("goes to console.error when there is no onError", async () => {
    const logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const root = open({
      onReady: () => {
        throw new Error("host bug");
      },
    });
    await settle();
    expect(logged.mock.calls.map(([error]) => (error as Error).message)).toEqual(["host bug"]);
    expect(unhandled).toEqual([]);
    logged.mockRestore();
    root.unmount();
  });
});
