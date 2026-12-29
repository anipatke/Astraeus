// @vitest-environment happy-dom
// The shared ways a test starts a viewer (`helpers/viewerPaths.ts`): each viewer closes itself and no other, and what a failed test leaves open is closed after it (I-246).
import { afterEach, beforeEach, expect, it, vi } from "vitest";

vi.mock("../src/app/AstraeusScene", () => import("./helpers/sceneStandIn"));
vi.mock("../src/assets/sky", async (original) => (await import("./helpers/skyOffline")).skyOffline(original));

import { earth } from "../src/api/bodies";
import { Scene } from "../src/api/scene";
import { drawn } from "./domSetup";
import { closeOfflinePage, openOfflinePage } from "./helpers/offlinePage";
import { closeRoots, VIEWER_PATHS } from "./helpers/viewerPaths";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let host: HTMLElement;
beforeEach(() => {
  host = openOfflinePage();
});
afterEach(() => {
  closeRoots();
  closeOfflinePage(host);
});

const start = VIEWER_PATHS[1][1];
async function two() {
  const [a, b] = [0, 1].map(() => host.appendChild(document.createElement("div")));
  const first = start(a, new Scene().addBody(earth));
  const second = start(b, new Scene().addBody(earth));
  await drawn(first);
  await drawn(second);
  return { first, second, open: () => [a.childElementCount > 0, b.childElementCount > 0] };
}

it("each of two viewers closes itself, in either order", async () => {
  const { first, second, open } = await two();
  expect(open()).toEqual([true, true]);
  first.stop();
  expect(open()).toEqual([false, true]);
  second.stop();
  expect(open()).toEqual([false, false]);
});

it("closeRoots closes every viewer still open, and is safe to call again", async () => {
  const { first, open } = await two();
  first.stop();
  closeRoots();
  closeRoots();
  expect(open()).toEqual([false, false]);
});
