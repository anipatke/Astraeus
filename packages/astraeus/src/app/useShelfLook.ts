// The viewer's live looks for the shelf's views (O-106 T-491). Job: one stable `ShelfLook` over the live presentation App rebuilds each render: `read` and `set` go through it, `announce` tells the
// views once the looks in force changed. It must not know a part or a look by name.
import { useMemo, useRef } from "react";
import type { LookInput, LookRead } from "../api/look";
import type { DisplaySwitchItem } from "../shell/DisplaySwitches";
import type { ShelfLook, ShelfSwitches } from "./shelfContract";

/** What App binds each render: the looks in force and the one setter the host's `setLook` also uses. */
export interface ShelfLookSource {
  readonly read: () => LookRead;
  readonly set: (look: LookInput) => void;
  /** The display switches with something to show, each as the shell draws it. */
  readonly items: () => readonly DisplaySwitchItem[];
  readonly setSwitch: (id: string, on: boolean) => void;
}

/** A stable `look` for `useShelf`, the `bind` App calls every render once its presentation exists, and the `announce` it calls when a look may have changed (a no-op when none did). */
export function useShelfLook(): {
  readonly look: ShelfLook;
  readonly switches: ShelfSwitches;
  readonly bind: (source: ShelfLookSource) => void;
  readonly announce: () => void;
} {
  const source = useRef<ShelfLookSource | undefined>(undefined);
  return useMemo(() => {
    const listeners = new Set<() => void>();
    let last = "";
    const keyNow = () =>
      source.current === undefined
        ? ""
        : JSON.stringify([source.current.read(), source.current.items().map(({ id, on }) => [id, on])]);
    const announce = () => {
      if (source.current === undefined || listeners.size === 0) return;
      const key = keyNow();
      if (key === last) return;
      last = key;
      for (const listener of [...listeners]) listener();
    };
    const look: ShelfLook = {
      read: () => source.current!.read(),
      set: (next) => {
        source.current!.set(next);
        announce();
      },
      subscribe: (listener) => {
        listeners.add(listener);
        last = keyNow();
        return () => {
          listeners.delete(listener);
        };
      },
    };
    let shown: Readonly<Record<string, boolean>> = {};
    const switches: ShelfSwitches = {
      read: () => {
        const now = Object.fromEntries(source.current!.items().map(({ id, on }) => [id, on]));
        if (JSON.stringify(now) !== JSON.stringify(shown)) shown = now;
        return shown;
      },
      labelOf: (id) => source.current!.items().find((item) => item.id === id)?.label ?? id,
      set: (id, on) => {
        source.current!.setSwitch(id, on);
        announce();
      },
      subscribe: look.subscribe,
    };
    return {
      look,
      switches,
      bind: (next: ShelfLookSource) => {
        source.current = next;
      },
      announce,
    };
  }, []);
}
