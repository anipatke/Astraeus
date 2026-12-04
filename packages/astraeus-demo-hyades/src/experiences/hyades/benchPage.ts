// The Hyades renderer benchmark page (O-103 T-474): `app.html?experience=hyades&bench=1` on the local preview (never in a public build; the site loads it only outside one).
// It mounts each cell's scene in turn into the page's viewer element, runs the one camera path (`bench.ts`) and times every frame, then shows the results table with a copy button.
// `&cells=` runs a subset; `&pose=earth|mid` (one cell) holds that pose instead and marks the page ready for a matched capture (tools/capture-bench.mjs).
// Developer-only readings, not engine API: draw calls are counted by wrapping the draw methods of the canvas's own WebGL context (the engine exposes no renderer stats),
// and the label count reads the viewer's label elements (`[data-label-id]`, not hidden).
import type { MountedScene, Scene } from "astraeus";
import {
  EARTH_HOLD_MS,
  MEASURED_MS,
  POSE_MS,
  RESULT_COLUMNS,
  WARMUP_MS,
  benchCameraAt,
  benchSettings,
  buildStressScene,
  cellStars,
  cellsFromSearch,
  poseFromSearch,
  rendererOf,
  resultRow,
  resultsText,
  summarise,
  type BenchCell,
  type BenchDevice,
  type CellResult,
  type FrameSample,
} from "../../bench";
import { getStarPictures } from "../../starGlowTextures";
import { buildHyadesScene, type AldebaranRecord, type HyadesSnapshot } from "./hyadesScene";

/** What the site hands the page. */
export interface BenchPageHost {
  /** The element the viewer mounts in (the site's `#app`). */
  readonly host: HTMLElement;
  /** Mounts a scene there with the site's data sources. */
  readonly mount: (scene: Scene) => MountedScene;
  readonly snapshot: HyadesSnapshot;
  readonly aldebaran: AldebaranRecord;
  /** The page address's query (`window.location.search`). */
  readonly search: string;
  /** Called once, at the first cell's first drawn frame (the site fades its loading cover). */
  readonly onFirstDraw?: () => void;
}

/** A cell's scene: a stress scene, or the Hyades scene as the site shows it (Earth marker on, Moon off, default sizes) for the real members. */
export function cellScene(cell: BenchCell, snapshot: HyadesSnapshot, aldebaran: AldebaranRecord): Scene {
  if (cell.population.kind === "stress") return buildStressScene(cell, getStarPictures());
  return buildHyadesScene(snapshot, aldebaran, {
    variant: rendererOf(cell.variant),
    membership: cell.population.membership,
    earthMarker: true,
  });
}

const DRAW_METHODS = [
  "drawArrays",
  "drawElements",
  "drawArraysInstanced",
  "drawElementsInstanced",
  "drawRangeElements",
] as const;

/** Counts the WebGL draw calls on this canvas's context (the one the engine already made; `getContext` hands the same object back) and reads its GPU name. */
function watchDraws(canvas: HTMLCanvasElement): { take: () => number; gpu: string } {
  const gl = (canvas.getContext("webgl2") ?? canvas.getContext("webgl")) as WebGLRenderingContext | null;
  if (gl === null) return { take: () => Number.NaN, gpu: "unknown (no WebGL context found)" };
  let count = 0;
  const methods = gl as unknown as Record<string, unknown>;
  for (const name of DRAW_METHODS) {
    const original = methods[name];
    if (typeof original !== "function") continue;
    methods[name] = function (this: unknown, ...args: unknown[]) {
      count += 1;
      return (original as (...rest: unknown[]) => unknown).apply(this, args);
    };
  }
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const gpu = String(
    info === null
      ? gl.getParameter(gl.RENDERER)
      : `${gl.getParameter(info.UNMASKED_VENDOR_WEBGL)} / ${gl.getParameter(info.UNMASKED_RENDERER_WEBGL)}`,
  );
  return {
    take: () => {
      const taken = count;
      count = 0;
      return taken;
    },
    gpu,
  };
}

const visibleLabels = (host: HTMLElement): number =>
  [...host.querySelectorAll<HTMLElement>("[data-label-id]")].filter((label) => !label.hidden).length;

const nextFrame = (): Promise<number> => new Promise((done) => requestAnimationFrame(done));
const wait = (ms: number): Promise<void> => new Promise((done) => setTimeout(done, ms));

