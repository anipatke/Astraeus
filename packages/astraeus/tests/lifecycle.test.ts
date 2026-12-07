// @vitest-environment happy-dom
// One lifecycle contract, run against both embedding paths (`mount` and `<AstraeusScene>`) from one case list (O-054 T-243, API-02), so the two cannot drift apart again.
// A host page is outside React's `act`: nothing here flushes effects for the viewer.
import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const sceneProps = vi.hoisted(() => ({
  latest: null as null | { controls: import("../src/app/AstraeusScene").SceneControls },
}));
vi.mock("../src/app/AstraeusScene", () => ({
  AstraeusScene: (props: NonNullable<typeof sceneProps.latest>) => {
    sceneProps.latest = props;
    return createElement("div", { "data-testid": "scene" });
  },
}));
const prepared = vi.hoisted(() => ({ fail: false, gate: undefined as undefined | Promise<void>, real: false }));
vi.mock("../src/api/prepared", async () => {
  const { syntheticDefinition } = await import("./synthetic/syntheticDefinition");
  const actual = await vi.importActual<typeof import("../src/api/prepared")>("../src/api/prepared");
  return {
    prepareScene: (
      scene: import("../src/api/scene").Scene,
      data?: readonly import("../src/api/scene").DataSource[],
    ) => {
      if (prepared.real) return actual.prepareScene(scene, data);
      return {
        definition: { ...syntheticDefinition },
        ready: prepared.fail ? Promise.reject(new Error("load failed")) : (prepared.gate ?? Promise.resolve()),
      };
    },
  };
});

import { createElement as h, StrictMode, type ReactElement } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { AstraeusScene } from "../src/api/AstraeusScene";
import { SceneError } from "../src/api/errors";
import { mount } from "../src/api/mount";
import { Scene } from "../src/api/scene";
import { customBlock } from "../src/shelf/customBlock/factory";
import { panel } from "../src/shelf/panel/factory";
import { explainer } from "../src/shelf/explainer/factory";
import { actions } from "../src/shelf/actions/factory";
import { filterChips } from "../src/shelf/filterChips/factory";
import { colourKey } from "../src/shelf/colourKey/factory";
import { chart } from "../src/shelf/chart/factory";
import { readoutTile } from "../src/shelf/readoutTile/factory";
import { barButton } from "../src/shelf/barButton/factory";
import { SceneCamera } from "../src/api/planCamera";
import { earth, mars, moon } from "../src/api/bodies";
import { viewerHandleOf, type ViewerHandle } from "../src/api/viewerHandle";
import type { FrameStatsReading } from "../src/api/viewerFrameStats";
import { ViewerLink, type CameraPose, type CameraTarget, type ViewerChange } from "../src/api/viewerLink";
import { syntheticDefinition } from "./synthetic/syntheticDefinition";
import { definitionOf, missingDataOf } from "../src/api/definitionOf";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = false;

const { startUtcMs, endUtcMs } = syntheticDefinition.experience.window;
const MID = startUtcMs + Math.floor((endUtcMs - startUtcMs) / 2);
const MID_2026 = Date.UTC(2026, 5, 1);
const RATE = syntheticDefinition.experience.rates[0];
const tick = (ms = 20) => new Promise<void>((resolve) => setTimeout(resolve, ms)); // setTimeout stays real; only the interval clock is held
/** Polls `check` on real timeouts until it stops throwing (2 s at most), so a case waits for the drawn state, not a fixed time. Unlike `vi.waitFor` it never advances the held interval clock, so it adds no clock signal (O-080 T-336). */
async function until(check: () => void, timeoutMs = 2000): Promise<void> {
  const end = Date.now() + timeoutMs;
  for (;;) {
    try {
      check();
      return;
    } catch (error) {
      if (Date.now() > end) throw error;
    }
    await tick(10);
  }
}

/** What a host sees of one opened scene, the same through either path. */
interface Opened {
  /** The handle; undefined when the scene could not be built (mount threw). */
  handle: ViewerHandle | undefined;
  /** Errors the host was told of, in order (mount: the throw and a rejected `ready`; React: `onError`). */
  readonly errors: Error[];
  /** Times the host heard "usable" (mount: `ready` resolved; React: `onReady`). */
  readonly readyCount: () => number;
  /** Every `onChange` the host registered with the scene itself (option / prop), not through the handle. */
  readonly changes: ViewerChange[];
  /** Resolves when the host has heard `ready` / `onReady` the next time; rejects when it hears an error. */
  readonly ready: () => Promise<void>;
  /** Unmounts the scene. */
  unmount(): void;
  /** Builds the scene again (mount: unmount and mount; React: a new `scene` prop) and resolves when it is usable again. */
  rebuild(next?: Scene): Promise<void>;
  /** Waits for the host to hear nothing (`"silent"`) or reports the error code / "ready" it hears. */
  outcome(): Promise<string>;
}
interface Driver {
  readonly name: string;
  open(scene: Scene): Promise<Opened>;
  readonly silentOnEarlyUnmount: boolean;
}

const errorCode = (error: unknown): string =>
  error instanceof SceneError ? error.code : error instanceof Error ? error.message : String(error);

const mountDriver: Driver = {
  name: "mount",
  silentOnEarlyUnmount: false,
  async open(scene) {
    const element = document.createElement("div");
    document.body.append(element);
    const errors: Error[] = [];
    const changes: ViewerChange[] = [];
    let ready = 0;
    let current: ReturnType<typeof mount> | undefined;
    const build = (shown: Scene = scene): Promise<void> => {
      try {
        current = mount(element, shown, { onChange: (c) => changes.push(c) });
      } catch (error) {
        errors.push(error as Error);
        current = undefined;
        return Promise.reject(error);
      }
      opened.handle = current;
      return current.ready.then(
        () => {
          ready += 1;
        },
        (error: Error) => {
          errors.push(error);
          throw error;
        },
      );
    };
    const opened: Opened = {
      handle: undefined,
      errors,
      changes,
      readyCount: () => ready,
      ready: () => settledReady,
      unmount: () => current?.unmount(),
      rebuild: (next) => {
        current?.unmount();
        settledReady = build(next);
        return settledReady;
      },
      outcome: () =>
        settledReady.then(
          () => "ready",
          (error: unknown) => errorCode(error),
        ),
    };
    let settledReady = build();
    settledReady.catch(() => undefined);
    return opened;
  },
};

const reactDriver = (strict: boolean): Driver => ({
  name: strict ? "AstraeusScene (StrictMode)" : "AstraeusScene",
  silentOnEarlyUnmount: true,
  async open(scene) {
    const element = document.createElement("div");
    document.body.append(element);
    const root = createRoot(element);
    const errors: Error[] = [];
    const changes: ViewerChange[] = [];
    const ref: { current: ViewerHandle | null } = { current: null };
    let ready = 0;
    let waiters: Array<{ ok: () => void; fail: (e: Error) => void }> = [];
    const render = (s: Scene): void => {
      const el: ReactElement = h(AstraeusScene, {
        scene: s,
        ref,
        onChange: (c: ViewerChange) => changes.push(c),
        onReady: () => {
          ready += 1;
          waiters.splice(0).forEach((w) => w.ok());
        },
        onError: (e: Error) => {
          errors.push(e);
          waiters.splice(0).forEach((w) => w.fail(e));
        },
      });
      flushSync(() => root.render(strict ? h(StrictMode, null, el) : el));
    };
    const wait = (): Promise<void> =>
      new Promise<void>((ok, fail) => {
        waiters.push({ ok, fail });
      });
    const opened: Opened = {
      handle: undefined,
      errors,
      changes,
      readyCount: () => ready,
      ready: () => (ready > 0 && errors.length === 0 ? Promise.resolve() : wait()),
      unmount: () => root.unmount(),
      rebuild: (next) => {
        const heard = wait();
        render(next ?? new Scene());
        return heard;
      },
      outcome: () =>
        Promise.race([
          wait().then(
            () => "ready",
            (error: unknown) => errorCode(error),
          ),
          tick(60).then(() => "silent"),
        ]),
    };
    render(scene); // flushSync: the commit has happened, so the ref is set
    opened.handle = ref.current ?? undefined;
    return opened;
  },
});

/** The handle's members, read from one table: a new member of `ViewerHandle` must join it (the last test fails otherwise). */
const READS = [
  "timeUtcMs",
  "rate",
  "playing",
  "view",
  "camera",
  "eventZones",
  "selected",
  "panel",
  "look",
  "scale",
  "switches",
  "pick",
  "skyFigures",
  "about",
] as const;
const CALLS: Record<string, (handle: ViewerHandle) => void> = {
  setTime: (handle) => handle.setTime(MID),
  setRate: (handle) => handle.setRate(RATE),
  setPlaying: (handle) => handle.setPlaying(true),
  setView: (handle) => handle.setView("a"),
  setCamera: (handle) => handle.setCamera({ follow: "x" }),
  setSelected: (handle) => handle.setSelected("x"),
  setPanel: (handle) => handle.setPanel("x"),
  setLook: (handle) => handle.setLook({ starBrightness: 1.2 }),
  setScale: (handle) => handle.setScale("readable-scale"),
  setSwitch: (handle) => handle.setSwitch("labels", false),
  setPick: (handle) => handle.setPick("b"),
  setAbout: (handle) => handle.setAbout({ title: "A tarn" }),
  part: (handle) => handle.part(customBlock({ id: "x" })),
  traceSkyFigure: (handle) => handle.traceSkyFigure("kite"),
  clearSkyTrace: (handle) => handle.clearSkyTrace("kite"),
  setGroupLook: (handle) => handle.setGroupLook("x", { color: "#123456" }),
};
/** Reads that take an argument: undefined whenever the handle is unusable, like `READS`. */
const READ_CALLS: Record<string, (handle: ViewerHandle) => unknown> = {
  groupLook: (handle) => handle.groupLook("x"),
};
/** Listener registration is allowed at any time (the scene's own `onChange` is registered before `ready`); what is promised is that nothing is called after unmount. */
const LISTENERS = [
  "onChange",
  "onEventZone",
  "onSelect",
  "onPanel",
  "onCameraChange",
  "onFirstDraw",
  "onFrameStats",
  "onPick",
] as const;
const codeOf = (run: () => void): string | undefined => {
  try {
    run();
  } catch (error) {
    return errorCode(error);
  }
  return undefined;
};
const expectUnusable = (handle: ViewerHandle): void => {
  for (const read of READS) expect(handle[read], read).toBeUndefined();
  for (const [name, read] of Object.entries(READ_CALLS)) expect(read(handle), name).toBeUndefined();
  for (const [name, call] of Object.entries(CALLS))
    expect(
      codeOf(() => call(handle)),
      name,
    ).toBe("not-mounted");
  for (const name of LISTENERS) expect(typeof handle[name](() => undefined), name).toBe("function");
};

