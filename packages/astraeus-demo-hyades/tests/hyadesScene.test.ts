// O-103 T-472: the Hyades scene (variant A) and the shared star mapping, on the real snapshot (927 members) and the Aldebaran record.
import { describe, expect, it, vi } from "vitest";
import { Scene, type FixedPointsInput } from "astraeus";
import snapshot from "../data/hyades-hr24.json";
import aldebaran from "../data/aldebaran.json";
import type { MemberRow } from "../src/catalogue";
import {
  ALDEBARAN_ID,
  HYADES_EPOCH,
  MEMBERS_ID,
  OPENING,
  TEST_STARS,
  buildHyadesScene,
  type AldebaranRecord,
} from "../src/experiences/hyades/hyadesScene";
import {
  BRIGHTEST_G_MAG,
  FAINTEST_G_MAG,
  MAX_SIZE_PX,
  MIN_SIZE_PX,
  gaiaFromJohnson,
  rgbFromBpRp,
  sizePxFromG,
} from "../src/starMapping";

const rows = snapshot.rows as unknown as MemberRow[];
const build = (): Scene => buildHyadesScene({ rows }, aldebaran as AldebaranRecord);

/** The sets the scene hands `addFixedPoints`, captured at the public call (the engine's own layer types stay out of this test). */
function setsOf(): { scene: Scene; sets: FixedPointsInput[] } {
  const sets: FixedPointsInput[] = [];
  const add = Scene.prototype.addFixedPoints;
  const spy = vi.spyOn(Scene.prototype, "addFixedPoints").mockImplementation(function (this: Scene, input) {
    sets.push(input);
    return add.call(this, input);
  });
  try {
    return { scene: build(), sets };
  } finally {
    spy.mockRestore();
  }
}

describe("the Hyades scene, variant A", () => {
  it("builds and passes scene.check", () => {
    expect(() => build().check()).not.toThrow();
  });

  it("draws 927 members as one set and Aldebaran as a separate one-point set, not counted in the 927", () => {
    const { sets } = setsOf();
    const [members, star] = sets;
    expect(sets).toHaveLength(2);
    expect(members!.id).toBe(MEMBERS_ID);
    expect(members!.sizesPx).toHaveLength(927);
    expect(members!.colors).toHaveLength(927 * 3);
    expect(members!.positionsKm).toHaveLength(927 * 3);
    expect(star!.id).toBe(ALDEBARAN_ID);
    expect(star!.sizesPx).toHaveLength(1);
    expect(star!.positionsKm).toHaveLength(3);
  });

  it("is plain dots: no picture, no additive blending, no flicker", () => {
    for (const set of setsOf().sets) {
      expect(set.picture).toBeUndefined();
      expect(set.blending).toBeUndefined();
      expect(set.flicker).toBeUndefined();
    }
  });

  it("sizes and colours every dot through the shared mapping", () => {
    const [members] = setsOf().sets;
    rows.forEach(([, , , , , , , gMag, bpRp], k) => {
      expect(members!.sizesPx![k]).toBeCloseTo(sizePxFromG(gMag), 5);
      rgbFromBpRp(bpRp).forEach((c, i) => expect(members!.colors[k * 3 + i]).toBeCloseTo(c, 5));
    });
  });

  it("is centred on Earth (sets name no other centre) with the sky off, and opens in the Earth view toward the cluster", () => {
    const { scene, sets } = setsOf();
    expect(scene.bodies.map((body) => body.id)).toEqual(["earth"]);
    for (const set of sets) expect(set.center).toBeUndefined();
    expect(scene.look.skyVisible).toBe(false);
    const pose = scene.camera.pose as { lookOut: string; raDeg: number; decDeg: number; fovDeg: number };
    expect(pose.lookOut).toBe("earth");
    expect(pose.raDeg).toBeCloseTo(OPENING.direction.raDeg, 6);
    expect(pose.decDeg).toBeCloseTo(OPENING.direction.decDeg, 6);
    expect(pose.fovDeg).toBe(OPENING.fovDeg);
  });

  it("freezes time at J2016.0", () => {
    const timeline = build().timeline;
    expect(timeline.openUtcMs).toBe(Date.UTC(2016, 0, 1, 12));
    expect(Date.parse(HYADES_EPOCH)).toBe(timeline.openUtcMs);
    expect(timeline.playing).toBe(false);
  });

  it("has a card for each of the five members (their own Gaia DR3 rows) and for Aldebaran, who is marked a non-member", () => {
    const [members, star] = setsOf().sets;
    expect(members!.selectable!.map((m) => m.id)).toEqual(TEST_STARS.map((t) => t.id));
    for (const [k, point] of members!.selectable!.entries()) {
      expect(rows[point.index]![0]).toBe(TEST_STARS[k]!.gaiaDr3);
      expect(point.description).toContain(`Gaia DR3 ${TEST_STARS[k]!.gaiaDr3}`);
    }
    expect(star!.selectable).toHaveLength(1);
    expect(star!.selectable![0]!.description).toMatch(/foreground.*NOT a cluster member/);
  });

  it("refuses an Aldebaran flagged as a member", () => {
    expect(() => buildHyadesScene({ rows }, { ...(aldebaran as AldebaranRecord), member: true })).toThrow(/foreground/);
  });
});

describe("the shared star mapping", () => {
  it("is linear in G between the two limits, clamped, and brighter is bigger", () => {
    expect(sizePxFromG(BRIGHTEST_G_MAG - 2)).toBe(MAX_SIZE_PX);
    expect(sizePxFromG(FAINTEST_G_MAG + 5)).toBe(MIN_SIZE_PX);
    expect(sizePxFromG(9)).toBeCloseTo((MAX_SIZE_PX + MIN_SIZE_PX) / 2, 9);
    expect(sizePxFromG(4)).toBeGreaterThan(sizePxFromG(10));
  });

  it("goes from blue-white through white to orange as BP-RP rises, within 0 to 1", () => {
    const hot = rgbFromBpRp(-1);
    const sun = rgbFromBpRp(0.8);
    const cool = rgbFromBpRp(2);
    expect(hot[2]).toBeGreaterThan(hot[0]);
    expect(sun[0]).toBeGreaterThanOrEqual(sun[2]);
    expect(cool[0]).toBeGreaterThan(cool[2] + 0.3);
    for (const bpRp of [-1, 0, 0.5, 1.5, 4]) for (const c of rgbFromBpRp(bpRp)) expect(c >= 0 && c <= 1).toBe(true);
  });

  it("converts Aldebaran's V 0.87 and B-V 1.538 to a plausible Gaia G and BP-RP (K giant: BP-RP about 2, G a little below V)", () => {
    const { gMag, bpRp } = gaiaFromJohnson(aldebaran.vMag, aldebaran.bMinusV);
    expect(bpRp).toBeGreaterThan(1.6);
    expect(bpRp).toBeLessThan(2.4);
    expect(gMag).toBeLessThan(aldebaran.vMag);
    expect(gMag).toBeGreaterThan(aldebaran.vMag - 1.2);
    expect(() => gaiaFromJohnson(1, 4)).toThrow(RangeError);
  });
});
