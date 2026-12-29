import { catalogue } from "../../src/assets/catalogue";
import { readableScale } from "../../src/presentation/scalePolicy";
import type { RenderVector } from "../../src/app/renderCoordinates";
import type { SceneTargets } from "../../src/app/sceneTargets";

/** What the camera may aim at in a made-up scene: bodies at fixed places and nothing else. */
export const targetsAt = (positions: ReadonlyMap<string, RenderVector>): SceneTargets => ({
  bodyIdFor: (id) => (catalogue.has(id) ? id : null),
  placed: positions as SceneTargets["placed"],
  absoluteOf: (id) => positions.get(id) ?? [0, 0, 0],
  groupViews: [],
  sunCentredViews: [],
  trackedViews: [],
  bodySetViews: [],
  timeUtcMs: 0,
  policy: readableScale,
  placement: {} as SceneTargets["placement"],
});
