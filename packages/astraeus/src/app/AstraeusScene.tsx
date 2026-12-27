import type { ViewHidden } from "./viewHiding";
import { createFrameState, holdForFirstDraw, type FrameState } from "./sceneFrame";
import {
  useBodyRefs,
  useDrawWakes,
  useOverlayLayers,
  useSceneDerived,
  useScenePointer,
  useSceneFrame,
  refFor,
} from "./sceneContentsHooks";
import { useLayoutEffect, useMemo, useRef } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import type { DirectionalLight, Group } from "three";
import type { SimulationClock } from "../core/clock";
import type { PaceView, Pacing } from "../presentation/pacing";
import type { BodyId } from "../core/body";
import type { ScalePolicy } from "../presentation/scalePolicy";
import type { StateResolver } from "../core/stateResolver";
import { catalogue as builtInCatalogue, type BodyAsset, type BodyCatalogue } from "../assets/catalogue";
import type { SystemComposition } from "../assets/compositions";
import { BodyView, type BodyParts } from "./BodyView";
import { PictureLoads } from "./BodyMesh";
import { type BodyMarkerSettings, type GlowLook } from "./bodyDraw";
import type { OrbitLook } from "../assets/orbitLook";
import { createOrbitCameraState, type CameraRequest, type OrbitCameraState } from "./CameraController";
import type { DebugReadout } from "./debugReadout";
import { FloatingOrigin } from "./floatingOrigin";
import type { AidLookRead } from "./look";
import {
  DEFAULT_CAMERA_FAR,
  type CameraReach,
  type ExperienceLabel,
  type GroupLayer,
  type PathLayer,
  type SunBody,
  type VisualOverride,
} from "./experienceDefinition";
import type { TrackedBody } from "./mission";
import { LayeredRender } from "./LayeredRender";
import type { RenderVector } from "./renderCoordinates";
import { useAidViews, useFixedPointViews, useSceneViews, useSkyStars } from "./sceneHooks";
import type { FixedPointsView } from "./FixedPointsView";
import type { CameraView } from "./viewLink";
import type { OpeningView } from "./sceneCamera";
import { assignBodyLayers, START_CAMERA_DISTANCE } from "./sceneFraming";
import type { FrameStats } from "./frameStats";
import type { GroupFill } from "./FrameRateSection";
import { TRACK_LAYER } from "./TrackedBodyView";
import { type BodySetLayer, type BodySetLook } from "./bodySet";
import type { LabelStyle } from "./labelStyle";
import type { TimeLook } from "./timeLook";
import type { InterfaceLookRead } from "../shell/look/interfaceLook";
import type { GroupDotLook } from "./PointsView";
import type { SkyColours, SkyClearRequest, SkyFigureLayer, SkyLineSwitches, SkyTraceRequest } from "./skyFigures";
import type { RingLook } from "../assets/rings";
import type { Pictures } from "../assets/pictures";
import { type StoryMarkerSpec } from "./StoryMarkers";
import { type FeatureMarkerSpec } from "./FeatureMarkers";
import type { ExperienceObject } from "../shell/experience";

