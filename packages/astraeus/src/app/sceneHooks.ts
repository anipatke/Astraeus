// Scene React hooks: host-layer lifetime, sky stars loading and the scene views.
import { useEffect, useMemo } from "react";
import type { WebGLRenderer } from "three";
import { NO_PICTURES } from "../assets/pictures";
import { loadStarCatalogue, milkyWayPicture } from "../assets/sky";
import type { SceneRuntime } from "./AstraeusScene";
import type { FixedPointsView } from "./FixedPointsView";
import type { PlacedAid } from "./aidContract";
import { compositionPathView, createPathViews } from "./PathView";
import { BodySetView } from "./BodySetView";
import { OrbitSetView } from "./OrbitSetView";
import { PointsView } from "./PointsView";
import { SkyView } from "./SkyView";
import { SkyFiguresView } from "./SkyFiguresView";
import { TrackedBodyView } from "./TrackedBodyView";

/**
 * Mounts a DOM layer (labels, markers) next to the canvas and keeps `ref` pointing at it; `create` returns null when there is nothing to
 * mount. The layer is disposed and the ref cleared when `deps` change or the scene goes.
 */
export function useHostLayer<L extends { dispose(): void }>(
  canvas: HTMLCanvasElement,
  ref: { current: L | null },
  create: (host: HTMLElement) => L | null,
  deps: readonly unknown[],
): void {
  useEffect(() => {
    const host = canvas.parentElement;
    if (host === null) return undefined;
    const layer = create(host);
    if (layer === null) return undefined;
    ref.current = layer;
    return () => {
      layer.dispose();
      ref.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the caller's deps array is the contract; create and ref are read as they are then
  }, deps);
}

/** The stars load from the committed HYG file; without it the Milky Way is drawn alone. A sky that opens shown fetches at once; a hidden one waits for its first shown frame (`requestSkyStars`). */
export function useSkyStars(canvas: HTMLCanvasElement, skyView: SkyView | null, shownAtStart = true): void {
  useEffect(() => {
    if (skyView === null) return undefined;
    let cancelled = false;
    canvas.dataset.skyStars = "0";
    skyView.setStarLoader(() => {
      void loadStarCatalogue().then((loaded) => {
        if (cancelled || loaded === null) return;
        skyView.setStars(loaded.stars);
        canvas.dataset.skyStars = String(skyView.starCount);
      });
    });
    if (shownAtStart) skyView.requestStars();
    return () => {
      cancelled = true;
      delete canvas.dataset.skyStars;
      delete canvas.dataset.skyPicture;
      delete canvas.dataset.skyStarBrightness;
      delete canvas.dataset.skyMilkyWayBrightness;
      delete canvas.dataset.skyPictureShown;
      skyView.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- shownAtStart is read once, when the sky view is made; a later change must not dispose the view
  }, [canvas, skyView]);
}

/** The scene's own views, built once per runtime: tracked bodies, point groups, the declared paths, the composition's paths and the sky. */
export function useSceneViews(runtime: SceneRuntime, gl: WebGLRenderer) {
  const trackedViews = useMemo(
    () => runtime.trackedBodies.map((body) => new TrackedBodyView(body)),
    [runtime.trackedBodies],
  );
  const groupViews = useMemo(() => runtime.groups.map((layer) => new PointsView(layer)), [runtime.groups]);
  const sunCentredViews = useMemo(() => createPathViews(runtime.paths ?? []), [runtime.paths]);
  const compositionPaths = useMemo(
    () =>
      (runtime.composition?.paths ?? []).map((path) => compositionPathView(path, runtime.resolver, runtime.catalogue)),
    [runtime.composition, runtime.resolver, runtime.catalogue],
  );
  useEffect(
    () => () => {
      for (const view of trackedViews) view.dispose();
    },
    [trackedViews],
  );
  useEffect(
    () => () => {
      for (const view of groupViews) view.dispose();
    },
    [groupViews],
  );
  useEffect(
    () => () => {
      for (const view of sunCentredViews) view.dispose();
    },
    [sunCentredViews],
  );
  useEffect(
    () => () => {
      for (const view of compositionPaths) view.dispose();
    },
    [compositionPaths],
  );
  const skyView = useMemo(
    () =>
      runtime.sky !== undefined && (runtime.sky.visible || runtime.sky.live === true)
        ? new SkyView({
            starBrightness: runtime.sky.starBrightness,
            milkyWayBrightness: runtime.sky.milkyWayBrightness,
            pixelRatio: gl.getPixelRatio(),
            maxAnisotropy: gl.capabilities.getMaxAnisotropy(),
            milkyWay: runtime.sky.milkyWay,
            picture: null,
            pictureSet: milkyWayPicture(runtime.pictures ?? NO_PICTURES),
          })
        : null,
    [runtime.sky, runtime.pictures, gl],
  );
  const skyFiguresView = useMemo(() => new SkyFiguresView(runtime.skyFigures), [runtime.skyFigures]);
  useEffect(() => () => skyFiguresView.dispose(), [skyFiguresView]);
  const bodySetViews = useMemo(
    () => (runtime.bodySets ?? []).map((layer) => new BodySetView(layer)),
    [runtime.bodySets],
  );
  const orbitSetViews = useMemo(
    () => (runtime.bodySets ?? []).map((layer) => new OrbitSetView(layer)),
    [runtime.bodySets],
  );
  useEffect(
    () => () => {
      for (const view of bodySetViews) view.dispose();
    },
    [bodySetViews],
  );
  useEffect(
    () => () => {
      for (const view of orbitSetViews) view.dispose();
    },
    [orbitSetViews],
  );
  return {
    trackedViews,
    groupViews,
    sunCentredViews,
    compositionPaths,
    skyView,
    skyFiguresView,
    bodySetViews,
    orbitSetViews,
  };
}

/** This viewer's own views, one per maker, freed when the makers change or the scene goes. */
function useOwnViews<V extends { dispose(): void }>(makers: readonly (() => V)[] | undefined): readonly V[] {
  const views = useMemo(() => (makers ?? []).map((make) => make()), [makers]);
  useEffect(
    () => () => {
      for (const view of views) view.dispose();
    },
    [views],
  );
  return views;
}

/** This viewer's own views of the scene's fixed-point sets (`Scene.addFixedPoints`), freed when the scene goes. */
export const useFixedPointViews = (runtime: SceneRuntime): readonly FixedPointsView[] =>
  useOwnViews(runtime.fixedPoints);

/** This viewer's own views of the scene aids (`Scene.addParts` scene parts), freed when the scene goes. */
export const useAidViews = (runtime: SceneRuntime): readonly PlacedAid[] => useOwnViews(runtime.aids?.makers);
