// A stand-in for the 3D scene component in DOM tests: it draws an empty element and keeps the props of its latest draw. Use it with
// `vi.mock("../src/app/AstraeusScene", () => import("./helpers/sceneStandIn"));`. A test with two viewers alive needs its own, per element (I-244).
import { createElement } from "react";
import type { SceneControls, SceneRuntime } from "../../src/app/AstraeusScene";

interface StandInProps {
  readonly controls: SceneControls;
  readonly runtime: SceneRuntime;
}

/** The props of the latest draw; null before the first, and again once a test clears it. */
export const sceneProps: { latest: StandInProps | null } = { latest: null };

export function AstraeusScene(props: StandInProps) {
  sceneProps.latest = props;
  return createElement("div", { "data-testid": "scene" });
}
