// O-103 T-473, owner 2026-12-04: "I think the moon is a great reference size, but from the earth view only can we add that?" A Moon-sized circle behind the bar's Moon switch.
import { describe, expect, it, vi } from "vitest";
import { Scene, type CameraPose, type FixedPointsInput, type SkyFigureInput, type ViewerChange } from "astraeus";
import snapshot from "../data/hyades-hr24.json";
import aldebaran from "../data/aldebaran.json";
import type { MemberRow } from "../src/catalogue";
import { FLY_TARGETS, buildHyadesScene, type AldebaranRecord } from "../src/experiences/hyades/hyadesScene";
import {
  MOON_FIGURE_ID,
  MOON_OFFSET_DEG,
  MOON_SWITCH,
  atEarth,
  hyadesMoon,
  moonAddress,
  moonFromSearch,
  onMoon,
} from "../src/experiences/hyades/moonToggle";
import { HR24_CENTRE } from "../src/experiences/hyades/scaleCheck";
import type { StarPictures } from "../src/starGlowTextures";

const rows = snapshot.rows as unknown as MemberRow[];
const record = aldebaran as AldebaranRecord;
const PICTURES: StarPictures = { core: "data:,c", halo: "data:,h", spikes: "data:,s" };

type Sky = { raDeg: number; decDeg: number };
const unit = ({ raDeg, decDeg }: Sky) => {
  const [ra, dec] = [(raDeg * Math.PI) / 180, (decDeg * Math.PI) / 180];
  return [Math.cos(dec) * Math.cos(ra), Math.cos(dec) * Math.sin(ra), Math.sin(dec)];
};
const angleDeg = (a: Sky, b: Sky) => {
  const [u, v] = [unit(a), unit(b)];
  return (Math.acos(Math.min(1, u[0]! * v[0]! + u[1]! * v[1]! + u[2]! * v[2]!)) * 180) / Math.PI;
};

/** What a scene hands its sky-figure, switch and point calls. */
function callsOf(options: Parameters<typeof buildHyadesScene>[2]) {
  const figures = vi.spyOn(Scene.prototype, "addSkyFigures");
  const switches = vi.spyOn(Scene.prototype, "setSwitches");
  const points = vi.spyOn(Scene.prototype, "addFixedPoints");
  try {
    const scene = buildHyadesScene({ rows }, record, { pictures: PICTURES, ...options });
    return {
      scene,
      figures: figures.mock.calls.flatMap(([list]) => list as SkyFigureInput[]),
      switches: switches.mock.calls.map(([input]) => input),
      points: points.mock.calls.map(([input]) => input as FixedPointsInput),
    };
  } finally {
    figures.mockRestore();
    switches.mockRestore();
    points.mockRestore();
  }
}

describe("the Moon reference", () => {
  it("is a circle 0.5 degrees across, 5 degrees south-west of the HR24 centre (just beyond the point of the V), labelled as an aid", () => {
    expect(hyadesMoon.id).toBe(MOON_FIGURE_ID);
    expect(hyadesMoon.label).toBe("Moon size (aid)");
    expect(hyadesMoon.description).toMatch(/display aid, not a star/);
    const points = hyadesMoon.segments!.map(([from]) => from as Sky);
    const sum = points.map(unit).reduce((a, b) => [a[0]! + b[0]!, a[1]! + b[1]!, a[2]! + b[2]!]);
    const r = Math.hypot(...sum);
    const middle = {
      raDeg: (Math.atan2(sum[1]!, sum[0]!) * 180) / Math.PI,
      decDeg: (Math.asin(sum[2]! / r) * 180) / Math.PI,
    };
    for (const p of points) expect(2 * angleDeg(p, middle)).toBeCloseTo(0.5, 6);
    expect(angleDeg(middle, { raDeg: HR24_CENTRE.raDeg, decDeg: HR24_CENTRE.decDeg })).toBeCloseTo(MOON_OFFSET_DEG, 4);
    expect(middle.raDeg).toBeLessThan(HR24_CENTRE.raDeg); // west
    expect(middle.decDeg).toBeLessThan(HR24_CENTRE.decDeg); // south
  });

  it.each([
    [{}, false],
    [{ moon: true }, true],
  ] as const)(
    'sits behind the Moon switch, placed in the Developer drawer only so the bar shows the "Moon" text button (options %j: on %s), the scene\'s only figure, outside the stars',
    (options, on) => {
      const { scene, figures, switches, points } = callsOf({ variant: "C", ...options });
      expect(figures).toEqual([hyadesMoon]);
      expect(switches).toEqual([{ [MOON_SWITCH]: { place: "developer", on, label: "Moon" } }]);
      expect(() => scene.check()).not.toThrow();
      expect(points.map((set) => set.id)).toEqual(callsOf({ variant: "C" }).points.map((set) => set.id));
    },
  );

  it("is not in the scale check (which keeps its own Moon marker)", () => {
    const { figures, switches } = callsOf({ scale: "earth-all", moon: true });
    expect(figures.map((figure) => figure.id)).not.toContain(MOON_FIGURE_ID);
    expect(switches).toEqual([]);
  });

  it("round-trips through the address: moon=1 on, otherwise off; other parameters kept", () => {
    const href = "http://localhost:5490/app.html?experience=hyades&members=all";
    expect(moonFromSearch(new URL(moonAddress(href, true)).search)).toBe(true);
    expect(moonAddress(href, true)).toContain("members=all");
    expect(moonFromSearch(new URL(moonAddress(moonAddress(href, true), false)).search)).toBe(false);
    expect(["?moon=1", "?moon=0", "?moon=yes", ""].map(moonFromSearch)).toEqual([true, false, false, false]);
  });
});

