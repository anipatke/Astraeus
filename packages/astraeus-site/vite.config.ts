import { createReadStream, existsSync } from "node:fs";
import { defineConfig, type Plugin } from "vite";

declare const process: { readonly env: Readonly<Record<string, string | undefined>> };

/**
 * The textures whose rights do not allow public distribution, by file name. Each is declared `localOnly` in its body's record
 * (PROV-02); tests/publicBuild.test.ts keeps this list equal to those declarations.
 */
export const LOCAL_ONLY_TEXTURES: readonly string[] = [];

/**
 * The maps only the planets demo's other eight planets draw (src/assets/bodies/planetSystemMaps.ts). The public build offers Jupiter alone (T-136), so it swaps these
 * for the placeholder and their bytes stay out of the bundle; a local build keeps them. Not rights-restricted, so tests/publicBuild.test.ts keeps them apart from LOCAL_ONLY_TEXTURES.
 */
export const PLANETS_DEMO_ONLY_TEXTURES: readonly string[] = [
  "charon-2k.jpg",
  "dione-4k.jpg",
  "enceladus-4k.jpg",
  "iapetus-4k.jpg",
  "mimas-4k.jpg",
  "neptune-2k.jpg",
  "pluto-4k.jpg",
  "rhea-4k.jpg",
  "saturn-2k.jpg",
  "tethys-4k.jpg",
  "titan-4k.jpg",
  "triton-4k.jpg",
  "uranus-2k.jpg",
  // Only the planets demo opts in to desktop variants (T-141), and the public planets demo is Jupiter only (owner, 2026-10-22).
  "venus-8k-balanced.jpg",
];

/** A 1x1 white image: under the material colour it draws the body in its flat colour. */
const PLACEHOLDER = decodeURIComponent(
  new URL("../astraeus/src/assets/textures/public-placeholder.png", import.meta.url).pathname,
);

/**
 * Vite aliases that replace each local-only texture module with the placeholder at the import, so the original bytes never
 * enter the bundle even if some code path imports the module without drawing it. The list is empty while every texture has a
 * licence (the Earth and Moon maps are public-domain NASA products, I-029).
 */
export function publicBuildAliases(): readonly { readonly find: RegExp; readonly replacement: string }[] {
  return [...LOCAL_ONLY_TEXTURES, ...PLANETS_DEMO_ONLY_TEXTURES].map((file) => ({
    find: new RegExp(`^.*/textures/${file.replace(/[.]/g, "\\.")}$`),
    replacement: PLACEHOLDER,
  }));
}

/**
 * The API reference at /api (O-040 T-165): generated from the engine's public entry and its doc comments (tools/site/api-reference.mjs), emitted into the build as
 * api/index.html and, for the shelf parts' own exports, api/shelf.html (O-080 T-336), and served by the dev server at /api and /api/shelf.html. Static pages with no script, so they add no chunk.
 */
function apiReference(): Plugin {
  const pages = async (): Promise<{ index: string; shelf: string }> =>
    (await import("./tools/site/api-reference.mjs")).buildApiPages();
  return {
    name: "astraeus-api-reference",
    async generateBundle() {
      const { index, shelf } = await pages();
      this.emitFile({ type: "asset", fileName: "api/index.html", source: index });
      this.emitFile({ type: "asset", fileName: "api/shelf.html", source: shelf });
    },
    configureServer(server) {
      server.middlewares.use(async (request, response, next) => {
        const url = request.url ?? "";
        const which = /^\/api\/?(\?.*)?$/.test(url)
          ? "index"
          : /^\/api\/shelf\.html(\?.*)?$/.test(url)
            ? "shelf"
            : undefined;
        if (which === undefined) return next();
        response.setHeader("Content-Type", "text/html; charset=utf-8");
        response.end((await pages())[which]);
      });
    },
  };
}

/**
 * The component catalogue page (O-080 T-335): components.html carries a placeholder that the build (and the dev server) fills with the shelf's entries, written from the engine's doc comments and data/shelf-catalogue.json
 * (tools/site/shelf-catalogue.mjs). The page's script (src/catalogue/page.ts) loads the engine and an example only when a visitor presses Run.
 */
