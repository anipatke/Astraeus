// O-104 T-479 (I-213): fixed-point sizes as weights drawn between two live looks, `pointMaxPx` and `pointMinPx`, against a made-up configuration (ARCH-03):
// the check at the call (API-04, API-05), the look through `setLook` and the live controls, and a change applied by the frame stage on the same view with no rebuild.
import { describe, expect, it } from "vitest";
import { ShaderLib, UniformsUtils, type WebGLProgramParametersWithUniforms, type WebGLRenderer } from "three";
import { Scene, SceneError, type FixedPointsInput } from "../src/api";
import { earth } from "../src/api/bodies";
import { definitionOf } from "../src/api/definitionOf";
import type { SceneControls } from "../src/app/AstraeusScene";
import { FixedPointsView } from "../src/app/FixedPointsView";
import { applyLook, lookReadOf } from "../src/app/liveLook";
import { placeFixedPoints, syncFixedPoints, placeScene } from "../src/app/sceneFrame";
import { makeContext, T0 } from "./helpers/frameContext";

const provenance = { sourceType: "illustrative", sources: ["Made up"], accuracy: "None.", notes: "Fixture." } as const;

/** Three made-up points near Earth, sized by weight. */
const weighted = (over: Partial<Record<keyof FixedPointsInput, unknown>> = {}): FixedPointsInput =>
  ({
    id: "made-up",
    label: "Made up",
    plane: "EQJ",
    positionsKm: [1e6, 0, 0, 0, 1e6, 0, 0, 0, 1e6],
    colors: [1, 1, 1, 1, 1, 1, 1, 1, 1],
    sizeWeights: [0, 0.5, 1],
    provenance,
    ...over,
  }) as FixedPointsInput;

const codeOf = (run: () => unknown): string | undefined => {
  try {
    run();
  } catch (error) {
    return error instanceof SceneError ? error.code : "not a SceneError";
  }
  return undefined;
};

describe("addFixedPoints sizes: px or weights", () => {
  it("takes weights from 0 to 1 with an optional sizeScale, and keeps its own copy", async () => {
    const weights = [0, 0.5, 1];
    const scene = new Scene().addBody(earth).addFixedPoints(weighted({ sizeWeights: weights, sizeScale: 5 }));
    weights[0] = 0.9;
    const definition = definitionOf(scene);
    await definition.prepare?.();
    const layer = definition.fixedPoints?.[0]?.().layer;
    expect(Array.from(layer?.sizeWeights ?? [])).toEqual([0, 0.5, 1]);
    expect(layer?.sizesPx).toBeUndefined();
    expect(layer?.sizeScale).toBe(5);
  });

  it.each([
    ["neither form", { sizeWeights: undefined }],
    ["both forms", { sizesPx: [1, 2, 3] }],
    ["a weight above 1", { sizeWeights: [0, 1.5, 1] }],
    ["a weight below 0", { sizeWeights: [-0.1, 0.5, 1] }],
    ["too few weights", { sizeWeights: [0, 1] }],
    ["a weight that is text", { sizeWeights: [0, "1", 1] }],
    ["a sizeScale of 0", { sizeScale: 0 }],
    ["a sizeScale that is text", { sizeScale: "2" }],
    ["a sizeScale of Infinity", { sizeScale: Infinity }],
    ["a sizeScale of NaN", { sizeScale: NaN }],
    ["a negative sizeScale", { sizeScale: -1 }],
  ])("%s throws bad-fixed-points", (_name, over) => {
    expect(codeOf(() => new Scene().addBody(earth).addFixedPoints(weighted(over)))).toBe("bad-fixed-points");
  });
});

