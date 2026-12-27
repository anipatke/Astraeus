// O-116 T-534: the orbit camera holds a slide (pan). Made-up scenes only, at a small scale and at thousands of light-years.
import { PerspectiveCamera, Vector3 } from "three";
import { describe, expect, it } from "vitest";
import { catalogue } from "../src/assets/catalogue";
import { readableScale, trueScale } from "../src/presentation/scalePolicy";
import { BodySetView } from "../src/app/BodySetView";
import { familiesWithPalette, validateBodySet } from "../src/app/bodySet";
import type { ChebyshevEphemeris } from "../src/core/chebyshevEphemeris";
import { createEphemerisGroup } from "../src/core/ephemerisGroup";
import { createProvenance } from "../src/core/provenance";
import { createOrbitCameraState, poseCamera, resolveCamera, type OrbitCameraState } from "../src/app/CameraController";
import { easeSlideTo, nudgeView, slideLength, slideView } from "../src/app/cameraSlide";
import { clearDistance, slidNear, type SolidBall } from "../src/app/slideClearance";
import {
  cameraTargetAbsolute,
  rescaleCameraForPolicy,
  stepCameraTarget,
  type CameraStepInput,
} from "../src/app/sceneCamera";
import type { SceneTargets } from "../src/app/sceneTargets";
import type { RenderVector } from "../src/app/renderCoordinates";
import { FloatingOrigin } from "../src/app/floatingOrigin";
import { EQUATORIAL_UP } from "../src/app/viewUp";
import { placeScene, stepAndPoseCamera } from "../src/app/sceneFrame";
import { makeContext, T0 } from "./helpers/frameContext";

/** Scaled units (Earth radii) in a light-year. */
const LY = 9.4607e12 / 6371;
const ECLIPTIC: RenderVector = [0, Math.cos(0.409), Math.sin(0.409)];
const SCALES = [
  { name: "small", at: [60, 5, -8] as RenderVector, distance: 12 },
  {
    name: "5,000 light-years away, framed at 1 light-year",
    at: [5000 * LY, 0, 200 * LY] as RenderVector,
    distance: LY,
  },
  { name: "thousands of light-years across", at: [0, 0, 0] as RenderVector, distance: 4000 * LY },
];

function orbiting(distance: number, azimuth = 2, elevation = 0.4): OrbitCameraState {
  const state = createOrbitCameraState(distance, "it");
  state.azimuth = state.targetAzimuth = azimuth;
  state.elevation = state.targetElevation = elevation;
  return state;
}

/** One frame: the camera resolved about `at` and posed, as the scene does it. */
function shoot(
  state: OrbitCameraState,
  at: RenderVector,
  aspect = 1.5,
  up: RenderVector = EQUATORIAL_UP,
  origin = new FloatingOrigin(),
) {
  resolveCamera(state, at, origin, 1 / 60, 1, up);
  const camera = new PerspectiveCamera(45, aspect);
  poseCamera(camera, state, 0, origin, state.distance * 10, up);
  camera.updateMatrixWorld();
  /** Where an absolute point falls on a canvas `heightPx` high, CSS px from its centre, down positive. */
  const px = (point: RenderVector, heightPx: number) => {
    const p = new Vector3(...origin.toLocal(point)).project(camera);
    return { x: (p.x * heightPx * aspect) / 2, y: (-p.y * heightPx) / 2 };
  };
  return { camera, px };
}

