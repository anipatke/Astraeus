// The viewer's live looks for the shelf's views (O-106 T-491). Job: one stable `ShelfLook` over the live presentation App rebuilds each render: `read` and `set` go through it, `announce` tells the
// views once the looks in force changed. It must not know a part or a look by name.
import { useMemo, useRef } from "react";
import type { LookInput, LookRead } from "../api/look";
import type { ShelfLook } from "./shelfContract";

/** What App binds each render: the looks in force and the one setter the host's `setLook` also uses. */
export interface ShelfLookSource {
  readonly read: () => LookRead;
  readonly set: (look: LookInput) => void;
}

/** A stable `look` for `useShelf`, the `bind` App calls every render once its presentation exists, and the `announce` it calls when a look may have changed (a no-op when none did). */
export function useShelfLook(): {
  readonly look: ShelfLook;
  readonly bind: (source: ShelfLookSource) => void;
  readonly announce: () => void;
} {
  const source = useRef<ShelfLookSource | undefined>(undefined);
  return useMemo(() => {
    const listeners = new Set<() => void>();
    let last = "";
    const announce = () => {
      if (source.current === undefined || listeners.size === 0) return;
      const key = JSON.stringify(source.current.read());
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
        last = source.current === undefined ? "" : JSON.stringify(source.current.read());
        return () => {
          listeners.delete(listener);
        };
      },
    };
    return {
      look,
      bind: (next: ShelfLookSource) => {
        source.current = next;
      },
      announce,
    };
  }, []);
}
