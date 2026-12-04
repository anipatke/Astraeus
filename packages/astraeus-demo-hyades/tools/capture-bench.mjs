// Matched captures for the Hyades renderer benchmark (O-103 T-474): pictures only, never timings. For each cell and pose it opens the bench page holding that pose
// (`app.html?experience=hyades&bench=1&cells=<cell>&pose=earth|mid`), waits for the page's ready mark, and saves a picture of the page at 1280x720, pixel ratio 1.
// Reduced motion is on, so the twinkle is still and the camera lands on the pose at once: the same pose gives the same picture in every variant.
// Kept out of packages/astraeus-site/tools/validate on purpose: browser checks there never take pictures (the driver guard); this is owner evidence, run by hand, one browser job at a time.
//   node packages/astraeus-demo-hyades/tools/capture-bench.mjs [base-url]     (default http://localhost:5490, the owner preview)
// Writes docs/evidence/hyades-bench-<utc>/<cell>-<pose>.png and capture.json (viewport, pixel ratio, browser, addresses, this script's path).
import { mkdirSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { chromium } from "playwright-core";

const ROOT = resolve(import.meta.dirname, "..", "..", "..");
const BASE = process.argv[2] ?? "http://localhost:5490";
const CELLS = ["A-main", "B-main", "C-main", "A-2k", "B-2k", "Cmax-2k"];
const POSES = ["earth", "mid"];
const VIEWPORT = { width: 1280, height: 720 };
const PIXEL_RATIO = 1;
const GL_ARGS = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"];

const stamp = new Date()
  .toISOString()
  .replace(/[-:]/g, "")
  .replace(/\.\d+Z$/, "Z");
const out = join(ROOT, "docs", "evidence", `hyades-bench-${stamp}`);
mkdirSync(out, { recursive: true });

const browser = await chromium.launch({ args: GL_ARGS });
const version = browser.version();
const shots = [];
try {
  for (const cell of CELLS) {
    for (const pose of POSES) {
      const page = await browser.newPage({
        viewport: VIEWPORT,
        deviceScaleFactor: PIXEL_RATIO,
        reducedMotion: "reduce",
      });
      const address = `${BASE}/app.html?experience=hyades&bench=1&cells=${cell}&pose=${pose}`;
      await page.goto(address, { waitUntil: "load" });
      await page.waitForFunction((mark) => document.documentElement.dataset.benchPose === mark, `${cell}:${pose}`, {
        timeout: 120_000,
      });
      const file = `${cell}-${pose}.png`;
      await page.screenshot({ path: join(out, file) });
      shots.push({ cell, pose, file, address });
      console.log(`capture-bench: ${file}`);
      await page.close();
    }
  }
} finally {
  await browser.close();
}
writeFileSync(
  join(out, "capture.json"),
  `${JSON.stringify(
    {
      purpose:
        "Matched captures of the Hyades renderer variants (O-103 T-474): visuals only, software rendering, not timing evidence.",
      script: relative(ROOT, import.meta.filename),
      viewport: VIEWPORT,
      pixelRatio: PIXEL_RATIO,
      reducedMotion: true,
      browser: `chromium ${version} headless, ${GL_ARGS.join(" ")}`,
      poses: {
        earth: "the Earth view (bench path at 0 ms)",
        mid: "halfway round the orbit of the core (bench path at Earth hold + orbit / 2: azimuth 180, 10 pc, 20 deg up)",
      },
      shots,
    },
    null,
    2,
  )}\n`,
);
console.log(`capture-bench: wrote ${relative(ROOT, out)}`);
