import type { BodyId } from "../core/body";
import type { ScalePolicy } from "../presentation/scalePolicy";
import type { TimeBounds } from "../core/trajectory";
import {
  PlanetFitsUncoveredError,
  isPlanetId,
  loadPlanetSeries,
  planetSeriesLoaded,
  planetSeriesSpan,
} from "../core/planetSeries";
import { TimeScaleOutOfRangeError } from "../core/timeScale";
import { createComposition } from "../assets/compositions";
import { mergePictures } from "../assets/pictures";
import { MAX_LIT_BODIES, litBodiesOf } from "../app/sceneFraming";
import { bodyMetrics, type BodyMetricKind } from "../app/bodyMetrics";
import {
  fixedPointMakers,
  type ExperienceDefinition,
  type ExperienceLabel,
  type GroupLayer,
  type PathLayer,
} from "../app/experienceDefinition";
import type { LookInput } from "./look";
import { needsPlanetSeries } from "../app/planetNeeds";
import { createReadoutMetrics } from "../app/trackedMetrics";
import type { Metric } from "../shell/metrics";
import type { ExperienceObject } from "../shell/experience";
import { awaitsBodyPositions, checkDataSources, installData, type DataSource } from "./data";
import { SceneError } from "./errors";
import {
  cameraChoicesOf,
  cameraPresetsOf,
  checkOpeningChoices,
  checkOpeningLook,
  fitFarthestKm,
  startPresetEntry,
  startViewEntry,
  viewEntries,
  type SceneCamera,
} from "./planCamera";
import type { BodyPlan } from "./planBodies";
import type { BodySetPlan } from "./planBodySets";
import type { MoonPanelPlan } from "./planMoonPanel";
import type { PickerPlan } from "./planPicker";
import type { AboutPlan } from "./planAbout";
import type { PartPlan } from "./planParts";
import { resolvedLabel, type LabelPlan } from "./planLabels";
import type { PlacesPlan } from "./planPlaces";
import { groupLayersEntry, lateGroups, type GroupPlan } from "./planGroups";
import { autoPaths, checkNamedReadouts, checkReadouts, pathCover, type Tracked } from "./planPaths";
import type { StoryPlan } from "./planStory";
import type { TimelinePlan } from "./planTimeline";
import type { ViewPlan } from "./planViews";
import type { SkyFigurePlan } from "./planSkyFigures";
import type { FixedPointsPlan } from "./fixedPoints";
import { loadStarCatalogue, starIdsOf } from "../assets/sky";
import type { SkyFigureLayer } from "../app/skyFigures";
import type { SceneAidPart, SceneAids } from "../app/aidContract";

/** What a `Scene` hands the assembler: the planners it has filled, its camera and its scale choice. Internal; never exported from the package. */
export interface ScenePlanners {
  readonly plan: BodyPlan;
  readonly tracked: ReadonlyMap<string, Tracked>;
  readonly groupPlan: GroupPlan;
  readonly bodySets: BodySetPlan;
  readonly fixedPoints: FixedPointsPlan;
  readonly moonPanel: MoonPanelPlan;
  readonly picker: PickerPlan;
  readonly about: AboutPlan;
  readonly parts: PartPlan;
  readonly places: PlacesPlan;
  readonly story: StoryPlan;
  readonly timeline: TimelinePlan;
  readonly viewPlan: ViewPlan;
  readonly skyFigures: SkyFigurePlan;
  readonly labels: LabelPlan;
  readonly camera: SceneCamera;
  readonly scale: ScalePolicy;
  readonly scaleOnly: boolean;
  readonly look: LookInput | undefined;
  readonly bodyReadouts: readonly BodyMetricKind[];
}