export interface SceneRuntime {
  /** The render-frame up vector the camera orbits about (default celestial north; see `viewUp.ts`). */
  readonly up?: RenderVector;
  /** The window looping playback wraps within: the experience's own timeline window. */
  readonly loopWindow?: { readonly startUtcMs: number; readonly endUtcMs: number };
  /** Playback stops on the edge of `loopWindow` when it runs past it (a scene with a timeline bar that does not loop); absent: the clock runs on. */
  readonly stopAtWindow?: boolean;
  readonly clock: SimulationClock;
  /** Takes the viewer's opening hold on the clock over, for the first drawn frame to let go (`openHeldClock`); absent: the scene holds only its own. */
  readonly takeOpeningHold?: () => () => void;
  /** Paced playback (see `pacedRate`); absent: the clock keeps the rate it was given. */
  readonly pacing?: Pacing;
  /** The one resolver every position in the scene comes from. */
  readonly resolver: StateResolver;
  /** The catalogue the bodies come from; absent means the built-in one. */
  readonly catalogue?: BodyCatalogue;
  /** The catalogued bodies drawn, one view each, in draw order. */
  readonly bodies: readonly BodyId[];
  /** The composition the bodies come from, if the experience declares one; its paths are drawn. */
  readonly composition?: SystemComposition;
  /** The catalogued body at the scene's zero. */
  readonly sceneCenter: BodyId;
  /** Bodies the `tracked-bodies` layer draws; empty when the experience has none. */
  readonly trackedBodies: readonly TrackedBody[];
  /** Groups the `points` layer draws as dots; empty when the experience has none. */
  readonly groups: readonly GroupLayer[];
  /** Body sets drawn as batches of dots, balls and orbit lines; absent or empty when the experience has none. */
  readonly bodySets?: readonly BodySetLayer[];
  /** The Sun's shell item, if the experience declares one; the Sun itself is the catalogue's. */
  readonly sun?: SunBody;
  /** The experience's per-body presentation overrides, laid over the catalogue's records. */
  readonly overrides?: ReadonlyMap<BodyId, VisualOverride>;
  /** Whether bodies may use their desktop texture variant on wide viewports (the definition's opt-in). Absent: no. */
  readonly desktopTextures?: boolean;
  /** The pictures of the data packages this viewer was given (the definition's `pictures`); absent: none, so bodies are flat colours and the sky has no Milky Way. */
  readonly pictures?: Pictures;
  /** Paths the `sun-centred` layer draws; empty when the experience has none. */
  readonly paths?: readonly PathLayer[];
  /** Figures and outlines drawn on the sky; empty when the experience has none. */
  readonly skyFigures: readonly SkyFigureLayer[];
  /** Sets of points at fixed places, one maker each; absent or empty when the experience has none. */
  readonly fixedPoints?: readonly (() => FixedPointsView)[];
  /** The scene aids, loaded, one maker each; absent when the experience has none. */
  readonly aids?: import("./aidContract").SceneAids;
  /** The experience's declared camera reach; empty keeps the built-in limits. */
  readonly cameraReach: CameraReach;
  /** The sky behind the scene: whether it is drawn and how bright. Absent means no sky. `live`: the host may show a sky that starts hidden (`SceneControls.skyVisible`), so it is built either way. */
  readonly sky?: {
    readonly visible: boolean;
    readonly starBrightness: number;
    readonly milkyWayBrightness: number;
    readonly milkyWay: boolean;
    readonly live?: boolean;
  };
}

