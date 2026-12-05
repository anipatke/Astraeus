// I-219 (owner: "Engine reports them (Recommended)"): a fixed-point set reports its dots to the scene's point readout (`data-points`, diagnostics only), as point groups and
// body sets do, so a browser check can tell that a fixed-points scene draws something. Made-up points (ARCH-03).
import { afterEach, describe, expect, it } from "vitest";
import { PerspectiveCamera } from "three";
import { FixedPointsView } from "../src/app/FixedPointsView";
import { FloatingOrigin } from "../src/app/floatingOrigin";
import { createFrameState, runFrame, type FrameContext } from "../src/app/sceneFrame";
import { trueScale } from "../src/presentation/scalePolicy";
import { makeContext } from "./helpers/frameContext";

const FLAG = "__ASTRAEUS_DIAGNOSTICS__";
afterEach(() => {
  delete (globalThis as Record<string, unknown>)[FLAG];
});

/** Three made-up points around a made-up centre, one of them selectable. */
const madeUpSet = (): FixedPointsView =>
  new FixedPointsView({
    id: "made-up-set",
    center: "earth",
    positionsKm: new Float64Array([1e6, 0, 0, 0, 1e6, 0, 0, 0, 1e6]),
    colors: new Float32Array(9).fill(1),
    additive: false,
    members: [{ id: "made-up-b", index: 1 }],
    sizesPx: new Float32Array([3, 3, 3]),
  });

/** A camera at the floating origin looking at a scaled absolute place. */
function cameraToward(at: readonly number[], origin: FloatingOrigin): PerspectiveCamera {
  const camera = new PerspectiveCamera(40, 1, 0.1, 1e13);
  const local = origin.toLocal(at);
  camera.lookAt(local[0], local[1], local[2]);
  camera.updateMatrixWorld(true);
  return camera;
}

describe("fixed points in the point readout (I-219)", () => {
  it("counts every point in view (not only the selectable ones), none when the camera looks away or the set is hidden", () => {
    const view = madeUpSet();
    view.sync([1e9, 0, 0], trueScale);
    const origin = new FloatingOrigin();
    const toward = cameraToward(view.absolute(), origin);
    view.place(origin, toward, 400, 400, 0, false);
    const seen = view.screenReadout(toward);
    expect(seen).toMatchObject({ id: "made-up-set", drawn: true, members: 3, sampled: 3, inView: 3 });
    expect(seen.minX).toBeLessThanOrEqual(seen.maxX);
    const away = cameraToward([-1e9, 0, 0], origin);
    expect(view.screenReadout(away).inView).toBe(0);
    view.group.visible = false;
    expect(view.screenReadout(toward)).toMatchObject({ drawn: false, inView: 0 });
  });

  it("is published in the frame's `data-points` readout when the page asks for diagnostics, beside the groups and body sets", () => {
    (globalThis as Record<string, unknown>)[FLAG] = true;
    const { ctx } = makeContext();
    const view = madeUpSet();
    const frame: FrameContext = { ...ctx, fixedPoints: [view], state: createFrameState(ctx.controls.policy.id) };
    runFrame(frame);
    const points = JSON.parse(frame.canvas.dataset.points ?? "[]") as { id: string; members: number }[];
    expect(points.find((group) => group.id === "made-up-set")).toMatchObject({ members: 3 });
  });
});
