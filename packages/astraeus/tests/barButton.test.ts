// @vitest-environment happy-dom
// O-113 T-528: `barButton` is a plain bar button the host words and hears. Made-up parts on the pretend page (ARCH-03); widths are stubbed as in panelMenuPlace.test.ts
// (a ghost is 10 px per character plus 20). The handle and both embedding paths (a press heard once per press) run in lifecycle.test.ts.
import { act } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SceneError, barButton, customBlock, panel } from "astraeus";
import {
  makeCell,
  type ShelfBarButton,
  type ShelfBlock,
  type ShelfCell,
  type ShelfPart,
  type ShelfRuntime,
} from "../src/app/shelfContract";
import { $, mountShell, press, type Mounted } from "./domSetup";

let m: Mounted | undefined;
afterEach(() => {
  m?.unmount();
  m = undefined;
  vi.restoreAllMocks();
});

/** A viewer's runtime as the shell is handed it: a cell per block and the report of a press. */
function runtimeOf() {
  const cells = new Map<string, ShelfCell>();
  const reported: string[] = [];
  const cellOf = (block: ShelfBlock): ShelfCell => {
    const made = cells.get(block.id) ?? makeCell(block.initial);
    cells.set(block.id, made);
    return made;
  };
  const runtime: ShelfRuntime = {
    element: () => undefined,
    cell: cellOf,
    report: (id) => {
      reported.push(id);
    },
  };
  /** The control the host gets, built as the viewer builds it, listening to the report. */
  const controlOf = (part: ShelfBarButton) => {
    const control = part.control!(
      {
        cell: () => cellOf(part),
        element: () => undefined,
        listen: () => () => undefined,
      },
      part,
    ) as { onPress(l: () => void): () => void; setLabel(label: string, shortLabel?: string): void };
    return control;
  };
  return { runtime, reported, controlOf };
}

const made = (id: string, label: string, shortLabel?: string, place?: "bar" | "menu") =>
  barButton({
    id,
    label,
    ...(shortLabel === undefined ? {} : { shortLabel }),
    ...(place === undefined ? {} : { place }),
  });
const partOf = (button: { readonly kind: string }): ShelfBarButton & ShelfPart => button as never;
const about = { title: "The belt", status: "Now" };
const row = () => $(m!.container, '[data-area="bar"] .top-bar');
const buttons = (scope: ParentNode) =>
  [...scope.querySelectorAll<HTMLElement>("[data-story-button]")].map((b) => b.getAttribute("data-story-button"));

function laidOut(width: number): void {
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    const ghost = this.hasAttribute("data-ghost-id");
    const w = ghost
      ? [...this.children].reduce((sum, child) => sum + (child.textContent ?? "").length * 10 + 20, 0)
      : this.classList.contains("top-bar")
        ? width
        : 0;
    return { width: w, height: 0, top: 0, left: 0, right: w, bottom: 0, x: 0, y: 0, toJSON: () => ({}) } as DOMRect;
  });
}

describe.each([
  { name: "desktop 1280x720", phone: false, width: 1280 - 36 },
  { name: "phone 375x667", phone: true, width: 375 - 24 },
])("a bar button, $name", ({ phone, width }) => {
  it('is on the row by default and an item under "This story" when placed "menu"; neither is a disclosure button; a press is reported and opens nothing', () => {
    laidOut(width);
    const { runtime, reported } = runtimeOf();
    const here = partOf(made("go", "Go to core"));
    const there = partOf(made("tour", "Take the tour", undefined, "menu"));
    m = mountShell({ phone, about, shelfParts: [here, there], shelfRuntime: runtime });
    expect(buttons(row())).toEqual(["go"]);
    const go = $(row(), '[data-story-button="go"]');
    expect([go.getAttribute("aria-expanded"), go.getAttribute("aria-controls")]).toEqual([null, null]);
    press(go);
    expect(reported).toEqual(["go"]);
    expect(m.container.querySelector('[data-area="left"] [data-shelf-panel]')).toBeNull();
    press($(m.container, "button.bar-menu-button"));
    const story = $(m.container, ".controls-drawer .bar-menu-story");
    expect(buttons(story)).toEqual(["tour"]);
    expect(story.textContent).toContain("Take the tour");
    press($(story, '[data-story-button="tour"]'));
    expect(reported).toEqual(["go", "tour"]);
    expect($(m.container, "button.bar-menu-button").getAttribute("aria-expanded")).toBe("false");
  });
});