describe.each(SCALES)("a slide, $name", ({ at, distance }) => {
  it.each([
    { height: 300, aspect: 0.5, zoom: 1, up: EQUATORIAL_UP },
    { height: 900, aspect: 2, zoom: 0.2, up: EQUATORIAL_UP },
    { height: 700, aspect: 1.5, zoom: 3, up: ECLIPTIC },
  ])("keeps the focus under the pointer ($height px high, zoom $zoom)", ({ height, aspect, zoom, up }) => {
    const state = orbiting(distance * zoom);
    shoot(state, at, aspect, up);
    for (const [dx, dy] of [
      [40, 0],
      [0, -65],
      [-13, 22],
    ])
      slideView(state, dx, dy, height, up, Infinity);
    const seen = shoot(state, at, aspect, up).px(at, height);
    expect(seen.x).toBeCloseTo(27, 1);
    expect(seen.y).toBeCloseTo(-43, 1);
  });

  it("stays when the camera turns and zooms: both work round the new centre", () => {
    const state = orbiting(distance);
    shoot(state, at);
    slideView(state, 80, 30, 600, EQUATORIAL_UP, Infinity);
    shoot(state, at);
    const centre = [...state.targetAbsolute] as RenderVector;
    state.azimuth = state.targetAzimuth = 5;
    state.distance = state.targetDistance = distance / 2;
    const seen = shoot(state, at).px(centre, 600);
    expect(state.targetAbsolute).toEqual(centre);
    expect(Math.hypot(seen.x, seen.y)).toBeLessThan(0.1);
  });

  it("follows a moving focus at the same offset", () => {
    const state = orbiting(distance);
    shoot(state, at);
    slideView(state, 80, 30, 600, EQUATORIAL_UP, Infinity);
    const before = shoot(state, at).px(at, 600);
    const moved = at.map((v, i) => v + distance * (i + 1)) as unknown as RenderVector;
    const after = shoot(state, moved).px(moved, 600);
    expect(after.x).toBeCloseTo(before.x, 1);
    expect(after.y).toBeCloseTo(before.y, 1);
  });

  it("does not jitter as the floating origin moves with it", () => {
    const state = orbiting(distance);
    const origin = new FloatingOrigin();
    shoot(state, at, 1.5, EQUATORIAL_UP, origin);
    for (let i = 1; i <= 200; i += 1) {
      slideView(state, 1, 0, 600, EQUATORIAL_UP, Infinity);
      const { camera, px } = shoot(state, at, 1.5, EQUATORIAL_UP, origin);
      expect(Math.abs(px(at, 600).x - i)).toBeLessThan(0.1);
      expect(Math.abs(camera.position.length() / distance)).toBeLessThan(10); // what reaches the graphics card stays near zero
    }
  });
});

describe("the slide's limit and glides", () => {
  it("stops at the limit, slides along it and comes back in", () => {
    const state = orbiting(10);
    shoot(state, [0, 0, 0]);
    slideView(state, -100_000, 0, 600, EQUATORIAL_UP, 25);
    expect(slideLength(state)).toBeCloseTo(25, 9);
    slideView(state, 0, 50, 600, EQUATORIAL_UP, 25);
    expect(slideLength(state)).toBeCloseTo(25, 9);
    slideView(state, 300, 0, 600, EQUATORIAL_UP, 25);
    expect(slideLength(state)).toBeLessThan(25);
  });

  it("taken up during a glide starts from the picture as shown", () => {
    const state = orbiting(10);
    state.transition = [4, 1, -2];
    state.offCentre = true;
    shoot(state, [0, 0, 0]);
    const shown = [...state.targetAbsolute];
    slideView(state, 0, 0, 600, EQUATORIAL_UP, 1);
    shoot(state, [0, 0, 0]);
    state.targetAbsolute.forEach((v, i) => expect(v).toBeCloseTo(shown[i], 9));
  });

  it("eases away without a jump, and in one frame under reduced motion", () => {
    const state = orbiting(10);
    slideView(state, 100, 40, 600, EQUATORIAL_UP, 25);
    shoot(state, [0, 0, 0]);
    const shown = [...state.targetAbsolute];
    easeSlideTo(state, [0, 0, 0]);
    state.targetAbsolute.forEach((_, i) => expect(state.transition[i]).toBeCloseTo(shown[i], 9));
    resolveCamera(state, [0, 0, 0], new FloatingOrigin(), 1 / 60, 1, EQUATORIAL_UP, true);
    expect(state.targetAbsolute).toEqual([0, 0, 0]);
    expect(state.offCentre).toBe(false);
  });

  it("does nothing while looking out", () => {
    const state = orbiting(10);
    state.lookOut = { fovDeg: 60 };
    slideView(state, 100, 40, 600, EQUATORIAL_UP, 25);
    expect(state.pan).toEqual([0, 0, 0]);
  });
});