let release: (() => void) | undefined;
beforeEach(() => {
  vi.stubGlobal("fetch", () => Promise.reject(new Error("offline")));
  vi.useFakeTimers({ toFake: ["setInterval", "clearInterval", "performance"] });
  prepared.fail = false;
  prepared.real = false;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  prepared.gate = gate;
});
afterEach(() => {
  document.body.innerHTML = "";
  prepared.fail = false;
  prepared.real = false;
  prepared.gate = undefined;
  vi.unstubAllGlobals();
  vi.useRealTimers();
});
const openNow = () => {
  prepared.gate = undefined;
};

describe.each([mountDriver, reactDriver(false)])("lifecycle: $name", (driver) => {
  it("build fault: an empty scene reports empty-scene (mount throws, React calls onError) and the handle stays unusable", async () => {
    prepared.real = true;
    openNow();
    const opened = await driver.open(new Scene());
    await tick();
    expect(opened.errors.map(errorCode)).toEqual(["empty-scene"]);
    expect(opened.readyCount()).toBe(0);
    if (opened.handle !== undefined) expectUnusable(opened.handle);
    opened.unmount();
  });

  it("load fault: the host hears the error, never ready, and the handle stays unusable", async () => {
    prepared.fail = true;
    openNow();
    const opened = await driver.open(new Scene());
    await tick();
    expect(opened.errors.map((e) => e.message)).toEqual(["load failed"]);
    expect(opened.readyCount()).toBe(0);
    expectUnusable(opened.handle!);
    opened.unmount();
  });

  it("unmount before the load finishes: no ready; mount's ready rejects not-mounted, React fires neither onReady nor onError", async () => {
    const opened = await driver.open(new Scene()); // the gate holds the load
    opened.unmount();
    release!();
    expect(await opened.outcome()).toBe(driver.silentOnEarlyUnmount ? "silent" : "not-mounted");
    expect(opened.readyCount()).toBe(0);
    expect(driver.silentOnEarlyUnmount ? opened.errors : []).toEqual([]);
    expectUnusable(opened.handle!);
  });

  it("unmount after the load but before the viewer attaches: ready never resolves; mount's rejects not-mounted, React fires neither callback", async () => {
    const opened = await driver.open(new Scene());
    release!();
    await Promise.resolve();
    await Promise.resolve(); // loaded and rendering; the viewer's effect has not run
    opened.unmount();
    expect(await opened.outcome()).toBe(driver.silentOnEarlyUnmount ? "silent" : "not-mounted");
    expect(opened.readyCount()).toBe(0);
    expectUnusable(opened.handle!);
  });

  it("every handle member before ready throws not-mounted / reads undefined, and works once ready", async () => {
    const opened = await driver.open(new Scene());
    expectUnusable(opened.handle!);
    release!();
    await opened.ready();
    expect(opened.handle!.timeUtcMs).toBeDefined();
    opened.handle!.setTime(MID);
    expect(opened.handle!.timeUtcMs).toBe(MID);
    opened.unmount();
  });

  it("every handle member after unmount throws not-mounted / reads undefined", async () => {
    openNow();
    const opened = await driver.open(new Scene());
    await opened.ready();
    opened.unmount();
    expectUnusable(opened.handle!);
  });

  it("no onChange or onEventZone callback arrives after unmount, from the handle or from the scene's own onChange", async () => {
    openNow();
    const opened = await driver.open(new Scene());
    await opened.ready();
    const heard: string[] = [];
    opened.handle!.onChange(() => heard.push("change"));
    opened.handle!.onEventZone(() => heard.push("zone"));
    opened.handle!.setTime(MID);
    expect(heard).toContain("change");
    opened.unmount();
    const before = { heard: heard.length, own: opened.changes.length };
    vi.advanceTimersByTime(2000);
    await tick();
    expect({ heard: heard.length, own: opened.changes.length }).toEqual(before);
  });

  it("a rebuild works: the host is told ready again and the handle reads and sets (mount: unmount and mount again; React: a new scene prop)", async () => {
    openNow();
    const opened = await driver.open(new Scene());
    await opened.ready();
    await opened.rebuild();
    expect(opened.readyCount()).toBe(2);
    opened.handle!.setTime(MID);
    expect(opened.handle!.timeUtcMs).toBe(MID);
    opened.unmount();
    expectUnusable(opened.handle!);
  });

  it("a throwing onChange listener does not stop the next one, the scene's own onChange or the page; reportError receives the error", async () => {
    openNow();
    const report = vi.fn();
    vi.stubGlobal("reportError", report);
    const opened = await driver.open(new Scene());
    await opened.ready();
    const boom = new Error("listener boom");
    const heard: string[] = [];
    opened.handle!.onChange(() => {
      throw boom;
    });
    opened.handle!.onChange(() => heard.push("second"));
    opened.handle!.setTime(MID);
    expect(heard).toEqual(["second"]);
    expect(opened.changes.length).toBeGreaterThan(0);
    expect(report).toHaveBeenCalledWith(boom);
    opened.unmount();
  });
  it("a listener added by the handle after a throwing one still hears later changes, and stopping the throwing one silences its reports", async () => {
    openNow();
    const report = vi.fn();
    vi.stubGlobal("reportError", report);
    const opened = await driver.open(new Scene());
    await opened.ready();
    const stop = opened.handle!.onChange(() => {
      throw new Error("again");
    });
    const heard: number[] = [];
    opened.handle!.onChange((c) => heard.push(c.timeUtcMs));
    opened.handle!.setTime(MID);
    stop();
    const reports = report.mock.calls.length;
    opened.handle!.setTime(MID + 1000);
    expect(heard).toEqual([MID, MID + 1000]);
    expect(report.mock.calls.length).toBe(reports);
    opened.unmount();
  });
  it("a mounted scene is frozen: an edit after ready throws scene-mounted, reads still answer, and a failed build leaves the scene editable", async () => {
    prepared.real = true;
    openNow();
    const failed = await driver.open(new Scene());
    await tick();
    expect(failed.errors.map(errorCode)).toEqual(["empty-scene"]);
    failed.unmount();
    const scene = new Scene().addBody("earth");
    const opened = await driver.open(scene);
    await opened.ready();
    expect(codeOf(() => scene.addBody("moon"))).toBe("scene-mounted");
    expect(codeOf(() => scene.camera.setReach(10))).toBe("scene-mounted");
    expect(missingDataOf(scene)).toEqual(expect.any(Array));
    opened.unmount();
    expect(codeOf(() => scene.setTime("2026-01-01T00:00:00Z"))).toBe("scene-mounted");
  });
  it("setPlaying: pauses and plays, onChange hears cause host, a non-boolean throws bad-timeline, and unmount makes it not-mounted", async () => {
    openNow();
    const opened = await driver.open(new Scene());
    await opened.ready();
    const handle = opened.handle!;
    expect(typeof handle.playing).toBe("boolean");
    const heard: Array<{ playing: boolean; cause: string }> = [];
    handle.onChange((c) => heard.push({ playing: c.playing, cause: c.cause }));
    handle.setPlaying(false);
    expect(handle.playing).toBe(false);
    handle.setPlaying(true);
    expect(handle.playing).toBe(true);
    expect(heard).toEqual([
      { playing: false, cause: "host" },
      { playing: true, cause: "host" },
    ]);
    expect(codeOf(() => handle.setPlaying("yes" as unknown as boolean))).toBe("bad-timeline");
    opened.unmount();
    expectUnusable(handle);
  });
  it("setLook, setScale and setSwitch: set then read, onChange hears cause host, a bad argument throws its code, and unmount makes them not-mounted", async () => {
    openNow();
    const opened = await driver.open(new Scene());
    await opened.ready();
    const handle = opened.handle!;
    expect(handle.look?.starBrightness).toBe(1);
    const heard: Array<{ scale: string; stars: number; cause: string }> = [];
    handle.onChange((c) => heard.push({ scale: c.scale, stars: c.look.starBrightness, cause: c.cause }));
    handle.setLook({ starBrightness: 1.5, sunGlow: { sizePx: 90 } });
    expect(handle.look?.starBrightness).toBe(1.5);
    handle.setLook({ markerSwapRadiusPx: 5 }); // the whole look is replaced: the star brightness is back to its default
    expect(handle.look).toMatchObject({ starBrightness: 1, markerSwapRadiusPx: 5 });
    handle.setScale("readable-scale");
    expect(handle.scale).toBe("readable-scale");
    expect(heard.map((c) => c.cause)).toEqual(["host", "host", "host"]);
    expect(heard.map((c) => c.stars)).toEqual([1.5, 1, 1]);
    // T-296: sky line colours and the label font and size are looks too (API-02): set live, read back filled in, back to the defaults when the whole look is replaced.
    handle.setLook({ skyLines: { ecliptic: "#112233" }, labels: { sizePx: 16, fontFamily: "Georgia, serif" } });
    expect(handle.look).toMatchObject({
      skyLines: { ecliptic: "#112233", figure: "#8fb4ff" },
      labels: { sizePx: 16, fontFamily: "Georgia, serif" },
    });
    handle.setLook({});
    expect(handle.look).toMatchObject({
      skyLines: { ecliptic: "#e0b25a" },
      labels: { sizePx: 12, fontFamily: "inherit" },
    });
    expect(codeOf(() => handle.setLook({ skyLines: { figure: "not a colour" } }))).toBe("bad-look");
    expect(codeOf(() => handle.setLook({ labels: { sizePx: 99 } }))).toBe("bad-look");
    expect(codeOf(() => handle.setLook({ labels: { fontFamily: " " } }))).toBe("bad-look");
    expect(heard.at(-1)?.scale).toBe("readable-scale");
    expect(codeOf(() => handle.setLook({ starBrightness: 9 }))).toBe("bad-look");
    expect(codeOf(() => handle.setScale("nope" as never))).toBe("bad-scale");
    expect(codeOf(() => handle.setSwitch("labels", false))).toBe("bad-switch"); // this scene placed no switches
    expect(handle.switches).toEqual({});
    opened.unmount();
    expectUnusable(handle);
  });

  it("onSelect: reads the opening selection without reporting it, hears a visitor's pick once, and hears nothing after unmount", async () => {
    openNow();
    const opened = await driver.open(new Scene());
    await opened.ready();
    const handle = opened.handle!;
    const heard: Array<{ object?: string; cause: string }> = [];
    handle.onSelect((c) => heard.push({ ...(c.object === undefined ? {} : { object: c.object }), cause: c.cause }));
    expect(handle.selected).toBe("earth");
    expect(heard).toEqual([]);
    const picker = document.querySelector<HTMLSelectElement>("[aria-label='Select object']")!;
    const pickMoon = (): void => {
      flushSync(() => {
        Object.getOwnPropertyDescriptor(Object.getPrototypeOf(picker), "value")!.set!.call(picker, "moon");
        picker.dispatchEvent(new window.Event("change", { bubbles: true }));
      });
    };
    pickMoon();
    expect(handle.selected).toBe("moon");
    expect(heard).toEqual([{ object: "moon", cause: "visitor" }]);
    opened.unmount();
    expect(handle.selected).toBeUndefined();
    expect(heard.length).toBe(1);
  });
  it("sky figures take part in selection (O-066 T-299): the menu lists them, a visitor's pick and setSelected take their id, onSelect hears each once, and the card shows it", async () => {
    prepared.real = true;
    openNow();
    const scene = new Scene().addBody(earth).addSkyFigures([
      {
        id: "kite",
        label: "The Kite",
        segments: [
          [
            { raDeg: 10, decDeg: 20 },
            { raDeg: 20, decDeg: 30 },
          ],
        ],
        description: "A made-up kite.",
        facts: [{ label: "Stars", value: "2" }],
      },
      {
        id: "hidden",
        label: "Hidden Kite",
        listed: false,
        segments: [
          [
            { raDeg: 40, decDeg: 20 },
            { raDeg: 50, decDeg: 30 },
          ],
        ],
      },
    ]);
    const opened = await driver.open(scene);
    await opened.ready();
    const handle = opened.handle!;
    const heard: Array<{ object?: string; cause: string }> = [];
    handle.onSelect((c) => heard.push({ ...(c.object === undefined ? {} : { object: c.object }), cause: c.cause }));
    const picker = document.querySelector<HTMLSelectElement>("[aria-label='Select object']")!;
    expect([...picker.options].map((option) => option.value)).toContain("kite");
    expect([...picker.options].map((option) => option.value)).not.toContain("hidden"); // the listing rule bodies follow
    flushSync(() => {
      Object.getOwnPropertyDescriptor(Object.getPrototypeOf(picker), "value")!.set!.call(picker, "kite");
      picker.dispatchEvent(new window.Event("change", { bubbles: true }));
    });
    expect(handle.selected).toBe("kite");
    expect(heard).toEqual([{ object: "kite", cause: "visitor" }]);
    expect(document.querySelector(".info-panel")?.textContent).toContain("A made-up kite.");
    flushSync(() => handle.setSelected("hidden"));
    expect(handle.selected).toBe("hidden");
    expect(codeOf(() => handle.setSelected("nope"))).toBe("bad-selection");
    opened.unmount();
  });
  it("onPick and setPick (O-059 T-269): the picker opens on its value, a visitor's press is heard once and moves nothing, setPick moves the pressed option alone, a throwing listener spares the next, and nothing is heard after unmount", async () => {
    prepared.real = true;
    openNow();
    const scene = new Scene().addBody(earth).setPicker({
      id: "world",
      label: "World",
      options: [
        { value: "a", label: "A" },
        { value: "b", label: "B" },
      ],
      value: "a",
    });
    const opened = await driver.open(scene);
    await opened.ready();
    const handle = opened.handle!;
    const reported: unknown[] = [];
    vi.stubGlobal("reportError", (error: unknown) => reported.push(error));
    const pressed = (value: string): string | null =>
      document.querySelector(`[data-switch-value='${value}']`)!.getAttribute("aria-pressed");
    expect(handle.pick).toBe("a");
    expect(pressed("a")).toBe("true");
    const heard: unknown[] = [];
    const changes: unknown[] = [];
    handle.onPick(() => {
      throw new Error("host bug");
    });
    handle.onPick((c) => heard.push(c));
    handle.onChange((c) => changes.push(c));
    flushSync(() => document.querySelector<HTMLButtonElement>("[data-switch-value='a']")!.click()); // the pressed one: nothing
    expect(heard).toEqual([]);
    flushSync(() => document.querySelector<HTMLButtonElement>("[data-switch-value='b']")!.click());
    expect(heard).toEqual([{ picker: "world", value: "b" }]);
    expect(reported).toHaveLength(1);
    expect(handle.pick, "the host decides: a press moves nothing").toBe("a");
    expect(pressed("b")).toBe("false");
    flushSync(() => handle.setPick("b"));
    expect(handle.pick).toBe("b");
    expect(pressed("b")).toBe("true");
    expect(pressed("a")).toBe("false");
    expect(heard, "setPick tells no one").toHaveLength(1);
    expect(changes, "the clock is untouched").toEqual([]);
    expect(codeOf(() => handle.setPick("nope"))).toBe("bad-picker");
    expect(handle.pick).toBe("b");
    opened.unmount();
    expect(handle.pick).toBeUndefined();
    expect(codeOf(() => handle.setPick("a"))).toBe("not-mounted");
    expect(heard).toHaveLength(1);
  });

  it("setPick on a scene without a picker throws bad-picker, and pick reads undefined", async () => {
    openNow();
    const opened = await driver.open(new Scene());
    await opened.ready();
    expect(opened.handle!.pick).toBeUndefined();
    expect(codeOf(() => opened.handle!.setPick("a"))).toBe("bad-picker");
    opened.unmount();
  });

  it("about and setAbout (O-079 T-325): the scene's About opens the viewer, the title opens the panel, a host setAbout replaces it live (an open panel changes), bad shapes throw bad-about, call order holds, a rebuild goes back to the scene's own, and after unmount reads undefined and throws not-mounted", async () => {
    prepared.real = true;
    openNow();
    const scene = new Scene()
      .addBody(earth)
      .setAbout({ title: "Tarn", status: "First status", links: [{ text: "Notes", url: "https://example.org/n" }] });
    const opened = await driver.open(scene);
    await opened.ready();
    const handle = opened.handle!;
    const title = (): HTMLElement | null => document.querySelector("[data-bar-title]");
    const panel = (): HTMLElement | null => document.querySelector("[data-about]");
    const changes: unknown[] = [];
    handle.onChange((c) => changes.push(c));
    expect(handle.about).toEqual({
      title: "Tarn",
      status: "First status",
      links: [{ text: "Notes", url: "https://example.org/n" }],
    });
    expect(title()!.textContent).toContain("Tarn");
    expect(panel()).toBeNull();
    flushSync(() => title()!.click());
    expect(panel()!.querySelector("[data-about-status]")!.textContent).toBe("First status");
    flushSync(() => handle.setAbout({ title: "Mere", status: "Second status" }));
    expect(handle.about).toEqual({ title: "Mere", status: "Second status" });
    expect(panel()!.querySelector("[data-about-status]")!.textContent).toBe("Second status");
    expect(panel()!.querySelector("[data-about-links]")).toBeNull();
    expect(title()!.textContent).toContain("Mere");
    // Host calls land in order: the last word wins, and a bad one changes nothing.
    flushSync(() => {
      handle.setAbout({ title: "One" });
      handle.setAbout({ title: "Two" });
    });
    expect(handle.about).toEqual({ title: "Two" });
    expect(codeOf(() => handle.setAbout({ title: "" }))).toBe("bad-about");
    expect(codeOf(() => handle.setAbout(undefined as never))).toBe("bad-about");
    expect(handle.about).toEqual({ title: "Two" });
    expect(changes, "no clock signal").toEqual([]);
    flushSync(() => document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })));
    expect(panel()).toBeNull();
    await opened.rebuild(new Scene().addBody(earth).setAbout({ title: "Tarn" }));
    expect(opened.handle!.about!.title).toBe("Tarn");
    expect(opened.handle!.about!.status).toBeUndefined();
    opened.unmount();
    expect(handle.about).toBeUndefined();
    expect(codeOf(() => handle.setAbout({ title: "A" }))).toBe("not-mounted");
  });

  it("a scene without an About reads about as undefined, and a host's setAbout gives the bar its title", async () => {
    prepared.real = true;
    openNow();
    const opened = await driver.open(new Scene().addBody(earth));
    await opened.ready();
    expect(opened.handle!.about).toBeUndefined();
    expect(document.querySelector("[data-bar-title]")).toBeNull();
    flushSync(() => opened.handle!.setAbout({ title: "Fen" }));
    expect(document.querySelector("[data-bar-title]")!.textContent).toContain("Fen");
    opened.unmount();
  });

  it("shelf parts (O-080 T-333): a panel is a story button and a left panel, handle.part gives a typed control (open, setOpen silent, onOpen visitors only), a custom block's element lives from ready to unmount, bad-part, call order, a rebuild, and not-mounted after unmount", async () => {
    prepared.real = true;
    openNow();
    const body = customBlock({ id: "gaps-body" });
    const gapsPanel = panel({
      id: "gaps",
      button: { label: "Kirkwood gaps", shortLabel: "Gaps" },
      title: "The gaps",
      blocks: [body],
    });
    const emptyPanel = panel({
      id: "empty",
      button: { label: "How empty is it?" },
      title: "How empty?",
      blocks: [customBlock({ id: "empty-body" })],
    });
    const opened = await driver.open(new Scene().addBody(earth).addParts([gapsPanel, emptyPanel]));
    await opened.ready();
    const handle = opened.handle!;
    const buttons = (): (string | null)[] =>
      [...document.querySelectorAll("[data-story-button]")].map((b) => b.getAttribute("data-story-button"));
    const button = (id: string): HTMLElement => document.querySelector<HTMLElement>(`[data-story-button="${id}"]`)!;
    const shown = (): string | null | undefined =>
      document.querySelector("[data-shelf-panel]")?.getAttribute("data-shelf-panel");
    const gaps = handle.part(gapsPanel);
    const empty = handle.part(emptyPanel);
    const heard: unknown[] = [];
    const stopGaps = gaps.onOpen((change) => heard.push(change));
    empty.onOpen((change) => heard.push(change));
    const changes: unknown[] = [];
    handle.onChange((c) => changes.push(c));
    expect(buttons()).toEqual(["gaps", "empty"]);
    expect([gaps.open, empty.open, shown()]).toEqual([false, false, undefined]);
    // a visitor's press opens it at the left, and only the visitor is heard
    flushSync(() => button("gaps").click());
    expect([gaps.open, shown()]).toEqual([true, "gaps"]);
    expect(heard).toEqual([{ part: "gaps", open: true }]);
    // the host's setOpen replaces it and says nothing, to either panel's listener
    empty.setOpen(true);
    await until(() => expect([gaps.open, empty.open, shown()]).toEqual([false, true, "empty"])); // wait for the drawn state, not a fixed time
    expect(heard).toEqual([{ part: "gaps", open: true }]);
    // host calls land in order: the last word wins
    gaps.setOpen(true);
    empty.setOpen(true);
    await until(() => expect([gaps.open, empty.open, shown()]).toEqual([false, true, "empty"]));
    empty.setOpen(false);
    empty.setOpen(false);
    await until(() => expect([empty.open, shown()]).toEqual([false, undefined]));
    // Escape is the visitor's
    gaps.setOpen(true);
    await until(() => expect(shown()).toBe("gaps"));
    flushSync(() => document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })));
    expect([gaps.open, shown()]).toEqual([false, undefined]);
    expect(heard).toEqual([
      { part: "gaps", open: true },
      { part: "gaps", open: false },
    ]);
    stopGaps();
    flushSync(() => button("gaps").click());
    expect(heard).toHaveLength(2);
    expect(changes, "no clock signal").toEqual([]);
    // the custom block: one element per viewer, alive while its panel is closed, in the panel while it is open
    const element = handle.part(body).element!;
    expect(element).toBeInstanceOf(HTMLElement);
    expect(handle.part(body).element).toBe(element);
    expect(element.isConnected).toBe(true);
    element.append("host content");
    gaps.setOpen(false);
    await until(() => expect(element.isConnected).toBe(false));
    gaps.setOpen(true);
    await until(() => expect(element.isConnected).toBe(true));
    expect(element.textContent).toBe("host content");
    // bad-part: a part this viewer's scene does not hold, a lookalike, a bad argument
    const stranger = panel({
      id: "stranger",
      button: { label: "S" },
      title: "S",
      blocks: [customBlock({ id: "stranger-body" })],
    });
    expect(codeOf(() => handle.part(stranger))).toBe("bad-part");
    expect(codeOf(() => handle.part({ kind: "panel", id: "gaps" } as never))).toBe("bad-part");
    expect(codeOf(() => handle.part(undefined as never))).toBe("bad-part");
    expect(codeOf(() => gaps.setOpen("yes" as never))).toBe("bad-part");
    // a rebuild: the new scene's own parts, a new element
    await opened.rebuild(new Scene().addBody(earth).addParts([gapsPanel]));
    expect(buttons()).toEqual(["gaps"]);
    expect(codeOf(() => opened.handle!.part(emptyPanel))).toBe("bad-part");
    expect(opened.handle!.part(body).element).not.toBe(element);
    const last = opened.handle!;
    const lastGaps = last.part(gapsPanel);
    opened.unmount();
    expect(codeOf(() => last.part(gapsPanel))).toBe("not-mounted");
    expect(codeOf(() => lastGaps.setOpen(true))).toBe("not-mounted");
    expect(codeOf(() => lastGaps.open)).toBe("not-mounted");
    expect(lastGaps.onOpen(() => undefined)).toBeTypeOf("function");
  });

  it('a panel placed "menu" (O-112 T-521): its button is a menu item, a visitor\'s press from the menu is heard by onOpen and opens it, setOpen opens and closes it silently', async () => {
    prepared.real = true;
    openNow();
    const settingsPanel = panel({
      id: "settings",
      button: { label: "Sizes, sky and scale", place: "menu" },
      title: "Sizes, sky and scale",
      blocks: [customBlock({ id: "settings-body" })],
    });
    const opened = await driver.open(new Scene().addBody(earth).addParts([settingsPanel]));
    await opened.ready();
    const settings = opened.handle!.part(settingsPanel);
    const heard: unknown[] = [];
    settings.onOpen((change) => heard.push(change));
    const shown = (): string | null | undefined =>
      document.querySelector("[data-shelf-panel]")?.getAttribute("data-shelf-panel");
    expect(document.querySelector('.top-bar [data-story-button="settings"]')).toBeNull();
    flushSync(() => document.querySelector<HTMLElement>("button.bar-menu-button")!.click());
    flushSync(() => document.querySelector<HTMLElement>('.bar-menu-story [data-story-button="settings"]')!.click());
    expect([settings.open, shown()]).toEqual([true, "settings"]);
    expect(heard).toEqual([{ part: "settings", open: true }]);
    settings.setOpen(false);
    await until(() => expect([settings.open, shown()]).toEqual([false, undefined]));
    settings.setOpen(true);
    await until(() => expect([settings.open, shown()]).toEqual([true, "settings"]));
    expect(heard).toHaveLength(1);
    opened.unmount();
  });

  it("a host setter undone between the part's draw and its report is silent (I-189): open then close, and close then open from an open panel, from a MutationObserver; chips' setSelected likewise; the host hears nothing and reads its last word throughout", async () => {
    prepared.real = true;
    openNow();
    const chips = filterChips({
      id: "pick",
      choices: [
        { value: "a", label: "A" },
        { value: "b", label: "B" },
      ],
    });
    const gapsPanel = panel({
      id: "gaps",
      button: { label: "Gaps" },
      title: "The gaps",
      blocks: [customBlock({ id: "gaps-body" }), chips],
    });
    const opened = await driver.open(new Scene().addBody(earth).addParts([gapsPanel]));
    await opened.ready();
    const handle = opened.handle!;
    const gaps = handle.part(gapsPanel);
    const chipControl = handle.part(chips);
    const heard: unknown[] = [];
    gaps.onOpen((change) => heard.push(change));
    chipControl.onSelect((selection) => heard.push(selection));
    const shown = (): string | null =>
      document.querySelector("[data-shelf-panel]")?.getAttribute("data-shelf-panel") ?? null;
    const lit = (): (string | null)[] =>
      [...document.querySelectorAll('[data-shelf-block="pick"] [aria-pressed="true"]')].map((b) =>
        b.getAttribute("data-shelf-chip"),
      );
    /** Calls `first`, then `second` as soon as `drawn` holds (before the viewer's report effect), and reads the host's view at each step. */
    async function undo(
      first: () => void,
      drawn: () => boolean,
      second: () => void,
      read: () => unknown,
      settled: () => void,
    ): Promise<unknown[]> {
      const reads: unknown[] = [];
      let fired = false;
      const observer = new MutationObserver(() => {
        if (fired || !drawn()) return;
        fired = true;
        observer.disconnect();
        second();
        reads.push(read());
      });
      observer.observe(document.body, { childList: true, subtree: true, attributes: true });
      first();
      reads.push(read());
      await until(() => expect(fired).toBe(true));
      await until(settled);
      for (let i = 0; i < 6; i += 1) {
        reads.push(read());
        await tick(10);
      }
      return reads;
    }
    // closed: open, then close the moment the panel is drawn
    expect(
      await undo(
        () => gaps.setOpen(true),
        () => shown() === "gaps",
        () => gaps.setOpen(false),
        () => gaps.open,
        () => expect(shown()).toBeNull(),
      ),
    ).toEqual([true, false, false, false, false, false, false, false]);
    expect([gaps.open, shown(), heard]).toEqual([false, null, []]);
    // open: close, then open the moment the panel is gone
    gaps.setOpen(true);
    await until(() => expect(shown()).toBe("gaps"));
    await tick(60);
    expect(
      await undo(
        () => gaps.setOpen(false),
        () => shown() === null,
        () => gaps.setOpen(true),
        () => gaps.open,
        () => expect(shown()).toBe("gaps"),
      ),
    ).toEqual([false, true, true, true, true, true, true, true]);
    expect([gaps.open, shown(), heard]).toEqual([true, "gaps", []]);
    // chips: light one, then clear it the moment it is lit
    expect(
      await undo(
        () => chipControl.setSelected(["a"]),
        () => lit().includes("a"),
        () => chipControl.setSelected([]),
        () => chipControl.selected,
        () => expect(lit()).toEqual([]),
      ),
    ).toEqual([["a"], [], [], [], [], [], [], []]);
    expect(heard, "setters say nothing").toEqual([]);
    // the visitor is still heard after all that
    flushSync(() => document.querySelector<HTMLElement>('[data-story-button="gaps"]')!.click());
    await until(() => expect(heard).toEqual([{ part: "gaps", open: false }]));
    opened.unmount();
  });

  it("shelf content parts (O-080 T-334): chips light up on a press and the host hears the values (visitor), setSelected and the other setters are silent, an action turns the camera as a story panel's does and is heard, setParagraphs and setEntries change an open panel, and each control is not-mounted after unmount", async () => {
    prepared.real = true;
    openNow();
    const intro = explainer({ id: "intro", heading: "Why", paragraphs: ["First."], notes: ["A note."] });
    const chips = filterChips({
      id: "gap",
      label: "Gap",
      choices: [
        { value: "3:1", label: "3:1", color: "#8fb4ff" },
        { value: "5:2", label: "5:2" },
        { value: "2:1", label: "2:1" },
      ],
    });
    const many = filterChips({
      id: "kinds",
      choices: [
        { value: "a", label: "A" },
        { value: "b", label: "B" },
        { value: "c", label: "C" },
      ],
      multiple: true,
      selected: ["b"],
    });
    const fly = actions({
      id: "fly",
      actions: [
        { id: "to-earth", label: "Fly to Earth", camera: { focus: "earth" } },
        { id: "plain", label: "Just tell the host" },
      ],
    });
    const key = colourKey({
      id: "key",
      entries: [{ label: "Main belt", color: "#8fb4ff", count: 1200, note: "Between Mars and Jupiter." }],
    });
    const hold = panel({
      id: "hold",
      button: { label: "Everything" },
      title: "Everything",
      blocks: [intro, chips, many, fly, key],
    });
    const opened = await driver.open(new Scene().addBody(earth).addParts([hold]));
    await opened.ready();
    const handle = opened.handle!;
    const controls = () => sceneProps.latest!.controls;
    flushSync(() => document.querySelector<HTMLElement>('[data-story-button="hold"]')!.click());
    const chip = (block: string, value: string) =>
      document.querySelector<HTMLElement>(`[data-shelf-block="${block}"] [data-shelf-chip="${value}"]`)!;
    const lit = (block: string) =>
      [...document.querySelectorAll(`[data-shelf-block="${block}"] [aria-pressed="true"]`)].map((b) =>
        b.getAttribute("data-shelf-chip"),
      );
    const chipControl = handle.part(chips);
    const manyControl = handle.part(many);
    const heard: unknown[] = [];
    chipControl.onSelect((selection) => heard.push(selection));
    manyControl.onSelect((selection) => heard.push(selection));
    expect([chipControl.selected, manyControl.selected, lit("gap"), lit("kinds")]).toEqual([[], ["b"], [], ["b"]]);
    // a press lights the chip at once and the host hears the values with cause visitor; pressing the lit one clears it; a single row holds one
    flushSync(() => chip("gap", "3:1").click());
    expect(lit("gap")).toEqual(["3:1"]);
    flushSync(() => chip("gap", "5:2").click());
    expect([lit("gap"), chipControl.selected]).toEqual([["5:2"], ["5:2"]]);
    flushSync(() => chip("gap", "5:2").click());
    expect([lit("gap"), chipControl.selected]).toEqual([[], []]);
    flushSync(() => chip("kinds", "a").click());
    flushSync(() => chip("kinds", "b").click());
    expect(lit("kinds")).toEqual(["a"]);
    expect(heard).toEqual([
      { part: "gap", values: ["3:1"], cause: "visitor" },
      { part: "gap", values: ["5:2"], cause: "visitor" },
      { part: "gap", values: [], cause: "visitor" },
      { part: "kinds", values: ["a", "b"], cause: "visitor" },
      { part: "kinds", values: ["a"], cause: "visitor" },
    ]);
    // the setters are silent and move the chips; setChoices keeps the values still there
    heard.length = 0;
    flushSync(() => chipControl.setSelected(["2:1"]));
    expect([lit("gap"), chipControl.selected]).toEqual([["2:1"], ["2:1"]]);
    flushSync(() =>
      chipControl.setChoices([
        { value: "2:1", label: "2:1" },
        { value: "7:3", label: "7:3" },
      ]),
    );
    expect([
      lit("gap"),
      [...document.querySelectorAll('[data-shelf-block="gap"] [data-shelf-chip]')].map((b) =>
        b.getAttribute("data-shelf-chip"),
      ),
    ]).toEqual([["2:1"], ["2:1", "7:3"]]);
    flushSync(() => chipControl.setChoices([{ value: "7:3", label: "7:3" }]));
    expect(chipControl.selected).toEqual([]);
    expect(codeOf(() => chipControl.setSelected(["nope"]))).toBe("bad-part");
    expect(codeOf(() => chipControl.setSelected(["7:3", "7:3"]))).toBe("bad-part");
    expect(codeOf(() => manyControl.setSelected(["a", "a"]))).toBe("bad-part");
    expect(codeOf(() => chipControl.setChoices([] as never))).toBe("bad-part");
    expect(heard, "setters say nothing").toEqual([]);
    // keyboard: chips and actions are native buttons, reachable and pressable (Enter and Space press a button)
    const first = chip("kinds", "c");
    first.focus();
    expect(document.activeElement).toBe(first);
    expect([first.tagName, first.getAttribute("type")]).toEqual(["BUTTON", "button"]);
    // actions: the camera turns through the story panel's request path, then the host hears the press
    const pressed: unknown[] = [];
    handle.part(fly).onAction((change) => pressed.push(change));
    controls().cameraRequest = null;
    flushSync(() => document.querySelector<HTMLElement>('[data-shelf-action="to-earth"]')!.click());
    expect(controls().cameraRequest).toEqual({ kind: "focus", target: "earth" });
    controls().cameraRequest = null;
    flushSync(() => document.querySelector<HTMLElement>('[data-shelf-action="plain"]')!.click());
    expect(controls().cameraRequest).toBeNull();
    expect(pressed).toEqual([
      { part: "fly", action: "to-earth" },
      { part: "fly", action: "plain" },
    ]);
    expect(document.querySelector('[data-shelf-action="plain"]')!.tagName).toBe("BUTTON");
    // text and key change while the panel is open, silently
    expect(document.querySelector('[data-shelf-block="intro"]')!.textContent).toContain("First.");
    flushSync(() => handle.part(intro).setParagraphs(["Second.", "Third."]));
    expect(
      [...document.querySelectorAll('[data-shelf-block="intro"] .shelf-explainer-text')].map((p) => p.textContent),
    ).toEqual(["Second.", "Third."]);
    expect(codeOf(() => handle.part(intro).setParagraphs([""]))).toBe("bad-part");
    flushSync(() => handle.part(key).setEntries([{ label: "Trojans", color: "#e8b06a", count: 7 }]));
    expect(document.querySelector('[data-shelf-block="key"]')!.textContent).toContain("Trojans");
    expect(document.querySelector('[data-shelf-block="key"]')!.textContent).not.toContain("Main belt");
    expect(codeOf(() => handle.part(key).setEntries([{ label: "x", color: "not a colour" }]))).toBe("bad-part");
    // the text kept across closing and reopening the panel (the cell is the viewer's, not the view's)
    flushSync(() => document.querySelector<HTMLElement>('[data-story-button="hold"]')!.click());
    flushSync(() => document.querySelector<HTMLElement>('[data-story-button="hold"]')!.click());
    expect(document.querySelector('[data-shelf-block="intro"]')!.textContent).toContain("Second.");
    expect(lit("kinds")).toEqual(["a"]);
    // a part this viewer's scene does not hold is bad-part, and everything is not-mounted after unmount
    expect(codeOf(() => handle.part(explainer({ id: "stranger", paragraphs: ["x"] })))).toBe("bad-part");
    opened.unmount();
    expect(codeOf(() => chipControl.selected)).toBe("not-mounted");
    expect(codeOf(() => chipControl.setSelected([]))).toBe("not-mounted");
    expect(codeOf(() => chipControl.setChoices([{ value: "x", label: "x" }]))).toBe("not-mounted");
    expect(codeOf(() => handle.part(intro).setParagraphs(["x"]))).toBe("not-mounted");
    expect(codeOf(() => handle.part(key).setEntries([{ label: "A", color: "#8fb4ff" }]))).toBe("not-mounted");
    expect(codeOf(() => handle.part(fly))).toBe("not-mounted");
    expect(chipControl.onSelect(() => undefined)).toBeTypeOf("function");
  });

  it("chart (O-081 T-337): bars draw from the bins, setHighlight dims the bars outside the range and setBins redraws while the panel is open, both silent and checked, kept across close and reopen, summary on the image, not-mounted after unmount", async () => {
    prepared.real = true;
    openNow();
    const sizes = chart({
      id: "sizes",
      axisLabel: "Diameter (km)",
      bins: [
        { low: 0, high: 10, count: 4 },
        { low: 10, high: 20, count: 9, color: "#8fb4ff" },
        { low: 20, high: 30, count: 1 },
      ],
      marks: [{ value: 10, label: "Limit" }],
    });
    const hold = panel({ id: "charts", button: { label: "Charts" }, title: "Charts", blocks: [sizes] });
    const opened = await driver.open(new Scene().addBody(earth).addParts([hold]));
    await opened.ready();
    const handle = opened.handle!;
    const heard: unknown[] = [];
    handle.part(hold).onOpen((change) => heard.push(change));
    flushSync(() => document.querySelector<HTMLElement>('[data-story-button="charts"]')!.click());
    heard.length = 0;
    const root = () => document.querySelector('[data-shelf-block="sizes"]')!;
    const bars = () => [...root().querySelectorAll(".shelf-chart-bar")];
    const dimmed = () => bars().map((bar) => bar.classList.contains("is-dim"));
    expect(bars()).toHaveLength(3);
    expect(dimmed()).toEqual([false, false, false]);
    expect(root().querySelector("svg")!.getAttribute("role")).toBe("img");
    expect(root().querySelector("svg")!.getAttribute("aria-label")).toBe(
      "Bar chart of Diameter (km): 3 bars from 0 to 30; the largest, 10 to 20, holds 9; marks: Limit at 10.",
    );
    expect([...root().querySelectorAll("[data-shelf-mark] text")].map((t) => t.textContent)).toEqual(["Limit"]);
    expect(root().textContent).toContain("Diameter (km)");
    flushSync(() => handle.part(sizes).setHighlight({ low: 10, high: 20 }));
    expect(dimmed()).toEqual([true, false, true]);
    expect(root().querySelector("svg")!.getAttribute("aria-label")).toContain("10 to 20 is highlighted (1 bars)");
    flushSync(() =>
      handle.part(sizes).setBins([
        { low: 0, high: 20, count: 5 },
        { low: 20, high: 30, count: 2 },
      ]),
    );
    expect(bars()).toHaveLength(2);
    expect(dimmed()).toEqual([false, true]);
    flushSync(() => handle.part(sizes).setBins([{ low: 0, high: 5, count: 5 }]));
    expect(dimmed()).toEqual([false]);
    expect(
      root().querySelectorAll("[data-shelf-mark]"),
      "a mark the new bins no longer cover is not drawn",
    ).toHaveLength(0);
    flushSync(() => handle.part(sizes).setHighlight(undefined));
    expect(dimmed()).toEqual([false]);
    expect(codeOf(() => handle.part(sizes).setBins([]))).toBe("bad-part");
    expect(codeOf(() => handle.part(sizes).setBins([{ low: 3, high: 1, count: 1 }]))).toBe("bad-part");
    expect(codeOf(() => handle.part(sizes).setHighlight({ low: 0, high: 50 }))).toBe("bad-part");
    expect(codeOf(() => handle.part(sizes).setHighlight({ low: 3, high: 1 }))).toBe("bad-part");
    expect(bars()).toHaveLength(1);
    expect(heard, "setters say nothing").toEqual([]);
    // the bars kept across closing and reopening the panel
    flushSync(() => handle.part(sizes).setHighlight({ low: 0, high: 5 }));
    flushSync(() => document.querySelector<HTMLElement>('[data-story-button="charts"]')!.click());
    flushSync(() => document.querySelector<HTMLElement>('[data-story-button="charts"]')!.click());
    expect(bars()).toHaveLength(1);
    // a tap on a bar does nothing the host hears
    heard.length = 0;
    flushSync(() => bars()[0].dispatchEvent(new window.MouseEvent("click", { bubbles: true })));
    expect(heard).toEqual([]);
    opened.unmount();
    expect(codeOf(() => handle.part(sizes))).toBe("not-mounted");
  });

  it("readoutTile (O-081 T-338): the tile draws in its own place, setValue moves the number and the dot, setScaleValue and setFacts redraw, all silent and checked, each view shows its own tile, not-mounted after unmount", async () => {
    prepared.real = true;
    openNow();
    const first = readoutTile({
      id: "first",
      label: "Gap",
      value: "4 units",
      scale: { low: 1, high: 100, value: 10, stretch: "log" },
      facts: [{ label: "Speed", value: "7" }],
    });
    const second = readoutTile({ id: "second", label: "Other", value: "9 units" });
    const scene = new Scene()
      .addBody(earth)
      .addParts([first, second])
      .setViews(
        [
          { id: "a", label: "A", panels: ["first"] },
          { id: "b", label: "B", panels: ["second"] },
        ],
        { place: "top-bar", start: "a" },
      );
    const opened = await driver.open(scene);
    await opened.ready();
    const handle = opened.handle!;
    const heard: unknown[] = [];
    handle.onChange((change) => heard.push(change));
    const tile = () => document.querySelector('[data-area="tile"] [data-shelf-tile]')!;
    const dot = () => tile().querySelector<HTMLElement>("[data-shelf-tile-dot]")!;
    await until(() => expect(tile().getAttribute("data-shelf-tile")).toBe("first"));
    expect(tile().querySelector("[data-shelf-tile-value]")!.textContent).toBe("4 units");
    expect(dot().getAttribute("style")).toContain("--shelf-tile-at: 50");
    expect(tile().querySelector('[role="img"]')!.getAttribute("aria-label")).toBe(
      "Gap: 4 units, on a log scale from 1 to 100",
    );
    heard.length = 0;
    flushSync(() => handle.part(first).setValue("5 units", 100));
    expect(tile().querySelector("[data-shelf-tile-value]")!.textContent).toBe("5 units");
    expect(dot().getAttribute("style")).toContain("--shelf-tile-at: 100");
    flushSync(() => handle.part(first).setScaleValue(1));
    expect(dot().getAttribute("style")).toContain("--shelf-tile-at: 0");
    flushSync(() =>
      handle.part(first).setFacts([
        { label: "A", value: "1" },
        { label: "B", value: "2" },
      ]),
    );
    expect(tile().querySelectorAll(".shelf-tile-fact")).toHaveLength(2);
    flushSync(() => handle.part(first).setFacts([]));
    expect(tile().querySelector(".shelf-tile-facts")).toBeNull();
    expect(codeOf(() => handle.part(first).setValue(""))).toBe("bad-part");
    expect(codeOf(() => handle.part(first).setValue("x", 101))).toBe("bad-part");
    expect(codeOf(() => handle.part(first).setScaleValue(Number.NaN))).toBe("bad-part");
    expect(
      codeOf(() => handle.part(first).setFacts(Array.from({ length: 5 }, () => ({ label: "A", value: "1" })))),
    ).toBe("bad-part");
    expect(codeOf(() => handle.part(second).setScaleValue(1))).toBe("bad-part");
    expect(tile().querySelector("[data-shelf-tile-value]")!.textContent).toBe("5 units");
    expect(heard, "setters say nothing").toEqual([]);
    flushSync(() => handle.setView("b"));
    await until(() => expect(tile().getAttribute("data-shelf-tile")).toBe("second"));
    expect(tile().querySelector("[data-shelf-tile-value]")!.textContent).toBe("9 units");
    flushSync(() => handle.part(second).setValue("10 units"));
    expect(tile().querySelector("[data-shelf-tile-value]")!.textContent).toBe("10 units");
    opened.unmount();
    expect(codeOf(() => handle.part(first))).toBe("not-mounted");
  });

  it("a part id some view lists shows only in those views: the button is hidden and an open panel closes (silently) on a switch away, whichever path opened it", async () => {
    prepared.real = true;
    openNow();
    const gapsPanel = panel({
      id: "gaps",
      button: { label: "Gaps" },
      title: "The gaps",
      blocks: [customBlock({ id: "gaps-body" })],
    });
    const everyPanel = panel({
      id: "every",
      button: { label: "Every" },
      title: "Every view",
      blocks: [customBlock({ id: "every-body" })],
    });
    const scene = new Scene()
      .addBody(earth)
      .addParts([gapsPanel, everyPanel])
      .setViews(
        [
          { id: "a", label: "A" },
          { id: "b", label: "B", panels: ["gaps"] },
        ],
        { place: "top-bar", start: "b" },
      );
    const opened = await driver.open(scene);
    await opened.ready();
    const handle = opened.handle!;
    const buttons = (): (string | null)[] =>
      [...document.querySelectorAll("[data-story-button]")].map((b) => b.getAttribute("data-story-button"));
    const heard: unknown[] = [];
    handle.part(gapsPanel).onOpen((change) => heard.push(change));
    expect(handle.view).toBe("b");
    expect(buttons()).toEqual(["gaps", "every"]);
    handle.part(gapsPanel).setOpen(true);
    await until(() =>
      expect(document.querySelector("[data-shelf-panel]")?.getAttribute("data-shelf-panel")).toBe("gaps"),
    ); // wait for the drawn state, not a fixed time
    flushSync(() => handle.setView("a"));
    await until(() => expect(buttons()).toEqual(["every"]));
    await until(() => expect(document.querySelector("[data-shelf-panel]")).toBeNull());
    expect(handle.part(gapsPanel).open).toBe(false);
    // a panel the showing view does not show stays closed
    handle.part(gapsPanel).setOpen(true);
    await tick(60);
    expect(handle.part(gapsPanel).open).toBe(false);
    expect(document.querySelector("[data-shelf-panel]")).toBeNull();
    flushSync(() => handle.setView("b"));
    await until(() => expect(buttons()).toEqual(["gaps", "every"]));
    expect(heard).toEqual([]);
    opened.unmount();
  });

  it("bar buttons (O-113 T-528): a press is heard once per press, setLabel relabels the shown and spoken words, a stopped listener hears nothing, two buttons are independent, and a call after unmount is not-mounted", async () => {
    prepared.real = true;
    openNow();
    const core = barButton({ id: "core", label: "Go to core", shortLabel: "Core" });
    const tour = barButton({ id: "tour", label: "Tour" });
    const opened = await driver.open(new Scene().addBody(earth).addParts([core, tour]));
    await opened.ready();
    const handle = opened.handle!;
    const button = (id: string) => document.querySelector<HTMLElement>(`[data-story-button="${id}"]`)!;
    const words = (id: string) => [
      button(id).querySelector("[aria-hidden]")!.textContent,
      button(id).querySelector(".bar-sr")!.textContent,
    ];
    const heard: string[] = [];
    const stop = handle.part(core).onPress(() => heard.push("core"));
    handle.part(tour).onPress(() => heard.push("tour"));
    flushSync(() => button("core").click());
    flushSync(() => button("core").click());
    flushSync(() => button("tour").click());
    expect(heard).toEqual(["core", "core", "tour"]);
    expect(document.querySelector("[data-shelf-panel]")).toBeNull();
    flushSync(() => handle.part(core).setLabel("Back to Sun", "Sun"));
    expect([words("core"), words("tour")]).toEqual([
      ["Back to Sun", "Back to Sun"],
      ["Tour", "Tour"],
    ]);
    expect(heard).toEqual(["core", "core", "tour"]); // setLabel is silent
    stop();
    flushSync(() => button("core").click());
    expect(heard).toEqual(["core", "core", "tour"]);
    expect(codeOf(() => handle.part(core).setLabel(""))).toBe("bad-part");
    expect(codeOf(() => handle.part(barButton({ id: "stranger", label: "x" })))).toBe("bad-part");
    opened.unmount();
    expect(codeOf(() => handle.part(core).setLabel("x"))).toBe("not-mounted");
  });

  it("a host keeps the clock across a choice with public calls: it reads time in onPick and sets it on the next scene, whichever path opened it", async () => {
    prepared.real = true;
    openNow();
    const picker = {
      id: "world",
      label: "World",
      options: [
        { value: "a", label: "A" },
        { value: "b", label: "B" },
      ],
      value: "a",
    } as const;
    const start = Date.UTC(2026, 5, 1);
    const sceneFor = (value: "a" | "b"): Scene =>
      new Scene()
        .addBody(earth)
        .setTimeline({ start, end: start + 10 * 86_400_000 })
        .setPicker({ ...picker, value });
    const opened = await driver.open(sceneFor("a"));
    await opened.ready();
    opened.handle!.setTime(start + 3 * 86_400_000);
    let kept: number | undefined;
    opened.handle!.onPick(() => {
      kept = opened.handle!.timeUtcMs;
    });
    flushSync(() => document.querySelector<HTMLButtonElement>("[data-switch-value='b']")!.click());
    expect(kept).toBe(start + 3 * 86_400_000);
    // The host builds the next scene however its path does (mount: a new mount; React: a new scene prop) and puts the time back.
    await opened.rebuild(sceneFor("b"));
    expect(opened.handle!.pick).toBe("b");
    opened.handle!.setTime(kept!);
    expect(opened.handle!.timeUtcMs).toBe(start + 3 * 86_400_000);
    opened.unmount();
  });

  it("look out: setCamera stands inside a shown body toward a star-map position or an object, bad input throws bad-camera, and a sky reading is read, heard and put back (made-up Mars, not only Earth)", async () => {
    prepared.real = true;
    openNow();
    const opened = await driver.open(new Scene().addBody(earth).addBody(moon).addBody(mars));
    await opened.ready();
    const handle = opened.handle!;
    const controls = () => sceneProps.latest!.controls;
    const code = (target: unknown): string | undefined => {
      try {
        handle.setCamera(target as CameraTarget);
      } catch (error) {
        return errorCode(error);
      }
      return undefined;
    };
    handle.setCamera({ lookOut: "mars", direction: { raDeg: 90, decDeg: 0 }, fovDeg: 30 });
    const request = controls().cameraRequest as { kind: string; body: string; direction: number[]; fovDeg: number };
    expect([request.kind, request.body, request.fovDeg]).toEqual(["lookOut", "mars", 30]);
    expect(request.direction[0]).toBeCloseTo(0, 9);
    expect(request.direction[1]).toBeCloseTo(1, 9);
    expect(controls().hostCameraRequest).toBe(controls().cameraRequest); // the host's slot, so the opening view yields to it
    handle.setCamera({ lookOut: "earth", direction: "moon" });
    expect(controls().cameraRequest).toEqual({ kind: "lookOut", body: "earth", direction: "moon" });
    for (const bad of [
      { lookOut: "" },
      { lookOut: "nowhere" },
      { lookOut: 3 },
      { lookOut: "earth", direction: "nowhere" },
      { lookOut: "earth", direction: "earth" },
      { lookOut: "earth", direction: { raDeg: 10, decDeg: 91 } },
      { lookOut: "earth", direction: { raDeg: Number.NaN, decDeg: 0 } },
      { lookOut: "earth", direction: { raDeg: 1 } },
      { lookOut: "earth", direction: 5 },
      { lookOut: "earth", fovDeg: 4 },
      { lookOut: "earth", fovDeg: 101 },
      { lookOut: "earth", fovDeg: "40" },
      { lookOut: "earth", extra: 1 },
      { lookOut: "earth", direction: "moon", raDeg: 1, decDeg: 1 },
      { lookOut: "earth", raDeg: 10 },
    ]) {
      expect(code(bad), JSON.stringify(bad)).toBe("bad-camera");
    }
    const heard: CameraPose[] = [];
    handle.onCameraChange((pose) => heard.push(pose));
    vi.advanceTimersByTime(100);
    const sky = { lookOut: "mars", raDeg: 210.5, decDeg: -12.25, fovDeg: 45 };
    controls().viewReadout = sky;
    vi.advanceTimersByTime(100);
    expect(heard).toEqual([sky]);
    expect(handle.camera).toEqual(sky);
    // A read sky pose goes back with setCamera (the flat form), and a lookOut with no direction keeps the one it looks along.
    controls().cameraRequest = null;
    handle.setCamera(handle.camera!);
    const back = controls().cameraRequest as unknown as { body: string; direction: number[]; fovDeg: number };
    expect(back.body).toBe("mars");
    expect(back.fovDeg).toBe(45);
    handle.setCamera({ lookOut: "earth", fovDeg: 20 });
    const kept = (controls().cameraRequest as unknown as { direction: number[] }).direction;
    expect((Math.atan2(kept[1], kept[0]) * 180) / Math.PI + 360).toBeCloseTo(210.5, 6);
    // An orbit reading is still read and put back.
    controls().viewReadout = { focus: "moon", azimuthDeg: 10, elevationDeg: 5, distance: 8 };
    controls().cameraRequest = null;
    handle.setCamera(handle.camera!);
    expect(controls().cameraRequest).toMatchObject({ kind: "pose" });
    opened.unmount();
  });

  it("story step actions (O-066 T-301): opening a step turns the camera (toward a sky figure too), selects and traces in that order; leaving clears only the trace; host and visitor opens act alike", async () => {
    prepared.real = true;
    openNow();
    const made = {
      sourceType: "illustrative",
      sources: ["Made up"],
      accuracy: "None claimed.",
      notes: "Made up.",
    } as const;
    const scene = new Scene()
      .addBody(earth)
      .addBody(moon)
      .addSkyFigures([
        {
          id: "kite",
          label: "The Kite",
          segments: [
            [
              { raDeg: 90, decDeg: 0 },
              { raDeg: 90, decDeg: 0 },
            ],
          ],
        },
      ])
      .addStoryPanels([
        {
          id: "s1",
          title: "One",
          body: "Made up.",
          provenance: made,
          object: "kite",
          camera: { lookOut: "earth", direction: "kite", fovDeg: 30 },
          select: true,
          trace: { durationSeconds: 3, after: "fade" },
        },
        { id: "s2", title: "Two", body: "Made up.", provenance: made },
        {
          id: "s3",
          title: "Three",
          body: "Made up.",
          provenance: made,
          object: "moon",
          camera: { focus: "moon" },
          select: true,
        },
      ]);
    const opened = await driver.open(scene);
    await opened.ready();
    const handle = opened.handle!;
    const controls = () => sceneProps.latest!.controls;
    await vi.waitFor(() => expect(controls().skyTraces).toHaveLength(1)); // the first step's actions have run (wait for the effect, not a fixed time)
    // The first step is open at the start: its camera is the host's slot, the figure's label point is the direction, then the selection and the trace follow.
    expect(handle.panel).toBe("s1");
    const look = controls().cameraRequest as { kind: string; body: string; direction: number[]; fovDeg: number };
    expect([look.kind, look.body, look.fovDeg]).toEqual(["lookOut", "earth", 30]);
    expect(look.direction[1]).toBeCloseTo(1, 9);
    expect(controls().hostCameraRequest).toBe(controls().cameraRequest);
    expect(handle.selected).toBe("kite");
    expect(controls().skyTraces).toEqual([{ id: "kite", seconds: 3, after: "fade", reduced: false }]);
    controls().skyTraces.length = 0;
    // Another step with no actions: the trace it left clears over the default fade; nothing else is undone.
    flushSync(() => handle.setPanel("s2"));
    await vi.waitFor(() => expect(controls().skyTraces).toEqual([{ id: "kite", seconds: 1, reduced: false }]));
    expect(controls().skyTraces).toEqual([{ id: "kite", seconds: 1, reduced: false }]);
    expect(controls().cameraRequest).toBe(controls().hostCameraRequest);
    expect(handle.selected).toBe("kite");
    controls().skyTraces.length = 0;
    // A step by the host: camera, then select. No trace to clear (s2 started none).
    flushSync(() => handle.setPanel("s3"));
    await vi.waitFor(() => expect(controls().cameraRequest).toEqual({ kind: "focus", target: "moon" }));
    await vi.waitFor(() => expect(handle.selected).toBe("moon"));
    expect(controls().cameraRequest).toEqual({ kind: "focus", target: "moon" });
    expect(handle.selected).toBe("moon");
    expect(controls().skyTraces).toEqual([]);
    // Opened again by the visitor (Back), the first step acts the same; closing it clears its trace.
    flushSync(() => handle.setPanel("s1"));
    await vi.waitFor(() => expect(controls().skyTraces).toHaveLength(1));
    expect(controls().skyTraces).toHaveLength(1);
    controls().skyTraces.length = 0;
    flushSync(() => handle.setPanel(undefined));
    await vi.waitFor(() => expect(controls().skyTraces).toEqual([{ id: "kite", seconds: 1, reduced: false }]));
    expect(handle.panel).toBeUndefined();
    expect(controls().skyTraces).toEqual([{ id: "kite", seconds: 1, reduced: false }]);
    opened.unmount();
  });
  it("an event naming a sky figure turns toward it only while the camera looks out (O-066 T-301)", async () => {
    prepared.real = true;
    openNow();
    const T0 = Date.UTC(2026, 5, 1);
    const scene = new Scene()
      .addBody(earth)
      .addBody(moon)
      .addSkyFigures([
        {
          id: "kite",
          label: "The Kite",
          segments: [
            [
              { raDeg: 90, decDeg: 0 },
              { raDeg: 90, decDeg: 0 },
            ],
          ],
        },
      ])
      .addEvents([{ id: "rise", label: "Rise", time: T0 + 60_000, object: "kite" }])
      .setTimeline({ start: T0, end: T0 + 3_600_000 });
    const opened = await driver.open(scene);
    await opened.ready();
    const handle = opened.handle!;
    const controls = () => sceneProps.latest!.controls;
    const goTo = () =>
      flushSync(() => {
        (
          document.querySelector<HTMLElement>("[aria-label='Go to Rise']") ??
          [...document.querySelectorAll<HTMLElement>(".timeline-expanded li button")].find((b) =>
            b.textContent?.includes("Rise"),
          )!
        ).click();
      });
    controls().cameraRequest = undefined as never;
    goTo();
    expect(handle.selected).toBe("kite");
    expect(controls().cameraRequest).toBeFalsy(); // orbiting: the camera is left alone
    controls().viewReadout = { lookOut: "earth", raDeg: 0, decDeg: 0, fovDeg: 60 } as never;
    goTo();
    const turn = controls().cameraRequest as { kind: string; body: string; direction: number[] };
    expect([turn.kind, turn.body]).toEqual(["lookOut", "earth"]);
    expect(turn.direction[1]).toBeCloseTo(1, 9);
    opened.unmount();
  });
  it("look out: the scene opens looking out (camera.lookOut or a sky start view), and the build refuses a body not added", async () => {
    prepared.real = true;
    openNow();
    const scene = new Scene().addBody(earth).addBody(mars);
    scene.camera.lookOut("mars", { direction: { raDeg: 12, decDeg: 34 }, fovDeg: 50 });
    expect(definitionOf(scene).startView).toEqual({ lookOut: "mars", raDeg: 12, decDeg: 34, fovDeg: 50 });
    const plain = new Scene().addBody(earth).addBody(mars);
    plain.camera.lookOut("earth");
    expect(definitionOf(plain).startView).toEqual({ lookOut: "earth", raDeg: 0, decDeg: 0, fovDeg: 60 });
    scene.camera.setStartView({ focus: "earth", azimuthDeg: 1, elevationDeg: 2, distance: 3 }); // the last opening call wins
    expect(definitionOf(scene).startView).toEqual({ focus: "earth", azimuthDeg: 1, elevationDeg: 2, distance: 3 });
    scene.camera.setStartView({ lookOut: "mars", raDeg: 370, decDeg: 0, fovDeg: 20 });
    expect(definitionOf(scene).startView).toMatchObject({ raDeg: 10 });
    expect(codeOf(() => scene.camera.lookOut("moon"))).toBe("unknown-body");
    expect(codeOf(() => scene.camera.setStartView({ lookOut: "moon", raDeg: 0, decDeg: 0, fovDeg: 20 }))).toBe(
      "unknown-body",
    );
    for (const bad of [
      { fovDeg: 4 },
      { fovDeg: 101 },
      { direction: { raDeg: 0, decDeg: 95 } },
      { direction: { raDeg: Number.NaN, decDeg: 0 } },
    ])
      expect(
        codeOf(() => scene.camera.lookOut("earth", bad)),
        JSON.stringify(bad),
      ).toBe("bad-camera");
    expect(codeOf(() => scene.camera.setStartView({ lookOut: "earth", raDeg: 0, decDeg: 0 } as never))).toBe(
      "bad-camera",
    );
    // Opened through either path: the opening reading is the sky reading, read before the first frame.
    scene.camera.lookOut("mars", { fovDeg: 33 });
    const opened = await driver.open(scene);
    await opened.ready();
    expect(opened.handle!.camera).toEqual({ lookOut: "mars", raDeg: 0, decDeg: 0, fovDeg: 33 });
    opened.unmount();
  });

  it("camera.lookOut opening refuses a half, empty, misspelt or extra-key direction and a non-object look as setCamera does (I-162)", () => {
    const scene = new Scene().addBody(earth).addBody(mars);
    const shapes: unknown[] = [
      { direction: { raDeg: 10 } },
      { direction: { decDeg: 10 } },
      { direction: {} },
      { direction: [] },
      { direction: null },
      { direction: { ra: 83.6, dec: 22 } },
      { direction: { raDeg: 1, decDeg: 2, x: 1 } },
      { fov: 40 },
      { fovDeg: null },
      { fovDeg: "40" },
      "x",
      null,
      [],
      5,
    ];
    for (const bad of shapes)
      expect(
        codeOf(() => scene.camera.lookOut("earth", bad as never)),
        JSON.stringify(bad),
      ).toBe("bad-camera");
    // Omitted look or fields keep the defaults.
    scene.camera.lookOut("earth");
    expect(definitionOf(scene).startView).toEqual({ lookOut: "earth", raDeg: 0, decDeg: 0, fovDeg: 60 });
    scene.camera.lookOut("earth", {});
    expect(definitionOf(scene).startView).toEqual({ lookOut: "earth", raDeg: 0, decDeg: 0, fovDeg: 60 });
    scene.camera.lookOut("earth", { fovDeg: 40 });
    expect(definitionOf(scene).startView).toEqual({ lookOut: "earth", raDeg: 0, decDeg: 0, fovDeg: 40 });
    scene.camera.lookOut("earth", { direction: { raDeg: 5, decDeg: 6 } });
    expect(definitionOf(scene).startView).toEqual({ lookOut: "earth", raDeg: 5, decDeg: 6, fovDeg: 60 });
  });

  it("onCameraChange: reads the opening pose without reporting it, reports each change once (at most every 100 ms), nothing when unchanged or after unmount, and a throwing listener spares the others", async () => {
    openNow();
    const opened = await driver.open(new Scene());
    await opened.ready();
    const handle = opened.handle!;
    const heard: CameraPose[] = [];
    const other: CameraPose[] = [];
    handle.onCameraChange(() => {
      throw new Error("listener fault");
    });
    handle.onCameraChange((pose) => heard.push(pose));
    const stop = handle.onCameraChange((pose) => other.push(pose));
    const report = vi.fn();
    vi.stubGlobal("reportError", report);
    const opening = handle.camera!;
    const standAt = (azimuthDeg: number): void => {
      sceneProps.latest!.controls.viewReadout = { ...opening, azimuthDeg };
    };
    vi.advanceTimersByTime(100);
    expect(heard).toEqual([]); // the opening pose is read, not reported
    standAt(10);
    vi.advanceTimersByTime(100);
    expect(heard).toEqual([{ ...opening, azimuthDeg: 10 }]);
    expect(other).toEqual(heard);
    vi.advanceTimersByTime(300); // settled: nothing more
    expect(heard.length).toBe(1);
    standAt(20);
    vi.advanceTimersByTime(100);
    standAt(30);
    vi.advanceTimersByTime(100); // a pose moving every tick: one report per tick
    expect(heard.map((pose) => (pose as { azimuthDeg: number }).azimuthDeg)).toEqual([10, 20, 30]);
    stop();
    standAt(40);
    vi.advanceTimersByTime(100);
    expect(heard.length).toBe(4);
    expect(other.length).toBe(3);
    expect(report).toHaveBeenCalledTimes(4); // the throwing listener is reported to the page after every report, not swallowed
    opened.unmount();
    standAt(50);
    vi.advanceTimersByTime(300);
    expect(heard.length).toBe(4);
    expectUnusable(handle);
  });
});