export interface SceneControls {
  policy: ScalePolicy;
  cameraRequest: CameraRequest | null;
  /** The host's last `setCamera`, kept so the opening view and a view's own camera rule cannot discard it. Absent: none. */
  hostCameraRequest?: CameraRequest | null;
  /** Presentation only: show source-anchor ID labels beside the anchor dots. */
  showAnchorLabels: boolean;
  /** Presentation only: draw the Milky Way picture behind the stars (the stars are always drawn while the sky is). */
  showMilkyWay: boolean;
  /** Presentation only: which kinds of sky line show (live, replaced on a switch). */
  skyLines: SkyLineSwitches;
  /** Presentation only: the colours of the sky lines and their labels (the look `skyLines`; live). */
  skyColours: SkyColours;
  /** Traces the host asked for, not yet started: the frame's `advanceSkyTraces` stage takes them in call order (the host link pushes, the frame empties it). */
  skyTraces: (SkyTraceRequest | SkyClearRequest)[];
  /** Presentation only: the colour and dot size per point group id the host set (`setGroupLook`), over the group's own; the frame applies them to the dots and the group's label. Absent, or an id not in it: the group's own. */
  groupLooks?: Map<string, GroupDotLook>;
  /** Presentation only: how long sky lines and their names fade in when they appear, in seconds (the look `skyFadeInSeconds`; live). */
  skyFadeInSeconds: number;
  /** Presentation only: the label font and size (the look `labels`; live). The viewer root carries it to every label as CSS variables. */
  labelStyle: LabelStyle;
  /** Presentation only: the zone and precision of every visitor-facing time (the look `time`; live). */
  timeLook: TimeLook;
  /** Presentation only: the interface look (the look `interface`: colours, font, text size, radius, motion; live). The shell carries it to its root as custom properties. */
  interfaceLook: InterfaceLookRead;
  /** Presentation only: the phone sheet's height cap, percent of the screen (the look `sheetMaxPercent`; live). The Developer drawer's slider and the look are this one value. */
  sheetMaxPercent: number;
  /** Presentation only: when a sphere is too small to see it is drawn as a marker (see `drawsAsMarker`). */
  bodyMarker: BodyMarkerSettings;
  /** Presentation only: the live halo settings of a body whose record has a glow (the Sun). */
  glowLook?: GlowLook;
  /** Presentation only: live changes to the orbit look of every composition path, over each path's own settings (Developer > Display settings). */
  orbitLook?: Partial<OrbitLook>;
  /** Presentation only: the live look of the body sets (dots, names, orbit lines and family colours). Absent: the defaults. */
  bodySetLook?: BodySetLook;
  /** Presentation only: how much a name brightens under a hovering mouse, 1 to 3 (Developer > Labels). Absent: the default. */
  hoverBrightness?: number;
  /** Presentation only: live colour and opacity per ring band, over the data's own. */
  ringLook?: RingLook;
  /** Presentation only: live sky strengths, 0 to 2, set from Developer > Display settings. */
  starBrightness: number;
  milkyWayBrightness: number;
  /** Presentation only: false hides the whole sky (stars and Milky Way) without rebuilding it (live; `Scene.setLook({ skyVisible })`). Absent: shown. */
  skyVisible?: boolean;
  /** Presentation only: light every body from the camera's side, keeping its shading (Developer > Sky and Sun). Off: true sunlight. */
  illuminateAll: boolean;
  /** Looping playback is on (live; set from the experience, `?loop=` and Developer > Display settings). Needs `SceneRuntime.loopWindow`. */
  loop?: boolean;
  /** Paced playback is in charge of the rate (live): true until a visitor or the host picks a speed, true again when they choose Auto. Meaningful with `SceneRuntime.pacing`. */
  paceAuto?: boolean;
  /** Which event zones pace the clock (the showing view's events) and the ease after a view switch. Read and updated by `applyPacing`. */
  pace?: PaceView;
  /** The render-frame up vector now in force (live; Developer > Display settings). Absent: the runtime's own. Switching it re-poses the camera in place. */
  up?: RenderVector;
  /** Whether the visitor may slide the view (the viewer's `panning` option; live). Absent: no. */
  panning?: boolean;
  /** Told when the view is slid off its object and when it is back, never per frame. */
  onSlid?: (slid: boolean) => void;
  /** Ids of objects whose label is switched off (live). Their objects stay listed and selectable. Replaced, never edited: the frame keeps what it works out from a hidden set until the set itself changes. */
  hiddenLabels?: ReadonlySet<string>;
  /** Presentation only (views): the ids the current view hides, read by the frame stages (groups, labels, picking, story markers). Absent or empty: everything shows. Replaced, never edited, on a switch. */
  viewHidden?: ViewHidden;
  readonly labelObjects: readonly ExperienceObject[];
  /** The labels the host placed (`Scene.addLabels`); they join the one label layer. Absent: none. */
  readonly hostLabels?: readonly ExperienceLabel[];
  /** Called with a panel id when a tap lands on a host label that selects a panel (a story panel or a shelf panel). */
  onLabelPanel?: (panelId: string) => void;
  /** Objects that story panels name; each gets a marker that reopens its panel. */
  readonly storyMarkers?: readonly StoryMarkerSpec[];
  /** Called with the panel id when a story marker is pressed. */
  onStoryMarker?: (panelId: string) => void;
  /** The story panel now open, so its marker reads as pressed. */
  openStoryPanelId?: string | null;
  /** Called with an object's id when a tap or click lands on a body, a body-set member or a shown name. The shell flies to it like its picker does. */
  onPickObject?: (id: string, options?: { readonly keepSky?: boolean }) => void;
  /** Tagged places on bodies (a body package's features); each gets a marker drawn on its body that opens the place's information. */
  readonly featureMarkers?: readonly FeatureMarkerSpec[];
  /** Called with the place's key when a feature marker is pressed. */
  onFeatureMarker?: (key: string) => void;
  /** The place whose information is open, so its marker reads as selected. */
  openFeatureKey?: string | null;
  /** Presentation only: a body narrower than this many screen pixels shows no feature markers. Absent: `DEFAULT_FEATURE_MIN_BODY_PX`. */
  featureMinBodyPx?: number;
  readonly selectedObjectId: string;
  /** Frame timing, set only while Developer mode is on; null means nothing is measured. */
  frameStats: FrameStats | null;
  /** Each group's refill count, written by the scene while `frameStats` is set; read by the Developer tools poll. */
  readonly groupFills: GroupFill[];
  /** The view to open on (from `?view=` or the experience's `startView`, a look-out toward an id as a request). Used once, on the first frame; absent: today's opening. */
  startView?: OpeningView;
  /** The camera's current view, written every frame by the scene for "Copy view link": an orbit view, or a sky view while looking out. */
  viewReadout?: CameraView;
  /** How long the loading cover fades when the first frame is drawn (the address's `loadfade` when the address is on, else the saved setting). */
  loadFadeSeconds?: number;
  /** Whether wide screens draw the larger desktop pictures: set when the viewer is built, read back by `look`. */
  desktopPictures: boolean;
  /** The fixed points' sizes for weight 1 and 0 (live; the looks of the same names). Absent: the defaults. */
  pointMaxPx?: number;
  pointMinPx?: number;
  /** Every fixed-point set's brightness, 0 to 2 (live; the look of the same name). Absent: 1. */
  pointBrightness?: number;
  /** The scale aids' looks (live; the looks of the same names), `on` being each aid switch's state. */
  aidLook?: AidLookRead;
}

