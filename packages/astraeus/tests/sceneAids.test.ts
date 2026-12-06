// @vitest-environment happy-dom
// O-112 T-513: the shared stage that draws scale aids, with a fake aid view: the generic part contract through `addParts` and the build, the frame stage `placeAids`
// (switch look, followed object, panel-scope id, wake, labels), the viewer hook's disposal, and the shared plane bases of `shelf/aid.ts`.
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { Group } from "three";
import { describe, expect, it, vi } from "vitest";
import { Scene, SceneError } from "../src/api";
import { sun, earth } from "../src/api/bodies";
import { definitionOf } from "../src/api/definitionOf";
import { scenePart, type AidFrame, type PlacedAid, type SceneAidPart, type SceneAidView } from "../src/app/aidContract";
import type { ExperienceLabel } from "../src/app/experienceDefinition";
import { aidLookOf } from "../src/app/look";
import { shownUnderView, type PlacedScene } from "../src/app/sceneFrame";
import { placeAids, withAidLabels } from "../src/app/aidStage";
import { useAidViews } from "../src/app/sceneHooks";
import type { SceneRuntime } from "../src/app/AstraeusScene";
import { galacticAxes } from "../src/assets/sky";
import { createOrbTwoBodyAdapter } from "../src/core/twoBodyAdapter";
import { AidLines, aidLineMaterial, planeBasis, ringKm } from "../src/shelf/aid";
import { readableScale, trueScale } from "../src/presentation/scalePolicy";
import { FloatingOrigin } from "../src/app/floatingOrigin";
import { makeContext, T0 } from "./helpers/frameContext";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const label = (id: string): ExperienceLabel => ({
  id,
  label: id,
  labelPriority: 60,
  anchor: { positionKm: [1e6, 0, 0], plane: "EQJ", center: "sun" },
});

/** A fake aid view: counts frames, answers `changed` from `frame`, and records its disposal. */
function fakeView(changed = false) {
  const frames: AidFrame[] = [];
  const view: SceneAidView & { frames: AidFrame[]; disposed: number } = {
    group: new Group(),
    frames,
    disposed: 0,
    frame: (frame) => {
      frames.push(frame);
      return changed;
    },
    dispose: () => {
      view.disposed += 1;
    },
  };
  return view;
}

const part = (over: Partial<SceneAidPart> = {}): SceneAidPart => ({
  kind: "sceneAid",
  id: "rings",
  switch: "distanceShells",
  refs: [],
  load: async () => () => fakeView(),
  stage: () => import("../src/app/aidStage"),
  ...over,
});

const placed = { absoluteOf: () => [0, 0, 0] } as unknown as PlacedScene;

/** A frame context holding one aid and the controls given. */
function stage(
  aidPart: SceneAidPart,
  controls: NonNullable<Parameters<typeof makeContext>[0]>["controls"] = {},
  changed = false,
) {
  const view = fakeView(changed);
  const aid: PlacedAid = { part: aidPart, view, shown: true, dispose: () => view.dispose() };
  const runtime = { aids: { makers: [], stage: { placeAids, withAidLabels } } };
  const ctx = { ...makeContext({ controls, runtime }).ctx, aids: [aid] };
  return { ctx, view, aid };
}

const off = (id: "distanceShells" | "floorGrid") => {
  const look = aidLookOf({}, undefined);
  return { ...look, [id]: { ...look[id], on: false } };
};