/** The `out-of-span` error naming the planets when the scene's window reaches outside the years the planet series cover (the series are loaded); undefined otherwise. */
function planetSpanError(ids: readonly BodyId[], window: TimeBounds): SceneError | undefined {
  const planets = ids.filter(isPlanetId);
  if (planets.length === 0 || !planetSeriesLoaded()) return undefined;
  const span = planetSeriesSpan();
  if (window.startUtcMs >= span.startUtcMs && window.endUtcMs <= span.endUtcMs) return undefined;
  const iso = (ms: number): string => new Date(ms).toISOString().slice(0, 10);
  return new SceneError(
    "out-of-span",
    `${planets.join(", ")} is outside the years the built-in planet series covers: it covers ${iso(span.startUtcMs)} to ${iso(span.endUtcMs)}, but the scene runs ${iso(window.startUtcMs)} to ${iso(window.endUtcMs)}; set the timeline inside that span`,
  );
}

/** Throws `out-of-span` naming the planets when the scene's window reaches outside the years the planet series cover (the series are loaded). */
function checkPlanetSpan(ids: readonly BodyId[], window: TimeBounds): void {
  const error = planetSpanError(ids, window);
  if (error !== undefined) throw error;
}

/**
 * The one choke point for planet-series reads during setup (orbit lines, the fit distance, clump groups): checks the span first, and turns a
 * `TimeScaleOutOfRangeError` from the read into the named `out-of-span` error when the window is outside the series, so no setup read can leak the raw one.
 */
function planetRead<T>(ids: readonly BodyId[], window: TimeBounds, read: () => T): T {
  checkPlanetSpan(ids, window);
  try {
    return read();
  } catch (error) {
    if (error instanceof TimeScaleOutOfRangeError) throw planetSpanError(ids, window) ?? error;
    // A package body (`DataSource.bodyPositions`) outside its own years: named with them, not the planets'.
    if (error instanceof PlanetFitsUncoveredError && error.span !== undefined && error.body !== undefined) {
      const iso = (ms: number): string => new Date(ms).toISOString().slice(0, 10);
      throw new SceneError(
        "out-of-span",
        `${error.body} is outside the years its data covers: it covers ${iso(error.span.startUtcMs)} to ${iso(error.span.endUtcMs)}, but the scene runs ${iso(window.startUtcMs)} to ${iso(window.endUtcMs)}; set the timeline inside that span`,
      );
    }
    throw error;
  }
}

/**
 * A setup read in `toDefinition`: an `out-of-span` failure is recorded in `fault` and the read gives `fallback`, so `toDefinition` (and so `mount`) never throws it;
 * `prepare` rejects with the recorded error, which is how it always arrives (once, as `ready` rejecting). Reads that need states not in hand yet are not made here at all
 * (`statesIn` in `assembleScene`), so a not-loaded error is a real fault and is thrown.
 */
function deferredRead<T>(
  ids: readonly BodyId[],
  window: TimeBounds,
  fault: { error?: SceneError },
  fallback: T,
  read: () => T,
): T {
  try {
    return planetRead(ids, window, read);
  } catch (error) {
    if (error instanceof SceneError && error.code === "out-of-span") {
      fault.error ??= error;
      return fallback;
    }
    throw error;
  }
}

/** The ids a panel or camera may name: bodies, tracked objects, groups, body-set members and fixed-point sets and points. The one list `mount` and the `Scene.panels` read share. */
export function sceneObjectIds(
  plan: Pick<BodyPlan, "bodies">,
  tracked: ReadonlyMap<string, unknown>,
  groupPlan: Pick<GroupPlan, "groups">,
  bodySets: Pick<BodySetPlan, "memberIds">,
  fixedPoints: Pick<FixedPointsPlan, "ids">,
): string[] {
  return [
    ...plan.bodies.keys(),
    ...tracked.keys(),
    ...groupPlan.groups.keys(),
    ...bodySets.memberIds(),
    ...fixedPoints.ids(),
  ];
}

