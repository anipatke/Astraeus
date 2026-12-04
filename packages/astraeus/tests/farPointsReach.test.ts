// O-103 T-469: can a scene hold fixed points 27-112 pc out? A made-up cloud (seeded, no catalogue data) is put through the real scale policies,
// render axes, floating origin and camera pose, and its vertices through an emulated 32-bit vertex stage (every product and sum rounded to
// float32, as a GPU does), against the same projection in 64 bits. Geometry only: no WebGL, no timing.
import { describe, expect, it } from "vitest";
import { Matrix4, PerspectiveCamera, Vector3 } from "three";
import { createOrbitCameraState, poseCamera, resolveCamera } from "../src/app/CameraController";
import { FloatingOrigin } from "../src/app/floatingOrigin";
import { liveReach, lookOutFar, TRACKED_DEFAULT_DISTANCE } from "../src/app/sceneFraming";
import { DEFAULT_CAMERA_FAR } from "../src/app/experienceDefinition";
import { eqjToRenderVector, type RenderVector } from "../src/app/renderCoordinates";
import { EQUATORIAL_UP, orbitBasis } from "../src/app/viewUp";
import { readableScale, trueScale, type ScalePolicy } from "../src/presentation/scalePolicy";
import { Scene } from "../src/api";
import { earth, sun } from "../src/api/bodies";
import { definitionOf } from "../src/api/definitionOf";

const PC_KM = 3.0856775814913673e13;
const AU_KM = 149_597_870.7;
const f = Math.fround;
/** Device pixels: a phone at 375x667 CSS px and pixel ratio 3, and a 1280x720 desktop at ratio 1. */
const VIEWPORTS = [
  { name: "phone", width: 1125, height: 2001 },
  { name: "desktop", width: 1280, height: 720 },
] as const;

function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A made-up cloud: a 3 pc core and a sparse halo whose distances spread from 27 to 112 pc along one made-up direction, in EQJ km from the scene centre. */
function madeUpCloud(count: number): Float64Array {
  const random = seeded(469);
  const [ra, dec] = [(60 * Math.PI) / 180, (20 * Math.PI) / 180];
  const axis = [Math.cos(dec) * Math.cos(ra), Math.cos(dec) * Math.sin(ra), Math.sin(dec)];
  const out = new Float64Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    const halo = i % 5 === 0;
    const along = halo ? 27 + 85 * random() : 47 + 6 * (random() - 0.5);
    const across = (halo ? 9 : 3) * Math.cbrt(random());
    const [u, v] = [2 * Math.PI * random(), Math.acos(2 * random() - 1)];
    const side = [Math.sin(v) * Math.cos(u), Math.sin(v) * Math.sin(u), Math.cos(v)];
    for (let k = 0; k < 3; k += 1) out[i * 3 + k] = (along * axis[k] + across * side[k]) * PC_KM;
  }
  return out;
}

/** Scene-centre km (EQJ) -> scaled render axes, as every drawn thing is placed. */
function toRender(km: Float64Array, policy: ScalePolicy): Float64Array {
  const out = new Float64Array(km.length);
  for (let i = 0; i < km.length; i += 3) {
    const r = eqjToRenderVector(policy.mapPosition([km[i], km[i + 1], km[i + 2]]));
    out.set(r, i);
  }
  return out;
}

type Storage = "scene-centre" | "anchor" | "origin";

/**
 * What the GPU would hold, in 32 bits: positions about the scene centre; about an anchor (the cloud's mean) with the anchor in the object's
 * place; or about the floating origin, rewritten from 64 bits whenever the origin moves (`origin`).
 */
function attributes(
  render: Float64Array,
  storage: Storage,
  origin?: FloatingOrigin,
): { values: Float32Array; anchor: RenderVector } {
  const anchor: RenderVector = [0, 0, 0];
  if (storage === "origin") for (let k = 0; k < 3; k += 1) anchor[k] = origin!.scaledCameraOrigin[k];
  if (storage === "anchor") {
    for (let i = 0; i < render.length; i += 3) for (let k = 0; k < 3; k += 1) anchor[k] += render[i + k];
    for (let k = 0; k < 3; k += 1) anchor[k] /= render.length / 3;
  }
  const values = new Float32Array(render.length);
  for (let i = 0; i < render.length; i += 3) for (let k = 0; k < 3; k += 1) values[i + k] = render[i + k] - anchor[k];
  return { values, anchor };
}