describe("AstraeusScene's onPick prop (O-059 T-269, API-02)", () => {
  it("is called with the picker id and value for a visitor's press, not for the pressed option, moves nothing, and a new scene's value is pressed after a rebuild", async () => {
    prepared.real = true;
    openNow();
    const heard: unknown[] = [];
    const ref: { current: ViewerHandle | null } = { current: null };
    const sceneFor = (value: string): Scene =>
      new Scene().addBody(earth).setPicker({
        id: "world",
        label: "World",
        options: [
          { value: "a", label: "A" },
          { value: "b", label: "B" },
        ],
        value,
      });
    const root = createRoot(document.body.appendChild(document.createElement("div")));
    const ready = (scene: Scene): Promise<void> =>
      new Promise<void>((ok, fail) => {
        flushSync(() =>
          root.render(
            h(AstraeusScene, {
              scene,
              ref,
              onPick: (change) => heard.push(change),
              onReady: () => ok(),
              onError: fail,
            }),
          ),
        );
      });
    await ready(sceneFor("a"));
    flushSync(() => document.querySelector<HTMLButtonElement>("[data-switch-value='a']")!.click());
    expect(heard).toEqual([]);
    flushSync(() => document.querySelector<HTMLButtonElement>("[data-switch-value='b']")!.click());
    expect(heard).toEqual([{ picker: "world", value: "b" }]);
    expect(ref.current!.pick).toBe("a");
    await ready(sceneFor("b"));
    expect(ref.current!.pick).toBe("b");
    root.unmount();
  });
});