function shelfCatalogue(): Plugin {
  return {
    name: "astraeus-shelf-catalogue",
    async transformIndexHtml(html, context) {
      if (!context.filename.endsWith("components.html")) return html;
      return html.replace(
        "<!--shelf-catalogue-->",
        (await import("./tools/site/shelf-catalogue.mjs")).renderCatalogueMain(),
      );
    },
  };
}

/**
 * With ASTRAEUS_ENGINE_SHARE=1 (the browser check's public build; never a deploy build), writes `engine-share.json`: for each script chunk, the rendered bytes that come from the engine package
 * (modules under packages/astraeus/) and the chunk's rendered total. `tools/validate/load-budget.mjs` scales a chunk's file size by that ratio to find the engine's share of a page, so a demo's
 * limit guards only what the demo adds beyond the engine (O-051 T-221). `library` is the rendered bytes from installed libraries (node_modules: React, three, the engine's own dependencies) and the bundler's own runtime helpers, so the
 * load budget can tell a chunk built only from the engine and the libraries it brings from one that holds site or demo source (I-214). `runtime` is the part of `library` that is the bundler's own
 * runtime helpers, so the load budget can follow a chunk the bundler splits out holding nothing else (I-217).
 */
function engineShare(): Plugin {
  const engine = decodeURIComponent(new URL("../astraeus/", import.meta.url).pathname);
  return {
    name: "astraeus-engine-share",
    generateBundle(_options, bundle) {
      if (process.env.ASTRAEUS_ENGINE_SHARE !== "1") return;
      const share: Record<string, { engine: number; library: number; runtime: number; total: number }> = {};
      for (const [name, output] of Object.entries(bundle)) {
        if (output.type !== "chunk") continue;
        let fromEngine = 0;
        let fromLibraries = 0;
        let fromRuntime = 0;
        let total = 0;
        for (const [id, info] of Object.entries(output.modules)) {
          total += info.renderedLength;
          if (id.startsWith(engine)) fromEngine += info.renderedLength;
          else if (/^\0(rolldown|vite)\//.test(id)) {
            fromLibraries += info.renderedLength;
            fromRuntime += info.renderedLength;
          } else if (id.includes("/node_modules/")) fromLibraries += info.renderedLength;
        }
        share[name] = { engine: fromEngine, library: fromLibraries, runtime: fromRuntime, total };
      }
      this.emitFile({ type: "asset", fileName: "engine-share.json", source: JSON.stringify(share) });
    },
  };
}

/** Dev server only: serves the git-ignored /data/local/ files (the fetched measured orbits) from the Showers package, where the project root used to serve them. */
function localData(): Plugin {
  const folder = decodeURIComponent(new URL("../astraeus-demo-showers/data/local/", import.meta.url).pathname);
  return {
    name: "astraeus-local-data",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use("/data/local/", (request, response, next) => {
        const file = `${folder}${(request.url ?? "").split("?")[0]!.replace(/^\/+/, "")}`;
        if (file.includes("..") || !existsSync(file)) return next();
        response.setHeader("Content-Type", "application/json");
        createReadStream(file).pipe(response);
      });
    },
  };
}

// ASTRAEUS_PUBLIC_BUILD=1 swaps every local-only texture for the placeholder at its import (design C.3, output gate).
export default defineConfig({
  // Four pages: the pitch page (index.html), its assets and components sub-pages, and the app (app.html).
  build: {
    // The site's root is its package folder; the build lands in the repository's dist folder, as vercel.json expects.
    outDir: decodeURIComponent(new URL("../../dist", import.meta.url).pathname),
    emptyOutDir: true,
    rollupOptions: {
      input: {
        index: decodeURIComponent(new URL("./index.html", import.meta.url).pathname),
        assets: decodeURIComponent(new URL("./assets.html", import.meta.url).pathname),
        components: decodeURIComponent(new URL("./components.html", import.meta.url).pathname),
        app: decodeURIComponent(new URL("./app.html", import.meta.url).pathname),
      },
    },
  },
  // True in a public build: the made-up (synthetic) experiences are then left out of the entry, so no chunk of them is built (T-068).
  define: { __PUBLIC_BUILD__: JSON.stringify(process.env.ASTRAEUS_PUBLIC_BUILD === "1") },
  resolve: { alias: process.env.ASTRAEUS_PUBLIC_BUILD === "1" ? [...publicBuildAliases()] : [] },
  plugins: [localData(), apiReference(), shelfCatalogue(), engineShare()],
});
