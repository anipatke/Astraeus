import { useEffect, useSyncExternalStore, type MutableRefObject } from "react";
import { holdFrameStats } from "./frameStats";
import type { SceneControls } from "./AstraeusScene";
import type { ViewerPort } from "./viewerPort";

/** How often a host's `onFrameStats` hears a reading. */
export const FRAME_REPORT_MS = 1000;

const NOTHING = () => () => undefined;

/** While a host listens (`onFrameStats`): holds the scene's one frame counter (the drawer's) and hands the host a reading about once a second. Nothing is counted otherwise. */
export function useFrameReport(host: ViewerPort | undefined, controls: MutableRefObject<SceneControls>): void {
  const listening = useSyncExternalStore(
    host === undefined ? NOTHING : (watcher) => host.watchFrameStats(watcher),
    () => host?.frameStatsListening() ?? false,
  );
  useEffect(() => {
    if (host === undefined || !listening) return;
    const { stats, release } = holdFrameStats(controls.current);
    const id = window.setInterval(() => host.publishFrameStats(stats.report()), FRAME_REPORT_MS);
    return () => {
      window.clearInterval(id);
      release();
    };
  }, [host, listening, controls]);
}