describe("lifecycle: AstraeusScene under StrictMode", () => {
  it("onReady fires once, the handle works after the replayed effects, and unmount makes it unusable", async () => {
    openNow();
    const opened = await reactDriver(true).open(new Scene());
    await opened.ready();
    await tick();
    expect(opened.readyCount()).toBe(1);
    expect(opened.errors).toEqual([]);
    opened.handle!.setTime(MID);
    expect(opened.handle!.timeUtcMs).toBe(MID);
    opened.unmount();
    expectUnusable(opened.handle!);
  });
});

/** Every method that edits a scene or its camera, found by name so a future mutator cannot escape the freeze. */
const mutators = (proto: object): string[] =>
  Object.getOwnPropertyNames(proto).filter(
    (name) =>
      /^(add|set|follow|focus|lookOut|fitOrbit)/.test(name) &&
      typeof Object.getOwnPropertyDescriptor(proto, name)?.value === "function",
  );

describe("a mounted scene is frozen", () => {
  it("every add, set, follow, focus, lookOut and fitOrbit method of Scene and SceneCamera throws scene-mounted after mount; reads still answer", () => {
    prepared.real = true;
    openNow();
    const scene = new Scene().addBody("earth").addBody("moon");
    const sceneMethods = mutators(Scene.prototype);
    const cameraMethods = mutators(SceneCamera.prototype);
    expect(sceneMethods.length).toBeGreaterThanOrEqual(12);
    expect(cameraMethods.sort()).toEqual([
      "fitOrbit",
      "focus",
      "follow",
      "lookOut",
      "setFocusChoices",
      "setFollowChoices",
      "setLookOutChoices",
      "setOverview",
      "setReach",
      "setStartView",
    ]);
    const element = document.createElement("div");
    document.body.append(element);
    const viewer = mount(element, scene);
    for (const name of sceneMethods)
      expect(
        codeOf(() => (scene as unknown as Record<string, (...a: unknown[]) => unknown>)[name]()),
        `scene.${name}`,
      ).toBe("scene-mounted");
    for (const name of cameraMethods)
      expect(
        codeOf(() => (scene.camera as unknown as Record<string, (...a: unknown[]) => unknown>)[name]("earth")),
        `camera.${name}`,
      ).toBe("scene-mounted");
    expect(scene.stateOf("earth", MID_2026).positionKm).toHaveLength(3);
    expect(scene.provenanceOf("earth")).toBeDefined();
    expect(missingDataOf(scene)).toEqual(expect.any(Array));
    expect(scene.camera.target).toBeUndefined();
    expect(scene.camera.following).toBe(false);
    expect(scene.camera.reachEarthRadii).toBeUndefined();
    expect(scene.camera.fitted).toBeUndefined();
    expect(scene.camera.view).toEqual({});
    viewer.unmount();
  });

  it("toDefinition on its own does not freeze", () => {
    const scene = new Scene().addBody("earth");
    definitionOf(scene);
    expect(() => scene.addBody("moon")).not.toThrow();
  });

  it("the same frozen scene mounts into a second element and both draw", async () => {
    prepared.real = true;
    openNow();
    const scene = new Scene().addBody("earth");
    const a = document.createElement("div");
    const b = document.createElement("div");
    document.body.append(a, b);
    const first = mount(a, scene);
    await first.ready;
    const second = mount(b, scene);
    await second.ready;
    await tick();
    expect(a.querySelector("[data-testid=scene]")).not.toBeNull();
    expect(b.querySelector("[data-testid=scene]")).not.toBeNull();
    first.unmount();
    second.unmount();
  });
});