describe("the label", () => {
  it("setLabel changes the shown and screen-reader words, and the short label is used when the bar is tight; the fit measures the new words", () => {
    laidOut(200);
    const { runtime, controlOf } = runtimeOf();
    const part = partOf(made("go", "Go to core", "Core"));
    m = mountShell({ phone: true, about, shelfParts: [part], shelfRuntime: runtime });
    const shown = () => $(row(), '[data-story-button="go"] [aria-hidden]').textContent;
    const spoken = () => $(row(), '[data-story-button="go"] .bar-sr').textContent;
    expect([shown(), spoken()]).toEqual(["Core", "Go to core"]);
    const control = controlOf(part);
    act(() => control.setLabel("Back to Sun", "Sun"));
    expect([shown(), spoken()]).toEqual(["Sun", "Back to Sun"]);
    // no short label now: the long words do not fit this row, so the button leaves it for the menu (the fit rule measured the new words)
    act(() => control.setLabel("Back to the Sun"));
    expect(buttons(row())).toEqual([]);
    press($(m.container, "button.bar-menu-button"));
    expect($(m.container, ".bar-menu-story").textContent).toContain("Back to the Sun");
  });

  it("two buttons are independent: relabelling one leaves the other's words alone", () => {
    laidOut(1244);
    const { runtime, controlOf } = runtimeOf();
    const one = partOf(made("one", "One"));
    const two = partOf(made("two", "Two"));
    m = mountShell({ about, shelfParts: [one, two], shelfRuntime: runtime });
    act(() => controlOf(one).setLabel("Uno"));
    expect($(row(), '[data-story-button="one"] [aria-hidden]').textContent).toBe("Uno");
    expect($(row(), '[data-story-button="two"] [aria-hidden]').textContent).toBe("Two");
  });
});

const codeOf = (fn: () => unknown): string => {
  try {
    fn();
  } catch (error) {
    return error instanceof SceneError ? `${error.code}: ${error.message}` : String(error);
  }
  return "no error";
};

describe("a bad input is refused with bad-part naming the field", () => {
  it.each([
    [{ id: "" }, /id must be a non-empty string/],
    [{ label: "" }, /label must be a non-empty string/],
    [{ label: 3 }, /label must be a non-empty string/],
    [{ shortLabel: "" }, /shortLabel must be a non-empty string/],
    [{ place: "side" }, /place must be "bar" or "menu"/],
    [{ place: null }, /place must be "bar" or "menu"/],
  ])("%j", (change, message) => {
    const result = codeOf(() => barButton({ id: "b", label: "B", ...change } as never));
    expect(result).toMatch(/^bad-part: barButton: /);
    expect(result).toMatch(message);
  });

  it("a non-object is refused", () => {
    expect(codeOf(() => barButton("go" as never))).toMatch(/^bad-part/);
  });

  it.each([
    [[""], /label must be a non-empty string/],
    [[4 as never], /label must be a non-empty string/],
    [["Ok", ""], /shortLabel must be a non-empty string/],
  ])("setLabel(%j)", (args, message) => {
    const { runtime, controlOf } = runtimeOf();
    const part = partOf(made("go", "Go"));
    m = mountShell({ about, shelfParts: [part], shelfRuntime: runtime });
    const result = codeOf(() => controlOf(part).setLabel(...(args as [string, string?])));
    expect(result).toMatch(/^bad-part: BarButtonControl\.setLabel: /);
    expect(result).toMatch(message);
    expect($(row(), '[data-story-button="go"] [aria-hidden]').textContent).toBe("Go");
  });

  it("a panel still opens its panel and keeps its disclosure attributes beside a bar button", () => {
    laidOut(1244);
    const { runtime } = runtimeOf();
    const gaps = partOf(
      panel({ id: "gaps", button: { label: "Gaps" }, title: "Gaps", blocks: [customBlock({ id: "g" })] }),
    );
    m = mountShell({ about, shelfParts: [partOf(made("go", "Go")), gaps], shelfRuntime: runtime });
    expect(buttons(row())).toEqual(["go", "gaps"]);
    press($(row(), '[data-story-button="gaps"]'));
    expect($(row(), '[data-story-button="gaps"]').getAttribute("aria-expanded")).toBe("true");
  });
});