/** The app's plug-in contract for a scene's planners. Throws if the scene is empty or a body needs a data package not passed in `data`. */
export function assembleScene(parts: ScenePlanners, data: readonly DataSource[]): ExperienceDefinition {
  const {
    plan,
    groupPlan,
    bodySets,
    moonPanel,
    places,
    story,
    timeline: timelinePlan,
    viewPlan,
    camera,
    tracked: trackedMap,
    skyFigures,
    labels: labelPlan,
    fixedPoints,
  } = parts;
  if (plan.bodies.size === 0) throw new SceneError("empty-scene", "the scene has no bodies; call addBody before mount");
  checkDataSources(data);
  plan.checkData(data);
  bodySets.checkData(data);
  groupPlan.checkReadouts();
  const ids = [...plan.bodies.keys()];
  const lit = litBodiesOf(ids, plan.catalogue);
  if (lit.length > MAX_LIT_BODIES)
    throw new SceneError(
      "too-many-bodies",
      `the scene holds ${lit.length} lit bodies but the viewer draws at most ${MAX_LIT_BODIES}; "${lit[MAX_LIT_BODIES]}" is the first over the limit (drop bodies, or give them a marker)`,
    );
  const paths = plan.moonPaths();
  const sunCentred = plan.checkSunCentred(ids);
  plan.checkSolarSystemScale(parts.scale, sunCentred);
  for (const entry of trackedMap.values()) checkReadouts(entry, ids);
  for (const [id, readouts] of plan.readouts) checkNamedReadouts(id, readouts, ids, "addBody");
  const entries = [...trackedMap.values()];
  const tracked = entries.map((entry) => entry.body);
  const timeline = timelinePlan.setting;
  const { window, startUtcMs } = timelinePlan.span([
    ...tracked.map((body) => body.trajectory.bounds),
    ...[...groupPlan.activities.values()].map((activity) => activity.window),
  ]);
  const sunOrbitIds = plan.sunOrbitIds(ids);
  // The farthest distance is worked out in setup, once: now when the planet series are in, else in `prepare` once they are; never in the frame loop.
  const fault: { error?: SceneError } = {};
  // Every setup read of body states below is made now only when all of them are in hand: the planet series (process-wide) and the series of each body
  // a data package hands in (`DataSource.bodyPositions`, per scene, read by `installData` in `prepare`). Otherwise they are all made in `prepare`, after
  // `installData`, whatever loaded before this scene (I-211). The viewer draws only after `prepare` resolves; nothing is read per frame.
  const statesIn = planetSeriesLoaded() && !awaitsBodyPositions(data, ids, plan.catalogue);
  const auto = autoPaths(plan.catalogue, entries, tracked, ids, statesIn);
  auto.now((read) => deferredRead(ids, window, fault, undefined, read));
  const fit = deferredRead(ids, window, fault, undefined, () =>
    fitFarthestKm(camera, plan.catalogue, plan.own, startUtcMs, statesIn),
  );
  const sunPaths: PathLayer[] = deferredRead<PathLayer[]>(ids, window, fault, [], () =>
    plan.earlySunPaths(sunOrbitIds, startUtcMs, statesIn),
  );
  const objectIds = sceneObjectIds(plan, trackedMap, groupPlan, bodySets, fixedPoints);
  const fixedLayers = fixedPoints.layers(ids);
  const fixedViews: NonNullable<ExperienceDefinition["fixedPoints"]>[number][] = [];
  const storyPanels = story.panels(window, trackedMap.values(), objectIds, [...skyFigures.figures.keys()]);
  parts.parts.checkAgainst(storyPanels);
  parts.parts.checkCameras(objectIds, [...skyFigures.figures.keys()]);
  // The views are resolved where the definition is built (the order of the scene's errors is pinned); the tiles are checked against them there.
  const viewsEntry = () => {
    const entry = viewPlan.viewsEntry(
      {
        objects: [...trackedMap.keys(), ...ids, ...groupPlan.groups.keys(), ...fixedPoints.setIds()],
        events: story.events.map(({ id }) => id),
      },
      storyPanels,
      parts.parts.ids,
    );
    parts.parts.checkTiles(entry.views?.views);
    return entry;
  };
  groupPlan.check(ids);
  bodySets.check({ ids, catalogue: plan.catalogue, orbits: plan.orbits });
  // A clump near a body reads its position; with the states not in hand yet, those groups are built in `prepare`.
  const late = lateGroups(statesIn);
  const layers: GroupLayer[] = deferredRead<GroupLayer[]>(ids, window, fault, [], () => [
    ...groupPlan.layers(ids, window, startUtcMs, (plan) => !late(plan)),
  ]);
  const setLayers = bodySets.layers({ ids, catalogue: plan.catalogue, orbits: plan.orbits, window, startUtcMs });
  const labelled = [...plan.bodies.values(), ...tracked, ...groupPlan.groups.values(), ...fixedPoints.sets()].map(
    ({ id, label }) => ({
      id,
      label,
    }),
  );
  const catalogue = plan.catalogue;
  checkOpeningChoices(camera);
  story.checkObjects(new Set([...labelled.map(({ id }) => id), ...skyFigures.figures.keys()]));
  const labels = labelPlan.check({
    groupIds: new Set(groupPlan.groups.keys()),
    panelIds: panelIdsOf(storyPanels, parts.parts),
    bodyIds: ids,
    otherIds: new Set([...objectIds, ...skyFigures.figures.keys()]),
  });
  const aidParts = parts.parts.aids;
  const aids = sceneAids(aidParts, objectIds, labels, fixedPoints.setIds());
  // An aid's labels join the host's own (`loadAids` refuses an id either already uses), a fixed point without a centre standing about the scene's.
  const allLabels = [
    ...labels,
    ...aidParts
      .flatMap((aid) => aid.labelsAt?.((set) => fixedLayers.find(({ id }) => id === set), ids[0]!) ?? aid.labels ?? [])
      .map((label) => ({
        ...resolvedLabel(label, ids[0]!),
        ...(label.ring === undefined ? {} : { ring: label.ring }),
      })),
  ];
  const objects: ExperienceObject[] = [
    ...[...plan.bodies.values()].map((body) => plan.bodyObject(body, ids, sunCentred, camera)),
    ...[...trackedMap.values()].map(
      ({ body, description, knownLimitations, provenanceSpans, shownDuring }): ExperienceObject => ({
        id: body.id,
        label: body.label,
        color: body.color,
        availability: body.trajectory.bounds,
        labelPriority: 80,
        ...plan.labelReach(body.id, sunCentred, camera),
        provenance: body.provenance,
        ...(provenanceSpans === undefined ? {} : { provenanceSpans }),
        ...(shownDuring === undefined ? {} : { shownDuring }),
        ...(description === undefined ? {} : { description }),
        ...(knownLimitations === undefined ? {} : { knownLimitations }),
      }),
    ),
    ...bodySets.objects({ ids, catalogue: plan.catalogue }),
    ...fixedPoints.objects(),
    ...labels.flatMap(severalGroupsObject),
  ];
  const severalIds = new Set(labels.filter((label) => severalGroupsObject(label).length > 0).map(({ id }) => id));
  const pictures = mergePictures(data.map((source) => source.pictures));
  const members = new Set(bodySets.memberIds());
  const moonFamilies = moonPanel.list(
    new Map(objects.filter(({ id }) => plan.bodies.has(id) || members.has(id)).map(({ id, label }) => [id, label])),
    new Set(ids),
    plan.catalogue,
    (picture) => pictures[picture]?.url,
  );
  const figures = skyFigureLayers(skyFigures);
  const bodyFeatures = places.featureSets(new Map(objects.map(({ id, label }) => [id, label])));
  const definition: ExperienceDefinition = {
    experience: {
      objects,
      cameraPresets: cameraPresetsOf(labelled, cameraChoicesOf(camera)),
      ...(cameraChoicesOf(camera).focus === undefined ? {} : { focusListed: true }),
      ...startPresetEntry(camera),
      ...(moonFamilies === undefined ? {} : { moonFamilies }),
      ...(bodyFeatures.length === 0 ? {} : { bodyFeatures }),
      ...(skyFigures.figures.size === 0 ? {} : { skyFigures: skyFigures.cards() }),
      events: story.events,
      ...story.provenanceEntries(),
      ...(storyPanels === undefined ? {} : { storyPanels }),
      ...(timeline?.none === true ? { hideTimeline: true } : {}),
      window,
      ...groupPlan.windowsEntry(),
      rates: timelinePlan.rates(),
    },
    clock: timelinePlan.clock(startUtcMs),
    ...timelinePlan.pacing(story.events),
    ...groupLayersEntry(layers, groupPlan.groups.size > 0, sunOrbitIds.length > 0),
    ...(sunOrbitIds.length === 0 ? {} : { paths: sunPaths }),
    ...(setLayers.length === 0 ? {} : { bodySets: setLayers }),
    ...figures.entry,
    ...(allLabels.length === 0 ? {} : { labels: allLabels }),
    ...aids.entry,
    ...(fixedLayers.length === 0 ? {} : { fixedPoints: fixedViews }),
    catalogue: plan.catalogue,
    ...plan.visualOverrides(),
    // The viewer draws only the pictures of the packages passed to it (T-252); nothing is shared between viewers.
    ...picturesEntry(data),
    composition: createComposition(plan.catalogue, {
      id: "scene",
      bodies: ids,
      defaultCenter: ids[0]!,
      ...(paths.length === 0 ? {} : { paths }),
    }),
    scaleChoices: plan.scaleChoices(parts.scale, parts.scaleOnly),
    ...viewPlan.switchesEntry(),
    ...parts.picker.entry(),
    ...parts.about.entry(),
    ...parts.parts.entry(),
    ...(parts.look === undefined ? {} : { look: parts.look }),
    ...viewsEntry(),
    ...viewEntries(timeline, camera, fit?.read, fixedPoints.cover(pathCover(trackedMap.values(), sunCentred, ids[0]!))),
    ...startViewEntry(camera),
    trackedBodies: tracked,
    createMetrics: ({ resolver }) => {
      const catalogued = bodyMetrics(resolver, ids, parts.bodyReadouts, catalogue);
      const bodyReadouts = [...plan.readouts].map(([id, specs]) => ({
        id,
        label: plan.bodies.get(id)!.label,
        center: ids[0]!,
        readouts: specs,
      }));
      const readouts = createReadoutMetrics(
        [...trackedMap.values()].map(({ body, readouts: specs }) => ({ body, readouts: specs })),
        resolver,
        undefined,
        bodyReadouts,
      );
      return (objectId: string, timeUtcMs: number): readonly Metric[] =>
        severalIds.has(objectId)
          ? []
          : groupPlan.groups.has(objectId)
            ? groupPlan.metrics(objectId, timeUtcMs)
            : trackedMap.has(objectId) || plan.readouts.has(objectId)
              ? readouts(objectId, timeUtcMs)
              : catalogued(objectId, timeUtcMs);
    },
    prepare: async () => {
      if (fault.error !== undefined) throw fault.error;
      if (
        needsPlanetSeries(definition) ||
        auto.later ||
        sunPaths.length < sunOrbitIds.length ||
        groupPlan.groups.size > layers.length
      )
        await loadPlanetSeries();
      checkPlanetSpan(ids, window);
      // Before the reads below (each made here exactly when it was not made in setup), so a body whose positions a data package hands in can be read by them.
      await installData(data, ids, window, catalogue, bodySets.load());
      auto.settle((read) => planetRead(ids, window, read));
      if (groupPlan.groups.size > layers.length)
        layers.splice(
          0,
          layers.length,
          ...inDeclaredOrder(groupPlan.groups.keys(), [
            ...layers,
            ...planetRead(ids, window, () => groupPlan.layers(ids, window, startUtcMs, late)),
          ]),
        );
      if (sunPaths.length < sunOrbitIds.length)
        sunPaths.push(...planetRead(ids, window, () => sunOrbitIds.map((id) => plan.sunPath(id, startUtcMs))));
      if (fit !== undefined) planetRead(ids, window, () => fit.settle());
      await figures.settle();
      if (fixedLayers.length > fixedViews.length) {
        fixedViews.push(...(await fixedPointMakers(fixedLayers)));
      }
      await aids.settle();
    },
  };
  checkOpeningLook(camera, definition, groupPlan.groups.keys(), skyFigures.figures.keys());
  return definition;
}