describe("a slid camera and requests", () => {
  const positions = new Map<string, RenderVector>([
    ["earth", [0, 0, 0]],
    ["moon", [60, 0, 0]],
  ]);
  const targets = {
    bodyIdFor: (id: string) => (catalogue.has(id) ? id : null),
    placed: positions,
    absoluteOf: (id: string) => positions.get(id) ?? [0, 0, 0],
    groupViews: [],
    sunCentredViews: [],
    trackedViews: [],
    bodySetViews: [],
    timeUtcMs: 0,
    policy: readableScale,
    placement: {},
  } as unknown as SceneTargets;
  const slid = (reach: CameraStepInput["reach"] = {}): CameraStepInput => {
    const camState = createOrbitCameraState(16, "moon");
    camState.pan = [3, -2, 1];
    camState.offCentre = true;
    return {
      camState,
      controls: { cameraRequest: null },
      targets,
      frame: { centre: "earth", span: 60, bodies: catalogue },
      catalogue,
      reach,
      fovDeg: 45,
      viewUp: EQUATORIAL_UP,
      firstFrame: false,
      previousUp: null,
    };
  };
  const run = (step: CameraStepInput, seconds = 1 / 60) => {
    stepCameraTarget(step);
    resolveCamera(step.camState, cameraTargetAbsolute(step.camState, targets), new FloatingOrigin(), seconds, 1);
  };

  it.each([
    { name: "focus on the same object", request: { kind: "focus", target: "moon" }, end: [60, 0, 0] },
    { name: "follow of the same object", request: { kind: "follow", target: "moon" }, end: [60, 0, 0] },
    { name: "focus on another", request: { kind: "focus", target: "earth" }, end: [0, 0, 0] },
    { name: "overview", request: { kind: "overview" }, end: [0, 0, 0] },
    {
      name: "a pose without a slide",
      request: { kind: "pose", view: { focus: "moon", azimuthDeg: 0, elevationDeg: 0, distance: 9 } },
      end: [60, 0, 0],
    },
  ] as const)("$name eases back, without a jump", ({ request, end }) => {
    const step = slid();
    run(step);
    expect(step.camState.targetAbsolute).toEqual([63, -2, 1]);
    step.controls.cameraRequest = request;
    run(step, 0);
    step.camState.targetAbsolute.forEach((v, i) => expect(v).toBeCloseTo([63, -2, 1][i], 9));
    for (let i = 0; i < 40; i += 1) run(step, 0.5);
    expect(step.camState.targetAbsolute).toEqual(end);
    expect(step.camState.offCentre).toBe(false);
  });

  it("a hold keeps the slid picture while the object moves on, and can be slid further", () => {
    const step = slid();
    run(step);
    step.controls.cameraRequest = { kind: "hold" };
    run(step);
    positions.set("moon", [400, 0, 0]);
    try {
      run(step);
      expect(step.camState.targetAbsolute).toEqual([63, -2, 1]);
      slideView(step.camState, 30, 0, 600, EQUATORIAL_UP, 100);
      run(step);
      expect(step.camState.targetAbsolute).not.toEqual([63, -2, 1]);
    } finally {
      positions.set("moon", [60, 0, 0]);
    }
  });

  it("looking out drops the slide", () => {
    const step = slid();
    step.controls.cameraRequest = { kind: "lookOut", body: "earth", direction: [1, 0, 0] };
    run(step);
    expect(step.camState.pan).toEqual([0, 0, 0]);
    expect(step.camState.cameraAbsolute).toEqual([0, 0, 0]);
  });

  it("a slide longer than the zoom-out reach (a saved view) stays as it is, and a visitor can only bring it in", () => {
    const step = slid({ maxFocusDistance: 20 });
    step.camState.pan = [0, 50, 0];
    run(step);
    expect(step.camState.targetAbsolute).toEqual([60, 50, 0]);
    expect(step.camState.transition).toEqual([0, 0, 0]);
    for (const down of [-1, 1]) {
      nudgeView(step.camState, 0, down, EQUATORIAL_UP, 20);
      expect(slideLength(step.camState)).toBeLessThanOrEqual(50 * (1 + 1e-12));
    }
    expect(slideLength(step.camState)).toBeLessThan(50);
  });

  it("changes with the scale exactly when the distance does", () => {
    const centred = createOrbitCameraState(10, "earth");
    centred.pan = [1, 2, 3];
    rescaleCameraForPolicy(centred, "earth", 2);
    expect([centred.distance, centred.pan]).toEqual([20, [2, 4, 6]]);
    const away = createOrbitCameraState(10, "moon");
    away.pan = [1, 2, 3];
    rescaleCameraForPolicy(away, "earth", 2);
    expect([away.distance, away.pan]).toEqual([10, [1, 2, 3]]);
  });
});

