// Part: the look sliders' view, drawn inside a panel: one range input per look, read from and set on the viewer's live looks. It must not set a place, layer or raw colour or size, or open another part.
import { useState, useSyncExternalStore } from "react";
import type { LookInput } from "../../api/look";
import { LOOK_FIELDS, lookName, lookValue, lookWith } from "../../app/look";
import type { ShelfBlock, ShelfRuntime } from "../../app/shelfContract";
import type { LookSliderData, LookSlidersData } from "./factory";

const noSubscribe = () => () => undefined;

/** The value text: as many decimals as the step is written with. */
const shown = (value: number, step: number): string =>
  value.toFixed(Math.min(4, /\.(\d+)$/.exec(String(step))?.[1]?.length ?? 0));

function LookSlider({ slider, runtime }: { readonly slider: LookSliderData; readonly runtime: ShelfRuntime }) {
  const look = runtime.look;
  const field = LOOK_FIELDS.find((one) => lookName(one) === slider.name)!;
  const [local, setLocal] = useState(slider.min);
  const read = (): number => (look === undefined ? local : (lookValue(look.read() as LookInput, field) as number));
  const value = useSyncExternalStore(look?.subscribe ?? noSubscribe, read);
  return (
    <label className="shelf-look-slider" data-look={slider.name}>
      <span className="shelf-look-slider-label">{slider.label}</span>
      <output className="shelf-look-slider-value">{`${shown(value, slider.step)}${slider.unit}`}</output>
      <input
        type="range"
        min={slider.min}
        max={slider.max}
        step={slider.step}
        value={value}
        aria-label={slider.label}
        onChange={(event) => {
          const next = Number(event.currentTarget.value);
          if (look === undefined) setLocal(next);
          else look.set(lookWith(look.read() as LookInput, field, next));
        }}
      />
    </label>
  );
}

/** The block's sliders, each following its look live. */
export function LookSlidersView({ block, runtime }: { readonly block: ShelfBlock; readonly runtime: ShelfRuntime }) {
  const { sliders } = block.data as LookSlidersData;
  return (
    <section className="shelf-look-sliders" data-shelf-block={block.id}>
      {sliders.map((slider) => (
        <LookSlider key={slider.name} slider={slider} runtime={runtime} />
      ))}
    </section>
  );
}
