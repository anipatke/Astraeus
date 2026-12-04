// O-103 T-470: the experimental fixed-point layer (`Scene.addFixedPoints`) against a made-up set (ARCH-03): the check at the call (API-04, API-05),
// per-point colour and size on the GPU attributes, a host picture, the floating-origin rewrite, taps, focus and cards, and one view per viewer (API-03).
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AdditiveBlending,
  Color,
  DataTexture,
  PerspectiveCamera,
  SRGBColorSpace,
  ShaderChunk,
  ShaderLib,
  UniformsUtils,
  type WebGLProgramParametersWithUniforms,
  type WebGLRenderer,
} from "three";
import { Scene, SceneError, type FixedPointsInput } from "../src/api";
import { earth, sun } from "../src/api/bodies";
import { definitionOf } from "../src/api/definitionOf";
import { FIXED_POINTS_GLSL, FixedPointsView } from "../src/app/FixedPointsView";
import { FloatingOrigin } from "../src/app/floatingOrigin";
import { pickCandidatesOf, pickTarget } from "../src/app/scenePicking";
import { focusAbsoluteOf, framedViewOf, labelPositionOf, type SceneTargets } from "../src/app/sceneTargets";
import type { ScenePlacement } from "../src/app/sceneLayout";
import { trueScale } from "../src/presentation/scalePolicy";

const PC_KM = 3.0856775814913673e13;
const provenance = {
  sourceType: "illustrative",
  sources: ["Made up for the fixed-point tests"],
  accuracy: "None claimed.",
  notes: "Fixture.",
} as const;

/** Three made-up points about 47 pc out; the middle one is tappable and named. */
const cloud = (over: Partial<Record<keyof FixedPointsInput, unknown>> = {}): FixedPointsInput =>
  ({
    id: "cloud",
    label: "Cloud",
    plane: "EQJ",
    positionsKm: [47 * PC_KM, 0, 0, 47 * PC_KM, 0.5 * PC_KM, 0, 47 * PC_KM, 0, 0.5 * PC_KM],
    colors: [1, 1, 1, 1, 0.5, 0.25, 0, 0, 1],
    sizesPx: [2, 4, 6],
    selectable: [{ index: 1, id: "cloud-b", label: "Point B", description: "A made-up point.", showLabel: true }],
    provenance,
    ...over,
  }) as FixedPointsInput;

const sceneWith = (...sets: FixedPointsInput[]): Scene => {
  const scene = new Scene().addBody(sun).addBody(earth);
  for (const set of sets) scene.addFixedPoints(set);
  return scene;
};

/** One viewer's views: the definition is built and prepared as `mount` does, then each set's maker runs. */
async function viewsOf(scene: Scene): Promise<FixedPointsView[]> {
  const definition = definitionOf(scene);
  await definition.prepare?.();
  return (definition.fixedPoints ?? []).map((make) => make());
}

const codeOf = (call: () => unknown): string | undefined => {
  try {
    call();
  } catch (error) {
    expect(error).toBeInstanceOf(SceneError);
    return (error as SceneError).code;
  }
  return undefined;
};

/** A camera at the floating origin looking at `at` (render units), far enough to reach it. */
function cameraToward(at: readonly number[], origin: FloatingOrigin): PerspectiveCamera {
  const camera = new PerspectiveCamera(40, 1, 0.1, 1e13);
  const local = origin.toLocal(at);
  camera.lookAt(local[0], local[1], local[2]);
  camera.updateMatrixWorld(true);
  return camera;
}

afterEach(() => vi.unstubAllGlobals());

