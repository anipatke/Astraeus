// A page for a mounted viewer: a pretend screen, no network, and a clock the test moves.
import { vi } from "vitest";
import { pretendScreen } from "../domSetup";

/** Opens the page and returns the element a viewer mounts into. */
export function openOfflinePage(): HTMLElement {
  pretendScreen({});
  vi.stubGlobal("fetch", () => Promise.reject(new Error("offline")));
  vi.useFakeTimers({ toFake: ["setInterval", "clearInterval", "performance"] });
  const host = document.createElement("div");
  document.body.append(host);
  return host;
}

export function closeOfflinePage(host: HTMLElement): void {
  host.remove();
  vi.unstubAllGlobals();
  vi.useRealTimers();
}
