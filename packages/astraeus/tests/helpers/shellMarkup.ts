import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { SimulationClock } from "../../src/core/clock";
import type { ExperienceDefinition } from "../../src/app/experienceDefinition";
import { AstraeusShell } from "../../src/shell/AstraeusShell";
import { createSelection } from "../../src/shell/selection/selection";

const noop = () => undefined;

/** The shell of a definition at its opening time, as static markup; `experience` replaces the definition's own. */
export function shellMarkup({ clock, experience }: ExperienceDefinition, shown = experience): string {
  return renderToStaticMarkup(
    createElement(AstraeusShell, {
      experience: shown,
      snapshot: new SimulationClock(clock.startUtcMs).snapshot(),
      developerMode: false,
      onDeveloperModeChange: noop,
      onTogglePlayback: noop,
      onRateChange: noop,
      onSeek: noop,
      onCameraRequest: noop,
      selection: createSelection(""),
      scaleId: "true-scale",
      onScaleChange: noop,
      children: null,
    }),
  );
}
