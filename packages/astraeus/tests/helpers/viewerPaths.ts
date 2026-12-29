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

let root: Root | undefined;
/** Closes the React root a test left open. */
export function closeRoot(): void {
  if (root) act(() => root!.unmount());
  root = undefined;
}

function mounted(host: HTMLElement, scene: Scene): Started {
  const handle = mount(host, scene);
  return { handle, stop: () => handle.unmount(), ready: handle.ready };
}

function rendered(host: HTMLElement, scene: Scene): Started {
  let got: ViewerHandle | undefined;
  root = createRoot(host);
  const onReady = (handle: ViewerHandle) => {
    got = handle;
  };
  act(() => root!.render(createElement(AstraeusScene, { scene, onReady })));
  const handle = new Proxy({} as ViewerHandle, { get: (_t, key) => Reflect.get(got!, key) });
  return { handle, stop: closeRoot, ready: vi.waitFor(() => expect(got).toBeDefined()) };
}

/** Rows for `describe.each`: the path's name and how it starts a viewer. */
export const VIEWER_PATHS = [
  ["mount", mounted],
  ["AstraeusScene", rendered],
] as const;
