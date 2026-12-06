// The scale aids' frame stage and loader (scale-aids note, "Drawing and cost"). Job: load a scene's aids in `prepare` (each aid's drawing code, the build-time label check) and,
// each frame, show, place and wake each aid and hide the labels of a hidden one. Loaded only for a scene that adds an aid (the import is in `scenePart`, `app/aidContract.ts`),
// so a scene without aids pays only the null checks on `runtime.aids` in `sceneFrame.ts`.
import { SceneError } from "../api/errors";
import { badPart } from "../shelf/part";
import type { PlacedAid, SceneAidPart, SceneAids } from "./aidContract";
import { hiddenOf, viewUpOf, type FrameContext, type FrameState, type PlacedScene } from "./sceneFrame";

/**
 * Fills `aids` once per scene (in `prepare`, part of the build): refuses an aid that names or follows an object the scene does not hold, or names as a set something that is not one of its
 * fixed-point sets (`bad-part`), and an aid label id an object, an aid or a
 * label (the host's or another aid's) already uses (`duplicate-id`), fetches each aid's drawing code and hands over this stage.
 */
export async function loadAids(
  aids: SceneAids,
  parts: readonly SceneAidPart[],
  objectIds: readonly string[],
  labels: readonly { readonly id: string }[],
  setIds: readonly string[],
): Promise<void> {
  const seen = new Set([...objectIds, ...labels.map(({ id }) => id), ...parts.map(({ id }) => id)]);
  for (const aid of parts) {
    for (const id of aid.follows === undefined ? aid.refs : [...aid.refs, aid.follows])
      if (!objectIds.includes(id)) throw badPart(aid.id, `"${id}" is not an object in the scene`);
    for (const id of aid.sets ?? [])
      if (!setIds.includes(id)) throw badPart(aid.id, `"${id}" is not a fixed-point set in the scene`);
    for (const { id } of aid.labels ?? [])
      if (seen.has(id) || !seen.add(id))
        throw new SceneError(
          "duplicate-id",
          `${aid.id}: the label id "${id}" is already the id of an object, an aid or a label in this scene`,
        );
  }
  const made = await Promise.all(parts.map((part) => part.load()));
  aids.makers.push(
    ...parts.map((part, i) => (): PlacedAid => {
      const view = made[i]!();
      return { part, view, shown: true, dispose: () => view.dispose() };
    }),
  );
  aids.stage = { placeAids, withAidLabels };
}

/**
 * Stage 5d: shows each scene aid while its switch's look is on, the view does not hide the object it follows, and the view does not hide its own id (a part id views list in `panels`);
 * a shown aid places itself, and one whose picture changed by itself wakes a draw. The labels of a hidden aid hide with it (merged into the label-hidden set by `shownUnderView`).
 */
export function placeAids(ctx: FrameContext, t: number, placed: PlacedScene): void {
  const aids = ctx.aids;
  if (!aids?.length) return;
  const { controls, state, camera, size } = ctx;
  const hidden = hiddenOf(ctx, t);
  const look = controls.aidLook as Readonly<Record<string, { readonly on: boolean }>> | undefined;
  const frame = {
    timeUtcMs: t,
    origin: ctx.origin,
    camera,
    policy: controls.policy,
    absoluteOf: placed.absoluteOf,
    centre: ctx.runtime.sceneCenter,
    fixedSet: (id: string) => ctx.fixedPoints?.find(({ layer }) => layer.id === id)?.layer,
    look: controls.aidLook,
    widthPx: size.width,
    heightPx: size.height,
    up: viewUpOf(ctx),
    cell: (id: string) => controls.shelfCell?.(id),
  };
  let flipped = false;
  for (const aid of aids) {
    const { part, view } = aid;
    const shown =
      look?.[part.switch]?.on !== false &&
      (part.follows === undefined || hidden?.objects.has(part.follows) !== true) &&
      hidden?.panels.has(part.id) !== true;
    view.group.visible = shown;
    if (shown !== aid.shown) {
      aid.shown = shown;
      flipped ||= part.labels !== undefined;
    }
    if (shown && view.frame(frame)) state.wakes += 1;
  }
  if (!flipped) return;
  const ids = aids.flatMap(({ part, shown }) => (shown ? [] : (part.labels ?? []).map(({ id }) => id)));
  state.aidLabelsOff = ids.length === 0 ? undefined : { ids };
}

/** The label-hidden set with the labels of the hidden aids added; merged again only when either changes. */
export function withAidLabels(
  state: FrameState,
  base: ReadonlySet<string> | undefined,
): ReadonlySet<string> | undefined {
  const off = state.aidLabelsOff;
  if (off === undefined) return base;
  if (off.merged === undefined || off.base !== base) {
    off.base = base;
    off.merged = new Set([...(base ?? []), ...off.ids]);
  }
  return off.merged;
}