interface Projected {
  /** Screen px (NaN when behind the camera), 64-bit reference and 32-bit emulation. */
  readonly exact: Float64Array;
  readonly gpu: Float64Array;
  /** View-space depth w (64-bit) and the 24-bit log depth the GPU would store. */
  readonly w: Float64Array;
  readonly depth: Float64Array;
}

/** One frame: the real camera pose for the state, then every vertex through modelView and projection in both precisions. */
function project(
  camera: PerspectiveCamera,
  origin: FloatingOrigin,
  render: Float64Array,
  stored: { values: Float32Array; anchor: RenderVector },
  viewport: { width: number; height: number },
): Projected {
  camera.updateMatrixWorld(true);
  const objectLocal = origin.toLocal(stored.anchor);
  const model = new Matrix4().makeTranslation(objectLocal[0], objectLocal[1], objectLocal[2]);
  const mv = new Matrix4().multiplyMatrices(camera.matrixWorldInverse, model).elements.map(f);
  const p = camera.projectionMatrix.elements.map(f);
  const fc = f(2 / Math.log2(camera.far + 1));
  const n = render.length / 3;
  const out: Projected = {
    exact: new Float64Array(n * 2),
    gpu: new Float64Array(n * 2),
    w: new Float64Array(n),
    depth: new Float64Array(n),
  };
  const v = new Vector3();
  for (let i = 0; i < n; i += 1) {
    const [x, y, z] = [stored.values[i * 3], stored.values[i * 3 + 1], stored.values[i * 3 + 2]];
    const view = [0, 1, 2].map((r) => f(f(f(f(mv[r] * x) + f(mv[r + 4] * y)) + f(mv[r + 8] * z)) + mv[r + 12]));
    const clip = [0, 1, 3].map((r) =>
      f(f(f(f(p[r] * view[0]) + f(p[r + 4] * view[1])) + f(p[r + 8] * view[2])) + p[r + 12]),
    );
    const local = origin.toLocal([render[i * 3], render[i * 3 + 1], render[i * 3 + 2]]);
    v.set(local[0], local[1], local[2]).applyMatrix4(camera.matrixWorldInverse);
    const w = -v.z;
    out.w[i] = w;
    const front = w > 0;
    const exactNdc = v.applyMatrix4(camera.projectionMatrix);
    out.exact[i * 2] = front ? (exactNdc.x * 0.5 + 0.5) * viewport.width : NaN;
    out.exact[i * 2 + 1] = front ? (exactNdc.y * 0.5 + 0.5) * viewport.height : NaN;
    // A vertex the 32-bit stage puts behind the camera is lost (NaN) even when it is really in front.
    const gpuFront = front && clip[2] > 0;
    out.gpu[i * 2] = gpuFront ? (f(clip[0] / clip[2]) * 0.5 + 0.5) * viewport.width : NaN;
    out.gpu[i * 2 + 1] = gpuFront ? (f(clip[1] / clip[2]) * 0.5 + 0.5) * viewport.height : NaN;
    // three's logdepthbuf chunks: vFragDepth = 1 + w, gl_FragDepth = log2(vFragDepth) * logDepthBufFC * 0.5, stored in a 24-bit buffer.
    out.depth[i] = Math.floor(Math.min(1, f(Math.log2(f(1 + clip[2])) * fc * 0.5)) * 0xffffff);
  }
  return out;
}

interface Run {
  maxErrorPx: number;
  maxJitterPx: number;
  /** The nearest in-view member's depth as a multiple of the near plane (below 1: clipped away). */
  nearestPerNear: number;
  inView: number;
  nearCulled: number;
  farCulled: number;
  depthPairs: number;
  depthWrong: number;
}

