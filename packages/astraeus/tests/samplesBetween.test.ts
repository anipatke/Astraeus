// I-101: what the README says about a recorded path between its samples ("How close together samples must be"), measured on made-up flybys (ARCH-03):
// two-body hyperbolas sampled at several spacings, from a slow pass bent hard to a fast one bent little, compared with the exact motion.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { definitionOf } from "../src/api/definitionOf";
import { earth } from "../src/api/bodies";
import { Scene } from "../src/api/scene";

type Vec = readonly [number, number, number];
const T0 = Date.UTC(2030, 0, 1);
const GM = 400_000;
const DAY_S = 86_400;
/** The exact state `seconds` from closest approach, `closestKm` out, with eccentricity `e` (above 1), past a body of `gm`. */
function flyby(closestKm: number, e: number, gm = GM) {
  const a = closestKm / (e - 1);
  const n = Math.sqrt(gm / a ** 3);
  const at = (seconds: number): { positionKm: Vec; velocityKmS: Vec } => {
    let h = Math.asinh((n * seconds) / e);
    for (let i = 0; i < 60; i += 1) h -= (e * Math.sinh(h) - h - n * seconds) / (e * Math.cosh(h) - 1);
    const b = a * Math.sqrt(e * e - 1);
    const rate = n / (e * Math.cosh(h) - 1);
    return {
      positionKm: [a * (e - Math.cosh(h)), b * Math.sinh(h), 0],
      velocityKmS: [-a * Math.sinh(h) * rate, b * Math.cosh(h) * rate, 0],
    };
  };
  return { at, unitS: closestKm / Math.hypot(...at(0).velocityKmS) };
}

/** The farthest the path strays from the exact motion, as a share of the closest distance; `spacing` is in units of that distance over the speed there. */
function strays(e: number, spacing: number, withVelocity: boolean): number {
  const closestKm = 50_000;
  const { at, unitS } = flyby(closestKm, e);
  const stepMs = Math.round(unitS * spacing * 1000);
  let worst = 0;
  for (const shift of [0, 0.25, 0.5]) {
    const count = Math.ceil(6 / spacing) + 1;
    const samples = Array.from({ length: 2 * count + 1 }, (_, i) => {
      const ms = Math.round((i - count + shift) * stepMs);
      const { positionKm, velocityKmS } = at(ms / 1000);
      return { time: T0 + ms, positionKm, ...(withVelocity ? { velocityKmS } : {}) };
    });
    const scene = new Scene().addBody(earth).addTrajectory({ id: "probe", samples });
    for (let i = 0; i + 1 < samples.length; i += 1)
      for (let k = 1; k < 8; k += 1) {
        const time = Math.round(samples[i]!.time + (k / 8) * stepMs);
        const [x, y] = scene.stateOf("probe", time).positionKm;
        const [ex, ey] = at((time - T0) / 1000).positionKm;
        worst = Math.max(worst, Math.hypot(x! - ex, y! - ey) / closestKm);
      }
  }
  return worst;
}

describe("a recorded path between its samples", () => {
  // Eccentricity just above 1 is the hardest bend a flyby can have; 10 is nearly straight.
  it.each([1.01, 1.3, 2, 10])("strays no more than the README says (eccentricity %s)", (e) => {
    expect(strays(e, 1, true)).toBeLessThan(0.003);
    expect(strays(e, 1, false)).toBeLessThan(0.07);
    expect(strays(e, 0.25, true)).toBeLessThan(0.0001);
    expect(strays(e, 0.25, false)).toBeLessThan(0.005);
  });
  it("strays far when samples are sparse, velocities or not: the fault the guide is there for", () => {
    expect(strays(1.3, 8, true)).toBeGreaterThan(0.3);
    expect(strays(1.3, 8, false)).toBeGreaterThan(0.6);
  });
  it("draws its line through the samples alone", () => {
    const samples = [0, 1, 2].map((i) => ({
      time: T0 + i * 1000,
      positionKm: [1e5 + i, i * i, 0],
      velocityKmS: [1, 2 * i, 0],
    }));
    const { trackedBodies } = definitionOf(new Scene().addBody(earth).addTrajectory({ id: "probe", samples }));
    expect(trackedBodies[0]!.pathTimesUtcMs).toEqual(samples.map(({ time }) => time));
  });
  it("puts Voyager 1 where the README's example says, with daily samples and velocities", () => {
    const [closestKm, farKmS, jupiterGm] = [348_890, 10.8, 126_686_534];
    const { at, unitS } = flyby(closestKm, 1 + (closestKm * farKmS ** 2) / jupiterGm, jupiterGm);
    expect(closestKm / unitS).toBeCloseTo(29, 0);
    expect(unitS / 3600).toBeCloseTo(3.3, 1);
    const samples = [-1.5, -0.5, 0.5, 1.5].map((day) => ({ time: T0 + day * DAY_S * 1000, ...at(day * DAY_S) }));
    const scene = new Scene().addBody(earth).addTrajectory({ id: "probe", samples });
    const shown = Math.hypot(...scene.stateOf("probe", T0).positionKm);
    expect(Math.abs(shown - 180_000)).toBeLessThan(2_000);
  });
  it("is what the README states", () => {
    const readme = readFileSync(join(import.meta.dirname, "../README.md"), "utf8");
    const guide = readme.slice(readme.indexOf("#### How close together samples must be"));
    expect(guide).toMatch(/\| that time \| 0\.3% \| 7% \|/);
    expect(guide).toMatch(/\| a quarter of it \| under 0\.01% \| 0\.5% \|/);
  });
});
