// The engine's own size budget (O-051 T-221, owner decision "split engine and demo limits"): the plain example's first download, what `node tools/measure-example.mjs` measures
// (`examples/hello-scene`, built from the packed `astraeus` tarball: the engine's code and styles on first open, nothing else). One limit, raw and gzipped, held by `npm run check:pack` (tools/check-packs.mjs) alone (`public-build-assets.mjs`, now run by `npm run check:public-build`, only proves the engine/demo split with `proveEngineDemoSplit`);
// a demo page's limit (`load-budget.mjs`) holds only what the page adds beyond the engine, so engine growth trips only this limit.
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { measureBuild } from "../../../../tools/measure-example.mjs";
import { checkLoadBudget } from "./load-budget.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");
/** The example whose first download is the engine's size. */
export const ENGINE_EXAMPLE_DIR = join(root, "examples", "hello-scene", "dist");
/**
 * Measured 1,652,588 B raw / 472,895 B gzip on 2026-11-01 (after O-051 T-218 to T-220), plus 5%, rounded up to the next 1,000 bytes (owner decision, 2026-11-01).
 * Reset 2026-11-10 (owner decision "Reset limit, add fast test", I-164, after O-065): measured 1,745,198 B raw / 501,483 B gzip, plus 5%, rounded up to the next 1,000 bytes.
 * Raised 2026-11-22 to 1,836,000 B raw (owner decision "size option a": a small raise of 3,000 B, I-191, after O-084 gave each scene its own moon data, measured 1,833,801 B raw / 524,620 B gzip); gzip unchanged.
 * Raised 2026-11-22 to 1,838,000 B raw (owner decision "Raise cap by 2,000 B", O-087 T-396: the frame-loop work measured 1,836,117 B raw / 525,563 B gzip, and the rest of G-024 plans about 1.4 KB more); gzip unchanged.
 * Raised 2026-11-25 to 1,845,000 B raw / 529,000 B gzip (owner decision "Raise by 2,000 B", G-027 Decision 5, O-101 T-461; the raw raise is the measured overshoot rounded up to the next 1,000 B, as the owner answered): measured 1,844,328 B raw / 528,988 B gzip with the host labels drawn and tappable (1,841,453 B raw / 527,963 B gzip before T-461).
 * Raised 2026-11-25 to 1,846,000 B raw / 530,000 B gzip (owner-approved: the measured figure rounded up to the next 1,000 B, G-027 Decision 5, O-101 T-462 several-group labels as one selection): measured 1,845,846 B raw / 529,441 B gzip.
 * Raised 2026-11-27 to 1,847,500 B raw (gzip unchanged) (owner-approved "Raise by 1,500 bytes", G-028 O-102 T-465 package body positions): measured 1,846,414 B raw / 529,484 B gzip, with room for T-467 (Ceres definition).
 * Raised 2026-11-27 to 1,850,000 B raw / 530,500 B gzip (owner-approved "Raise by 2,500 raw, 500 compressed", G-028 O-102 T-467 Ceres as a built-in body): measured 1,848,944 B raw / 530,133 B gzip.
 * Raised 2026-11-27 to 531,000 B gzip (raw unchanged) (owner-approved "Raise by 500 bytes and republish", release 0.13.0): the publish runner measured 530,527 B gzip against 530,472 B locally (zlib differs by about 55 B); the first release run (45922391348) stopped at check:pack before publishing.
 * Raised 2026-12-05 to 1,855,000 B raw / 532,100 B gzip (owner-approved "Raise to 1,855,000 / 532,100 (Recommended)", O-104 T-481): public `addFixedPoints`
 *   with point-size looks measured 1,854,690 B raw / 531,993 B gzip; the cap is that plus ~300 B raw / ~100 B gzip for the publish runner's zlib. Replaces the O-103 branch-only cap.
 * Raised 2026-12-05 to 532,500 B gzip (raw unchanged) (owner-approved "Raise to 532,500, republish (Recommended)", release 0.14.0): the publish runner measured 1,854,824 B raw / 532,228 B gzip against 1,854,711 / 531,997 locally (zlib about 230 B worse this time); the first release run (47477268491) stopped at check:pack before publishing.
 * `npm run check:pack` (tools/check-packs.mjs) builds the example from the dist it just built and holds it to this limit; `npm test` no longer builds it (T-382).
 */