describe("the handle member table", () => {
  it("lists every member of ViewerHandle, so a new member must join the lifecycle cases", () => {
    const members = new Set<string>();
    for (const key in viewerHandleOf(new ViewerLink())) members.add(key);
    expect([...members].sort()).toEqual(
      [...READS, ...Object.keys(READ_CALLS), ...Object.keys(CALLS), ...LISTENERS].sort(),
    );
  });
});

describe("mount's ready and unhandled rejections (O-054 T-249, owner 2026-11-01: only the expected taken-down-early case is hidden)", () => {
  let seen: unknown[];
  let saved: Array<(...args: unknown[]) => void>;
  const listener = (reason: unknown) => {
    seen.push(reason);
  };
  beforeEach(() => {
    seen = [];
    saved = process.listeners("unhandledRejection") as Array<(...args: unknown[]) => void>; // vitest's own handler would fail the run on the expected one
    process.removeAllListeners("unhandledRejection");
    process.on("unhandledRejection", listener);
  });
  afterEach(() => {
    process.off("unhandledRejection", listener);
    for (const fn of saved) process.on("unhandledRejection", fn);
    prepared.fail = false;
    prepared.gate = undefined;
  });
  const host = () => document.body.appendChild(document.createElement("div"));
  const settle = () => tick(60);

  it("an unawaited early unmount raises no unhandled rejection", async () => {
    let release!: () => void;
    prepared.gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    const handle = mount(host(), new Scene());
    handle.unmount();
    release();
    await settle();
    expect(seen).toEqual([]);
  });

  it("an unawaited load failure is an unhandled rejection", async () => {
    prepared.fail = true;
    mount(host(), new Scene());
    await settle();
    expect(seen.map((reason) => (reason as Error).message)).toEqual(["load failed"]);
  });

  it("awaited, both still reject, and an awaited failure is not also reported as unhandled", async () => {
    prepared.fail = true;
    const failed = mount(host(), new Scene());
    await expect(failed.ready).rejects.toThrow("load failed");
    prepared.fail = false;
    let release!: () => void;
    prepared.gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    const early = mount(host(), new Scene());
    early.unmount();
    release();
    await expect(early.ready).rejects.toMatchObject({ code: "not-mounted" });
    await settle();
    expect(seen).toEqual([]);
  });
});