/** A label that selects two or more groups is an unlisted object of its own: it can be selected, framed and shown on the card with the host's words. */
function severalGroupsObject(label: ExperienceLabel): readonly ExperienceObject[] {
  const { selects } = label;
  if (selects === undefined || !("groups" in selects) || selects.groups.length < 2) return [];
  return [
    {
      id: label.id,
      label: label.label,
      ...(label.color === undefined ? {} : { color: label.color }),
      labelPriority: label.labelPriority,
      listed: false,
      partOfAll: selects.groups,
      ...(label.description === undefined ? {} : { description: label.description }),
      ...(label.provenance === undefined ? {} : { provenance: label.provenance }),
      ...(label.knownLimitations === undefined ? {} : { knownLimitations: label.knownLimitations }),
    },
  ];
}

/** The group layers in the order their groups were added, whether each was built early or late in `prepare` (I-193). */
function inDeclaredOrder(declared: Iterable<string>, built: readonly GroupLayer[]): GroupLayer[] {
  const byId = new Map(built.map((layer) => [layer.object.id, layer]));
  return [...declared].flatMap((id) => byId.get(id) ?? []);
}

/** The viewer's own pictures (those of the packages passed to it); absent when no package brings any. */
function picturesEntry(data: readonly DataSource[]): Pick<ExperienceDefinition, "pictures"> {
  const pictures = mergePictures(data.map((source) => source.pictures));
  return Object.keys(pictures).length === 0 ? {} : { pictures };
}

