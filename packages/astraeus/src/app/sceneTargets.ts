// Scene targets: what the camera can focus on and where labels sit, across bodies, paths and groups.
import type { BodyId } from "../core/body";
import type { ScalePolicy } from "../presentation/scalePolicy";
import type { FocusId } from "./CameraController";
import { stateIfInBounds } from "./mission";
import type { BodySetView } from "./BodySetView";
import type { FixedPointsView } from "./FixedPointsView";
import type { GroupSetTarget } from "./GroupSetTarget";
import type { HostLabelPlacer } from "./hostLabels";
import type { PathView } from "./PathView";
import type { PointsView } from "./PointsView";
import type { RenderVector } from "./renderCoordinates";
import type { ScenePlacement } from "./sceneLayout";
import type { TrackedBodyView } from "./TrackedBodyView";

/** What a focus, camera or label id can name in one frame: a catalogued body, a point group, a path or a tracked body. */
export interface SceneTargets {
  /** The catalogued body an id names: the Sun's shell item stands for the Sun body. */
  readonly bodyIdFor: (id: string) => BodyId | null;
  /** Where each drawn body was placed this frame, measured from the scene centre. */
  readonly placed: ReadonlyMap<BodyId, RenderVector>;
  readonly absoluteOf: (id: BodyId) => RenderVector;
  readonly groupViews: readonly PointsView[];
  readonly sunCentredViews: readonly PathView[];
  readonly trackedViews: readonly TrackedBodyView[];
  /** Body sets: each member id is a focus target. Absent: none. */
  readonly bodySetViews?: readonly BodySetView[];
  /** Fixed-point sets: each set and each selectable point is a focus target. Absent: none. */
  readonly fixedPointViews?: readonly FixedPointsView[];
  /** The labels a host placed (`Scene.addLabels`): where each stands. Absent: none. */
  readonly hostLabels?: HostLabelPlacer;
  readonly timeUtcMs: number;
  readonly policy: ScalePolicy;
  readonly placement: ScenePlacement;
}

/** Where a focus target is; throws for an id nothing in the scene answers to. */
export function focusAbsoluteOf(targets: SceneTargets, focus: FocusId): RenderVector {
  const body = targets.bodyIdFor(focus);
  if (body !== null) return targets.absoluteOf(body);
  const group = targets.groupViews.find((candidate) => candidate.id === focus);
  if (group) return group.absolute();
  const sunCentred = targets.sunCentredViews.find((candidate) => candidate.id === focus);
  if (sunCentred) return sunCentred.absolute();
  const several = targets.hostLabels?.groupSetOf(targets.groupViews, focus);
  if (several !== undefined) return several.absolute();
  const member = bodySetMemberAbsolute(targets, focus) ?? fixedPointAbsolute(targets, focus);
  if (member !== null) return member;
  const view = targets.trackedViews.find((candidate) => candidate.body.id === focus);
  if (!view) throw new RangeError(`unknown focus target "${focus}"`);
  return view.absolute(targets.timeUtcMs, targets.policy, targets.placement);
}

export function canFocus(targets: SceneTargets, focus: FocusId): boolean {
  try {
    focusAbsoluteOf(targets, focus);
    return true;
  } catch {
    return false;
  }
}

/** The point group, path or label's several groups an id names, which the camera frames by its extent. */
export function framedViewOf(
  targets: SceneTargets,
  id: string,
): PointsView | PathView | GroupSetTarget | FixedPointsView | undefined {
  return (
    targets.groupViews.find((candidate) => candidate.id === id) ??
    targets.sunCentredViews.find((candidate) => candidate.id === id) ??
    targets.hostLabels?.groupSetOf(targets.groupViews, id) ??
    targets.fixedPointViews?.find((candidate) => candidate.id === id)
  );
}

/** Where a label or story marker for an id is anchored, or null when that thing is not drawn now. */
export function labelPositionOf(targets: SceneTargets, id: string): RenderVector | null {
  const body = targets.bodyIdFor(id);
  if (body !== null) return targets.placed.get(body) ?? null;
  if (targets.hostLabels?.has(id) === true) return targets.hostLabels.positionOf(targets, id);
  const group = targets.groupViews.find((candidate) => candidate.id === id);
  if (group !== undefined) return group.drawn ? group.labelAnchor() : null;
  const sunCentred = targets.sunCentredViews.find((candidate) => candidate.id === id);
  if (sunCentred !== undefined) return sunCentred.labelAnchor();
  const fixed = fixedPointAbsolute(targets, id);
  if (fixed !== null) return fixed;
  const view = targets.trackedViews.find((candidate) => candidate.body.id === id);
  if (view === undefined || stateIfInBounds(view.body, targets.timeUtcMs) === null) return null;
  return view.absolute(targets.timeUtcMs, targets.policy, targets.placement);
}

/** Where a body-set member is, or null when no set holds that id. */
export function bodySetMemberAbsolute(targets: Pick<SceneTargets, "bodySetViews">, id: string): RenderVector | null {
  for (const view of targets.bodySetViews ?? []) {
    const at = view.memberAbsolute(id);
    if (at !== null) return at;
  }
  return null;
}

/** Where a fixed-point set's middle or one of its selectable points is, or null when no set answers to that id. */
function fixedPointAbsolute(targets: Pick<SceneTargets, "fixedPointViews">, id: string): RenderVector | null {
  for (const view of targets.fixedPointViews ?? []) {
    const at = view.id === id ? view.absolute() : view.memberAbsolute(id);
    if (at !== null) return at;
  }
  return null;
}
