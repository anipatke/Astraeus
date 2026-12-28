import vercelText from "../../../vercel.json?raw";
import { describe, expect, it } from "vitest";
import { builtInReads } from "./helpers/builtInBodies";
import { LOCAL_ONLY_TEXTURES, PLANETS_DEMO_ONLY_TEXTURES, publicBuildAliases } from "../vite.config";
import {
  proveOnlyPublicPlanets,
  proveSyntheticCheck,
  SYNTHETIC_KEYS,
  proveStarAssetHandling,
  STAR_ASSET,
  findLocalOnlySources,
  proveItFails,
  proveLicenceHandling,
  SHIPPABLE_LICENCES as VALIDATOR_LICENCES,
} from "../tools/validate/public-build-assets.mjs";
import {
  BUILD_LIMIT,
  NON_PUBLIC_PLANET_FILES,
  PAGES,
  PUBLIC_PLANETS,
  proveLoadBudgetFails,
  proveSameStemChunks,
  staticImportsOf,
} from "../tools/validate/load-budget.mjs";
import { ENGINE_LIMIT, proveEngineDemoSplit } from "../tools/validate/engine-budget.mjs";
import { SHIPPABLE_LICENCES as TOOL_LICENCES } from "astraeus-demo-showers/tools/data/fetch-meteoroid-orbits.mjs";
import { SHIPPABLE_LICENCES } from "astraeus-demo-showers/experiences/showers/measuredOrbits";

const basename = (url: string) => url.slice(url.lastIndexOf("/") + 1).split("?")[0];

describe("public build texture exclusion (design C.3)", () => {
  // The textures the engine ships for the bodies it provides, read as a host reads them (`Scene.bodies`).
  const localOnly = builtInReads.flatMap(({ texture }) =>
    texture?.localOnly === undefined ? [] : [basename(texture.url)],
  );

  it("aliases exactly the textures the records declare local-only", () => {
    expect([...LOCAL_ONLY_TEXTURES].sort()).toEqual([...localOnly].sort());
    expect(
      findLocalOnlySources()
        .map((source) => source.file)
        .sort(),
    ).toEqual([...localOnly].sort());
  });

  it("matches the import specifiers the body records use, whatever the folder depth, and nothing else", () => {
    const aliases = publicBuildAliases();
    expect(aliases).toHaveLength(LOCAL_ONLY_TEXTURES.length + PLANETS_DEMO_ONLY_TEXTURES.length);
    for (const file of LOCAL_ONLY_TEXTURES) {
      expect(aliases.some((alias) => alias.find.test(`../textures/${file}`))).toBe(true);
      expect(aliases.some((alias) => alias.find.test(`../../textures/${file}`))).toBe(true);
    }
    expect(aliases.some((alias) => alias.find.test("../textures/public-placeholder.png"))).toBe(false);
    expect(aliases.some((alias) => alias.find.test("three"))).toBe(false);
  });

  it("fails on a fake unlicensed texture, copied or embedded, and passes a clean build", () => {
    const { clean, copied, embedded } = proveItFails();
    expect(clean.ok).toBe(true);
    expect(clean.matches).toEqual([]);
    expect(copied.ok).toBe(false);
    expect(copied.matches.map((match) => match.how)).toEqual(["identical file"]);
    expect(embedded.ok).toBe(false);
    expect(embedded.matches.map((match) => match.how)).toEqual(["embedded as base64"]);
  });

  it("fails on fetched data under data/local/, as a copied file, as text inside a script or by its path, and passes a clean build", () => {
    const result = proveItFails();
    expect(result.dataSources).toBe(1);
    expect(result.dataClean.ok).toBe(true);
    expect(result.dataCopied.matches.map((match) => match.how)).toEqual(["identical file"]);
    expect(result.dataEmbedded.matches.map((match) => match.how)).toEqual(["embedded as text"]);
    expect(result.dataPath.matches.map((match) => match.how)).toEqual(["path under data/local"]);
  });
});

