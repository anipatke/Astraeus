// A scene with thousands of selectable points must not pay for hidden names on every frame (O-114). Made-up objects (ARCH-03).
// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PerspectiveCamera } from "three";
import { FloatingOrigin } from "../src/app/floatingOrigin";
import { SceneLabelLayer } from "../src/app/SceneLabels";
import { hiddenOf, shownUnderView, type FrameContext } from "../src/app/sceneFrame";
import { hiddenWithLookOut, hiddenWithShownSpans, type ViewHidden } from "../src/app/viewHiding";
import type { ExperienceObject } from "../src/shell/experience";

let host: HTMLElement;
beforeEach(() => {
  document.body.appendChild((host = document.createElement("div")));
  // happy-dom lays nothing out: a shown label measures 60x16, a hidden one nothing, as in a browser.
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
    return (this.hidden ? { width: 0, height: 0 } : { width: 60, height: 16 }) as DOMRect;
  });
});
afterEach(() => {
  host.remove();
  vi.restoreAllMocks();
});
const camera = new PerspectiveCamera(60, 4 / 3, 0.1, 1e6);
camera.position.set(0, 0, 10);
camera.lookAt(0, 0, 0);
const object = (id: string, more: Partial<ExperienceObject> = {}) =>
  ({ id, label: id, color: "#fff", ...more }) as unknown as ExperienceObject;
const update = (layer: SceneLabelLayer, hidden: ReadonlySet<string> = new Set(), selected = "") =>
  layer.update(() => [0, 0, 0], camera, 800, 600, new FloatingOrigin(), selected, hidden);
const labelOf = (id: string) => host.querySelector<HTMLElement>(`[data-label-id="${id}"]`);
const shown = () => [...host.querySelectorAll<HTMLElement>("[data-label-id]")].filter((e) => !e.hidden).length;

describe("a name that starts off", () => {
  it("has no element until it is switched on, then shows, and hides again", () => {
    const layer = new SceneLabelLayer(host, [object("a", { showLabel: false })]);
    update(layer, new Set(["a"]));
    layer.setHover("a", 2);
    expect(labelOf("a")).toBeNull();
    update(layer);
    expect(labelOf("a")!.hidden).toBe(false);
    expect(layer.shownRects.has("a")).toBe(true);
    update(layer, new Set(["a"]));
    expect(labelOf("a")!.hidden).toBe(true);
    layer.dispose();
  });
  it("keeps a colour set before it is switched on, and takes a later one", () => {
    const layer = new SceneLabelLayer(host, [object("a", { showLabel: false })]);
    layer.setColor("a", "#123456");
    update(layer);
    expect(labelOf("a")!.style.getPropertyValue("--label-color")).toBe("#123456");
    layer.setColor("a", "#654321");
    expect(labelOf("a")!.style.getPropertyValue("--label-color")).toBe("#654321");
    layer.dispose();
  });
  it("leaves every other name its element at once, hidden until placed (I-108)", () => {
    const layer = new SceneLabelLayer(host, [object("a")]);
    expect(labelOf("a")!.hidden).toBe(true);
    layer.dispose();
  });
});

describe("a steady frame writes `hidden` on no label", () => {
  const writesOn = (layer: SceneLabelLayer, hidden?: ReadonlySet<string>) => {
    update(layer, hidden);
    update(layer, hidden);
    const writes = vi.spyOn(HTMLElement.prototype, "hidden", "set");
    update(layer, hidden);
    return writes.mock.calls.length;
  };
  it("when names are switched off", () => {
    const layer = new SceneLabelLayer(host, [object("a"), object("b")]);
    expect(writesOn(layer, new Set(["a", "b"]))).toBe(0);
    layer.dispose();
  });
  it("when names are hidden by an overlap", () => {
    const layer = new SceneLabelLayer(
      host,
      Array.from({ length: 20 }, (_, i) => object(`p${i}`)),
    );
    expect(writesOn(layer)).toBe(0);
    expect(shown()).toBeGreaterThan(0);
    expect(shown()).toBeLessThan(20);
    expect(shown()).toBe(layer.shownRects.size);
    layer.dispose();
  });
  it("and an overlapped name still shows once it wins", () => {
    const layer = new SceneLabelLayer(
      host,
      Array.from({ length: 20 }, (_, i) => object(`p${String(i).padStart(2, "0")}`)),
    );
    update(layer);
    expect(labelOf("p19")!.hidden).toBe(true);
    update(layer, new Set(), "p19");
    expect(labelOf("p19")!.hidden).toBe(false);
    layer.dispose();
  });
});

describe("a steady frame gets the same hidden sets and lists back", () => {
  const objects = [
    object("a"),
    object("b", { shownDuring: { startUtcMs: 10 } } as Partial<ExperienceObject>),
    object("b-orbit", { partOf: "b" } as Partial<ExperienceObject>),
  ];
  const view = (...ids: string[]): ViewHidden => ({ objects: new Set(ids), panels: new Set() });
  it("outside a span, and new ones when an object enters it or the view changes", () => {
    const first = view("x");
    const out = hiddenWithShownSpans(first, objects, 5)!;
    expect([...out.objects]).toEqual(["x", "b", "b-orbit"]);
    expect(hiddenWithShownSpans(first, objects, 6)).toBe(out);
    expect(hiddenWithShownSpans(first, objects, 10)).toBe(first);
    expect([...hiddenWithShownSpans(view("y"), objects, 5)!.objects]).toEqual(["y", "b", "b-orbit"]);
    expect([...hiddenWithShownSpans(first, objects.slice(0, 2), 5)!.objects]).toEqual(["x", "b"]);
    expect([...hiddenWithShownSpans(undefined, objects, 5)!.objects]).toEqual(["b", "b-orbit"]);
  });
  it("while looking out from one body, and a new one from another", () => {
    const from = view("x");
    expect(hiddenWithLookOut(from, "a")).toBe(hiddenWithLookOut(from, "a"));
    expect([...hiddenWithLookOut(from, "c")!.objects]).toEqual(["x", "c"]);
    expect([...hiddenWithLookOut(undefined, "a")!.objects]).toEqual(["a"]);
    expect([...from.objects]).toEqual(["x"]);
  });
  it("in the frame, with a span and a look-out together, and follows each change of input", () => {
    const controls = { viewHidden: view("x"), labelObjects: objects, hiddenLabels: new Set(["n"]) };
    const ctx = {
      controls,
      orbit: { lookOut: {}, focus: "a" },
      views: { bodySetViews: [] },
      state: {},
    } as unknown as FrameContext;
    const first = shownUnderView(ctx, 5);
    const second = shownUnderView(ctx, 6);
    expect(hiddenOf(ctx, 6)).toBe(hiddenOf(ctx, 5));
    expect(second.objects).toBe(first.objects);
    expect(second.hiddenLabels).toBe(first.hiddenLabels);
    expect([...first.hiddenLabels!].sort()).toEqual(["a", "b", "b-orbit", "n", "x"]);
    controls.hiddenLabels = new Set(["m"]);
    expect(shownUnderView(ctx, 6).hiddenLabels!.has("m")).toBe(true);
    expect(shownUnderView(ctx, 6).hiddenLabels!.has("n")).toBe(false);
    expect(shownUnderView(ctx, 10).objects.map(({ id }) => id)).toEqual(["b", "b-orbit"]);
    controls.labelObjects = [object("z")];
    expect(shownUnderView(ctx, 10).objects.map(({ id }) => id)).toEqual(["z"]);
  });
});