export type SceneReadout = DebugReadout;

interface Props {
  readonly runtime: SceneRuntime;
  readonly controls: SceneControls;
  readonly readout: { current: SceneReadout | null };
  /** Changes when the scale policy changes so mesh radii re-render. */
  readonly scaleId: ScalePolicy["id"];
  /** Told once when the scene's first frame has been drawn (the host's `onFirstDraw`). */
  readonly onFirstDraw?: () => void;
}

export function AstraeusScene(props: Props) {
  const { runtime } = props;
  const catalogue = runtime.catalogue ?? builtInCatalogue;
  const layers = useMemo(() => assignBodyLayers(runtime.bodies, TRACK_LAYER, catalogue), [runtime.bodies, catalogue]);
  const lightLayers = useMemo(
    () => runtime.bodies.filter((id) => catalogue.get(id).visual.light !== undefined).map((id) => layers.get(id)!),
    [runtime.bodies, layers, catalogue],
  );
  // One frame state for the whole canvas: the scene contents decide whether a frame is drawn and the layered render obeys.
  const frameState = useRef<FrameState>(createFrameState(props.controls.policy.id, props.onFirstDraw));
  // Holds the clock from the commit that mounts the canvas until this frame state's first drawn frame, so no time passes before it; the viewer's opening hold is taken over
  // and let go by that frame too, so a replayed effect (StrictMode) never leaves the clock unheld.
  useLayoutEffect(
    () => holdForFirstDraw(runtime.clock, frameState.current, runtime.takeOpeningHold),
    [runtime.clock, runtime.takeOpeningHold],
  );
  return (
    <Canvas
      camera={{ fov: 45, near: 0.05, far: runtime.cameraReach.far ?? DEFAULT_CAMERA_FAR }}
      // Logarithmic depth (O-048 T-204, I-117): a planet near the camera keeps its depth precision however far the far plane reaches. Every custom shader in src/app carries the log-depth chunks (tests/logDepth.test.ts).
      gl={{ antialias: true, logarithmicDepthBuffer: true }}
      style={{ background: "#000000" }}
      data-testid="earth-moon-canvas"
      data-scene-center={runtime.sceneCenter}
      data-bodies={runtime.bodies.join(",")}
      data-lighting="per-body"
      data-composition-paths={runtime.composition?.paths?.length ?? 0}
      data-point-groups={runtime.groups.length}
      data-sun-centred={(runtime.sun === undefined ? 0 : 1) + (runtime.paths?.length ?? 0)}
      data-rings={runtime.bodies
        .map((id) => (runtime.overrides?.get(id)?.rings ?? catalogue.get(id).visual.rings)?.bands.length ?? 0)
        .reduce((sum, n) => sum + n, 0)}
    >
      <SceneContents {...props} layers={layers} frameState={frameState} />
      <LayeredRender lightLayers={lightLayers} state={frameState} />
    </Canvas>
  );
}

interface SceneContentsProps extends Props {
  readonly layers: ReadonlyMap<BodyId, number>;
  readonly frameState: { current: FrameState };
}

