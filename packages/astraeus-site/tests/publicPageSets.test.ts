// Guard (O-105 T-483, owner: "Limit plus guard test (Recommended)"): every experience a public build offers has a page set (and so a limit) in load-budget.mjs.
// The public list is read from the sources of truth, not copied: the default Apollo page, the planets the public build keeps (PUBLIC_PLANETS), every shower file in the showers package (the one
// `?experience=showers` opens by the lowest "order", the others by `&shower=<name>`) and every key of main.tsx's DEMOS record (the real-data demos a public build keeps).
import { describe, expect, it } from "vitest";
import { PAGES, PUBLIC_PLANETS } from "../tools/validate/load-budget.mjs";

/** The page-set id of every public experience, from main.tsx's text and the shower settings files `[name, order]`. */
export function publicPageIds(main: string, showers: readonly (readonly [string, number])[]): string[] {
  const demos = main.match(/^const DEMOS\b[^\n]*\{\n([\s\S]*?)\n\};/m)?.[1] ?? "";
  const keys = [...demos.matchAll(/^ {2}"?([\w-]+)"?: async/gm)].map((match) => match[1]);
  const ordered = [...showers].sort((a, b) => a[1] - b[1] || a[0].localeCompare(b[0]));
  return [
    "app.html (Apollo 11)",
    ...PUBLIC_PLANETS.map((planet: string) => `app.html?experience=planets&planet=${planet}`),
    ...ordered.map(([name], index) =>
      index === 0 ? "app.html?experience=showers" : `app.html?experience=showers&shower=${name}`,
    ),
    ...keys.map((key) => `app.html?experience=${key}`),
  ];
}

/** The public experiences that have no page set among `pages`. */
export const missingPageSets = (ids: readonly string[], pages: readonly { id: string }[] = PAGES): string[] =>
  ids.filter((id) => !pages.some((page) => page.id === id));

async function sources() {
  const fs = await (import(/* @vite-ignore */ `node:${"fs"}`) as Promise<any>);
  const main = fs.readFileSync(new URL("../src/main.tsx", import.meta.url), "utf8") as string;
  const folder = new URL("../../astraeus-demo-showers/data/showers/", import.meta.url);
  const showers = (fs.readdirSync(folder) as string[])
    .filter((name) => name.endsWith(".json"))
    .map((name): [string, number] => [
      name.replace(/\.json$/, ""),
      (JSON.parse(fs.readFileSync(new URL(name, folder), "utf8")) as { order?: number }).order ?? 0,
    ]);
  return { main, showers };
}

describe("every public experience has a page set and a limit (O-105 T-483)", () => {
  it("lists Apollo, Jupiter, both showers and Hyades, and each is in PAGES", async () => {
    const { main, showers } = await sources();
    const ids = publicPageIds(main, showers);
    expect(ids).toContain("app.html?experience=hyades");
    expect(ids).toContain("app.html?experience=showers&shower=geminids");
    expect(missingPageSets(ids)).toEqual([]);
  });

  it("fails for a public demo that has no page set (a planted key in main.tsx's DEMOS record)", async () => {
    const { main, showers } = await sources();
    const planted = main.replace(
      /^const DEMOS\b([^\n]*\{\n)/m,
      (_all, rest: string) => `const DEMOS${rest}  plantedDemo: async () => planted(),\n`,
    );
    expect(planted).not.toBe(main);
    expect(missingPageSets(publicPageIds(planted, showers))).toEqual(["app.html?experience=plantedDemo"]);
  });

  it("fails for a shower file that has no page set", async () => {
    const { main, showers } = await sources();
    expect(missingPageSets(publicPageIds(main, [...showers, ["plantedshower", 99]]))).toEqual([
      "app.html?experience=showers&shower=plantedshower",
    ]);
  });
});