describe("the aid frame stage (placeAids)", () => {
  it("shows an aid while its switch's look is on and frames it; off hides it and skips its frame", () => {
    const shown = stage(part(), { aidLook: aidLookOf({}, undefined) });
    placeAids(shown.ctx, T0, placed);
    expect(shown.view.group.visible).toBe(true);
    expect(shown.view.frames).toHaveLength(1);
    expect(shown.view.frames[0]!.timeUtcMs).toBe(T0);
    const hidden = stage(part(), { aidLook: off("distanceShells") });
    placeAids(hidden.ctx, T0, placed);
    expect(hidden.view.group.visible).toBe(false);
    expect(hidden.view.frames).toHaveLength(0);
    // Another aid kind's switch does not touch it.
    const other = stage(part(), { aidLook: off("floorGrid") });
    placeAids(other.ctx, T0, placed);
    expect(other.view.group.visible).toBe(true);
  });

  it("hides an aid with the object it follows, and by its own id when the view hides that panel-scope id", () => {
    const viewHidden = (objects: string[], panels: string[]) => ({
      objects: new Set(objects),
      panels: new Set(panels),
    });
    const follows = stage(part({ follows: "hyades" }), { viewHidden: viewHidden(["hyades"], []) });
    placeAids(follows.ctx, T0, placed);
    expect(follows.view.group.visible).toBe(false);
    const elsewhere = stage(part({ follows: "hyades" }), { viewHidden: viewHidden(["pleiades"], []) });
    placeAids(elsewhere.ctx, T0, placed);
    expect(elsewhere.view.group.visible).toBe(true);
    const scoped = stage(part(), { viewHidden: viewHidden([], ["rings"]) });
    placeAids(scoped.ctx, T0, placed);
    expect(scoped.view.group.visible).toBe(false);
    expect(scoped.view.frames).toHaveLength(0);
  });

  it("wakes a draw when a shown aid's frame says its picture changed, and not otherwise", () => {
    const changed = stage(part(), {}, true);
    const before = changed.ctx.state.wakes;
    placeAids(changed.ctx, T0, placed);
    expect(changed.ctx.state.wakes).toBe(before + 1);
    const still = stage(part(), {}, false);
    placeAids(still.ctx, T0, placed);
    expect(still.ctx.state.wakes).toBe(before);
  });

  it("hides an aid's labels with it and shows them again when it shows", () => {
    const { ctx } = stage(part({ labels: [label("rings-1"), label("rings-2")] }), {
      aidLook: off("distanceShells"),
      hiddenLabels: new Set(["earth"]),
    });
    placeAids(ctx, T0, placed);
    expect([...shownUnderView(ctx).hiddenLabels!].sort()).toEqual(["earth", "rings-1", "rings-2"]);
    expect(shownUnderView(ctx).hiddenLabels).toBe(shownUnderView(ctx).hiddenLabels); // merged once, not every frame
    ctx.controls.aidLook = aidLookOf({}, undefined);
    placeAids(ctx, T0, placed);
    expect([...shownUnderView(ctx).hiddenLabels!]).toEqual(["earth"]);
  });
});

describe("useAidViews", () => {
  it("makes one view per aid for this viewer and disposes them on unmount", async () => {
    const views: ReturnType<typeof fakeView>[] = [];
    const make = () => {
      const view = fakeView();
      views.push(view);
      return view;
    };
    const runtime = {
      aids: { makers: [() => ({ part: part(), view: make(), shown: true, dispose: () => views[0]!.dispose() })] },
    } as unknown as SceneRuntime;
    let held: readonly PlacedAid[] = [];
    function Probe() {
      held = useAidViews(runtime);
      return null;
    }
    const root = createRoot(document.createElement("div"));
    await act(async () => root.render(createElement(Probe)));
    expect(views).toHaveLength(1);
    expect(held[0]!.view).toBe(views[0]);
    expect(held[0]!.shown).toBe(true);
    await act(async () => root.unmount());
    expect(views[0]!.disposed).toBe(1);
  });
});

describe("scene aids through addParts and the build", () => {
  const sceneWith = (...aids: SceneAidPart[]) =>
    new Scene()
      .addBody(sun)
      .addBody(earth)
      .addParts(aids.map((aid) => scenePart("fakeAid", aid)));

  it("fetches each aid's drawing code once, in prepare; a scene without aids has no aid entry and loads none", async () => {
    const load = vi.fn(async () => () => fakeView());
    const definition = definitionOf(sceneWith(part({ load })));
    expect(load).not.toHaveBeenCalled();
    expect(definition.aids).toEqual({ makers: [] });
    await definition.prepare?.();
    expect(load).toHaveBeenCalledTimes(1);
    const made = definition.aids!.makers.map((make) => make());
    expect(made.map(({ part: { id }, shown }) => [id, shown])).toEqual([["rings", true]]);
    made[0]!.dispose();
    expect((made[0]!.view as ReturnType<typeof fakeView>).disposed).toBe(1);
    expect(definition.aids!.stage?.placeAids).toBe(placeAids); // the stage arrives with the aids
    const plain = definitionOf(new Scene().addBody(sun).addBody(earth));
    await plain.prepare?.();
    expect(plain.aids).toBeUndefined();
  });

  it("merges an aid's labels into the scene's labels", () => {
    const definition = definitionOf(sceneWith(part({ labels: [label("rings-1")] })));
    expect(definition.labels?.map(({ id }) => id)).toEqual(["rings-1"]);
  });

  const codeOf = (call: () => unknown): string | undefined => {
    try {
      call();
    } catch (error) {
      expect(error).toBeInstanceOf(SceneError);
      return (error as SceneError).code;
    }
    return undefined;
  };

  it("refuses at build (prepare, where the aids load) an aid that names or follows an object the scene does not hold (bad-part)", async () => {
    await expect(
      definitionOf(sceneWith(part({ refs: ["earth"], follows: "sun" }))).prepare!(),
    ).resolves.toBeUndefined();
    await expect(definitionOf(sceneWith(part({ refs: ["nowhere"] }))).prepare!()).rejects.toMatchObject({
      code: "bad-part",
    });
    await expect(definitionOf(sceneWith(part({ follows: "nowhere" }))).prepare!()).rejects.toMatchObject({
      code: "bad-part",
    });
  });

  it("shares the part id namespace: a repeated aid or label id is duplicate-id, and a value no factory made is bad-part", () => {
    expect(codeOf(() => sceneWith(part(), part()))).toBe("duplicate-id");
    expect(codeOf(() => new Scene().addParts([{ kind: "fakeAid", id: "x", aid: part() } as never]))).toBe("bad-part");
  });

  it("refuses, when the aids load in prepare, an aid label id an object, an aid or another label already uses (duplicate-id)", async () => {
    for (const labels of [[label("earth")], [label("rings")], [label("x"), label("x")]]) {
      const definition = definitionOf(sceneWith(part({ labels })));
      await expect(definition.prepare!()).rejects.toMatchObject({ code: "duplicate-id" });
    }
  });

  it("lets a view list an aid's id in panels", () => {
    const scene = sceneWith(part()).setViews(
      [
        { id: "a", label: "A", panels: ["rings"] },
        { id: "b", label: "B" },
      ],
      { place: "top-bar" },
    );
    expect(codeOf(() => definitionOf(scene))).toBeUndefined();
  });
});

