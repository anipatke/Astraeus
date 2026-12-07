// T-526: the Display panel inside the menu must not cover the drawer's "Hide controls" handle (clusters report at 375x667: panel 344-450 over handle 342-386).
// The handle hangs from the drawer's bottom edge; a pop-up placed absolutely under its button inside the menu list reaches past that edge and covers it. In the menu
// the panel sits in the list's own flow (a full-width grid row), so the drawer grows to hold it and the handle moves down. happy-dom draws no layout, so this reads
// the rule; a change that sets the panel back out of flow fails here.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const phone = readFileSync(join(__dirname, "..", "src", "shell", "parts", "phone.css"), "utf8").replace(
  /\/\*[\s\S]*?\*\//g,
  "",
);

function declarationsOf(selector: string): Record<string, string> {
  const rule = [...phone.matchAll(/([^{}]+)\{([^{}]*)\}/g)].find(
    ([, selectors]) => selectors.trim() === selector || selectors.split(",").some((one) => one.trim() === selector),
  );
  if (rule === undefined) throw new Error(`no rule for ${selector}`);
  return Object.fromEntries(
    rule[2]
      .split(";")
      .map((part) => part.split(":"))
      .filter((pair) => pair.length >= 2)
      .map(([name, ...value]) => [name.trim(), value.join(":").trim()]),
  );
}

const POPUPS = [".switch-panel", ".scale-menu", ".scale-explanation-panel"];

describe("pop-ups in the phone menu (T-526)", () => {
  it.each(POPUPS)("%s sits in the menu list's flow as a full row, never absolutely over the drawer handle", (popup) => {
    const rule = declarationsOf(".astraeus-shell .bar-menu-list :is(" + POPUPS.join(", ") + ")");
    expect(popup).toBeTruthy();
    expect(rule.position).toBe("static");
    expect(rule["grid-column"]).toBe("1 / -1");
  });
  it("covers every pop-up the shell opens through usePopup (a new one fails here until it is added)", () => {
    const shell = join(__dirname, "..", "src", "shell");
    const ids = ["ScaleControl.tsx", "DisplaySwitches.tsx"].flatMap((file) =>
      [...readFileSync(join(shell, file), "utf8").matchAll(/usePopup\("([^"]+)"\)/g)].map((m) => m[1]),
    );
    expect(ids.sort()).toEqual(["display", "scale-help", "scale-menu"]);
    const all = readdirSync(shell, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".tsx"));
    const users = all.filter(
      (f) => /usePopup\("/.test(readFileSync(join(shell, f), "utf8")) && !f.endsWith("PopupContext.tsx"),
    );
    expect(users.map((f) => f.split("/").pop()).sort()).toEqual(["DisplaySwitches.tsx", "ScaleControl.tsx"]);
  });
  it("the phone drawer holds its list inside the cap and the list scrolls, so a tall menu cannot spill over the handle", () => {
    const drawer = declarationsOf('.astraeus-shell[data-phone="true"] .controls-drawer');
    expect(drawer.display).toBe("flex");
    expect(drawer["flex-direction"]).toBe("column");
    const list = declarationsOf('.astraeus-shell[data-phone="true"] .controls-drawer .bar-menu-list');
    expect(list["overflow-y"]).toBe("auto");
    expect(list["min-height"]).toBe("0");
    expect(declarationsOf(".astraeus-shell .controls-drawer")["max-height"]).toContain("--controls-drawer-max");
  });
});