/** The ids a label may open: story panels and steps, and shelf panels (not tiles). */
function panelIdsOf(storyPanels: ExperienceDefinition["experience"]["storyPanels"], shelf: PartPlan): Set<string> {
  return new Set([
    ...[...(storyPanels?.panels ?? []), ...(storyPanels?.steps ?? [])].map(({ id }) => id),
    ...shelf.parts.filter(({ kind }) => kind === "panel").map(({ id }) => id),
  ]);
}

/** The scene aids' entry, filled by `settle` (in `prepare`) through the aid stage, which loads with the aids; absent for a scene without aids, which loads none. */
function sceneAids(
  parts: readonly SceneAidPart[],
  objectIds: readonly string[],
  labels: readonly { readonly id: string }[],
  setIds: readonly string[],
): { readonly entry: Pick<ExperienceDefinition, "aids" | "aidSwitches">; readonly settle: () => Promise<void> } {
  const aids: SceneAids = { makers: [] };
  return {
    entry: parts.length === 0 ? {} : { aids, aidSwitches: [...new Set(parts.map((part) => part.switch))] },
    settle: async () => {
      if (parts.length > 0 && aids.stage === undefined)
        await (await parts[0]!.stage()).loadAids(aids, parts, objectIds, labels, setIds);
    },
  };
}

/** The sky figures' drawable layers: placed now when no end names a star, else by `settle` (in `prepare`), once the star list has loaded (the viewer draws only after `prepare` resolves). */
function skyFigureLayers(plan: SkyFigurePlan): {
  readonly entry: Pick<ExperienceDefinition, "skyFigures">;
  readonly settle: () => Promise<void>;
} {
  const layers: SkyFigureLayer[] = plan.needsStars ? [] : [...plan.layers(new Map())];
  return {
    entry: plan.figures.size === 0 ? {} : { skyFigures: layers },
    settle: async () => {
      if (plan.needsStars && layers.length === 0) layers.push(...plan.layers(await starsOf()));
    },
  };
}

/** The star list's stars by Hipparcos number, for placing figures that name stars; the list unreadable throws `missing-data`. */
async function starsOf(): Promise<ReturnType<typeof starIdsOf>> {
  const loaded = await loadStarCatalogue();
  if (loaded === null)
    throw new SceneError(
      "missing-data",
      "a sky figure names a star, but the engine's star list could not be read; check that the star file is served with the app, or place the figure by { raDeg, decDeg }",
    );
  return starIdsOf(loaded);
}
