// @vitest-environment happy-dom
// O-112 T-524 (TEST-01, API-02): `developerTools: { hide }`. Every drawer fold and group is a named section in `DEVELOPER_SECTIONS` (so a new one cannot be left out of the table);
// hiding a section removes it, hiding single controls (by look name or switch id) removes just them, a section whose controls are all hidden goes too, and an unknown name
// is refused with `bad-look` naming it and the known names. One table of rows, run through `mount` and `<AstraeusScene>`. The scene component is a stand-in.
import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../src/app/AstraeusScene", () => ({ AstraeusScene: () => createElement("div", { "data-testid": "scene" }) }));
vi.mock("../src/assets/sky", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../src/assets/sky")>()),
  loadStarCatalogue: vi.fn().mockResolvedValue(null),
}));

import {
  DEVELOPER_SECTIONS,
  KM_PER_PC,
  Scene,
  SceneError,
  boundarySphere,
  distanceLine,
  earth,
  moon,
  saturn,
  sun,
  type DeveloperToolsOptions,
  type FixedPointsInput,
} from "astraeus";
import { mount } from "../src/api/mount";
import { AstraeusScene as ReactScene } from "../src/api/AstraeusScene";
import { pretendScreen } from "./domSetup";
import { waitForDeveloperDrawer } from "./helpers/developerDrawer";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = false;

const T0 = Date.parse("2026-03-01T00:00:00Z");
const made = {
  sourceType: "illustrative",
  sources: ["Made up"],
  accuracy: "None claimed.",
  notes: "Made up.",
} as const;
const cluster = {
  id: "cluster",
  label: "Cluster",
  plane: "EQJ",
  positionsKm: [80 * KM_PER_PC, 0, 0, 82 * KM_PER_PC, 1 * KM_PER_PC, 0],
  colors: [1, 1, 1, 1, 1, 1],
  sizesPx: [2, 3],
  provenance: made,
} as FixedPointsInput;
const swarm = {
  id: "swarm",
  families: [{ id: "inner", label: "Inner swarm" }],
  provenance: made,
  members: [0, 1].map((k) => ({
    id: `bit-${k}`,
    label: `Bit ${k}`,
    radiusKm: 4,
    family: "inner",
    elements: {
      semiMajorAxisKm: 30_000 + 4_000 * k,
      eccentricity: 0.05,
      inclinationDeg: 3,
      raanDeg: 20,
      argumentOfPeriapsisDeg: 40,
      trueAnomalyDeg: 10 + 30 * k,
    },
  })),
  centerGmKm3S2: 4.0e5,
};
/** The Sun, a cluster with both scale aids and story panels: most of the drawer. */
const sunScene = () =>
  new Scene()
    .setTime(T0)
    .addBody(sun)
    .addFixedPoints(cluster)
    .addStoryPanels([{ id: "p1", at: { time: T0 + 60_000 }, title: "One", body: "A made-up line.", provenance: made }])
    .addParts([
      boundarySphere({ id: "edge", set: "cluster", radiusKm: 10 * KM_PER_PC, label: "10 pc" }),
      distanceLine({ id: "span", to: { set: "cluster" } }),
    ] as never);
/** Orbit lines and a body set; Saturn for its rings. */
const moonScene = () => new Scene().setTime(T0).addBody(earth).addBody(moon, { orbit: true }).addBodySet(swarm);
const ringScene = () => new Scene().setTime(T0).addBody(saturn);

let host: HTMLElement;
let stop: () => void;
beforeEach(() => {
  pretendScreen({});
  window.localStorage.clear();
  host = document.createElement("div");
  document.body.append(host);
  stop = () => undefined;
});
afterEach(() => {
  stop();
  host.remove();
  window.history.replaceState(null, "", "/");
});

type Path = "mount" | "AstraeusScene";
type Tools = boolean | DeveloperToolsOptions;
/** Draws the scene by one path; resolves once drawn, rejects with the error the path reports. */
async function open(path: Path, scene: Scene, developerTools: Tools): Promise<void> {
  const options = { developerTools, address: true };
  if (path === "mount") {
    const mounted = mount(host, scene, options);
    stop = () => mounted.unmount();
    await mounted.ready;
  } else {
    const root = createRoot(host);
    stop = () => flushSync(() => root.unmount());
    await new Promise<void>((resolve, reject) =>
      flushSync(() =>
        root.render(createElement(ReactScene, { scene, onReady: () => resolve(), onError: reject, ...options })),
      ),
    );
  }
  await vi.waitFor(() => expect(host.querySelector(".astraeus-shell")).not.toBeNull());
}
const pause = () => new Promise((resolve) => setTimeout(resolve, 15));
/** Opens the drawer and every fold in it, nested ones included. */
async function openDrawer(): Promise<HTMLElement> {
  host.querySelector<HTMLButtonElement>('button[aria-label="Developer mode"]')!.click();
  await waitForDeveloperDrawer(host);
  const drawer = host.querySelector<HTMLElement>(".developer-tools")!;
  for (let round = 0; round < 4; round += 1) {
    const closed = [...drawer.querySelectorAll<HTMLButtonElement>('button[aria-expanded="false"]')];
    if (closed.length === 0) break;
    for (const button of closed) button.click();
    await pause();
  }
  return drawer;
}
/** Every fold and group drawn: the section each is, or "(none)" for one the table does not name. */
const sectionsOf = (drawer: HTMLElement) =>
  [...drawer.querySelectorAll<HTMLElement>("[data-fold], [data-setting-group], .view-link")].map(
    (element) => element.dataset.section ?? `(none: ${element.dataset.fold ?? element.dataset.settingGroup})`,
  );
