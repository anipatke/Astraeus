// O-106 T-488: top-bar views show and hide fixed-point sets (listed or not), against a made-up Sun with two star-set families (ARCH-03).
import { describe, expect, it } from "vitest";
import { Scene, SceneError, type FixedPointsInput } from "../src/api";
import { sun } from "../src/api/bodies";
import { definitionOf } from "../src/api/definitionOf";
import { hiddenByView, viewById } from "../src/app/viewHiding";
import { FixedPointsView } from "../src/app/FixedPointsView";
import {
  applyViewVisibility,
  placeFixedPoints,
  placeScene,
  shownUnderView,
  stepAndPoseCamera,
  syncFixedPoints,
} from "../src/app/sceneFrame";
import { makeContext, T0 } from "./helpers/frameContext";

const provenance = {
  sourceType: "illustrative",
  sources: ["Made up"],
  accuracy: "None claimed.",
  notes: "Fixture.",
} as const;
const set = (id: string, over: Partial<Record<keyof FixedPointsInput, unknown>> = {}): FixedPointsInput =>
  ({
    id,
    label: id,
    plane: "EQJ",
    positionsKm: [0, 1e6, 0, 0, 2e6, 0],
    colors: [1, 1, 1, 1, 1, 1],
    sizesPx: [2, 3],
    provenance,
    selectable: [{ index: 0, id: `${id}-pt`, label: `${id} point` }],
    ...over,
  }) as FixedPointsInput;
const IDS = ["main", "main-glow", "all", "all-glow"];
const scene = () =>
  new Scene()
    .addBody(sun)
    .addFixedPoints(set("main"))
    .addFixedPoints(set("main-glow", { listed: false }))
    .addFixedPoints(set("all"))
    .addFixedPoints(set("all-glow", { listed: false }))
    .setViews(
      [
        { id: "main", label: "Main", objects: ["main", "main-glow"] },
        { id: "everything", label: "All", objects: IDS },
      ],
      { place: "top-bar" },
    );

describe("views name fixed-point sets", () => {
  it("the public read lists the set ids, and an unknown id still throws bad-view", () => {
    expect(scene().views!.items.map((v) => v.objects.filter((id) => IDS.includes(id)))).toEqual([
      ["main", "main-glow"],
      IDS,
    ]);
    let code: string | undefined;
    try {
      scene().setViews([{ id: "x", label: "X", objects: ["nope"] }], { place: "top-bar" }).views;
    } catch (error) {
      code = (error as SceneError).code;
    }
    expect(code).toBe("bad-view");
  });

  // The set ids each view hides, and what the frame stages then draw, label and let a tap land on.
  it.each([
    ["main", ["all", "all-glow"]],
    ["everything", []],
  ])("view %s hides %j: not drawn, not tappable, not labelled", (viewId, hiddenSets) => {
    const definition = definitionOf(scene());
    const hidden = hiddenByView(definition.views, viewById(definition.views, viewId), definition.experience);
    const { ctx } = makeContext();
    const views = IDS.map(
      (id) =>
        new FixedPointsView({
          id,
          center: "earth",
          positionsKm: new Float64Array([0, 1e6, 0, 0, 2e6, 0]),
          colors: new Float32Array([1, 1, 1, 1, 1, 1]),
          sizesPx: new Float32Array([2, 3]),
          additive: false,
          members: [{ id: `${id}-pt`, index: 0 }],
        }),
    );
    const frame = {
      ...ctx,
      fixedPoints: views,
      controls: {
        ...ctx.controls,
        viewHidden: hidden,
        labelObjects: definition.experience.objects.filter((o) => IDS.includes(o.id)),
      },
    };
    syncFixedPoints(frame, placeScene(frame, T0));
    applyViewVisibility(frame);
    placeFixedPoints(frame);
    for (const view of views) {
      const gone = hiddenSets.includes(view.id);
      expect(view.group.visible).toBe(!gone);
      if (gone) expect(view.screen.every((point) => !point.visible)).toBe(true);
    }
    const shown = shownUnderView(frame).objects.map((o) => o.id);
    for (const id of IDS) expect(shown.includes(id)).toBe(!hiddenSets.includes(id));
  });

  it("a view with no camera leaves the camera pose where it was through the frame stages", () => {
    const definition = definitionOf(scene());
    const { ctx } = makeContext();
    const placed = placeScene(ctx, T0);
    stepAndPoseCamera(ctx, T0, placed);
    const before = [ctx.camera.position.toArray(), ctx.camera.quaternion.toArray(), ctx.camera.fov];
    ctx.controls.viewHidden = hiddenByView(definition.views, viewById(definition.views, "main"), definition.experience);
    expect(ctx.controls.cameraRequest).toBeNull();
    stepAndPoseCamera(ctx, T0, placed);
    expect([ctx.camera.position.toArray(), ctx.camera.quaternion.toArray(), ctx.camera.fov]).toEqual(before);
  });
});