describe("addFixedPoints: the check at the call (API-04, API-05)", () => {
  const bad: [string, Partial<Record<keyof FixedPointsInput, unknown>>][] = [
    ["no id", { id: "" }],
    ["no label", { label: undefined }],
    ["a plane other than EQJ", { plane: "ecliptic-j2000" }],
    ["positions not in threes", { positionsKm: [1, 2] }],
    ["a position not finite", { positionsKm: [1, 2, Number.NaN, 0, 0, 0, 0, 0, 0] }],
    ["a colour above 1", { colors: [2, 1, 1, 1, 1, 1, 1, 1, 1] }],
    ["too few colours", { colors: [1, 1, 1] }],
    ["too few sizes", { sizesPx: [2, 2] }],
    ["a size of 0", { sizesPx: [2, 0, 2] }],
    ["an empty picture", { picture: "" }],
    ["an unknown blending", { blending: "multiply" }],
    ["a flicker amount above 1", { flicker: { amountFraction: 2, periodSeconds: 3 } }],
    ["a flicker period of 0", { flicker: { amountFraction: 0.2, periodSeconds: 0 } }],
    ["a selectable index past the end", { selectable: [{ index: 3, id: "p", label: "P" }] }],
    ["a selectable point without a label", { selectable: [{ index: 0, id: "p" }] }],
    [
      "a selectable id twice",
      {
        selectable: [
          { index: 0, id: "p", label: "P" },
          { index: 1, id: "p", label: "Q" },
        ],
      },
    ],
    ["a non-boolean showLabel", { selectable: [{ index: 0, id: "p", label: "P", showLabel: "yes" }] }],
    ["no provenance", { provenance: undefined }],
  ];
  it.each(bad)("%s throws bad-fixed-points at the call and adds nothing", (_name, over) => {
    const scene = sceneWith();
    expect(codeOf(() => scene.addFixedPoints(cloud(over)))).toBe("bad-fixed-points");
    expect(codeOf(() => scene.addFixedPoints(cloud()))).toBeUndefined();
  });

  it("a set or point id already in the scene throws duplicate-id; a centre the scene lacks throws bad-fixed-points when built", () => {
    expect(codeOf(() => sceneWith(cloud()).addFixedPoints(cloud()))).toBe("duplicate-id");
    expect(codeOf(() => sceneWith().addFixedPoints(cloud({ id: "earth" })))).toBe("duplicate-id");
    expect(
      codeOf(() => sceneWith().addFixedPoints(cloud({ selectable: [{ index: 0, id: "earth", label: "E" }] }))),
    ).toBe("duplicate-id");
    expect(codeOf(() => sceneWith(cloud({ center: "mars" })).check())).toBe("bad-fixed-points");
  });

  it("keeps its own copy: editing the caller's arrays after the call changes nothing drawn", async () => {
    const sizesPx = [2, 4, 6];
    const scene = sceneWith(cloud({ sizesPx }));
    sizesPx[0] = 99;
    const [view] = await viewsOf(scene);
    expect([...(view!.points.geometry.getAttribute("pointSize").array as Float32Array)]).toEqual([2, 4, 6]);
  });
});

