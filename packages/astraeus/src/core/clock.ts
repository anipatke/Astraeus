import { assertUtcUnixMs } from "./state";

export type MonotonicTimeSource = () => number;
const MAX_DATE_MS = 8.64e15;

export interface ClockSnapshot {
  readonly timeUtcMs: number;
  readonly playing: boolean;
  readonly rate: number;
}

export class SimulationClock {
  #anchorUtcMs: number;
  #anchorMonotonicMs: number;
  #rate = 1;
  #playing = false;
  #holds = 0;
  #lastMonotonicMs = Number.NEGATIVE_INFINITY;

  constructor(
    initialUtcMs: number,
    private readonly monotonicNow: MonotonicTimeSource = () => performance.now(),
  ) {
    assertUtcUnixMs(initialUtcMs);
    this.#anchorUtcMs = initialUtcMs;
    this.#anchorMonotonicMs = this.#readMonotonic();
    this.#lastMonotonicMs = this.#anchorMonotonicMs;
  }

  get playing(): boolean {
    return this.#playing;
  }

  get rate(): number {
    return this.#rate;
  }

  /** Whether anyone holds the clock at its time (`hold`): it may be playing, but its time does not move until the last holder lets go. */
  get held(): boolean {
    return this.#holds > 0;
  }

  /**
   * Holds the time where it is until the returned release is called (once; later calls do nothing): a playing clock stays playing at its rate, but its time does not move.
   * Several holders may hold at once; the time moves again, from where it was held or last set, when the last lets go. Seeking, pausing, playing and rate changes work as usual meanwhile.
   */
  hold(): () => void {
    if (this.#holds === 0) this.#anchorUtcMs = this.now();
    this.#holds += 1;
    let holding = true;
    return () => {
      if (!holding) return;
      holding = false;
      this.#holds -= 1;
      if (this.#holds === 0) this.#anchorMonotonicMs = this.#readMonotonic();
    };
  }

  now(): number {
    if (!this.#playing || this.#holds > 0) return this.#anchorUtcMs;
    const monotonicMs = this.#readMonotonic();
    const elapsedTimeUtcMs = this.#anchorUtcMs + (monotonicMs - this.#anchorMonotonicMs) * this.#rate;
    if (!Number.isFinite(elapsedTimeUtcMs) || Math.abs(elapsedTimeUtcMs) > MAX_DATE_MS) {
      throw new RangeError("clock advanced outside the JavaScript UTC Unix-millisecond range");
    }
    // Astronomical inputs follow JavaScript Date's integer-millisecond resolution.
    const timeUtcMs = Math.trunc(elapsedTimeUtcMs);
    assertUtcUnixMs(timeUtcMs);
    return timeUtcMs;
  }

  snapshot(): ClockSnapshot {
    return Object.freeze({ timeUtcMs: this.now(), playing: this.#playing, rate: this.#rate });
  }

  play(): void {
    if (this.#playing) return;
    this.#anchorMonotonicMs = this.#readMonotonic();
    this.#playing = true;
  }

  pause(): void {
    if (!this.#playing) return;
    this.#anchorUtcMs = this.now();
    this.#playing = false;
  }

  seek(timeUtcMs: number): void {
    assertUtcUnixMs(timeUtcMs);
    this.#anchorUtcMs = timeUtcMs;
    this.#anchorMonotonicMs = this.#readMonotonic();
  }

  /**
   * Looping playback: while playing, when the clock has run past the end of `window` (or before its start, at a negative rate) it is moved
   * the whole number of window lengths back inside, so the time keeps its phase and never rests outside. Returns whether it wrapped.
   * Does nothing while paused, so a person who seeks or pauses outside the window is not moved.
   */
  wrapWithin(window: { readonly startUtcMs: number; readonly endUtcMs: number }): boolean {
    if (!this.#playing) return false;
    const span = window.endUtcMs - window.startUtcMs;
    if (!(span > 0)) return false;
    const now = this.now();
    if (now >= window.startUtcMs && now <= window.endUtcMs) return false;
    const folded = window.startUtcMs + ((((now - window.startUtcMs) % span) + span) % span);
    this.seek(Math.trunc(folded));
    return true;
  }

  /**
   * Playback that has run past the end of `window` (or before its start, at a negative rate) stops on that edge: the clock is moved to it and paused. Returns whether it stopped.
   * Does nothing while paused, so a person who seeks outside the window is not moved. The playing counterpart of `wrapWithin`.
   */
  stopWithin(window: { readonly startUtcMs: number; readonly endUtcMs: number }): boolean {
    if (!this.#playing) return false;
    const now = this.now();
    if (now >= window.startUtcMs && now <= window.endUtcMs) return false;
    // Pause first: a seek while playing re-anchors on a second monotonic read, so pausing after it would carry the time past the edge.
    this.pause();
    this.seek(now > window.endUtcMs ? window.endUtcMs : window.startUtcMs);
    return true;
  }

  setRate(rate: number): void {
    if (!Number.isFinite(rate) || rate === 0) {
      throw new RangeError("playback rate must be a finite, non-zero number");
    }
    const monotonicMs = this.#readMonotonic();
    if (this.#playing && this.#holds === 0) {
      const advancedUtcMs = this.#anchorUtcMs + (monotonicMs - this.#anchorMonotonicMs) * this.#rate;
      if (!Number.isFinite(advancedUtcMs) || Math.abs(advancedUtcMs) > MAX_DATE_MS) {
        throw new RangeError("clock advanced outside the JavaScript UTC Unix-millisecond range");
      }
      this.#anchorUtcMs = advancedUtcMs;
      this.#anchorMonotonicMs = monotonicMs;
    }
    this.#rate = rate;
  }

  #readMonotonic(): number {
    const value = this.monotonicNow();
    if (!Number.isFinite(value)) throw new TypeError("monotonic time source must return a finite number");
    if (value < this.#lastMonotonicMs) throw new RangeError("monotonic time source moved backwards");
    this.#lastMonotonicMs = value;
    return value;
  }
}
