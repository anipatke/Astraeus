// The two ways a page starts a viewer, as one shape: `mount`, and `<AstraeusScene>` in its own React root.
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { expect, vi } from "vitest";
import { AstraeusScene } from "../../src/api/AstraeusScene";
import { mount } from "../../src/api/mount";
import type { Scene } from "../../src/api/scene";
import type { ViewerHandle } from "../../src/api/viewerHandle";

export interface Started {
  readonly handle: ViewerHandle;
  readonly stop: () => void;
  readonly ready: Promise<void>;
}

const open = new Set<Root>();
function close(root: Root): void {
  if (open.delete(root)) act(() => root.unmount());
}
/** Closes every React root still open: call it in `afterEach`, so a test that fails midway leaves no viewer behind (I-246). */
export const closeRoots = (): void => open.forEach(close);

function mounted(host: HTMLElement, scene: Scene): Started {
  const handle = mount(host, scene);
  return { handle, stop: () => handle.unmount(), ready: handle.ready };
}

function rendered(host: HTMLElement, scene: Scene): Started {
  let got: ViewerHandle | undefined;
  const root = createRoot(host);
  open.add(root);
  const onReady = (handle: ViewerHandle) => {
    got = handle;
  };
  act(() => root.render(createElement(AstraeusScene, { scene, onReady })));
  const handle = new Proxy({} as ViewerHandle, { get: (_t, key) => Reflect.get(got!, key) });
  return { handle, stop: () => close(root), ready: vi.waitFor(() => expect(got).toBeDefined()) };
}

/** Rows for `describe.each`: the path's name and how it starts a viewer. */
export const VIEWER_PATHS = [
  ["mount", mounted],
  ["AstraeusScene", rendered],
] as const;
