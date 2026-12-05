// @vitest-environment happy-dom
// O-106 T-487: `PickerInput.display` fixes how the host's picker is drawn. One table across the three values and the absent field at a phone and a wide width (ARCH-03: made-up picker).
import { createElement, act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Scene, SceneError, earth, type PickerInput } from "astraeus";
import { pickerSwitch } from "../src/app/listSwitch";
import { SwitchControl, drawnSwitchForm } from "../src/shell/SwitchControl";
import { buildBarItems, switchItem } from "../src/shell/bar/barItems";
import { fitBar } from "../src/shell/bar/fitBar";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const picker: PickerInput = {
  id: "world",
  label: "World",
  options: [
    { value: "tarn", label: "Tarn", shortLabel: "T" },
    { value: "mere", label: "Mere", shortLabel: "M" },
  ],
  value: "mere",
};
const widths = { "picker-switch": { full: 500, short: 400, compact: 100 } };

/** The form the bar draws the picker in at `width`, through the fit rule and the control's own form choice. */
function drawn(display: PickerInput["display"] | "absent", width: number) {
  const input = display === "absent" ? picker : { ...picker, display };
  const choice = pickerSwitch(input, "mere", () => undefined);
  const items = buildBarItems({
    switches: [switchItem("picker-switch", choice.options, choice.display)],
    story: [],
    engine: [],
  });
  const fit = fitBar({ width, gap: 8, phone: false, items, widths });
  const form = fit.placements["picker-switch"]!.form;
  return drawnSwitchForm(choice, form === "i" ? "full" : form);
}

describe("PickerInput.display", () => {
  it.each([
    ["absent", 1280, "full"],
    ["absent", 375, "compact"],
    ["auto", 1280, "full"],
    ["auto", 375, "compact"],
    ["buttons", 1280, "full"],
    ["buttons", 375, "short"],
    ["select", 1280, "compact"],
    ["select", 375, "compact"],
  ] as const)("display %s at %i px draws the %s form", (display, width, form) => {
    expect(drawn(display, width)).toBe(form);
  });

  it("refuses a value other than auto, buttons or select with bad-picker, and reads a given one back", () => {
    let error: unknown;
    try {
      new Scene().addBody(earth).setPicker({ ...picker, display: "tabs" } as unknown as PickerInput);
    } catch (caught) {
      error = caught;
    }
    expect(error).toBeInstanceOf(SceneError);
    expect((error as SceneError).code).toBe("bad-picker");
    expect(new Scene().addBody(earth).setPicker({ ...picker, display: "select" }).picker?.display).toBe("select");
    expect(new Scene().addBody(earth).setPicker(picker).picker).not.toHaveProperty("display");
  });

  describe("the drop-down", () => {
    let host: HTMLElement | undefined;
    afterEach(() => {
      host?.remove();
      host = undefined;
    });
    it("reports a press as the buttons do, and not the pressed option", () => {
      const choose = vi.fn();
      host = document.createElement("div");
      document.body.append(host);
      const choice = pickerSwitch({ ...picker, display: "select" }, "mere", choose);
      act(() => createRoot(host!).render(createElement(SwitchControl, { choice })));
      const select = host.querySelector("select")!;
      expect(host.querySelector("button")).toBeNull();
      expect(select.getAttribute("data-switch-param")).toBe("world");
      act(() => {
        select.value = "tarn";
        select.dispatchEvent(new Event("change", { bubbles: true }));
      });
      expect(choose).toHaveBeenCalledExactlyOnceWith("tarn");
    });
  });
});
