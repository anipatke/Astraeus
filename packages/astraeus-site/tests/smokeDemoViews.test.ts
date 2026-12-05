// I-219 (C-231): the browser smoke step opens every real-data demo a public build keeps. Its demo views come from the keys of main.tsx's DEMOS record
// (tools/validate/public-demos.mjs), the source the limits guard (publicPageSets.test.ts) reads its public experiences from, so a demo made public is smoke-loaded
// without editing a hand-kept list.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { demoKeys, demoViews, siteDemoKeys } from "../tools/validate/public-demos.mjs";

const MAIN = readFileSync(new URL("../src/main.tsx", import.meta.url), "utf8");
const SMOKE = readFileSync(new URL("../tools/validate/browser-smoke.mjs", import.meta.url), "utf8");
const APP = "http://localhost:5199/app.html";

/** The public demo keys that the smoke step's demo views (built from `keys`) do not open. */
const unsmoked = (main: string, keys: readonly string[]): string[] =>
  demoKeys(main).filter((key) => !demoViews(APP, keys).some((view) => view.url === `${APP}?experience=${key}`));

describe("the smoke step opens every public demo (I-219)", () => {
  it("reads the site's DEMOS keys, Hyades among them, and opens each as a scene view", () => {
    expect(siteDemoKeys()).toContain("hyades");
    expect(siteDemoKeys()).toEqual(demoKeys(MAIN));
    expect(demoViews(APP, ["hyades"])).toEqual([{ id: "hyades", url: `${APP}?experience=hyades`, scene: true }]);
    expect(unsmoked(MAIN, siteDemoKeys())).toEqual([]);
  });

  it("builds its view list from those keys, not a hand-kept list", () => {
    expect(SMOKE).toContain("views.push(...demoViews(appUrl, siteDemoKeys()));");
  });

  it("fails for a planted public key that the smoke views do not open", () => {
    const planted = MAIN.replace(
      /^const DEMOS\b([^\n]*\{\n)/m,
      (_all, rest: string) => `const DEMOS${rest}  plantedDemo: async () => planted(),\n`,
    );
    expect(planted).not.toBe(MAIN);
    expect(demoKeys(planted)).toContain("plantedDemo");
    expect(unsmoked(planted, siteDemoKeys())).toEqual(["plantedDemo"]);
    expect(unsmoked(planted, demoKeys(planted))).toEqual([]);
  });
});
