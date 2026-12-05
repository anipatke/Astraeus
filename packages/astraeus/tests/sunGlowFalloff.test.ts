// @vitest-environment happy-dom
// O-108 T-496: the Sun's glow shrinking with distance (TEST-01, TEST-03). One table of distances x falloffs x sizes for the one width function, the draw and the readout agreeing, and the look's checks and reads.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Group, PerspectiveCamera } from "three";
import { Scene, SceneError, earth } from "astraeus";
import { catalogue } from "../src/assets/catalogue";
import type { BodyId } from "../src/core/body";
import { KM_PER_PC } from "../src/core/constants";
import { readableScale } from "../src/presentation/scalePolicy";
import {
  applyGlowLook,
  createGlow,
  glowDistancePc,
  glowLookOf,
  glowSizePx,
  SUN_GLOW_FALLOFF_FROM_PC,
  type GlowLook,
} from "../src/app/bodyDraw";
import { lookReadFrom } from "../src/app/liveLook";
import { bodyScreenReadouts } from "../src/app/sceneBodies";
import { resolveLook } from "../src/app/look";

beforeEach(() => {
  // The halo's soft texture draws on a canvas: a recording stub, as in glowAndHooksDom.test.ts.
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
    createRadialGradient: () => ({ addColorStop: vi.fn() }),
    fillRect: vi.fn(),
    set fillStyle(_v: unknown) {
      /* not recorded */
    },
  } as never);
});
afterEach(() => vi.restoreAllMocks());

const glow = (sizePx: number, falloff: GlowLook["falloff"], minPx?: number): GlowLook => ({
  sizePx,
  brightness: 1,
  scale: 2.5,
  falloff,
  ...(minPx === undefined ? {} : { minPx }),
});

describe("glowSizePx", () => {
  // [pc, falloff, sizePx, minPx, expected px] with a tiny disc (0 px) so only the setting counts
  const rows: readonly (readonly [number, GlowLook["falloff"], number, number | undefined, number])[] = [
    [0.1, "distance", 72, 4, 72],
    [1, "distance", 72, 4, 72],
    [10, "distance", 72, 4, 7.2],
    [30, "distance", 72, 4, 4],
    [300, "distance", 72, 4, 4],
    [300, "distance", 72, 0, 0.24],
    [10, "distance", 200, 30, 30],
    [10, "distance", 72, undefined, 7.2],
    [300, "distance", 72, undefined, 4],
    [0.1, "fixed", 72, 4, 72],
    [10, "fixed", 72, 4, 72],
    [300, "fixed", 72, 50, 72],
    [300, undefined as never, 72, 4, 72],
  ];
  it.each(rows)("at %s pc, %s, size %s, min %s is %s px", (pc, falloff, sizePx, minPx, expected) => {
    expect(glowSizePx(glow(sizePx, falloff, minPx), 0, pc)).toBeCloseTo(expected, 9);
  });

  it("falls from the named distance and still frames the disc close up", () => {
    expect(SUN_GLOW_FALLOFF_FROM_PC).toBe(1);
    expect(glowSizePx(glow(72, "distance", 4), 100, 30)).toBe(250);
    expect(glowSizePx(glow(72, "distance", 4), 10, 30)).toBe(25);
    expect(glowSizePx(glow(72, "distance", 4), 0, Number.NaN)).toBe(72);
    expect(glowSizePx(glow(72, "fixed"), 10)).toBe(72);
  });

  it("is the same number in the draw and in the readout", () => {
    const sun = {
      ...catalogue.get("earth"),
      visual: { ...catalogue.get("earth").visual, glow: { sizePx: 72, brightness: 1 } },
    };
    const look = glow(72, "distance", 4);
    const group = new Group();
    const parts = new Map([["earth" as BodyId, { sphere: new Group(), marker: new Group() }]]);
    parts.get("earth" as BodyId)!.marker.visible = false;
    const refs = { groups: new Map([["earth" as BodyId, group]]), orients: new Map(), parts };
    for (const pc of [0.5, 10, 300]) {
      const distanceUnits = pc * KM_PER_PC * readableScale.linearUnitsPerKm!;
      const camera = new PerspectiveCamera(45, 1, 1, 1e13);
      camera.position.set(0, 0, distanceUnits);
      camera.updateMatrixWorld();
      expect(glowDistancePc(distanceUnits, readableScale)).toBeCloseTo(pc, 6);
      const [read] = bodyScreenReadouts([sun], refs, camera, 45, 600, readableScale, look);
      const drawn = applyGlowLook(createGlow("#fff", 0), look, "#fff", {
        distanceUnits,
        distancePc: glowDistancePc(distanceUnits, readableScale),
        fovDeg: 45,
        viewportHeightPx: 600,
        bodyRadiusUnits: 6371 / 6371,
      });
      expect(read.glow!.sizePx).toBeCloseTo(Math.round(drawn * 1000) / 1000, 3);
    }
  });
});

describe("the falloff and minPx looks", () => {
  const sunScene = () => new Scene().addBody(earth);
  it("lay over the record's halo and read back with defaults", () => {
    const base = { sizePx: 72, brightness: 1, scale: 2.5 };
    expect(glowLookOf(resolveLook({ sunGlow: { falloff: "distance", minPx: 3 } }, ""), base)).toMatchObject({
      falloff: "distance",
      minPx: 3,
    });
    const sun = {
      ...catalogue.get("earth"),
      visual: { ...catalogue.get("earth").visual, glow: { sizePx: 72, brightness: 1 } },
    };
    const def = { sky: undefined, displaySwitches: undefined } as never;
    expect(lookReadFrom({}, def, [sun]).sunGlow).toMatchObject({ falloff: "fixed", minPx: 4 });
    expect(lookReadFrom({ sunGlow: { falloff: "distance", minPx: 3 } }, def, [sun]).sunGlow).toMatchObject({
      falloff: "distance",
      minPx: 3,
    });
  });

  it.each([
    ["falloff: far", { falloff: "far" }, /sunGlow\.falloff must be one of "fixed", "distance"/],
    ["minPx: -1", { minPx: -1 }, /sunGlow\.minPx must be a number from 0 to 400/],
    ["minPx: NaN", { minPx: Number.NaN }, /sunGlow\.minPx must be a number from 0 to 400/],
    ["minPx: 401", { minPx: 401 }, /sunGlow\.minPx/],
  ])("%s throws bad-look naming the field", (_name, sunGlow, message) => {
    let error: unknown;
    try {
      sunScene().setLook({ sunGlow } as never);
    } catch (caught) {
      error = caught;
    }
    expect(error).toBeInstanceOf(SceneError);
    expect((error as SceneError).code).toBe("bad-look");
    expect((error as SceneError).message).toMatch(message);
  });

  it("setLook accepts both; the address reads them as sunglowfalloff and sunglowmin, not by their key names", () => {
    expect(() => sunScene().setLook({ sunGlow: { falloff: "distance", minPx: 3 } })).not.toThrow();
    expect(resolveLook(undefined, "?falloff=distance&minpx=3&sunglow=100")).toEqual({ sunGlow: { sizePx: 100 } });
  });
});