const labels = (drawer: HTMLElement) =>
  [...drawer.querySelectorAll<HTMLElement>("[aria-label], button")].map(
    (element) => element.getAttribute("aria-label") ?? element.textContent,
  );

describe("the drawer's section table", () => {
  it("names every fold and group the drawer draws, and every name is drawn by some scene", async () => {
    const seen = new Set<string>();
    for (const scene of [sunScene, moonScene, ringScene]) {
      stop();
      host.replaceChildren();
      await open("mount", scene(), true);
      const drawn = sectionsOf(await openDrawer());
      for (const section of drawn) expect(DEVELOPER_SECTIONS, section).toContain(section);
      for (const section of drawn) seen.add(section);
    }
    expect([...seen].sort()).toEqual([...DEVELOPER_SECTIONS].sort());
  });
});

interface Row {
  readonly name: string;
  readonly hide: readonly string[];
  /** Sections gone, and sections still drawn. */
  readonly gone: readonly string[];
  readonly kept: readonly string[];
  /** Controls (aria-label or button text) gone, and still drawn. */
  readonly goneControls?: readonly string[];
  readonly keptControls?: readonly string[];
}
const ROWS: readonly Row[] = [
  { name: "a fold", hide: ["points"], gone: ["points"], kept: ["scaleAids", "sunGlow"] },
  { name: "a group", hide: ["sunGlow"], gone: ["sunGlow"], kept: ["skyAndSun", "sky", "lighting"] },
  { name: "the copy-link group", hide: ["copyViewLink"], gone: ["copyViewLink"], kept: ["camera"] },
  {
    name: "one look slider",
    hide: ["sunGlow.scale"],
    gone: [],
    kept: ["sunGlow"],
    goneControls: ["Sun glow reach"],
    keptControls: ["Sun glow size", "Shrink with distance"],
  },
  {
    name: "one switch toggle",
    hide: ["milkyWay"],
    gone: [],
    kept: ["sky"],
    goneControls: ["Milky Way picture"],
    keptControls: ["Star brightness", "Milky Way brightness"],
  },
  {
    name: "an aid's switch",
    hide: ["distanceLines.on"],
    gone: [],
    kept: ["distanceLines"],
    goneControls: ["Distance line"],
    keptControls: ["Distance line opacity", "Boundary spheres"],
  },
  {
    name: "all of a group's controls",
    hide: ["milkyWay", "starBrightness", "milkyWayBrightness"],
    gone: ["sky"],
    kept: ["skyAndSun", "sunGlow"],
  },
  {
    name: "all of a fold's controls",
    hide: [
      "boundarySpheres",
      "distanceLines.on",
      "distanceLines.opacity",
      "pointMaxPx",
      "pointMinPx",
      "pointBrightness",
    ],
    gone: ["scaleAids", "boundarySpheres", "distanceLines", "points"],
    kept: ["camera"],
  },
];

describe.each(["mount", "AstraeusScene"] as const)("developerTools: { hide }, via %s", (path) => {
  it("true draws every section (as before)", async () => {
    await open(path, sunScene(), true);
    const all = sectionsOf(await openDrawer());
    stop();
    host.replaceChildren();
    await open(path, sunScene(), { hide: [] });
    expect(sectionsOf(await openDrawer())).toEqual(all);
  });

  it.each(ROWS)("hiding $name", async (row) => {
    await open(path, sunScene(), { hide: row.hide });
    const drawer = await openDrawer();
    const drawn = sectionsOf(drawer);
    for (const section of row.gone) expect(drawn, section).not.toContain(section);
    for (const section of row.kept) expect(drawn, section).toContain(section);
    const controls = labels(drawer);
    for (const control of row.goneControls ?? []) expect(controls, control).not.toContain(control);
    for (const control of row.keptControls ?? []) expect(controls, control).toContain(control);
  });

  it("refuses an unknown name with bad-look, naming it and the known names", async () => {
    const refused = await open(path, sunScene(), { hide: ["sunGlow", "nope"] }).then(
      () => undefined,
      (error: unknown) => error,
    );
    expect(refused).toBeInstanceOf(SceneError);
    expect((refused as SceneError).code).toBe("bad-look");
    expect((refused as SceneError).message).toContain('"nope"');
    for (const known of ["scaleAids", "milkyWay", "sunGlow.scale"])
      expect((refused as SceneError).message).toContain(known);
    expect(host.querySelector(".astraeus-shell")).toBeNull();
  });
});
