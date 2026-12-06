// @vitest-environment happy-dom
// O-112 T-521: a panel whose button is placed "menu" is a story item pinned to the bar's menu at every width; it opens the same panel in the same place, and the
// menu button shows whenever it holds one. Widths are stubbed as in shelfBar.test.ts (a ghost is 10 px per character plus 20).
import { afterEach, describe, expect, it, vi } from "vitest";
import { SceneError, customBlock, panel } from "astraeus";
import { partOf } from "../src/shelf/part";
import type { ShelfPart } from "../src/app/shelfContract";
import { $, mountShell, press, type Mounted } from "./domSetup";

let m: Mounted | undefined;
afterEach(() => {
  m?.unmount();
  m = undefined;
  vi.restoreAllMocks();
});

const part = (id: string, label: string, place?: "bar" | "menu"): ShelfPart =>
  partOf(
    panel({
      id,
      button: place === undefined ? { label } : { label, place },
      title: `${label} panel`,
      blocks: [customBlock({ id: `${id}-body` })],
    }),
  );
const settings = part("settings", "Sizes, sky and scale", "menu");
const gaps = part("gaps", "Gaps");
const about = { title: "The belt", status: "Now" };
const row = () => $(m!.container, '[data-area="bar"] .top-bar');
const buttons = (scope: ParentNode) =>
  [...scope.querySelectorAll<HTMLElement>("[data-story-button]")].map((b) => b.getAttribute("data-story-button"));
const left = () => m!.container.querySelector<HTMLElement>('[data-area="left"] [data-shelf-panel]');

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
])('a "menu" panel button, $name', ({ phone, width }) => {
  it("is in the menu under This story, not on the row; the menu button shows; a press opens its panel and closes the menu", () => {
    laidOut(width);
    m = mountShell({ phone, about, shelfParts: [gaps, settings] });
    expect(buttons(row())).toEqual(["gaps"]);
    const menuButton = $(m.container, "button.bar-menu-button");
    press(menuButton);
    const story = $(m.container, ".controls-drawer .bar-menu-story");
    expect(buttons(story)).toEqual(["settings"]);
    expect(story.textContent).toContain("Sizes, sky and scale");
    press($(story, '[data-story-button="settings"]'));
    expect($(m.container, "button.bar-menu-button").getAttribute("aria-expanded")).toBe("false");
    expect(left()!.getAttribute("data-shelf-panel")).toBe("settings");
  });
});

describe('"bar" stays the default', () => {
  it('a wide scene whose panels are all "bar" or unplaced fits with no menu button (as today)', () => {
    laidOut(1244);
    m = mountShell({ about, shelfParts: [gaps, part("other", "Other", "bar")] });
    expect(buttons(row())).toEqual(["gaps", "other"]);
    expect(m.container.querySelector("button.bar-menu-button")).toBeNull();
  });
});

describe("a bad place", () => {
  it.each([["side"], [""], [1], [null]])("place %j is refused with bad-part naming button.place", (place) => {
    let error: unknown;
    try {
      panel({ id: "p", button: { label: "B", place } as never, title: "T", blocks: [customBlock({ id: "b" })] });
    } catch (caught) {
      error = caught;
    }
    expect(error).toBeInstanceOf(SceneError);
    expect((error as SceneError).code).toBe("bad-part");
    expect((error as SceneError).message).toContain("button.place");
  });

  it('a lawful place is kept on the descriptor ("bar" when left out)', () => {
    expect(settings.kind === "panel" && settings.button.place).toBe("menu");
    expect(gaps.kind === "panel" && gaps.button.place).toBeUndefined();
  });
});