function deviceOf(canvas: HTMLCanvasElement, gpu: string): BenchDevice {
  const css = canvas.getBoundingClientRect();
  return {
    userAgent: navigator.userAgent,
    gpu,
    canvasCss: `${Math.round(css.width)}x${Math.round(css.height)}`,
    canvasPixels: `${canvas.width}x${canvas.height}`,
    pixelRatio: css.width > 0 ? Math.round((canvas.width / css.width) * 100) / 100 : Number.NaN,
    devicePixelRatio: window.devicePixelRatio,
    reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    startedAt: new Date().toISOString(),
  };
}

/** The progress strip: one line and a Stop button, fixed at the bottom so the canvas keeps its size. */
function progressStrip(doc: Document, stop: () => void): { say: (text: string) => void; remove: () => void } {
  const strip = doc.createElement("div");
  strip.dataset.bench = "progress";
  strip.style.cssText =
    "position:fixed;left:8px;bottom:8px;z-index:10000;display:flex;gap:8px;align-items:center;max-width:calc(100vw - 16px);" +
    "padding:6px 10px;background:rgba(0,0,0,.75);color:#fff;font:13px/1.3 system-ui,sans-serif;border-radius:6px;";
  const line = doc.createElement("span");
  const button = doc.createElement("button");
  button.type = "button";
  button.textContent = "Stop";
  button.style.cssText = "min-height:36px;padding:0 12px;font:inherit;";
  button.addEventListener("click", () => {
    button.disabled = true;
    stop();
  });
  strip.append(line, button);
  doc.body.append(strip);
  return { say: (text) => (line.textContent = text), remove: () => strip.remove() };
}

/** Copies `text`: the clipboard API where the page may use it, else a selected text box and the older copy command (an http address on a phone is not a secure page). */
async function copyText(doc: Document, text: string, box: HTMLTextAreaElement): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    box.focus();
    box.select();
    try {
      return doc.execCommand("copy");
    } catch {
      return false;
    }
  }
}

/** The results panel: settings, the table, a Copy results button and the same text in a selectable box. */
function showResults(doc: Document, device: BenchDevice | undefined, results: readonly CellResult[]): void {
  const text = device === undefined ? "No cell drew a frame." : resultsText(device, results);
  const panel = doc.createElement("section");
  panel.dataset.bench = "results";
  panel.style.cssText =
    "position:fixed;inset:0;z-index:10001;overflow:auto;padding:16px;background:#0b0d12;color:#e8ebf2;font:13px/1.4 system-ui,sans-serif;";
  const title = doc.createElement("h1");
  title.textContent = "Hyades renderer benchmark: results";
  title.style.cssText = "font-size:18px;margin:0 0 8px;";
  const about = doc.createElement("p");
  about.textContent =
    device === undefined
      ? "No cell drew a frame."
      : `${device.gpu} | canvas ${device.canvasCss} CSS px at pixel ratio ${device.pixelRatio} | ${benchSettings()}`;
  const table = doc.createElement("table");
  table.style.cssText = "border-collapse:collapse;margin:8px 0;font-variant-numeric:tabular-nums;";
  const row = (cells: readonly string[], tag: "th" | "td") => {
    const tr = doc.createElement("tr");
    for (const value of cells) {
      const cell = doc.createElement(tag);
      cell.textContent = value;
      cell.style.cssText = "border:1px solid #333a48;padding:2px 6px;text-align:left;white-space:nowrap;";
      tr.append(cell);
    }
    return tr;
  };
  table.append(row(RESULT_COLUMNS, "th"), ...results.map((result) => row(resultRow(result), "td")));
  const scroller = doc.createElement("div");
  scroller.style.cssText = "overflow-x:auto;max-width:100%;";
  scroller.append(table);
  const box = doc.createElement("textarea");
  box.readOnly = true;
  box.value = text;
  box.dataset.bench = "text";
  box.style.cssText =
    "display:block;width:100%;box-sizing:border-box;height:220px;font:12px/1.3 ui-monospace,monospace;";
  const copy = doc.createElement("button");
  copy.type = "button";
  copy.textContent = "Copy results";
  copy.style.cssText = "min-height:44px;padding:0 16px;margin:8px 8px 8px 0;font:inherit;";
  const status = doc.createElement("span");
  copy.addEventListener("click", () => {
    void copyText(doc, text, box).then((done) => {
      status.textContent = done ? "Copied." : "Copy did not work here: select the text below and copy it.";
    });
  });
  const again = doc.createElement("a");
  again.href = window.location.href;
  again.textContent = "Run again";
  again.style.cssText = "color:#8fb4ff;margin-left:8px;";
  panel.append(title, about, scroller, copy, status, again, box);
  doc.body.append(panel);
}