/** Depth order among members drawn within 4 px of each other (the ones a wrong order would show). */
function countDepthOrder(now: Projected, run: Run): void {
  const n = now.w.length;
  for (let i = 0; i < n; i += 1) {
    if (!(now.w[i] > 0)) continue;
    for (let j = i + 1; j < n; j += 1) {
      if (!(now.w[j] > 0) || now.w[i] === now.w[j]) continue;
      if (Math.hypot(now.exact[i * 2] - now.exact[j * 2], now.exact[i * 2 + 1] - now.exact[j * 2 + 1]) > 4) continue;
      run.depthPairs += 1;
      if (Math.sign(now.depth[i] - now.depth[j]) !== Math.sign(now.w[i] - now.w[j])) run.depthWrong += 1;
    }
  }
}

function onScreen(now: Projected, i: number, viewport: { width: number; height: number }): boolean {
  const [x, y] = [now.exact[i * 2], now.exact[i * 2 + 1]];
  return now.w[i] > 0 && x >= 0 && x <= viewport.width && y >= 0 && y <= viewport.height;
}

/** One in-view member's clipping and its 32-bit error now and since the last frame. */
function countMember(now: Projected, previous: Projected | null, i: number, camera: PerspectiveCamera, run: Run): void {
  run.inView += 1;
  if (now.w[i] < camera.near) run.nearCulled += 1;
  run.nearestPerNear = Math.min(run.nearestPerNear, now.w[i] / camera.near);
  if (now.w[i] > camera.far) run.farCulled += 1;
  const ex = now.gpu[i * 2] - now.exact[i * 2];
  const ey = now.gpu[i * 2 + 1] - now.exact[i * 2 + 1];
  if (Number.isNaN(ex)) {
    run.maxErrorPx = Infinity;
    return;
  }
  run.maxErrorPx = Math.max(run.maxErrorPx, Math.hypot(ex, ey));
  if (previous === null || !(previous.w[i] > 0)) return;
  const px = previous.gpu[i * 2] - previous.exact[i * 2];
  const py = previous.gpu[i * 2 + 1] - previous.exact[i * 2 + 1];
  run.maxJitterPx = Math.max(run.maxJitterPx, Math.hypot(ex - px, ey - py));
}

/** Runs a camera path, measuring the 32-bit error, its frame-to-frame change (jitter), clipping and depth order. */
function measure(
  frames: number,
  pose: (frame: number, camera: PerspectiveCamera, origin: FloatingOrigin) => void,
  render: Float64Array,
  storage: Storage,
  viewport: { width: number; height: number },
): Run {
  const camera = new PerspectiveCamera(45, viewport.width / viewport.height, 0.05, DEFAULT_CAMERA_FAR);
  const origin = new FloatingOrigin();
  let stored = attributes(render, storage, origin);
  const run: Run = {
    maxErrorPx: 0,
    maxJitterPx: 0,
    nearestPerNear: Infinity,
    inView: 0,
    nearCulled: 0,
    farCulled: 0,
    depthPairs: 0,
    depthWrong: 0,
  };
  let previous: Projected | null = null;
  for (let frame = 0; frame < frames; frame += 1) {
    pose(frame, camera, origin);
    if (storage === "origin" && stored.anchor.some((value, k) => value !== origin.scaledCameraOrigin[k]))
      stored = attributes(render, storage, origin);
    const now = project(camera, origin, render, stored, viewport);
    for (let i = 0; i < now.w.length; i += 1)
      if (onScreen(now, i, viewport)) countMember(now, previous, i, camera, run);
    if (frame % 10 === 0) countDepthOrder(now, run);
    previous = now;
  }
  return run;
}

const REPORT = process.env.ASTRAEUS_REACH_REPORT === "1";
const CLOUD_KM = madeUpCloud(900);
const EARTH_KM = [AU_KM, 0, 0];

function centreOf(render: Float64Array): RenderVector {
  const c: RenderVector = [0, 0, 0];
  for (let i = 0; i < render.length; i += 3) for (let k = 0; k < 3; k += 1) c[k] += render[i + k];
  return c.map((value) => value / (render.length / 3)) as RenderVector;
}

