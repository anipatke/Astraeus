import { vi } from "vitest";

/** Gives a canvas an 800 by 600 box at the page's corner and lets it capture pointers: happy-dom does neither. */
export function sized(canvas: HTMLCanvasElement): HTMLCanvasElement {
  Object.assign(canvas, { setPointerCapture: vi.fn() });
  const box = { left: 0, top: 0, right: 800, bottom: 600, width: 800, height: 600, x: 0, y: 0, toJSON: () => ({}) };
  vi.spyOn(canvas, "getBoundingClientRect").mockReturnValue(box as DOMRect);
  return canvas;
}