/** Mounts one cell and waits for its first drawn frame; returns the handle and its canvas. */
async function mountCell(
  page: BenchPageHost,
  cell: BenchCell,
): Promise<{ handle: MountedScene; canvas: HTMLCanvasElement }> {
  const handle = page.mount(cellScene(cell, page.snapshot, page.aldebaran));
  try {
    const drawn = new Promise<void>((done) => handle.onFirstDraw(done));
    await handle.ready;
    await drawn;
    const canvas = page.host.querySelector("canvas");
    if (canvas === null) throw new Error("the viewer drew a frame but has no canvas");
    return { handle, canvas };
  } catch (error) {
    handle.unmount();
    throw error;
  }
}

/** Times one mounted cell along the path: warm-up at the Earth view, then the Earth hold and the orbit (the camera set every orbit frame). */
async function timeCell(
  handle: MountedScene,
  host: HTMLElement,
  take: () => number,
  stopped: () => boolean,
): Promise<{ samples: FrameSample[]; labels: number } | undefined> {
  const samples: FrameSample[] = [];
  let labels = 0;
  let labelsReadAt = -Infinity;
  let previous = await nextFrame();
  const start = previous + WARMUP_MS;
  take();
  for (;;) {
    const now = await nextFrame();
    if (stopped()) return undefined;
    const atMs = now - start;
    const draws = take();
    if (atMs >= 0) samples.push({ atMs, frameMs: now - previous, draws });
    previous = now;
    if (atMs > MEASURED_MS) break;
    if (atMs >= EARTH_HOLD_MS) handle.setCamera(benchCameraAt(atMs));
    if (atMs >= 0 && now - labelsReadAt >= 250) {
      labels = Math.max(labels, visibleLabels(host));
      labelsReadAt = now;
    }
  }
  return { samples, labels };
}

/** Holds a matched-capture pose on the first asked cell, then marks the page (`data-bench-pose` on the root element) for the capture script. */
async function holdPose(page: BenchPageHost, cell: BenchCell, pose: "earth" | "mid"): Promise<void> {
  const { handle } = await mountCell(page, cell);
  page.onFirstDraw?.();
  handle.setCamera(benchCameraAt(POSE_MS[pose]));
  await wait(2500);
  await nextFrame();
  document.documentElement.dataset.benchPose = `${cell.id}:${pose}`;
}

/** Runs the benchmark (or holds a capture pose) as the address asks. */
export async function runHyadesBench(page: BenchPageHost): Promise<void> {
  const cells = cellsFromSearch(page.search);
  const pose = poseFromSearch(page.search);
  if (pose !== undefined) return holdPose(page, cells[0]!, pose);
  const doc = page.host.ownerDocument;
  let stopping = false;
  const strip = progressStrip(doc, () => (stopping = true));
  const results: CellResult[] = [];
  let device: BenchDevice | undefined;
  let firstDraw = page.onFirstDraw;
  const startedAt = performance.now();
  for (const [index, cell] of cells.entries()) {
    const counts = cellStars(cell, page.snapshot.rows);
    const skipped = (note: string): CellResult => ({
      ...summarise(cell, counts, [], 0),
      note,
    });
    if (stopping) {
      results.push(skipped("not run (stopped)"));
      continue;
    }
    const elapsed = Math.round((performance.now() - startedAt) / 1000);
    strip.say(`Cell ${index + 1} of ${cells.length}: ${cell.id} (${counts.stars} stars), ${elapsed} s so far`);
    let handle: MountedScene | undefined;
    try {
      const mounted = await mountCell(page, cell);
      handle = mounted.handle;
      firstDraw?.();
      firstDraw = undefined;
      const draws = watchDraws(mounted.canvas);
      device ??= deviceOf(mounted.canvas, draws.gpu);
      const timed = await timeCell(handle, page.host, draws.take, () => stopping);
      results.push(
        timed === undefined ? skipped("stopped during the cell") : summarise(cell, counts, timed.samples, timed.labels),
      );
    } catch (error) {
      results.push(skipped(`failed: ${error instanceof Error ? error.message : String(error)}`));
    } finally {
      handle?.unmount();
    }
    await wait(300);
  }
  strip.remove();
  showResults(doc, device, results);
}