export const ENGINE_LIMIT = { rawLimit: 1_877_500, gzipLimit: 540_500 }; // O-117: owner 2026-12-29 "Raise to 1,877,500 / 540,500 (Recommended)" (measured 1,877,012 / 539,968 locally with the smooth wheel zoom; runner ~190 raw / ~256 gzip). Before: O-116 C-251 repair: owner 2026-12-28 "Raise to 1,876,600 / 540,200 (Recommended)" (measured 1,876,158 / 539,694 locally after I-232 to I-239). Before: O-116: owner 2026-12-28 "Raise to 539,900 / 1,875,500 (Recommended)" (measured 1,875,128 / 539,468 locally with sliding the view; limit = that + runner ~190 raw / ~256 gzip + margin). Before: O-115: owner 2026-12-25 "Raise to 1,868,900 (Recommended)" (measured 1,868,410 / 537,273 locally; runner ~190 raw / ~256 gzip). Before: O-114: owner 2026-12-25 "Raise to 1,868,600 / 537,700 (Recommended)" (measured 1,868,228 / 537,221 locally; limit = that + runner ~190 raw / ~256 gzip + margin, rounded). Before: O-113 C-246 repair: owner 2026-12-07 "Raise to 1,867,600 / 537,000 (Recommended)" (measured 1,867,222 / 536,622 locally after the I-230 fix). Before: O-113 T-528: owner 2026-12-07 "Raise as listed (Recommended)" (measured 1,866,943 / 536,487 locally with the four 0.15.1 items; limit = that + runner ~190 raw / ~256 gzip + margin, rounded). Before: O-112 T-518: owner 2026-12-07 "approved" the raise for publishing 0.15.0 (C-245 measured 1,864,959 / 535,691 locally; limit = that + runner ~190 raw / ~210 gzip + ~300 B, rounded up). Before: O-112 T-522: owner 2026-12-06 "lower the size limits back where possible" after switchToggles was dropped (measured 1,864,264 / 535,355 locally; limit = that + runner ~190 raw / ~210 gzip + ~300 B, rounded up; the 0.14.6 floor 1,862,500 / 535,000 is not reachable). Before: O-112 T-519: owner 2026-12-06 "lower the size limits back where possible" ("Yes, trim, recheck, then ask me (Recommended)") after dropping three aids (measured 1,864,837 / 535,530 locally; limit = that + runner ~190 raw / ~210 gzip + ~300 B, rounded up; the 0.14.6 floor 1,862,500 / 535,000 is not reachable). Before: O-112 T-518: owner 2026-12-06 "Raise all as proposed (Recommended)" (measured 1,865,298 / 535,657 locally with the scale aids' shared parts; runner ~+190 raw / +210 gzip). Before: O-110 T-506: owner 2026-12-06 "Raise to 1,862,500 / 535,000 (Recommended)" (measured 1,862,160 / 534,440 locally with the three 0.14.5 items; runner was +190 raw / +256 gzip at 0.14.4). Before: O-109 T-502: owner 2026-12-06 "Raise to 534,600 / 1,861,500 (Recommended)" (measured 1,860,687 / 534,051 locally; runner was +190 raw / +254 gzip at 0.14.3). Before: O-108 T-500: owner 2026-12-06 "Raise to 1,861,000 / 534,300 (Recommended)" (measured 1,860,534 / 533,999 with the four 0.14.3 items). Before: O-107 T-495: owner 2026-12-05 "Raise to 533,900 (Recommended)" and "Yes, raw to 1,860,000 (Recommended)" (measured 1,859,406 / 533,521 with the 0.14.2 fixes; runner was +113 raw / +231 gzip at 0.14.0). Before: O-106 T-492: owner 2026-12-05 "Raise to 1,859,500 / 533,800 (Recommended)" (measured 1,859,037 / 533,441 with the six 0.14.1 additions; ~360 B gzip runner headroom). Before: gzip: "Raise to 532,500, republish (Recommended)" (release 0.14.0); raw: O-104 T-481