describe.each([mountDriver, reactDriver(false)])("onFrameStats lifecycle: $name", (driver) => {
  /** Feeds the scene's own counter the way its frame loop would: ticks 20 ms apart, three frames drawn and one skipped. */
  const feedFrames = (): void => {
    const stats = sceneProps.latest!.controls.frameStats!;
    [0, 20, 40, 60].forEach((at) => stats.tick(at));
    [true, true, true, false].forEach((drawn) => stats.countDraw(drawn));
  };

  it("O-106 T-489: about one reading a second from the counter the drawer shares, none without a listener, and none after stop or unmount", async () => {
    openNow();
    sceneProps.latest = null;
    const opened = await driver.open(new Scene().addBody(earth));
    await opened.ready();
    await until(() => expect(sceneProps.latest).not.toBeNull());
    const controls = sceneProps.latest!.controls;
    expect(controls.frameStats, "no listener: nothing is counted").toBeNull();
    const heard: FrameStatsReading[] = [];
    const stop = opened.handle!.onFrameStats((reading) => heard.push(reading));
    await until(() => expect(controls.frameStats).not.toBeNull());
    feedFrames();
    vi.advanceTimersByTime(500);
    expect(heard, "not before a second").toEqual([]);
    vi.advanceTimersByTime(500);
    expect(heard).toHaveLength(1);
    expect(heard[0]).toEqual({ fps: 50, frameMs: 20, drawnFrames: 3, skippedFrames: 1 });
    vi.advanceTimersByTime(1000);
    expect(heard).toHaveLength(2);
    expect(heard[1]).toMatchObject({ drawnFrames: 0, skippedFrames: 0 });
    stop();
    await until(() => expect(controls.frameStats).toBeNull());
    vi.advanceTimersByTime(3000);
    expect(heard).toHaveLength(2);
    const late: FrameStatsReading[] = [];
    opened.handle!.onFrameStats((reading) => late.push(reading));
    await until(() => expect(controls.frameStats).not.toBeNull());
    opened.unmount();
    vi.advanceTimersByTime(3000);
    expect(late, "no callback after unmount").toEqual([]);
  });
});

