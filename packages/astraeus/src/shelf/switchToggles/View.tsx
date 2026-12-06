// Part: the switch toggles' view, drawn inside a panel: one button per display switch, read from and set on the viewer's live switches. It must not set a place, layer or raw colour or size, or open another part.
import { useSyncExternalStore } from "react";
import type { ShelfBlock, ShelfRuntime } from "../../app/shelfContract";
import type { SwitchTogglesData } from "./factory";

const noSubscribe = () => () => undefined;
/** One stable empty snapshot for a viewer without switches (`useSyncExternalStore` needs the same value each read). */
const NO_SWITCHES: Readonly<Record<string, boolean>> = Object.freeze({});

/** The block's buttons, each following its switch live; a switch the viewer has nothing to show for draws no row. */
export function SwitchTogglesView({ block, runtime }: { readonly block: ShelfBlock; readonly runtime: ShelfRuntime }) {
  const { toggles } = block.data as SwitchTogglesData;
  const switches = runtime.switches;
  const read = () => switches?.read() ?? NO_SWITCHES;
  const state = useSyncExternalStore(switches?.subscribe ?? noSubscribe, read, read);
  return (
    <section className="shelf-switch-toggles" data-shelf-block={block.id}>
      {toggles.map(({ id, label }) =>
        id in state ? (
          <button
            key={id}
            type="button"
            className="switch-panel-row ui-row"
            aria-pressed={state[id]}
            data-display-switch={id}
            onClick={() => switches!.set(id, !state[id])}
          >
            {label ?? switches!.labelOf(id)}
          </button>
        ) : null,
      )}
    </section>
  );
}