/** The plain example's first download against the engine limit. Returns { ok, raw, gzip, rawLimit, gzipLimit, problems }. */
export function checkEngineBudget({ exampleDir = ENGINE_EXAMPLE_DIR, limit = ENGINE_LIMIT } = {}) {
  if (!existsSync(join(exampleDir, "index.html"))) {
    return {
      ok: false,
      raw: 0,
      gzip: 0,
      ...limit,
      problems: [
        `engine: ${exampleDir} has no build, so the engine's size is unknown (run \`node tools/build-example.mjs\` first)`,
      ],
    };
  }
  const { totals } = measureBuild(exampleDir);
  const problems = [];
  if (totals.raw > limit.rawLimit)
    problems.push(
      `engine: the plain example's first download is ${totals.raw} bytes raw, over the engine limit of ${limit.rawLimit}`,
    );
  if (totals.gzip > limit.gzipLimit)
    problems.push(
      `engine: the plain example's first download is ${totals.gzip} bytes gzipped, over the engine limit of ${limit.gzipLimit}`,
    );
  return { ok: problems.length === 0, raw: totals.raw, gzip: totals.gzip, ...limit, problems };
}

/**
 * Proves the two limits are independent, on made-up builds: engine growth (the engine chunk of the page and the example both grow) trips only the engine limit, and the page, whose limit is
 * its own share, stays within its limit; demo growth (only the demo chunk grows) trips only the page's limit. Returns { base, engineGrown, demoGrown }, each { page, engine } with `ok` flags.
 */
export function proveEngineDemoSplit() {
  const temp = mkdtempSync(join(tmpdir(), "astraeus-engine-split-"));
  try {
    // Noise does not gzip away, so the made-up sizes are what the limits see.
    const noise = (length) => Buffer.from(Array.from({ length }, (_, k) => ((k * 2654435761) >>> 7) & 255));
    const pageLimits = { rawLimit: 4_000, gzipLimit: 4_500 };
    const engineLimit = { rawLimit: 4_000, gzipLimit: 4_500 };
    const make = (name, { engine = 3_000, demo = 3_000 } = {}) => {
      const dir = join(temp, name);
      mkdirSync(join(dir, "assets"), { recursive: true });
      writeFileSync(join(dir, "app.html"), "<html></html>");
      writeFileSync(join(dir, "assets", "engine-AbCdEf12.js"), noise(engine));
      writeFileSync(join(dir, "assets", "demo-AbCdEf12.js"), noise(demo));
      writeFileSync(
        join(dir, "engine-share.json"),
        JSON.stringify({
          "assets/engine-AbCdEf12.js": { engine: engine, total: engine },
          "assets/demo-AbCdEf12.js": { engine: 0, total: demo },
        }),
      );
      const example = join(temp, `${name}-example`);
      mkdirSync(join(example, "assets"), { recursive: true });
      writeFileSync(join(example, "index.html"), '<script type="module" src="/assets/engine.js"></script>');
      writeFileSync(join(example, "assets", "engine.js"), noise(engine));
      const page = checkLoadBudget({
        distDir: dir,
        pages: [{ id: "page", files: ["app.html", "engine.js", "demo.js"], ...pageLimits }],
        buildLimit: { id: "whole build", rawLimit: 99_000, gzipLimit: 99_000 },
      }).pages[0];
      const engineResult = checkEngineBudget({ exampleDir: example, limit: engineLimit });
      return {
        page: { ok: page.problems.length === 0, problems: page.problems },
        engine: { ok: engineResult.ok, problems: engineResult.problems },
      };
    };
    return {
      base: make("base"),
      engineGrown: make("engine-grown", { engine: 9_000 }),
      demoGrown: make("demo-grown", { demo: 6_000 }),
    };
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
}
