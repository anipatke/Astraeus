// O-103 T-473, owner 2026-12-04: "lets remove A /B /C from the header C is the design we want, I want the main cluster /all as a toggle and Fly to core adn fly to earth
// on the top bar. slider can be another button that opens just the slides".
import { describe, expect, it, vi } from "vitest";
import { Scene, type PickerInput } from "astraeus";
import snapshot from "../data/hyades-hr24.json";
import aldebaran from "../data/aldebaran.json";
import type { MemberRow } from "../src/catalogue";
import {
  FLY_TARGETS,
  MEMBERS_ID,
  OPENING,
  buildHyadesScene,
  type AldebaranRecord,
} from "../src/experiences/hyades/hyadesScene";
import {
  BAR_PARTS,
  FLY_CORE_ID,
  FLY_EARTH_ID,
  MOON_BUTTON_ID,
  SIZES_PANEL_ID,
  flyCore,
  flyEarth,
  moonButton,
  onFly,
  onMoonButton,
  sizesPanel,
} from "../src/experiences/hyades/hyadesBar";
import { MEMBERS_PARAM } from "../src/experiences/hyades/membership";
import { MOON_SWITCH } from "../src/experiences/hyades/moonToggle";
import { sizeBlock } from "../src/experiences/hyades/sizeControls";
import type { StarPictures } from "../src/starGlowTextures";

const rows = snapshot.rows as unknown as MemberRow[];
const record = aldebaran as AldebaranRecord;
const PICTURES: StarPictures = { core: "data:,c", halo: "data:,h", spikes: "data:,s" };

/** What a scene hands `addParts` and `setPicker`, captured at the public calls. */
function barOf(options: Parameters<typeof buildHyadesScene>[2]) {
  const parts = vi.spyOn(Scene.prototype, "addParts");
  const picker = vi.spyOn(Scene.prototype, "setPicker");
  try {
    const scene = buildHyadesScene({ rows }, record, { pictures: PICTURES, ...options });
    return {
      scene,
      parts: JSON.parse(JSON.stringify(parts.mock.calls.flatMap(([list]) => list))) as {
        id: string;
        button?: { label: string; shortLabel?: string };
        title?: string;
        blocks?: { id: string; kind: string }[];
      }[],
      raw: parts.mock.calls.flatMap(([list]) => list),
      picker: picker.mock.calls.map(([input]) => input as PickerInput),
    };
  } finally {
    parts.mockRestore();
    picker.mockRestore();
  }
}