describe("the Moon stays in the Earth view", () => {
  const earthPose: CameraPose = { lookOut: "earth", raDeg: 68.97, decDeg: 15.85, fovDeg: 40 };
  const corePose: CameraPose = { focus: "hyades-members", azimuthDeg: 0, elevationDeg: 20, distance: 4.8e10 };

  function harness(camera: CameraPose) {
    const state = {
      camera: camera as CameraPose | undefined,
      switches: { [MOON_SWITCH]: false } as Record<string, boolean>,
    };
    let changed: ((change: ViewerChange) => void) | undefined;
    let moved: ((pose: CameraPose) => void) | undefined;
    const handle = {
      get camera() {
        return state.camera;
      },
      get switches() {
        return state.switches;
      },
      onChange: (l: typeof changed) => ((changed = l), () => undefined),
      onCameraChange: (l: typeof moved) => ((moved = l), () => undefined),
      setCamera: vi.fn(),
      setSwitch: vi.fn((id: string, on: boolean) => {
        state.switches = { ...state.switches, [id]: on };
        changed!({ switches: state.switches } as unknown as ViewerChange);
      }),
    };
    const recorded = vi.fn();
    onMoon(handle as never, FLY_TARGETS.earth, recorded);
    const press = (on: boolean) => {
      state.switches = { ...state.switches, [MOON_SWITCH]: on };
      changed!({ switches: state.switches } as unknown as ViewerChange);
    };
    const move = (pose: CameraPose) => {
      state.camera = pose;
      moved!(pose);
    };
    return { handle, recorded, press, move, state };
  }

  it("records a press at Earth and leaves the camera; looking around from Earth keeps it on", () => {
    const { handle, recorded, press, move, state } = harness(earthPose);
    press(true);
    expect(recorded).toHaveBeenLastCalledWith(true);
    expect(handle.setCamera).not.toHaveBeenCalled();
    move({ lookOut: "earth", raDeg: 60, decDeg: 10, fovDeg: 20 });
    expect(state.switches[MOON_SWITCH]).toBe(true);
  });

  it("turns off when the camera leaves Earth (Fly to core, any orbit), and records it", () => {
    const { handle, recorded, press, move, state } = harness(earthPose);
    press(true);
    move(corePose);
    expect(handle.setSwitch).toHaveBeenCalledWith(MOON_SWITCH, false);
    expect(state.switches[MOON_SWITCH]).toBe(false);
    expect(recorded).toHaveBeenLastCalledWith(false);
  });

  it("turned on away from Earth, flies to the Earth view and stays on through the poses on the way", () => {
    const { handle, press, move, state } = harness(corePose);
    press(true);
    expect(handle.setCamera).toHaveBeenCalledWith(FLY_TARGETS.earth);
    move({ ...corePose, distance: 2e10 }); // easing back
    expect(state.switches[MOON_SWITCH]).toBe(true);
    move(earthPose);
    move(corePose); // and leaving again turns it off
    expect(state.switches[MOON_SWITCH]).toBe(false);
  });

  it("knows the Earth view", () => {
    expect([earthPose, corePose, undefined, { ...earthPose, lookOut: "moon" }].map(atEarth)).toEqual([
      true,
      false,
      false,
      false,
    ]);
  });
});