describe("shippable measured orbits (T-056)", () => {
  it("keeps the shippable-licence list equal in the loader, the fetch tool and the validator", () => {
    expect([...TOOL_LICENCES]).toEqual([...SHIPPABLE_LICENCES]);
    expect([...VALIDATOR_LICENCES]).toEqual([...SHIPPABLE_LICENCES]);
    expect(SHIPPABLE_LICENCES.some((licence) => /nc|unknown/i.test(licence))).toBe(false);
  });

  it("checks every fetched file that declares no shippable licence (no licence, or a non-commercial one) and passes only a declared CC BY or CC0 file", () => {
    expect(proveLicenceHandling()).toEqual([
      "data/local/other-nc.json",
      "data/local/unlicensed-orbits.json",
      "data/local/unlicensed-stars.json",
    ]);
  });
});

describe("shipped HYG star asset (T-060)", () => {
  const proof = proveStarAssetHandling();

  it("accepts the build that contains the licensed HYG file, whatever the hashed name", () => {
    expect(proof.good.problems).toEqual([]);
    expect(proof.good.ok).toBe(true);
    expect(proof.good.file).toBe(STAR_ASSET);
  });

  it("rejects a build without the star file, so an empty public sky cannot pass", () => {
    expect(proof.empty.ok).toBe(false);
    expect(proof.empty.problems).toEqual(["the build does not contain the star asset"]);
  });

  it("rejects a star file whose licence is not CC BY-SA 4.0 or whose record is incomplete", () => {
    expect(proof.badLicence.ok).toBe(false);
    expect(proof.badLicence.problems.join("; ")).toMatch(/licence "CC BY-NC 4.0" is not one of CC BY-SA 4.0/);
    expect(proof.badLicence.problems.join("; ")).toMatch(/no attribution/);
  });

  it("still rejects an unlicensed star catalogue: a copy of it in the build is found by the data check", () => {
    expect(proveLicenceHandling()).toContain("data/local/unlicensed-stars.json");
    expect(proveItFails().dataCopied.ok).toBe(false);
  });
});

describe("made-up experiences stay out of the public build (T-068)", () => {
  it("fails a build that holds a synthetic chunk or an entry key, and passes a clean one", () => {
    const { clean, chunk, key } = proveSyntheticCheck();
    expect(clean.ok).toBe(true);
    expect(clean.modules.length).toBeGreaterThan(0);
    expect(chunk.matches.map((match) => match.how)).toEqual(["file name"]);
    expect(key.matches.map((match) => match.how)).toEqual(["entry key synthetic-ring"]);
  });

  it("lists the same entry keys main.tsx mounts in development", async () => {
    const { readFileSync } = await (import(/* @vite-ignore */ `node:${"fs"}`) as Promise<any>);
    const entry = readFileSync(new URL("../src/main.tsx", import.meta.url), "utf8") as string;
    const mounted = [...entry.matchAll(/^\s+"?(synthetic[\w-]*)"?: async/gm)].map((match) => match[1]);
    expect([...SYNTHETIC_KEYS].sort()).toEqual(mounted.sort());
  });
});