describe("the Hyades bar", () => {
  it("holds the main/all toggle, Fly to core, Fly to Earth, Moon and Sizes, with short labels for a phone; no A/B/C switch and no Camera panel", () => {
    for (const variant of ["A", "B", "C"] as const) {
      const { parts, picker, scene } = barOf({ variant, membership: "main" });
      expect(picker).toHaveLength(1);
      expect(picker[0]!.id).toBe(MEMBERS_PARAM);
      expect(picker[0]!.options.map((option) => [option.value, option.shortLabel])).toEqual([
        ["main", "Main"],
        ["all", "All"],
      ]);
      expect(picker[0]!.value).toBe("main");
      expect(parts.map((part) => [part.id, part.button?.label, part.button?.shortLabel])).toEqual([
        [FLY_CORE_ID, "Fly to core", "Core"],
        [FLY_EARTH_ID, "Fly to Earth", "Earth"],
        [MOON_BUTTON_ID, "Moon", "Moon"],
        [SIZES_PANEL_ID, "Sizes", undefined],
      ]);
      expect(JSON.stringify(parts)).not.toMatch(/hyades-camera|near-gamma|variant/);
      expect(scene.camera.followChoices).toEqual([]);
      expect(() => scene.check()).not.toThrow();
    }
  });

  it("opens the Sizes panel with the two sliders' block only", () => {
    const { raw } = barOf({ variant: "C" });
    expect(raw).toContain(sizesPanel);
    expect(BAR_PARTS).toEqual([flyCore, flyEarth, moonButton, sizesPanel]);
    const panel = JSON.parse(JSON.stringify(sizesPanel)) as { blocks?: unknown[] };
    const blocks = (sizesPanel as unknown as { blocks: unknown[] }).blocks ?? panel.blocks;
    expect(blocks).toEqual([sizeBlock]);
  });

  it("flies to the cluster core (10 pc from the members' middle) and back to the opening Earth view", () => {
    expect(FLY_TARGETS.core).toMatchObject({ focus: MEMBERS_ID, elevationDeg: 20 });
    expect(FLY_TARGETS.earth).toEqual({ lookOut: "earth", ...OPENING });
  });

  it("keeps T-476's Camera panel and scale picker in the scale check, without the bar's parts", () => {
    const { parts, picker } = barOf({ scale: "earth-all" });
    expect(parts.map((part) => part.id)).toEqual(["hyades-camera"]);
    expect(picker[0]!.id).toBe("scale");
  });

  it("turns a fly button's press into the camera move once the viewer is ready, closing its panel again, every time", async () => {
    const listeners = new Map<string, (change: { part: string; open: boolean }) => void>();
    const controls = new Map<string, { setOpen: ReturnType<typeof vi.fn>; onOpen: ReturnType<typeof vi.fn> }>();
    let ready!: () => void;
    const handle = {
      ready: new Promise<void>((resolve) => (ready = resolve)),
      setCamera: vi.fn(),
      part: vi.fn((part: { id: string }) => {
        const control = {
          setOpen: vi.fn(),
          onOpen: vi.fn((listener: (change: { part: string; open: boolean }) => void) => {
            listeners.set(part.id, listener);
            return () => listeners.delete(part.id);
          }),
        };
        controls.set(part.id, control);
        return control;
      }),
    };
    const stop = onFly(handle as never, FLY_TARGETS);
    expect(handle.part).not.toHaveBeenCalled();
    ready();
    await handle.ready;
    await Promise.resolve();
    listeners.get(FLY_CORE_ID)!({ part: FLY_CORE_ID, open: true });
    expect(controls.get(FLY_CORE_ID)!.setOpen).toHaveBeenCalledWith(false);
    expect(handle.setCamera).toHaveBeenLastCalledWith(FLY_TARGETS.core);
    listeners.get(FLY_EARTH_ID)!({ part: FLY_EARTH_ID, open: true });
    expect(handle.setCamera).toHaveBeenLastCalledWith(FLY_TARGETS.earth);
    listeners.get(FLY_CORE_ID)!({ part: FLY_CORE_ID, open: false }); // a close is not a press
    listeners.get(FLY_CORE_ID)!({ part: FLY_CORE_ID, open: true });
    expect(handle.setCamera).toHaveBeenCalledTimes(3);
    stop();
    expect(listeners.size).toBe(0);
  });

  it("turns a Moon button press into a flip of the Moon switch once the viewer is ready, closing its panel again, every time", async () => {
    let listener: ((change: { part: string; open: boolean }) => void) | undefined;
    const setOpen = vi.fn();
    let ready!: () => void;
    const state = { switches: { [MOON_SWITCH]: false } as Record<string, boolean> };
    const handle = {
      ready: new Promise<void>((resolve) => (ready = resolve)),
      get switches() {
        return state.switches;
      },
      setSwitch: vi.fn((id: string, on: boolean) => (state.switches = { ...state.switches, [id]: on })),
      part: vi.fn((part: { id: string }) => ({
        setOpen,
        onOpen: vi.fn((l: typeof listener) => {
          expect(part.id).toBe(MOON_BUTTON_ID);
          listener = l;
          return () => (listener = undefined);
        }),
      })),
    };
    const stop = onMoonButton(handle as never);
    expect(handle.part).not.toHaveBeenCalled();
    ready();
    await handle.ready;
    await Promise.resolve();
    listener!({ part: MOON_BUTTON_ID, open: true });
    expect(setOpen).toHaveBeenCalledWith(false);
    expect(handle.setSwitch).toHaveBeenLastCalledWith(MOON_SWITCH, true);
    listener!({ part: MOON_BUTTON_ID, open: false }); // a close is not a press
    listener!({ part: MOON_BUTTON_ID, open: true });
    expect(handle.setSwitch).toHaveBeenLastCalledWith(MOON_SWITCH, false);
    expect(handle.setSwitch).toHaveBeenCalledTimes(2);
    stop();
    expect(listener).toBeUndefined();
  });
});
