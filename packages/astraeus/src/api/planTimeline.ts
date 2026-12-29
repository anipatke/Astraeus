import { DAY_MS } from "../core/constants";
import type { TimelineEvent } from "../core/events";
import type { TimeBounds } from "../core/trajectory";
import type { ExperienceDefinition } from "../app/experienceDefinition";
import { SceneError } from "./errors";
import { toUtcMs, type TimeInput } from "./time";
import { frozenList, type SceneTimelineRead, type ScenePacingRead } from "./sceneReads";
import { eventZonesOf } from "../presentation/pacing";
import { pacingFor, timelineOf, type PacingPiece, type TimelineInput, type TimelineSetting } from "./story";
import { given } from "./given";

/** A checked pacing piece as the public read states it (seconds and UTC milliseconds). */
function pacingReadOf(piece: PacingPiece): ScenePacingRead {
  return "fromUtcMs" in piece
    ? {
        spanStartUtcMs: piece.fromUtcMs,
        spanEndUtcMs: piece.toUtcMs,
        rate: piece.rate,
        rampSeconds: piece.rampMs / 1000,
      }
    : {
        near: Object.freeze({ type: piece.type, withinSeconds: piece.withinMs / 1000 }),
        rate: piece.rate,
        rampSeconds: piece.rampMs / 1000,
      };
}

/** The opening moment lies inside the timeline the caller set. */
function checkInside(setTime: number, window: TimeBounds): void {
  if (setTime < window.startUtcMs || setTime > window.endUtcMs)
    throw new SceneError(
      "bad-timeline",
      `setTime ${new Date(setTime).toISOString()} is outside the timeline (${new Date(window.startUtcMs).toISOString()} to ${new Date(window.endUtcMs).toISOString()})`,
    );
}

/** What a `Scene` has planned for its timeline: the opening time, the timeline setting, and from them the span, clock, rates and pacing. */
export class TimelinePlan {
  #timeUtcMs: number | undefined;
  /** The timeline the caller set, if any. */
  setting: TimelineSetting | undefined;

  setTime(time: TimeInput): void {
    this.#timeUtcMs = toUtcMs(time, "setTime");
  }

  setTimeline(timeline: TimelineInput): void {
    this.setting = timelineOf(timeline);
  }

  /** The speeds offered: the caller's, else 1 minute, 1 hour and 1 day per second. */
  rates(): readonly number[] {
    return this.setting?.rates ?? [60, 3_600, DAY_MS / 1000];
  }

  /** The moment the caller set: with a hidden timeline its own `at`, else `setTime`. */
  #openingTime(timeline: TimelineSetting | undefined): number | undefined {
    return (timeline?.none === true ? timeline.atUtcMs : undefined) ?? this.#timeUtcMs;
  }

  /** The timeline span and the moment the clock opens at; a moment outside a span the caller set is a `bad-timeline`. */
  span(tracked: readonly TimeBounds[]): { readonly window: TimeBounds; readonly startUtcMs: number } {
    const timeline = this.setting;
    const own = timeline?.window;
    const setTime = this.#openingTime(timeline);
    // With nothing setting a span or a moment, the month window is centred on now and the clock opens at now (not at the window's start).
    const now = setTime === undefined && own === undefined && tracked.length === 0 ? Date.now() : undefined;
    const window = own ?? windowOf(tracked, setTime ?? now);
    if (own !== undefined && setTime !== undefined) checkInside(setTime, own);
    return { window, startUtcMs: setTime ?? now ?? window.startUtcMs };
  }

  /** The timeline as the public read states it, over the spans of the paths and activities. */
  read(spans: readonly TimeBounds[]): SceneTimelineRead {
    const { window, startUtcMs } = this.span(spans);
    return Object.freeze({
      windowStartUtcMs: window.startUtcMs,
      windowEndUtcMs: window.endUtcMs,
      openUtcMs: startUtcMs,
      rates: Object.freeze([...this.rates()]),
      rate: this.clock(startUtcMs).rate,
      loop: this.setting?.none !== true && this.setting?.loop === true,
      playing: this.clock(startUtcMs).playing !== false,
      ...(this.setting?.pacing === undefined ? {} : { pacing: frozenList(this.setting.pacing.map(pacingReadOf)) }),
    });
  }

  /** The clock's opening: 60 times real time unless set; with no timeline and no rate, frozen. */
  clock(startUtcMs: number): ExperienceDefinition["clock"] {
    const timeline = this.setting;
    return {
      startUtcMs,
      rate: timeline?.rate ?? 60,
      ...(timeline?.playing === false || (timeline?.none === true && timeline.rate === undefined)
        ? { playing: false }
        : {}),
    };
  }

  /** The pacing the timeline asked for, laid over the scene's events; a rule naming an event type with no events throws `bad-timeline`. */
  pacing(events: readonly TimelineEvent[]): Pick<ExperienceDefinition, "pacing" | "eventZones"> {
    const timeline = this.setting;
    const pacing = timeline === undefined ? undefined : pacingFor(timeline, events, timeline.rate ?? 60);
    const eventZones = eventZonesOf(events, pacing?.zones ?? []);
    return { ...given({ pacing }), ...(eventZones.length === 0 ? {} : { eventZones }) };
  }
}

/** The timeline span: the union of the trajectories' and activities' spans, else a month about the chosen time (or about now). */
function windowOf(tracked: readonly TimeBounds[], timeUtcMs: number | undefined): TimeBounds {
  if (tracked.length > 0) {
    const start = Math.min(...tracked.map((bounds) => bounds.startUtcMs));
    const end = Math.max(...tracked.map((bounds) => bounds.endUtcMs));
    if (timeUtcMs === undefined || (timeUtcMs >= start && timeUtcMs <= end))
      return { startUtcMs: start, endUtcMs: end };
  }
  const centre = timeUtcMs ?? Date.now();
  return { startUtcMs: centre - 15 * DAY_MS, endUtcMs: centre + 15 * DAY_MS };
}
