import { callListeners } from "./listeners";

/** The frame rate over the last second (`ViewerHandle.onFrameStats`). */
export interface FrameStatsReading {
  /** Frames per second. */
  readonly fps: number;
  /** Mean frame time, ms. */
  readonly frameMs: number;
  /** Frames drawn since the last reading. */
  readonly drawnFrames: number;
  /** Frames the draw rule skipped since the last reading. */
  readonly skippedFrames: number;
}

/** The host link's frame report: the `onFrameStats` callbacks, and whether anyone listens, so the viewer counts frames only while someone does. */
export class ViewerFrameStats {
  readonly #listeners = new Set<(reading: FrameStatsReading) => void>();
  readonly #watchers = new Set<() => void>();

  clearListeners(): void {
    this.#listeners.clear();
    this.#tell();
  }

  /** Whether any host listener is added. */
  get listening(): boolean {
    return this.#listeners.size > 0;
  }

  /** The viewer's own callback for the first listener arriving and the last leaving; returns the function that stops it. */
  watch(watcher: () => void): () => void {
    this.#watchers.add(watcher);
    return () => {
      this.#watchers.delete(watcher);
    };
  }

  /** Calls `listener(reading)` about once a second while the viewer is drawn; returns the function that stops it. */
  onFrameStats(listener: (reading: FrameStatsReading) => void): () => void {
    this.#listeners.add(listener);
    this.#tell();
    return () => {
      if (this.#listeners.delete(listener)) this.#tell();
    };
  }

  publish(reading: FrameStatsReading): void {
    callListeners(this.#listeners, reading);
  }

  #tell(): void {
    for (const watcher of [...this.#watchers]) watcher();
  }
}