describe("pointMaxPx and pointMinPx are live looks", () => {
  const controls = () =>
    ({ bodyMarker: { minSpherePx: 3 }, skyColours: {}, labelStyle: {}, timeLook: {} }) as unknown as SceneControls;
  const definition = definitionOf(new Scene().addBody(earth));

  it("default to 6 and 1, and a setLook replaces them in the live controls", () => {
    const live = controls();
    expect(applyLook(live, definition, null, {})).toMatchObject({ pointMaxPx: 6, pointMinPx: 1 });
    expect(applyLook(live, definition, null, { pointMaxPx: 10, pointMinPx: 2 })).toMatchObject({
      pointMaxPx: 10,
      pointMinPx: 2,
    });
    expect(live).toMatchObject({ pointMaxPx: 10, pointMinPx: 2 });
    expect(lookReadOf(live)).toMatchObject({ pointMaxPx: 10, pointMinPx: 2 });
  });

  it("the frame stage draws the new sizes in the next frame on the same view, with no rebuild; a sizeScale layer follows them, a px set ignores them", () => {
    const view = (layer: Partial<ConstructorParameters<typeof FixedPointsView>[0]>) =>
      new FixedPointsView({
        id: "made-up-set",
        center: "earth",
        positionsKm: new Float64Array([1e6, 0, 0, 0, 1e6, 0]),
        colors: new Float32Array(6).fill(1),
        additive: false,
        members: [{ id: "made-up-b", index: 1 }],
        ...layer,
      });
    const byWeight = view({ sizeWeights: new Float32Array([0, 1]) });
    const byPx = view({ sizesPx: new Float32Array([3, 3]) });
    const halo = view({ sizeWeights: new Float32Array([0, 1]), sizeScale: 5 }); // a layer over byWeight
    const shader = {
      vertexShader: ShaderLib.points.vertexShader,
      fragmentShader: ShaderLib.points.fragmentShader,
      uniforms: UniformsUtils.clone(ShaderLib.points.uniforms),
    } as unknown as WebGLProgramParametersWithUniforms;
    byWeight.points.material.onBeforeCompile(shader, {} as WebGLRenderer);
    const uSize = shader.uniforms.uSize as { value: number[] };
    const { ctx } = makeContext();
    const frame = { ...ctx, fixedPoints: [byWeight, byPx, halo] };
    syncFixedPoints(frame, placeScene(frame, T0));
    placeFixedPoints(frame);
    expect(uSize.value).toEqual([1, 5]); // (1 + 5 w) px
    expect(byWeight.screen[0]!.radiusPx).toBe(3);
    expect(byPx.screen[0]!.radiusPx).toBe(1.5);
    expect(halo.screen[0]!.radiusPx).toBe(15);
    const steps = frame.state.steps;
    placeFixedPoints(frame);
    expect(frame.state.steps).toBe(steps); // nothing changed: no frame asked

    Object.assign(frame.controls, { pointMaxPx: 10, pointMinPx: 2 });
    placeFixedPoints(frame);
    expect(frame.state.steps).toBe(steps + 2); // the two weighted sets ask, the px set does not
    expect(uSize.value).toEqual([2, 8]);
    expect(byWeight.screen[0]!.radiusPx).toBe(5);
    expect(byPx.screen[0]!.radiusPx).toBe(1.5);
    expect(halo.screen[0]!.radiusPx).toBe(25); // follows the sliders, five times over
    expect(frame.fixedPoints[0]).toBe(byWeight);
  });

  it("a pointMinPx above pointMaxPx never flips the sizes: weight 0 draws the smaller, weight 1 the larger", () => {
    const byWeight = new FixedPointsView({
      id: "made-up-set",
      center: "earth",
      positionsKm: new Float64Array([1e6, 0, 0, 0, 1e6, 0]),
      colors: new Float32Array(6).fill(1),
      additive: false,
      members: [{ id: "made-up-b", index: 1 }],
      sizeWeights: new Float32Array([0, 1]),
    });
    const shader = {
      vertexShader: ShaderLib.points.vertexShader,
      fragmentShader: ShaderLib.points.fragmentShader,
      uniforms: UniformsUtils.clone(ShaderLib.points.uniforms),
    } as unknown as WebGLProgramParametersWithUniforms;
    byWeight.points.material.onBeforeCompile(shader, {} as WebGLRenderer);
    const uSize = shader.uniforms.uSize as { value: number[] };
    const { ctx } = makeContext();
    const frame = { ...ctx, fixedPoints: [byWeight] };
    syncFixedPoints(frame, placeScene(frame, T0));
    Object.assign(frame.controls, { pointMaxPx: 2, pointMinPx: 10 });
    placeFixedPoints(frame);
    expect(uSize.value).toEqual([2, 8]); // weight 0 draws 2 px, weight 1 draws 10 px
  });
});