describe("FixedPointsView: what reaches the GPU", () => {
  it("puts each point's colour (sRGB, as linear) and size into the attributes, one batched draw per call", async () => {
    const views = await viewsOf(sceneWith(cloud(), cloud({ id: "other", selectable: [] })));
    expect(views).toHaveLength(2);
    const [view] = views;
    expect(view!.group.children).toHaveLength(1);
    const colors = view!.points.geometry.getAttribute("color").array as Float32Array;
    const expected = new Color().setRGB(1, 0.5, 0.25, SRGBColorSpace);
    expect(colors[3]).toBeCloseTo(expected.r, 6);
    expect(colors[4]).toBeCloseTo(expected.g, 6);
    expect(colors[5]).toBeCloseTo(expected.b, 6);
    expect([...(view!.points.geometry.getAttribute("pointSize").array as Float32Array)]).toEqual([2, 4, 6]);
    expect(view!.points.material.map).toBeInstanceOf(DataTexture); // dotMaterial's round dot
    expect(view!.points.material.blending).not.toBe(AdditiveBlending);
  });

  it("a host picture replaces the round dot; additive blending stops depth writes", async () => {
    const asked: string[] = [];
    const image = { addEventListener: () => undefined, removeEventListener: () => undefined };
    vi.stubGlobal("document", {
      createElementNS: () =>
        Object.defineProperty({ ...image }, "src", { set: (url: string) => asked.push(url), configurable: true }),
    });
    const [view] = await viewsOf(sceneWith(cloud({ picture: "data:image/png;base64,AAAA", blending: "additive" })));
    const material = view!.points.material;
    expect(material.map).not.toBeNull();
    expect(material.map).not.toBeInstanceOf(DataTexture);
    expect(asked).toEqual(["data:image/png;base64,AAAA"]);
    expect(material.alphaTest).toBe(0);
    expect(material.blending).toBe(AdditiveBlending);
    expect(material.depthWrite).toBe(false);
  });

  it("its shader patch lands on three's own point shader: size per point, wobble, clip clamp, stock log depth kept", async () => {
    const [view] = await viewsOf(sceneWith(cloud({ flicker: { amountFraction: 0.3, periodSeconds: 2 } })));
    const shader = {
      vertexShader: ShaderLib.points.vertexShader,
      fragmentShader: ShaderLib.points.fragmentShader,
      uniforms: UniformsUtils.clone(ShaderLib.points.uniforms),
    } as unknown as WebGLProgramParametersWithUniforms;
    view!.points.material.onBeforeCompile(shader, {} as WebGLRenderer);
    for (const text of Object.values(FIXED_POINTS_GLSL)) expect(shader.vertexShader).toContain(text);
    expect(shader.vertexShader).not.toContain("gl_PointSize = size;");
    for (const kept of ["#include <logdepthbuf_vertex>", "#include <logdepthbuf_pars_vertex>"])
      expect(shader.vertexShader).toContain(kept);
    for (const [, name] of shader.vertexShader.matchAll(/#include <(\w+)>/g))
      expect(ShaderChunk, name).toHaveProperty(name!);
    const flicker = shader.uniforms.uFlicker as { value: number[] };
    const origin = new FloatingOrigin();
    view!.sync([0, 0, 0], trueScale);
    const camera = cameraToward(view!.absolute(), origin);
    view!.place(origin, camera, 400, 400, 0.5, true);
    expect(flicker.value[0]).toBe(0); // reduced motion: no wobble
    expect(view!.place(origin, camera, 400, 400, 0.5, false)).toBe(true); // a wobbling set keeps the draw rule awake
    expect(flicker.value[0]).toBeCloseTo(0.3);
  });
});

describe("FixedPointsView: places, taps, focus and cards", () => {
  it("rewrites the 32-bit positions about the floating origin, so a point the camera is flown to sits at the origin exactly", async () => {
    const [view] = await viewsOf(sceneWith(cloud()));
    const centre: [number, number, number] = [10, 20, 30];
    view!.sync(centre, trueScale);
    const origin = new FloatingOrigin();
    origin.set(view!.memberAbsolute("cloud-b")!);
    const camera = cameraToward(view!.absolute(), origin);
    expect(view!.place(origin, camera, 400, 400, 0, false)).toBe(true);
    const positions = view!.points.geometry.getAttribute("position").array as Float32Array;
    expect([positions[3], positions[4], positions[5]]).toEqual([0, 0, 0]);
    expect(view!.place(origin, camera, 400, 400, 0, false)).toBe(false); // nothing moved: no rewrite, no wake
  });

  it("a tap on the selectable point returns its id; focus, framing and its label go through the scene targets", async () => {
    const [view] = await viewsOf(sceneWith(cloud()));
    view!.sync([0, 0, 0], trueScale);
    const origin = new FloatingOrigin();
    const at = view!.memberAbsolute("cloud-b")!;
    const camera = cameraToward(at, origin);
    view!.place(origin, camera, 400, 300, 0, false);
    const candidates = pickCandidatesOf({
      objects: [],
      bodyIdFor: () => null,
      bodyScreens: [],
      widthPx: 400,
      heightPx: 300,
      canvas: { getBoundingClientRect: () => ({ left: 0, top: 0 }) },
      bodySetViews: [view!],
    });
    expect(pickTarget(candidates, 200, 150, "touch")).toBe("cloud-b");
    expect(pickTarget(candidates, 20, 20, "touch")).toBeNull();
    const targets = {
      bodyIdFor: () => null,
      placed: new Map(),
      absoluteOf: () => [0, 0, 0],
      groupViews: [],
      sunCentredViews: [],
      trackedViews: [],
      fixedPointViews: [view!],
      timeUtcMs: 0,
      policy: trueScale,
      placement: {} as ScenePlacement,
    } as SceneTargets;
    expect(focusAbsoluteOf(targets, "cloud-b")).toEqual(at);
    expect(labelPositionOf(targets, "cloud-b")).toEqual(at);
    expect(focusAbsoluteOf(targets, "cloud")).toEqual(view!.absolute());
    expect(framedViewOf(targets, "cloud")).toBe(view);
    expect(view!.extentUnits()).toBeGreaterThan(0);
  });

  it("the set is a listed menu item with a Focus choice, each selectable point an unlisted card with the set's provenance, and the reach covers the set", () => {
    const definition = definitionOf(sceneWith(cloud()));
    const objects = definition.experience.objects;
    expect(objects.find(({ id }) => id === "cloud")).toMatchObject({ label: "Cloud", provenance });
    expect(objects.find(({ id }) => id === "cloud-b")).toMatchObject({
      label: "Point B",
      listed: false,
      showLabel: true,
      description: "A made-up point.",
      provenance,
    });
    expect(
      definition.experience.cameraPresets.some(({ request }) => "target" in request && request.target === "cloud"),
    ).toBe(true);
    const farthest = Math.hypot(47, 0.5) * PC_KM;
    expect(definition.camera?.cover?.farthestKm()).toBeCloseTo(2 * farthest, -6);
    expect(definitionOf(sceneWith()).fixedPoints).toBeUndefined();
  });
});

describe("one view per viewer (API-03)", () => {
  it("two viewers of one scene draw from separate views: moving one's origin leaves the other's positions alone", async () => {
    const scene = sceneWith(cloud());
    const [a] = await viewsOf(scene);
    const [b] = await viewsOf(scene);
    expect(a).not.toBe(b);
    expect(a!.points.geometry).not.toBe(b!.points.geometry);
    for (const view of [a!, b!]) view.sync([0, 0, 0], trueScale);
    const near = new FloatingOrigin();
    near.set(a!.memberAbsolute("cloud-b")!);
    const far = new FloatingOrigin();
    a!.place(near, cameraToward(a!.absolute(), near), 400, 400, 0, false);
    b!.place(far, cameraToward(b!.absolute(), far), 400, 400, 0, false);
    const positionsOf = (view: FixedPointsView) => view.points.geometry.getAttribute("position").array as Float32Array;
    expect(positionsOf(a!)[3]).toBe(0);
    expect(positionsOf(b!)[3]).toBeGreaterThan(1e10);
  });
});