function SceneContents({ runtime, controls, readout, layers, frameState }: SceneContentsProps) {
  const catalogue = runtime.catalogue ?? builtInCatalogue;
  const { gl } = useThree();
  const rootRef = useRef<Group>(null);
  const { groupRefs, orientRefs, lightRefs, partsFor, bodyRefs, discs } = useBodyRefs(runtime, frameState);
  const ringLookOf = useMemo(() => () => controls.ringLook, [controls]);
  const origin = useMemo(() => new FloatingOrigin(), []);
  const orbit = useRef<OrbitCameraState>(createOrbitCameraState(START_CAMERA_DISTANCE, runtime.sceneCenter));
  const { placement, readoutPair, pairLabels, assets, bodyFamilies } = useSceneDerived(runtime, catalogue);
  const views = useSceneViews(runtime, gl);
  const fixedPoints = useFixedPointViews(runtime);
  const aids = useAidViews(runtime);
  const {
    trackedViews,
    groupViews,
    compositionPaths,
    skyView,
    skyFiguresView,
    bodySetViews,
    orbitSetViews,
    sunCentredViews,
  } = views;
  useSkyStars(gl.domElement, skyView, controls.skyVisible !== false);
  useDrawWakes(gl.domElement, frameState);
  const layerRefs = useOverlayLayers(gl.domElement, controls, trackedViews, bodySetViews, skyFiguresView.labels);
  useScenePointer(gl.domElement, runtime, controls, catalogue, orbit, frameState);
  useSceneFrame(rootRef, {
    runtime,
    controls,
    readout,
    catalogue,
    origin,
    orbit,
    state: frameState,
    assets,
    bodyRefs,
    lightRefs,
    placement,
    views,
    fixedPoints,
    aids,
    layers: layerRefs,
    bodyFamilies,
    readoutPair,
    pairLabels,
  });

  return (
    <group ref={rootRef}>
      <PictureLoads.Provider value={frameState}>
        {assets.map((asset) => (
          <SceneBody
            key={asset.definition.id}
            asset={asset}
            layer={layers.get(asset.definition.id)!}
            controls={controls}
            desktopTextures={runtime.desktopTextures === true}
            pictures={runtime.pictures}
            pictureWanted={discs.has(asset.definition.id)}
            ringLookOf={ringLookOf}
            onParts={partsFor.get(asset.definition.id)}
            groupRef={refFor(groupRefs.current, asset.definition.id)}
            orientRef={refFor(orientRefs.current, asset.definition.id)}
            lightRef={refFor(lightRefs.current, asset.definition.id)}
          />
        ))}
      </PictureLoads.Provider>
      {skyView !== null && <primitive object={skyView.group} />}
      <primitive object={skyFiguresView.group} />
      {compositionPaths.map((view) => (
        <primitive key={view.id} object={view.group} />
      ))}
      {trackedViews.map((view) => (
        <primitive key={view.body.id} object={view.group} />
      ))}
      {groupViews.map((view) => (
        <primitive key={view.id} object={view.group} />
      ))}
      {sunCentredViews.map((view) => (
        <primitive key={view.id} object={view.group} />
      ))}
      {bodySetViews.map((view) => (
        <primitive key={view.id} object={view.group} />
      ))}
      {orbitSetViews.map((view) => (
        <primitive key={view.id} object={view.group} />
      ))}
      {fixedPoints.map((view) => (
        <primitive key={view.id} object={view.group} />
      ))}
      {aids.map(({ part, view }) => (
        <primitive key={part.id} object={view.group} />
      ))}
    </group>
  );
}

interface SceneBodyProps {
  readonly asset: BodyAsset;
  readonly layer: number;
  readonly controls: SceneControls;
  readonly desktopTextures: boolean;
  readonly pictures: Pictures | undefined;
  readonly pictureWanted: boolean;
  readonly ringLookOf: () => RingLook | undefined;
  readonly onParts: ((parts: BodyParts | null) => void) | undefined;
  readonly groupRef: (node: Group | null) => void;
  readonly orientRef: (node: Group | null) => void;
  readonly lightRef: (node: DirectionalLight | null) => void;
}

/** One catalogued body: its view and, when its record has a light, the ambient and directional light on its layer. */
function SceneBody({
  asset,
  layer,
  controls,
  desktopTextures,
  pictures,
  pictureWanted,
  ringLookOf,
  onParts,
  groupRef,
  orientRef,
  lightRef,
}: SceneBodyProps) {
  const light = asset.visual.light;
  return (
    <group>
      <BodyView
        asset={asset}
        policy={controls.policy}
        desktopTextures={desktopTextures}
        pictures={pictures}
        pictureWanted={pictureWanted}
        layer={layer}
        markerLayer={TRACK_LAYER}
        markerPx={controls.bodyMarker.markerPx}
        glowLook={controls.glowLook}
        ringLookOf={ringLookOf}
        onParts={onParts}
        groupRef={groupRef}
        orientRef={orientRef}
      />
      {light !== undefined && (
        <>
          <ambientLight layers={layer} intensity={light.ambient} />
          <directionalLight ref={lightRef} layers={layer} intensity={light.directional} />
        </>
      )}
    </group>
  );
}