describe("first-load size budget (T-070)", () => {
  it("fails a page over its limit, a stale page set, an eager script the set does not list, and an unlisted heavy file; passes a build within its limits", () => {
    const proof = proveLoadBudgetFails();
    expect(proof.within.ok).toBe(true);
    expect(proof.heavier.ok).toBe(false);
    expect(proof.heavier.pages[0].problems.join(" ")).toMatch(/raw is over the limit of 6000/);
    expect(proof.missing.ok).toBe(false);
    expect(proof.missing.pages[0].problems.join(" ")).toMatch(/picture\.jpg is not in the build/);
    expect(proof.unlistedImport.ok).toBe(false);
    expect(proof.unlistedImport.pages[0].problems.join(" ")).toMatch(
      /imports assets\/extra-AbCdEf12\.js, which the page set does not list/,
    );
    // I-136: a wholly-engine chunk a listed script imports counts as engine share without being listed; a mixed one still has to be listed.
    expect(proof.engineChunk.pages[0]).toMatchObject({ problems: [], files: 4 });
    expect(proof.mixedChunk.pages[0].problems.join(" ")).toMatch(/which the page set does not list/);
    // I-214: a chunk of engine code and the libraries it brings is followed the same way; library code alone, or one byte of site or demo source, still has to be listed.
    expect(proof.engineLibraryChunk.pages[0]).toMatchObject({ problems: [], files: 4 });
    expect(proof.libraryChunk.pages[0].problems.join(" ")).toMatch(/which the page set does not list/);
    expect(proof.engineLibrarySiteChunk.pages[0].problems.join(" ")).toMatch(/which the page set does not list/);
    // I-217: a chunk of the bundler's runtime helpers alone is followed on every page; one byte of library code besides, and it has to be listed again.
    expect(proof.runtimeChunk.pages[0]).toMatchObject({ problems: [], files: 4 });
    expect(proof.runtimeLibraryChunk.pages[0].problems.join(" ")).toMatch(/which the page set does not list/);
    expect(proof.unlistedFile.ok).toBe(false);
    expect(proof.unlistedFile.pages[proof.unlistedFile.pages.length - 1]?.id).toBe("whole build");
  });

  it("holds the engine and each demo to separate limits: engine growth trips only the engine limit, demo growth only the demo's (O-051 T-221)", () => {
    const proof = proveEngineDemoSplit();
    expect(proof.base).toMatchObject({ page: { ok: true }, engine: { ok: true } });
    expect(proof.engineGrown.page.ok).toBe(true); // the page's limit is its own share, so the engine's growth does not count
    expect(proof.engineGrown.engine.ok).toBe(false);
    expect(proof.engineGrown.engine.problems.join(" ")).toMatch(
      /^engine: the plain example's first download is \d+ bytes raw, over the engine limit of 4000/,
    );
    expect(proof.demoGrown.page.ok).toBe(false);
    expect(proof.demoGrown.page.problems.join(" ")).toMatch(
      /raw is over the limit of 4000 \(own share: \d+ B in all less 3000 B engine\)/,
    );
    expect(proof.demoGrown.engine.ok).toBe(true);
    expect(ENGINE_LIMIT).toEqual({ rawLimit: 1_877_500, gzipLimit: 540_500 }); // raised from 1,876,600 / 540,200: owner 2026-12-29 "Raise to 1,877,500 / 540,500 (Recommended)", O-117; before that from 1,875,500 / 539,900: owner 2026-12-28 "Raise to 1,876,600 / 540,200 (Recommended)" (O-116, C-251 repair); before: raised from 1,868,900 / 537,700: owner 2026-12-28 "Raise to 539,900 / 1,875,500 (Recommended)" (O-116); before: raised from 1,868,600 raw: owner 2026-12-25 "Raise to 1,868,900 (Recommended)" (O-115); before: raised from 1,867,600 / 537,000: owner 2026-12-25 "Raise to 1,868,600 / 537,700 (Recommended)" (O-114); before: raised from 1,867,300 / 536,800: owner 2026-12-07 "Raise to 1,867,600 / 537,000 (Recommended)" (O-113 C-246 repair); before: raised from 1,865,500 / 536,300: owner 2026-12-07 "Raise as listed (Recommended)" (O-113 T-528); before: raised from 1,865,000 / 535,900: owner 2026-12-07 "approved" (O-112 T-518, publish headroom); before: lowered from 1,865,500 / 536,100 (O-112 T-522) and before from 1,866,000 / 536,200 (T-519): owner "lower the size limits back where possible" (release 0.15.0)
  });

  it("lists only the same-named chunks a page's scripts import when the bundler splits one stem into several (T-089: one panels chunk per story)", () => {
    const proof = proveSameStemChunks();
    expect(proof.first).toMatchObject({ files: 3, problems: [] });
    expect(proof.chained).toMatchObject({ files: 4, problems: [] });
    expect(proof.stemLeftOut.problems.join(" ")).toMatch(
      /imports assets\/panels-AAAAAAAA\.js, which the page set does not list/,
    );
    expect(proof.notImported.problems.join(" ")).toMatch(
      /panels\.js names 3 files, none of which a listed script imports/,
    );
  });

  it("holds one positive raw and gzip limit for the site pages, each experience and the whole build, once each", () => {
    const ids = PAGES.map((page) => page.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toEqual([
      "index.html",
      "assets.html",
      "components.html",
      "api/index.html",
      "api/shelf.html",
      "app.html (Apollo 11)",
      ...PUBLIC_PLANETS.map((planet: string) => `app.html?experience=planets&planet=${planet}`),
      "app.html?experience=hyades",
      "app.html?experience=showers",
      "app.html?experience=showers&shower=geminids",
    ]);
    for (const limit of [...PAGES, BUILD_LIMIT]) {
      expect(limit.rawLimit).toBeGreaterThan(0);
      expect(limit.gzipLimit).toBeGreaterThan(0);
      expect(limit.gzipLimit).toBeLessThanOrEqual(limit.rawLimit);
    }
  });

  it("reads the scripts a built script imports at load, not the ones it imports on demand", () => {
    expect(
      staticImportsOf(
        'import{U as e}from"./app-AbCdEf12.js";import"./eph-AbCdEf12.js";const f=()=>import(`./later-AbCdEf12.js`);',
      ),
    ).toEqual(["assets/app-AbCdEf12.js", "assets/eph-AbCdEf12.js"]);
  });
});

describe("site caching rule (O-024 T-095)", () => {
  const config = JSON.parse(vercelText) as { headers: { source: string; headers: { key: string; value: string }[] }[] };

  it("keeps content-hashed files under /assets/ for a year, immutable", () => {
    const rule = config.headers.find((entry) => entry.source === "/assets/(.*)");
    expect(rule?.headers).toEqual([{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }]);
  });

  it("sends no long-lived rule for anything outside /assets/, so the HTML pages revalidate", () => {
    expect(config.headers.map((entry) => entry.source)).toEqual(["/assets/(.*)"]);
  });
});

describe("public planets demo offers Jupiter alone (T-136)", () => {
  it("fails a public build holding another planet's map or settings, and passes a Jupiter-only one", () => {
    const proof = proveOnlyPublicPlanets();
    expect(proof.clean.ok).toBe(true);
    expect(proof.map.ok).toBe(false);
    expect(proof.map.matches[0].path).toMatch(/mars-2k/);
    expect(proof.settings.ok).toBe(false);
    expect(proof.settings.matches[0].how).toBe("settings of mars");
  });

  it("offers Jupiter only, and checks the other planets' maps and system chunks", () => {
    expect(PUBLIC_PLANETS).toEqual(["jupiter"]);
    expect(NON_PUBLIC_PLANET_FILES).toEqual(
      expect.arrayContaining(["saturn.js", "titan-4k.jpg", "saturn-2k.jpg", "pluto-4k.jpg"]),
    );
    expect(NON_PUBLIC_PLANET_FILES).not.toContain("jupiter-2k.jpg");
    expect(NON_PUBLIC_PLANET_FILES).not.toContain("jupiter.js");
  });

  it("swaps the other planets' maps for the placeholder in a public build only, apart from the rights-restricted list", () => {
    expect(publicBuildAliases().length).toBe(LOCAL_ONLY_TEXTURES.length + PLANETS_DEMO_ONLY_TEXTURES.length);
    expect(PLANETS_DEMO_ONLY_TEXTURES.filter((file) => LOCAL_ONLY_TEXTURES.includes(file))).toEqual([]);
    expect(PLANETS_DEMO_ONLY_TEXTURES).not.toContain("jupiter-2k.jpg");
  });
});
