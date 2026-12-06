import { SimulationClock } from "../core/clock";
import { pacedRate, type ShownEvents } from "../presentation/pacing";
import type { ExperienceDefinition } from "./experienceDefinition";

type ClockDefinition = Pick<ExperienceDefinition, "clock" | "pacing">;

/** The clock at its opening moment and rate, not yet playing. */
function settledClock(definition: ClockDefinition, linkedTimeUtcMs?: number, shown?: ShownEvents): SimulationClock {
  const clock = new SimulationClock(definition.clock.startUtcMs);
  clock.setRate(definition.clock.rate);
  if (linkedTimeUtcMs !== undefined) clock.seek(linkedTimeUtcMs);
  if (definition.pacing !== undefined) clock.setRate(pacedRate(definition.pacing, clock.now(), shown));
  return clock;
}

/**
 * The clock a mounted experience opens with: at its start moment and rate (or at the moment a copied link carried), playing unless the definition says
 * `clock.playing: false`, which leaves it frozen there. `shown`: the opening view's events, whose zones alone pace it.
 */
export function openClock(definition: ClockDefinition, linkedTimeUtcMs?: number, shown?: ShownEvents): SimulationClock {
  const clock = settledClock(definition, linkedTimeUtcMs, shown);
  if (definition.clock.playing !== false) clock.play();
  return clock;
}

/**
 * `openClock`, held at the opening time from before it starts playing, so no real time leaks into the opening moment however loaded the page is.
 * `release` lets the opening hold go (`SimulationClock.hold`).
 */
export function openHeldClock(
  definition: ClockDefinition,
  linkedTimeUtcMs?: number,
  shown?: ShownEvents,
): { readonly clock: SimulationClock; readonly release: () => void } {
  const clock = settledClock(definition, linkedTimeUtcMs, shown);
  const release = clock.hold();
  if (definition.clock.playing !== false) clock.play();
  return { clock, release };
}