describe("onFrameStats through the AstraeusScene prop", () => {
  it("O-106 T-489: the prop hears the same readings, and the viewer counts only while the prop is given", async () => {
    openNow();
    sceneProps.latest = null;
    const element = document.createElement("div");
    document.body.append(element);
    const root = createRoot(element);
    const heard: FrameStatsReading[] = [];
    const scene = new Scene().addBody(earth);
    const render = (onFrameStats?: (reading: FrameStatsReading) => void) =>
      flushSync(() => root.render(h(AstraeusScene, { scene, onFrameStats })));
    render();
    await until(() => expect(sceneProps.latest).not.toBeNull());
    const controls = sceneProps.latest!.controls;
    expect(controls.frameStats).toBeNull();
    render((reading) => heard.push(reading));
    await until(() => expect(controls.frameStats).not.toBeNull());
    const stats = controls.frameStats!;
    [0, 20, 40].forEach((at) => stats.tick(at));
    stats.countDraw(true);
    vi.advanceTimersByTime(1000);
    expect(heard).toEqual([{ fps: 50, frameMs: 20, drawnFrames: 1, skippedFrames: 0 }]);
    render();
    await until(() => expect(controls.frameStats).toBeNull());
    vi.advanceTimersByTime(2000);
    expect(heard).toHaveLength(1);
    root.unmount();
  });
});