/** The angles that make the look-out camera face `direction` (render axes), inverting `directionAt`. */
function anglesToward(direction: RenderVector): { azimuth: number; elevation: number } {
  const { east, south } = orbitBasis(EQUATORIAL_UP);
  const dot = (a: readonly number[], b: readonly number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const length = Math.hypot(...direction);
  const unit = direction.map((value) => value / length);
  return { elevation: Math.asin(dot(unit, EQUATORIAL_UP)), azimuth: Math.atan2(dot(unit, east), dot(unit, south)) };
}

/** The Earth view: standing in Earth (1 AU from the scene centre) looking at the cloud, panning a little each frame at 40 degrees. */
function earthView(policy: ScalePolicy, far: number) {
  const render = toRender(CLOUD_KM, policy);
  const earth = eqjToRenderVector(policy.mapPosition(EARTH_KM));
  const centre = centreOf(render);
  const toward = anglesToward(centre.map((value, k) => value - earth[k]) as RenderVector);
  const state = createOrbitCameraState(16, "earth");
  state.lookOut = { fovDeg: 40 };
  return {
    render,
    pose: (frame: number, camera: PerspectiveCamera, origin: FloatingOrigin) => {
      state.targetAzimuth = toward.azimuth + 0.0004 * (frame - 60);
      state.targetElevation = toward.elevation + 0.0002 * (frame - 60);
      resolveCamera(state, earth, origin, 1 / 60, 1, EQUATORIAL_UP, true);
      poseCamera(camera, state, 0, origin, lookOutFar(far, state.cameraAbsolute, new Map([["earth", earth]])));
    },
  };
}

/** An orbit about the cloud's centre that closes from 20 pc to 0.3 pc while turning, so the camera ends inside the core. */
function orbitThrough(policy: ScalePolicy, far: number) {
  const render = toRender(CLOUD_KM, policy);
  const centre = centreOf(render);
  const unitsPerPc = policy.linearUnitsPerKm! * PC_KM;
  const state = createOrbitCameraState(20 * unitsPerPc, "cloud");
  return {
    render,
    pose: (frame: number, camera: PerspectiveCamera, origin: FloatingOrigin) => {
      state.targetDistance = 20 * unitsPerPc * Math.pow(0.3 / 20, frame / 119);
      state.targetAzimuth = 0.02 * frame;
      resolveCamera(state, centre, origin, 1 / 60, 1, EQUATORIAL_UP, true);
      poseCamera(camera, state, 0, origin, far);
    },
  };
}

/** The camera flown to one member (a tap): orbiting it at the engine's default distance for a point target (0.3 Earth radii). */
function focusOnMember(policy: ScalePolicy, far: number, member: number) {
  const render = toRender(CLOUD_KM, policy);
  const at: RenderVector = [render[member * 3], render[member * 3 + 1], render[member * 3 + 2]];
  const state = createOrbitCameraState(TRACKED_DEFAULT_DISTANCE, "member");
  return {
    render,
    pose: (frame: number, camera: PerspectiveCamera, origin: FloatingOrigin) => {
      state.targetAzimuth = 0.02 * frame;
      resolveCamera(state, at, origin, 1 / 60, 1, EQUATORIAL_UP, true);
      poseCamera(camera, state, 0, origin, far);
    },
  };
}

/** The far plane the scene's existing `cover` rule (I-114) gives when the farthest thing drawn is 112 pc from the scene centre (cover is twice that). */
function coverFar(policy: ScalePolicy, aspect: number): number {
  return liveReach({ cover: { farthestKm: () => 2 * 112 * PC_KM } }, policy, aspect).far!;
}

describe("fixed points at 27-112 pc (O-103 T-469 reach trial)", () => {
  it("the default far plane draws none of them; the far the existing cover rule gives for them draws them all", () => {
    for (const policy of [trueScale, readableScale]) {
      const atDefault = earthView(policy, DEFAULT_CAMERA_FAR);
      const defaultFar = measure(1, atDefault.pose, atDefault.render, "origin", VIEWPORTS[1]);
      expect(defaultFar.inView).toBeGreaterThan(800);
      expect(defaultFar.farCulled).toBe(defaultFar.inView);
      const far = coverFar(policy, VIEWPORTS[1].width / VIEWPORTS[1].height);
      const view = earthView(policy, far);
      const declared = measure(1, view.pose, view.render, "origin", VIEWPORTS[1]);
      expect(declared.inView).toBe(defaultFar.inView);
      expect(declared.farCulled).toBe(0);
      if (REPORT)
        console.log(policy.id, { farUnits: far, defaultFarCulled: defaultFar.farCulled, inView: declared.inView });
    }
  });

  for (const storage of ["origin", "anchor", "scene-centre"] as const)
    for (const policy of [trueScale, readableScale])
      for (const viewport of VIEWPORTS)
        it(`${storage} storage, ${policy.id}, ${viewport.name}: under 0.5 px jitter and correct depth order in the Earth view and through the core`, () => {
          const far = coverFar(policy, viewport.width / viewport.height);
          const earth = earthView(policy, far);
          const look = measure(120, earth.pose, earth.render, storage, viewport);
          const orbit = orbitThrough(policy, far);
          const through = measure(120, orbit.pose, orbit.render, storage, viewport);
          if (REPORT) console.log(storage, policy.id, viewport.name, { look, through });
          for (const run of [look, through]) {
            expect(run.maxJitterPx).toBeLessThan(0.5);
            expect(run.maxErrorPx).toBeLessThan(0.5);
            expect(run.depthPairs).toBeGreaterThan(0);
            expect(run.depthWrong).toBe(0);
          }
        });

  it("flown to one member, only positions rewritten about the floating origin keep that member where the camera looks", () => {
    const viewport = VIEWPORTS[0];
    const results: Record<string, number> = {};
    for (const storage of ["origin", "anchor", "scene-centre"] as const) {
      const view = focusOnMember(trueScale, coverFar(trueScale, viewport.width / viewport.height), 1);
      const run = measure(60, view.pose, view.render, storage, viewport);
      results[storage] = run.maxErrorPx;
      if (storage === "origin") {
        expect(run.maxJitterPx).toBeLessThan(0.5);
        expect(run.maxErrorPx).toBeLessThan(0.5);
      }
    }
    if (REPORT) console.log("focused member, max error px", results);
    // The fixed 32-bit spacing at 1e11 Earth radii is thousands of Earth radii: the member is drawn nowhere near the camera's target.
    expect(results.anchor).toBeGreaterThan(100);
    expect(results["scene-centre"]).toBeGreaterThan(100);
  });
});

describe("the fixed-point layer at 27-112 pc (O-103 T-470)", () => {
  it("its own reach covers the cloud, and its rewrite keeps a flown-to member at the floating origin", async () => {
    const count = CLOUD_KM.length / 3;
    const scene = new Scene()
      .addBody(sun)
      .addBody(earth)
      .addFixedPoints({
        id: "reach-cloud",
        label: "Reach cloud",
        plane: "EQJ",
        positionsKm: CLOUD_KM,
        colors: new Float32Array(3 * count).fill(1),
        sizesPx: new Float32Array(count).fill(2),
        selectable: [{ index: 1, id: "reach-member", label: "Member" }],
        provenance: { sourceType: "illustrative", sources: ["Made up"], accuracy: "None claimed.", notes: "Fixture." },
      });
    const definition = definitionOf(scene);
    let farthest = 0;
    for (let i = 0; i < CLOUD_KM.length; i += 3)
      farthest = Math.max(farthest, Math.hypot(CLOUD_KM[i]!, CLOUD_KM[i + 1]!, CLOUD_KM[i + 2]!));
    const cover = definition.camera?.cover;
    expect(cover?.farthestKm()).toBeCloseTo(2 * farthest, -6);
    for (const policy of [trueScale, readableScale]) {
      const far = liveReach({ cover: cover! }, policy, 16 / 9).far!;
      expect(far).toBeGreaterThan(policy.mapPosition([farthest, 0, 0])[0]!);
    }
    await definition.prepare?.();
    const view = definition.fixedPoints![0]!();
    view.sync([0, 0, 0], trueScale);
    const origin = new FloatingOrigin();
    origin.set(view.memberAbsolute("reach-member")!);
    view.place(origin, new PerspectiveCamera(40, 1, 0.1, 1e13), 400, 400, 0, false);
    const positions = view.points.geometry.getAttribute("position").array as Float32Array;
    expect([positions[3], positions[4], positions[5]]).toEqual([0, 0, 0]);
  });
});