describe("shelf/aid.ts plane bases and lines", () => {
  const close = (a: readonly number[], b: readonly number[]) => a.forEach((v, i) => expect(v).toBeCloseTo(b[i]!, 12));

  it("the galactic basis is galacticAxes()", () => {
    const { x, y, z } = galacticAxes();
    const basis = planeBasis("galactic");
    close(basis.u, x);
    close(basis.v, y);
    close(basis.n, z);
  });

  it("the ecliptic normal is ecliptic north (0, -sin e, cos e) and the equatorial normal is EQJ z; each basis is right-handed and orthonormal", () => {
    const e = Math.acos(planeBasis("ecliptic").n[2]);
    expect((e * 180) / Math.PI).toBeCloseTo(23.4393, 3);
    close(planeBasis("ecliptic").n, [0, -Math.sin(e), Math.cos(e)]);
    const m = createOrbTwoBodyAdapter().eclipticJ2000ToEqjMatrix();
    close(planeBasis("ecliptic").n, [m[2]!, m[5]!, m[8]!]);
    close(planeBasis("ecliptic").u, [1, 0, 0]); // the equinox lies in both planes
    close(planeBasis("equatorial").n, [0, 0, 1]);
    for (const plane of ["galactic", "ecliptic", "equatorial"] as const) {
      const { u, v, n } = planeBasis(plane);
      const dot = (a: readonly number[], b: readonly number[]) => a[0]! * b[0]! + a[1]! * b[1]! + a[2]! * b[2]!;
      expect(dot(u, v)).toBeCloseTo(0, 12);
      expect(dot(u, u)).toBeCloseTo(1, 12);
      close([u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], n);
    }
  });

  it("a ring lies in its plane at its radius, closed", () => {
    const basis = planeBasis("galactic");
    const ring = ringKm(5e14, basis, 64);
    expect(ring).toHaveLength(6 * 64);
    for (let i = 0; i < ring.length; i += 3) {
      const p = [ring[i]!, ring[i + 1]!, ring[i + 2]!];
      expect(Math.hypot(...p) / 5e14).toBeCloseTo(1, 12);
      expect((p[0]! * basis.n[0] + p[1]! * basis.n[1] + p[2]! * basis.n[2]) / 5e14).toBeCloseTo(0, 12);
    }
    close(
      [...ring.subarray(ring.length - 3)].map((v) => v / 5e14),
      [...ring.subarray(0, 3)].map((v) => v / 5e14),
    );
  });

  it("lines are mapped by the policy and rebased about the floating origin in Float64; the material writes no depth and clamps clip depth", () => {
    const material = aidLineMaterial("#8fb4ff", 0.35);
    expect(material.depthWrite).toBe(false);
    expect(material.transparent).toBe(true);
    const shader = { vertexShader: "#include <project_vertex>", fragmentShader: "", uniforms: {} };
    material.onBeforeCompile(shader as never, undefined as never);
    expect(shader.vertexShader).toContain("clamp(gl_Position.z, -gl_Position.w, gl_Position.w)");
    const lines = new AidLines(new Float64Array([1e6, 0, 0, 0, 1e6, 0]), material);
    const far = 1e12; // a centre far out, with the camera's origin right beside it
    const origin = new FloatingOrigin();
    origin.set([far, 0, 0]);
    lines.sync([far + 0.25, 0, 0], trueScale);
    expect(lines.place(origin)).toBe(true);
    const at = lines.object.geometry.getAttribute("position").array as Float32Array;
    const unit = trueScale.mapPosition([1e6, 0, 0])[0]!;
    expect(at[0]).toBeCloseTo(0.25 + unit, 4); // to 32-bit precision near the camera, though the centre is 1e12 out
    expect(lines.place(origin)).toBe(false); // nothing moved
    lines.sync([far + 0.25, 0, 0], readableScale); // a new policy maps again
    expect(lines.place(origin)).toBe(true);
    lines.dispose();
  });
});
