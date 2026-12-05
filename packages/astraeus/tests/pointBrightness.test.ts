// O-106 T-486: the fixed points' brightness look, `pointBrightness` (0 to 2, default 1), against a made-up configuration (ARCH-03):
// the check at `setLook` (API-04, API-05), the live controls, and a change applied by the frame stage on every set, additive and normal, with no rebuild.
import { describe, expect, it } from "vitest";
import { ShaderLib, UniformsUtils, type WebGLProgramParametersWithUniforms, type WebGLRenderer } from "three";
import { Scene } from "../src/api";
import { earth } from "../src/api/bodies";
import { definitionOf } from "../src/api/definitionOf";
import type { SceneControls } from "../src/app/AstraeusScene";
import { FIXED_POINTS_GLSL, FixedPointsView } from "../src/app/FixedPointsView";
import { applyLook, lookReadOf } from "../src/app/liveLook";
import { placeFixedPoints, syncFixedPoints, placeScene } from "../src/app/sceneFrame";
import { makeContext, T0 } from "./helpers/frameContext";

const controls = () =>
  ({ bodyMarker: { minSpherePx: 3 }, skyColours: {}, labelStyle: {}, timeLook: {} }) as unknown as SceneControls;
const definition = definitionOf(new Scene().addBody(earth));

describe("pointBrightness is a live look", () => {
  it("defaults to 1, and a setLook replaces it in the live controls and the read", () => {
    const live = controls();
    expect(applyLook(live, definition, null, {})).toMatchObject({ pointBrightness: 1 });
    expect(applyLook(live, definition, null, { pointBrightness: 1.5 })).toMatchObject({ pointBrightness: 1.5 });
    expect(live.pointBrightness).toBe(1.5);
    expect(lookReadOf(live).pointBrightness).toBe(1.5);
    expect(applyLook(live, definition, null, {}).pointBrightness).toBe(1); // a look not named takes its default
  });

  it.each([
    ["0", 0, undefined],
    ["1", 1, undefined],
    ["2", 2, undefined],
    ["below 0", -0.1, "bad-look"],
    ["above 2", 2.1, "bad-look"],
    ["NaN", Number.NaN, "bad-look"],
    ["text", "bright", "bad-look"],
  ])("%s is checked at the call", (_name, value, code) => {
    const run = () => new Scene().addBody(earth).setLook({ pointBrightness: value as number });
    if (code === undefined) expect(run).not.toThrow();
    else expect(run).toThrow(expect.objectContaining({ code, name: "SceneError" }));
  });
});

describe("pointBrightness scales every set in the frame stage", () => {
  const view = (additive: boolean) =>
    new FixedPointsView({
      id: additive ? "made-up-glow" : "made-up-set",
      center: "earth",
      positionsKm: new Float64Array([1e6, 0, 0, 0, 1e6, 0]),
      colors: new Float32Array(6).fill(1),
      additive,
      members: [{ id: "made-up-b", index: 1 }],
      sizeWeights: new Float32Array([0, 1]),
    });
  const uniformOf = (v: FixedPointsView) => {
    const shader = {
      vertexShader: ShaderLib.points.vertexShader,
      fragmentShader: ShaderLib.points.fragmentShader,
      uniforms: UniformsUtils.clone(ShaderLib.points.uniforms),
    } as unknown as WebGLProgramParametersWithUniforms;
    v.points.material.onBeforeCompile(shader, {} as WebGLRenderer);
    return { shader, bright: shader.uniforms.uBright as { value: number } };
  };

  it("scales the normal and the additive set, asks for a frame only on a change, and 1 is the old drawing", () => {
    const normal = view(false);
    const glow = view(true);
    const a = uniformOf(normal);
    const b = uniformOf(glow);
    expect(a.shader.vertexShader).toContain(FIXED_POINTS_GLSL.color);
    expect(FIXED_POINTS_GLSL.color).toContain("uBright");
    const { ctx } = makeContext();
    const frame = { ...ctx, fixedPoints: [normal, glow] };
    syncFixedPoints(frame, placeScene(frame, T0));
    placeFixedPoints(frame);
    expect([a.bright.value, b.bright.value]).toEqual([1, 1]);
    const steps = frame.state.steps;
    placeFixedPoints(frame);
    expect(frame.state.steps).toBe(steps);

    for (const value of [0, 2, 0.5]) {
      const before = frame.state.steps;
      Object.assign(frame.controls, { pointBrightness: value });
      placeFixedPoints(frame);
      expect([a.bright.value, b.bright.value]).toEqual([value, value]);
      expect(frame.state.steps).toBe(before + 2);
    }
  });
});
