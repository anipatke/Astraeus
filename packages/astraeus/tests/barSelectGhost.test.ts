// @vitest-environment happy-dom
// O-107 T-493: a drop-down picker is measured the way it is drawn: by its widest option label, capped as the drawn `.switch-compact` select is (one rule in bar.css).
// The pretend page has no layout, so the stubbed ghost width follows the CSS rule (stacked options: the widest; the cap), and the tests pin that the markup and the rule match it.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { $, mountShell, press, type Mounted } from "./domSetup";

let m: Mounted;
afterEach(() => {
  m?.unmount();
  vi.restoreAllMocks();
});

const CAP = 128;
const css = readFileSync(resolve(__dirname, "../src/shell/bar/bar.css"), "utf8");
const labelWidth = (text: string) => text.length * 10;

/** The row is `width` px wide; a drop-down ghost is its widest option (capped) plus 20, any other ghost its text plus 20. */
function laidOut(width: number): void {
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    let w = 0;
    if (this.hasAttribute("data-ghost-id")) {
      for (const child of this.children) {
        const options = [...child.querySelectorAll(".bar-ghost-option")];
        w +=
          options.length > 0
            ? Math.min(CAP, Math.max(...options.map((o) => labelWidth(o.textContent ?? "")))) + 20
            : labelWidth(child.textContent ?? "") + 20;
      }
    } else if (this.classList.contains("top-bar")) w = width;
    return { width: w, height: 0, top: 0, left: 0, right: w, bottom: 0, x: 0, y: 0, toJSON: () => ({}) } as DOMRect;
  });
}

const picker = (labels: readonly string[], current: number, display: "select" | undefined = "select") => ({
  label: "Cluster",
  param: "cluster",
  display,
  choose: () => undefined,
  options: labels.map((label, i) => ({ label, value: `v${i}`, active: i === current })),
});

describe("the select ghost holds every option, as the drawn select is as wide as its widest", () => {
  it.each([
    ["current short, others long", ["M7", "Coma Berenices", "Pleiades"], 0],
    ["current long, others short", ["M7", "Coma Berenices", "M45"], 1],
    ["all short", ["M7", "M45", "M39"], 0],
    ["one over the cap", ["M7", "A cluster with a very long name indeed"], 0],
  ] as const)("%s", (_name, labels, current) => {
    laidOut(1000);
    m = mountShell({ phone: true, switcher: picker(labels, current) });
    const ghost = $(m.container, '.bar-measure [data-ghost-id="picker-switch"] .bar-ghost-select');
    expect([...ghost.querySelectorAll(".bar-ghost-option")].map((o) => o.textContent)).toEqual([...labels]);
    const group = $(m.container, '.bar-measure [data-ghost-id="picker-switch"][data-ghost-form="full"]');
    expect(group.getBoundingClientRect().width).toBe(Math.min(CAP, Math.max(...labels.map(labelWidth))) + 20);
  });

  it("shares one cap between the drawn select and its ghost", () => {
    expect(css).toMatch(
      /\.switch-compact,\s*\n\.astraeus-shell \.bar-ghost-compact \{ max-width: var\(--astraeus-size-9\); \}/,
    );
  });
});

describe("a 375x667 bar with a display: select picker, and three bar buttons (a wide bar, so the engine buttons can leave the row)", () => {
  it("keeps the picker as one drop-down in the row and moves the buttons into the Menu", () => {
    laidOut(375); // stubbed ghost px: wide enough for the old ("M7"-wide) ghost plus the display buttons, too narrow for the real drop-down
    m = mountShell({
      phone: false,
      switcher: picker(["M7", "Coma Berenices", "Pleiades"], 0),
      displaySwitches: ["a", "b", "c"].map((id) => ({
        id,
        label: id,
        place: "top-bar" as const,
        on: false,
        onToggle: () => undefined,
      })),
    });
    const row = $(m.container, '[data-area="bar"] .top-bar');
    expect(row.querySelector('[data-switch-param="cluster"]')).not.toBeNull();
    expect(row.querySelector("[data-display-switch]")).toBeNull();
    press($(m.container, "button.bar-menu-button"));
    const drawer = $(m.container, ".controls-drawer");
    expect(drawer.querySelectorAll("[data-display-switch]")).toHaveLength(3);
    expect(drawer.querySelector('[data-switch-param="cluster"]')).toBeNull();
  });
});