describe("clearance of a slid camera", () => {
  const ball = (x: number, radius = 1): SolidBall => ({ at: [x, 0, 0], radius });
  it("stands past a ball it would be inside, past an overlapping one too, and nowhere else", () => {
    expect(clearDistance([0, 0, 0], [1, 0, 0], 5, [ball(5)])).toBeCloseTo(6.05, 9);
    expect(clearDistance([0, 0, 0], [1, 0, 0], 5, [ball(6.5), ball(5)])).toBeCloseTo(7.55, 9);
    expect(clearDistance([0, 0, 0], [1, 0, 0], 3, [ball(5)])).toBe(3);
    expect(clearDistance([0, 2, 0], [1, 0, 0], 5, [ball(5)])).toBe(5);
    expect(clearDistance([0, 0, 0], [1, 0, 0], 5, [])).toBe(5);
  });

  it("is not fooled by rounding when the ball is thousands of light-years from the view's centre", () => {
    const back: RenderVector = [0.6, 0.8, 0];
    const far = 4000 * LY;
    const beside: SolidBall = { at: [0.6 * far - 800, 0.8 * far + 600, 0], radius: 100 }; // 1,000 units off the line
    expect(clearDistance([0, 0, 0], back, far, [beside])).toBe(far);
  });

  it("I-234: stands outside a drawn ball of a body set that is not the focus, whatever its size, with the near plane short of it", () => {
    const R = 6371;
    // From half a kilometre to Earth's size, closely spaced where a small moon's clearance changes rule (3 to 11 km, C-252).
    const sizesKm = [0.5, 1, 2, 3, 3.2, 3.5, 4.8, 5.97, 6.2, 8.2, 9.5, 10.5, 10.7, 12, 50, 300, 1737, R];
    const radiiKm = Object.fromEntries(sizesKm.map((km) => [`ball-${km}`, km]));
    const at = Object.fromEntries(sizesKm.map((km, i) => [`ball-${km}`, [15 * R, 20 * R * i, 0]]));
    const group = createEphemerisGroup({
      id: "swarm",
      center: "earth",
      ephemeris: () =>
        ({
          positionsKmInto: (_t: number, ids: readonly string[], out: Float64Array) =>
            ids.forEach((id, i) => out.set(at[id], 3 * i)),
          loadedFromUtcMs: () => T0,
        }) as unknown as ChebyshevEphemeris,
      members: Object.keys(radiiKm),
      bounds: { startUtcMs: T0, endUtcMs: T0 + 1000 },
      provenance: createProvenance({
        sourceType: "illustrative",
        sources: ["made up"],
        accuracy: "none",
        notes: "",
      }),
    });
    const view = new BodySetView(
      validateBodySet({
        id: "swarm",
        group,
        members: Object.entries(radiiKm).map(([id, radiusKm]) => ({ id, label: id, radiusKm, family: "all" })),
        families: familiesWithPalette([{ id: "all", label: "All" }]),
        bodyFamilies: {},
        centreGmKm3S2: 1e5,
      }),
    );
    const { ctx } = makeContext({ controls: { policy: trueScale } });
    const drawn = { ...ctx, views: { ...ctx.views, bodySetViews: [view] } };
    view.sync(T0, ctx.placement, trueScale, ctx.runtime.resolver);
    const frame = () => stepAndPoseCamera(drawn, T0, placeScene(drawn, T0));
    frame();
    for (const id of Object.keys(radiiKm)) {
      const ball = view.memberAbsolute(id)!;
      const radius = view.memberRadiusUnits(id)!;
      for (const beside of [0, 0.9, 1.04, 1.5]) {
        // The view's centre 12 units short of the ball, so an unguarded camera stands `beside` radii from its centre.
        ctx.orbit.pan = [ball[0] - 12, ball[1], ball[2] + beside * radius];
        ctx.orbit.offCentre = true;
        const angle = { azimuth: Math.PI / 2, elevation: 0 };
        Object.assign(ctx.orbit, angle, { targetAzimuth: angle.azimuth, targetElevation: 0 });
        Object.assign(ctx.orbit, { distance: 12, targetDistance: 12 });
        frame();
        const gap = Math.hypot(...ball.map((v, i) => v - ctx.orbit.cameraAbsolute[i])) - radius;
        expect(gap, `${id} ${beside}`).toBeGreaterThan(0);
        expect((ctx.camera as PerspectiveCamera).near, `${id} ${beside}`).toBeLessThan(gap);
      }
    }
    // A hidden set is not in the way.
    ctx.controls.viewHidden = { objects: new Set(["swarm"]) } as never;
    ctx.orbit.pan = [3, 0, 0];
    frame();
    expect(ctx.orbit.shownDistance).toBe(12);
  });

  it("puts the near plane in front of the closest surface, never past a tenth of the distance", () => {
    expect(slidNear([0, 0, 0], 10, [ball(3)])).toBeCloseTo(0.2, 9);
    expect(slidNear([0, 0, 0], 10, [ball(300)])).toBeCloseTo(1, 9);
    expect(slidNear([0, 0, 0], 10, [ball(1.001)])).toBeCloseTo(0.0005, 9); // the floor gives way before it cuts in
    expect(slidNear([0, 0, 0], 10, [ball(1.003)])).toBe(1e-3);
    expect(slidNear([0, 0, 0], 0.004, [])).toBe(1e-3);
  });

  it("in a whole frame: at any angle and slide the camera is outside both bodies and cuts neither", () => {
    const { ctx } = makeContext();
    const frame = () => {
      const placed = placeScene(ctx, T0);
      stepAndPoseCamera(ctx, T0, placed);
      return placed;
    };
    frame();
    const camera = ctx.camera as PerspectiveCamera;
    for (const pan of [
      [0.4, 0, 0],
      [0, 1.2, 0.3],
      [-2, 0.1, 1],
    ] as const)
      for (let azimuth = 0; azimuth < 6.28; azimuth += 0.2) {
        Object.assign(ctx.orbit, { azimuth, targetAzimuth: azimuth, distance: 0, targetDistance: 0, offCentre: true });
        ctx.orbit.pan = [...pan];
        const placed = frame();
        for (const id of ["earth", "moon"]) {
          const at = placed.absoluteOf(id);
          const radius = readableScale.mapRadius(catalogue.get(id).definition.radiusKm, id);
          const gap = Math.hypot(...at.map((v, i) => v - ctx.orbit.cameraAbsolute[i])) - radius;
          expect(gap).toBeGreaterThan(0);
          expect(camera.near).toBeLessThan(gap);
        }
      }
  });

  it("with no slide the planes and position are the centred camera's own", () => {
    const { ctx } = makeContext();
    const placed = placeScene(ctx, T0);
    stepAndPoseCamera(ctx, T0, placed);
    const camera = ctx.camera as PerspectiveCamera;
    const radius = readableScale.mapRadius(catalogue.get("earth").definition.radiusKm, "earth");
    expect(ctx.orbit.offCentre).toBe(false);
    expect(camera.near).toBe(Math.max(1e-3, 0.1 * (ctx.orbit.distance - radius)));
    expect(camera.far).toBe(5_000);
    expect(ctx.orbit.shownDistance).toBe(ctx.orbit.distance);
  });
});
