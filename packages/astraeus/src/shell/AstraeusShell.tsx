// Composition: turns the scene's state into the areas, the bar and the panels, and holds the camera-preset logic still kept here (the selected object is the viewer's own store, handed in).
// Must not: hold a raw colour or size, or decide a place or what closes what itself (the areas, fitBar and panelRule decide; this file wires them).
import {
  lazy,
  Suspense,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type ReactNode,
  type RefObject,
} from "react";
import type { ClockSnapshot } from "../core/clock";
import type { TimelineEvent } from "../core/events";
import type { TimelineWindow } from "../core/timeWindow";
import type { Selection, SelectionAsk } from "./selection/selection";
import { RecentreButton } from "./RecentreButton";
import { StoryPanelView, type StepNav } from "./StoryPanelView";
import { useMirroredPanels, usePanels } from "./panels/usePanels";
import { PopupPlaceContext } from "./panels/PopupContext";
import { timelineLayerFor } from "./panels/panelRule";
import { Area } from "./areas/Area";
import { useStoryPanels, type PanelCause, type StoryPanelSettings } from "./useStoryPanels";
import { neighbourStep, type StoryPanel, type StoryStep } from "./storyPanels";
import { TimelineBar } from "./TimelineBar";
import type { TimelineGlowLook } from "./timelineGlow";
import {
  requestObjectId,
  type ExperienceCameraPreset,
  type ExperienceConfig,
  type ExperienceObject,
} from "./experience";
import { InfoPanel } from "./InfoPanel";
import { AboutPanel } from "./AboutPanel";
import { useTitlePlace } from "./useTitlePlace";
import { useShelfPanels } from "./useShelfPanels";
import { useShelfTile } from "./useShelfTile";
import type { ShelfPart, ShelfRuntime } from "../app/shelfContract";
import type { AboutInput } from "../api/aboutInput";
import { infoView } from "./infoModel";
import type { TimeLook } from "./timelineModel";
import type { Metric } from "./metrics";
import { PanelLoadBoundary } from "../app/PanelLoadBoundary";
import { ControlsDrawer } from "./ControlsDrawer";
import { screenAttributes, useScreen } from "./areas/screen";
import { interfaceLookVars, type InterfaceLookSettings } from "./look/interfaceLook";
import { labelStyleVars } from "../app/labelStyle";
import { DEFAULT_PHONE_LAYOUT, phoneLayoutStyle, pickOpensInfo, type PhoneLayoutSettings } from "./phoneLayout";
import type { DisplaySwitchItem, ViewChoice } from "./DisplaySwitches";
import type { ViewCameraRule } from "../app/views";
import { presetForViewRule } from "./viewCamera";
import type { ExperienceSwitch } from "./SwitchControl";
import { Bar } from "./bar/Bar";
import { BarMenu } from "./bar/BarMenu";
import { barEntries } from "./bar/barEntries";
import { useBarFit } from "./bar/useBarFit";
import type { ScaleChoice, ScaleId } from "./scaleModel";
import { shownAt } from "../app/viewHiding";
import {
  availableObjectById,
  findCameraPreset,
  firstAvailableObject,
  focusPresetFor,
  isObjectAvailable,
  skyFigureById,
} from "./objectModel";

/** The object selected when the shell opens: the first one available at the clock time, else the first listed. */
export function initialObjectId(experience: ExperienceConfig, timeUtcMs: number): string {
  const start = experience.cameraPresets.find((preset) => preset.id === experience.startCameraPresetId)?.request;
  const startId = start === undefined ? undefined : requestObjectId(start);
  if (startId !== undefined && experience.objects.some((object) => object.id === startId)) return startId;
  return firstAvailableObject(experience, timeUtcMs)?.id ?? experience.objects[0]?.id ?? "";
}

/** The story-panel settings the experience carries itself, used when the app gives none live. */
function ownStorySettings(storySet: ExperienceConfig["storyPanels"]): StoryPanelSettings {
  return {
    autoOpen: storySet?.autoOpen ?? false,
    pauseSeconds: storySet?.pauseSeconds ?? 0,
    ...(storySet?.closeAfterSeconds === undefined ? {} : { closeAfterSeconds: storySet.closeAfterSeconds }),
  };
}

/** The timeline bar, or nothing when the experience says it has no timeline. */
function ShellTimeline({ hidden, ...bar }: ComponentProps<typeof TimelineBar> & { readonly hidden: boolean }) {
  return hidden ? null : <TimelineBar {...bar} />;
}

/** The menu's place: the drawer (a phone) or drop-down (wide) holding what the fit rule put in the menu; nothing while the menu is empty. */
function MenuArea({
  entries,
  fit,
  ...drawer
}: {
  readonly entries: ComponentProps<typeof BarMenu>["entries"];
  readonly fit: ComponentProps<typeof BarMenu>["fit"];
} & Omit<ComponentProps<typeof ControlsDrawer>, "children">) {
  return (
    <Area name="menu">
      {fit.menuButton && (
        <ControlsDrawer {...drawer}>
          <BarMenu entries={entries} fit={fit} />
        </ControlsDrawer>
      )}
    </Area>
  );
}

/** The place of the "Back to centre" button; nothing while the view is centred (`onRecentre` absent). */
function RecentreArea({
  onRecentre,
  viewer,
}: Pick<Props, "onRecentre"> & { readonly viewer: RefObject<HTMLElement | null> }) {
  if (onRecentre === undefined) return null;
  return (
    <Area name="recentre">
      <RecentreButton viewer={viewer} onPress={onRecentre} />
    </Area>
  );
}

/** The left place: the About panel, a shelf panel, the moons sheet and the card (the panel rule lets one be open). */
function LeftArea({
  tileSheet,
  shelfPanel,
  about,
  aboutOpen,
  aboutPanelId,
  onAboutClose,
  moonPanel,
  moonsSheetId,
  moonsOpen,
  view,
  metrics,
  onClose,
  infoPanelId,
}: {
  readonly tileSheet: ReactNode;
  readonly shelfPanel: ReactNode;
  readonly about: AboutInput | undefined;
  readonly aboutOpen: boolean;
  readonly aboutPanelId: string;
  readonly onAboutClose: () => void;
  readonly moonPanel: ReactNode;
  readonly moonsSheetId: string;
  readonly moonsOpen: boolean;
  readonly view: ComponentProps<typeof InfoPanel>["view"] | null;
  readonly metrics: readonly Metric[];
  readonly onClose: () => void;
  readonly infoPanelId: string;
}) {
  return (
    <Area name="left">
      {about !== undefined && aboutOpen && <AboutPanel about={about} onClose={onAboutClose} id={aboutPanelId} />}
      {tileSheet}
      {shelfPanel}
      {moonPanel !== null && (
        <MoonsSheet id={moonsSheetId} open={moonsOpen}>
          {moonPanel}
        </MoonsSheet>
      )}
      {view !== null && <InfoPanel view={view} metrics={metrics} onClose={onClose} id={infoPanelId} />}
    </Area>
  );
}

/** The Developer drawer, in the developer place. */
function DeveloperDrawer({
  developerMode,
  drawerId,
  children,
}: {
  readonly developerMode: boolean;
  readonly drawerId: string;
  readonly children: ReactNode;
}) {
  if (children === undefined) return null;
  return (
    <aside
      className="developer-tools"
      id={drawerId}
      data-developer-panel=""
      aria-label="Developer diagnostics"
      hidden={!developerMode}
    >
      {developerMode ? children : null}
    </aside>
  );
}

/** The moons button (in the bar on a wide screen, in the menu on a phone) and the sheet it opens in the left place. */
function MoonsToggle({
  planetLabel,
  open,
  sheetId,
  onToggle,
}: {
  readonly planetLabel: string | undefined;
  readonly open: boolean;
  readonly sheetId: string;
  readonly onToggle: () => void;
}) {
  return (
    <button
      type="button"
      className="moons-toggle ui-pill"
      aria-expanded={open}
      aria-controls={sheetId}
      data-closes-drawer=""
      onClick={onToggle}
    >
      {planetLabel} moons
    </button>
  );
}

function MoonsSheet({
  id,
  open,
  children,
}: {
  readonly id: string;
  readonly open: boolean;
  readonly children: ReactNode;
}) {
  return (
    <aside id={id} className="moons-sheet" data-open={open} aria-label="Moons by family">
      {children}
    </aside>
  );
}

export { createSelection, type SelectionOrigin } from "./selection/selection";

interface Props {
  readonly experience: ExperienceConfig;
  readonly snapshot: ClockSnapshot;
  readonly developerMode: boolean;
  readonly onDeveloperModeChange: (enabled: boolean) => void;
  readonly onTogglePlayback: () => void;
  readonly onRateChange: (rate: number | "auto") => void;
  /** Only for a scene with pacing: whether pacing sets the rate now (the speed menu then shows Auto). */
  readonly paceAuto?: boolean | undefined;
  readonly onSeek: (timeUtcMs: number) => void;
  readonly onCameraRequest: (request: ExperienceCameraPreset["request"]) => void;
  /** Turns the camera toward a sky figure, only while it looks out (an event naming a figure: Go to); the app decides, so an orbiting camera is left alone. */
  readonly onTurnToFigure?: (id: string) => void;
  /** Holds the camera where it is, its target fixed in the scene (a view's `stay` rule); a later camera request replaces it. */
  readonly onCameraHold?: () => void;
  /** Told the clock time as it moves, so the app can hold a camera whose target (named by a host or a story panel, not a preset) is no longer shown. */
  readonly onTimeShown?: (timeUtcMs: number) => void;
  /** True when the host has set the camera since the last view switch: that call answers the switch, so the view's own camera rule does not replace it. */
  readonly hostCameraSet?: () => boolean;
  /** The id the live camera frames now (its focus or follow target), read from the scene's camera readout; undefined while looking out or before the first frame. A tap on that body selects it and leaves the camera still, unless the view is slid. */
  readonly cameraTarget?: () => string | undefined;
  /** True while the view rests off its object: a tap on that object then eases back to it at the same distance and angles. */
  readonly cameraSlid?: () => boolean;
  /** Given only while the visitor has slid the view: the "Back to centre" button is drawn and calls it. */
  readonly onRecentre?: (() => void) | undefined;
  /** Filled with the shell's story seek note, so a host's time jump re-bases the panel crossing check exactly as a visitor's seek does. */
  readonly storySeekNote?: { current: ((timeUtcMs: number) => void) | null };
  /** The viewer's one selected object. A new selection path calls `choose` and must say who chose: "visitor" (a menu choice, pick, preset or marker) or "move" (time or the view moved and the selection followed). */
  readonly selection: Selection;
  /** The shelf parts (`Scene.addParts`) the showing view shows, in the scene's order: each panel is a story button in the bar and a panel in the left place, drawn by the part's own view. */
  readonly shelfParts?: readonly ShelfPart[] | undefined;
  /** What the parts' views are handed (the elements made for custom blocks). */
  readonly shelfRuntime?: ShelfRuntime | undefined;
  /** A host call to open or close a shelf panel, applied once per `serial`. */
  readonly shelfRequest?: { readonly id: string; readonly open: boolean; readonly serial: number } | null | undefined;
  /** The open shelf panel changed (its id; null: none open), with the serial of the last `shelfRequest` applied when it was drawn. */
  readonly onOpenShelfChange?: (id: string | null, applied: number | undefined) => void;
  readonly scaleId: ScaleId;
  readonly onScaleChange: (id: ScaleId) => void;
  readonly scaleChoices?: readonly ScaleChoice[];
  /** The scene's title and About (`Scene.setAbout`, or the host's live `setAbout`): the bar's title item and its panel; absent: the title place shows the selected object's name (a phone) and opens its card. */
  readonly about?: AboutInput | undefined;
  /** A choice between versions of the experience (top bar and phone drawer); absent: none. */
  readonly switcher?: ExperienceSwitch;
  /** Display switches a story placed in the top bar or its switch panel (also in the phone drawer); absent or empty: none. */
  readonly displaySwitches?: readonly DisplaySwitchItem[];
  /** The views the scene names (T-219); absent: none. The experience this shell gets is already the current view's. */
  readonly viewChoice?: ViewChoice;
  /** The view showing and its camera rule (T-220): on a switch of `id`, a followed or focused object the new view does not show is handled by the rule; absent: no views. */
  readonly viewCamera?: { readonly id: string; readonly rule: ViewCameraRule };
  /** Live measurements for an object's info panel, from the app's own State; empty when it has none. */
  readonly metricsFor?: (objectId: string, timeUtcMs: number) => readonly Metric[];
  /** The Developer drawer's content; absent: the shell shows no Developer toggle and no drawer (the host did not ask for developer tools). */
  readonly developerTools?: ReactNode;
  /** Whether a tap on a body, point or sky figure opens its card on the phone layout too (default false: the phone tap only selects). A story panel's quiet ask never opens it. */
  readonly openCardOnTap?: boolean;
  /** Bar items the host hid (`"info"`, `"picker"`): not drawn in the bar or the phone Menu, and the fit rule reserves nothing for them. Absent: none hidden. */
  readonly hiddenBarItems?: readonly ("info" | "picker")[] | undefined;
  /** The live story-panel settings (auto-open, pause length); absent: the experience's own defaults. */
  readonly storyPanelSettings?: StoryPanelSettings;
  /** The live look of the timeline's activity glow; absent: the defaults. */
  readonly timelineGlow?: TimelineGlowLook;
  /** The phone layout's live numbers (drawer heights, animation, swipe distance); absent: the defaults. */
  readonly phoneLayout?: PhoneLayoutSettings;
  /** The font and size of every label (the look `labels`), carried to them as CSS variables on the root; absent: the stylesheet's own. */
  readonly labelStyle?: { readonly fontFamily: string; readonly sizePx: number };
  /** The zone and precision of every visitor-facing time (the look `time`); absent: UTC to the second. */
  /** The public interface look (colours, font, text size, radius, motion); absent: the defaults in look/look.css. */
  readonly interfaceLook?: InterfaceLookSettings;
  readonly timeLook?: TimeLook;
  /** The family of moons lit up in the scene now (the moon panel's choice), or null; the app draws it. */
  readonly highlightedFamily?: string | null;
  readonly onHighlightFamily?: (familyId: string | null) => void;
  /** Starts or holds playback; the shell uses it to pause while a panel opens by itself. */
  readonly onSetPlaying?: (playing: boolean) => void;
  /** Asks the shell to open a panel (a scene marker was pressed); a new `serial` asks again. */
  readonly panelRequest?: {
    readonly id: string;
    readonly serial: number;
    /** True: the host's `setPanel` (id "" closes the open panel). */ readonly host?: boolean;
  } | null;
  /** Called when the open panel changes, with who changed it, so the app can mark its scene marker and tell the host. */
  readonly onOpenPanelChange?: (panelId: string | null, cause: PanelCause) => void;
  /** Asks the shell to open a tagged place's information (a place marker was pressed); a new `serial` asks again. */
  readonly featureRequest?: { readonly key: string; readonly serial: number } | null;
  /** Called with the key of the place whose information is open, or null, so the app can mark its scene marker. */
  readonly onOpenFeatureChange?: (key: string | null) => void;
  /** Asks the shell to fly to an object a tap or click picked in the scene (focus only, no information); a new `serial` asks again. */
  readonly pickRequest?: { readonly id: string; readonly serial: number; readonly keepSky?: boolean } | null;
  readonly children: ReactNode;
}

/** What the information panel is about: the selected object, or an event, window or place by id; null: closed. */
type InfoState =
  | { readonly kind: "object" }
  | { readonly kind: "event"; readonly id: string }
  | { readonly kind: "window"; readonly id: string }
  | { readonly kind: "feature"; readonly id: string }
  | null;

/** The serial of a request that is asked again by sending a new one; absent request: undefined. */
/** Whether the selection has been lost and a fallback must take its place: the object is gone or not available now, unless the host cleared the selection on purpose. */
function selectionLost(
  selected: ExperienceObject | undefined,
  timeUtcMs: number,
  clearedByHost: boolean,
  isFigure: boolean,
): boolean {
  // A selected sky figure is never lost: it has no availability and no view hides it.
  return !clearedByHost && !isFigure && (selected === undefined || !isObjectAvailable(selected, timeUtcMs));
}

/** What a camera preset's object asks of the camera at `timeUtcMs`: "hold" when its shown time has ended or not begun (keep the pose), "overview" when it is gone or unavailable, else undefined. */
function cameraTargetLoss(target: ExperienceObject | undefined, timeUtcMs: number): "hold" | "overview" | undefined {
  if (target !== undefined && !shownAt(target, timeUtcMs)) return "hold";
  return target === undefined || !isObjectAvailable(target, timeUtcMs) ? "overview" : undefined;
}

function serialOf(request: { readonly serial: number } | null | undefined): number | undefined {
  return request?.serial;
}

/** Tells a switch of view from any other change of the experience: `takeSwitchRule` gives the new view's camera rule once after the view's id changed, else undefined. */
function useViewSwitch(viewCamera: Props["viewCamera"]) {
  const viewId = viewCamera?.id;
  const last = useRef(viewId);
  const takeSwitchRule = () => {
    const switched = viewId !== last.current;
    last.current = viewId;
    return switched ? viewCamera?.rule : undefined;
  };
  return { viewId, takeSwitchRule };
}

function panelsOf(storySet: ExperienceConfig["storyPanels"]) {
  return storySet?.panels ?? [];
}

/** Back and Next for the open panel when it is a step: each is absent where there is no neighbour. */
function stepNavOf(
  panel: StoryPanel | StoryStep | null,
  steps: readonly StoryStep[],
  open: (id: string) => void,
): StepNav | undefined {
  if (panel === null || !("step" in panel)) return undefined;
  const to = (by: -1 | 1) => {
    const neighbour = neighbourStep(steps, panel, by);
    return neighbour === undefined ? undefined : () => open(neighbour.id);
  };
  return { number: panel.step, count: steps.length, onBack: to(-1), onNext: to(1) };
}

/** A request to open a panel (a marker press or the host's `setPanel`; id "" closes the open one), told with who made it. */
function applyPanelRequest(
  story: Pick<ReturnType<typeof useStoryPanels>, "open" | "close">,
  request: { readonly id: string; readonly host?: boolean } | null | undefined,
): void {
  if (request === null || request === undefined) return;
  const by = request.host === true ? "host" : "visitor";
  if (request.id === "") story.close(by);
  else story.open(request.id, by);
}

function stepsOf(storySet: ExperienceConfig["storyPanels"]) {
  return storySet?.steps ?? [];
}

function objectLabelOr(experience: ExperienceConfig, objectId: string, fallback: string): string {
  return (
    experience.objects.find((object) => object.id === objectId)?.label ??
    skyFigureById(experience, objectId)?.label ??
    fallback
  );
}

/** The information panel's content and, for an object, its live measurements. */
function infoContent(
  experience: ExperienceConfig,
  info: InfoState,
  selectedObjectId: string,
  timeUtcMs: number,
  metricsFor: Props["metricsFor"],
  timeLook: TimeLook | undefined,
) {
  const view =
    info === null
      ? null
      : infoView(
          experience,
          info.kind === "object" ? { kind: "object", id: selectedObjectId } : info,
          timeUtcMs,
          timeLook,
        );
  const metrics =
    view?.target.kind === "object" &&
    metricsFor !== undefined &&
    skyFigureById(experience, view.target.id) === undefined
      ? metricsFor(view.target.id, timeUtcMs)
      : [];
  return { view, metrics };
}

/** The moon families load on demand: only an experience with `moonFamilies` draws them (I-089). */
const MoonFamilyPanel = lazy(() => import("./MoonFamilyPanel").then((module) => ({ default: module.MoonFamilyPanel })));

/** Canvas-first layout shared by astronomy experiences. Scene and diagnostics stay app-owned. */
export function AstraeusShell({
  experience,
  snapshot,
  developerMode,
  onDeveloperModeChange,
  onTogglePlayback,
  onRateChange,
  paceAuto,
  onSeek,
  onCameraRequest,
  onTurnToFigure,
  onCameraHold,
  onTimeShown,
  hostCameraSet,
  cameraTarget,
  cameraSlid,
  onRecentre,
  storySeekNote,
  selection,
  scaleId,
  onScaleChange,
  scaleChoices,
  about,
  shelfParts,
  shelfRuntime,
  shelfRequest,
  onOpenShelfChange,
  switcher,
  displaySwitches,
  viewChoice,
  viewCamera,
  metricsFor,
  developerTools,
  openCardOnTap,
  hiddenBarItems,
  storyPanelSettings,
  timelineGlow,
  phoneLayout = DEFAULT_PHONE_LAYOUT,
  labelStyle,
  interfaceLook,
  timeLook,
  highlightedFamily = null,
  onHighlightFamily,
  onSetPlaying,
  panelRequest,
  onOpenPanelChange,
  featureRequest,
  onOpenFeatureChange,
  pickRequest,
  children,
}: Props) {
  const infoPanelId = `${useId()}-info-panel`;
  const aboutPanelId = `${useId()}-about-panel`;
  const moonsSheetId = `${useId()}-moons-panel`;
  const developerDrawerId = `${useId()}-developer-tools`;
  const controlsDrawerId = `${useId()}-controls-drawer`;
  const { id: selectedObjectId, ask: selectionAsk } = useSyncExternalStore(
    selection.subscribe,
    selection.snapshot,
    selection.snapshot,
  );
  const root = useRef<HTMLElement | null>(null);
  /** The viewer's own screen (areas/screen.ts): its layout follows this viewer's size, not the window's. */
  const screen = useScreen(root);
  const phone = screen.layout === "phone";
  const [activePresetId, setActivePresetId] = useState<string | null>(experience.startCameraPresetId ?? null);
  /** What the card is about; whether it is open is the panel rule's (`panels.state.left`). The object card follows the selected object; an event card names its event. */
  const [info, setInfo] = useState<InfoState>(null);

  const storySet = experience.storyPanels;
  const storyPanels = panelsOf(storySet);
  const storySteps = stepsOf(storySet);
  const story = useStoryPanels(
    storyPanels,
    storySteps,
    storyPanelSettings ?? ownStorySettings(storySet),
    snapshot,
    onSetPlaying,
  );
  if (storySeekNote !== undefined) storySeekNote.current = story.noteSeek;
  useEffect(
    () => () => {
      if (storySeekNote !== undefined) storySeekNote.current = null;
    },
    [storySeekNote],
  );
  const openPanelId = story.openPanel?.id ?? null;
  // Every panel's open and close goes through the one rule (panels/panelRule.ts); the story panel's timing and the host's developer mode stay where they are and are mirrored in.
  const panels = usePanels(phone ? "phone" : "wide", root, (occupant) => {
    if (occupant === "story") story.close();
  });
  useMirroredPanels(panels, openPanelId !== null, developerMode, onDeveloperModeChange);
  const infoOpen = panels.state.left === "card";
  const shownInfo: InfoState = infoOpen ? info : null;
  const showInfo = (next: NonNullable<InfoState>) => {
    setInfo(next);
    panels.open("card");
  };
  const storyCause = story.cause;
  // Only a change of the open panel is reported; the cause read then is the one that change came with.
  const lastCause = useRef(storyCause);
  lastCause.current = storyCause;
  useEffect(() => {
    onOpenPanelChange?.(openPanelId, lastCause.current);
  }, [onOpenPanelChange, openPanelId]);
  const closePanel = () => story.close();
  const stepNav = stepNavOf(story.openPanel, storySteps, story.open);
  const requestedSerial = serialOf(panelRequest);
  useEffect(() => {
    applyPanelRequest(story, panelRequest);
    // Only a new request opens a panel; the open function is stable.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only a new request serial opens a panel; the open function is stable
  }, [requestedSerial]);
  const requestedFeatureSerial = serialOf(featureRequest);
  useEffect(() => {
    if (featureRequest !== null && featureRequest !== undefined) showInfo({ kind: "feature", id: featureRequest.key });
    // Only a new request opens a place.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only a new request serial opens a place
  }, [requestedFeatureSerial]);
  const openFeatureKey = shownInfo?.kind === "feature" ? shownInfo.id : null;
  useEffect(() => {
    onOpenFeatureChange?.(openFeatureKey);
  }, [onOpenFeatureChange, openFeatureKey]);
  /** Every time change a person makes goes through here, so a seek is never mistaken for playback crossing a panel. */
  const seek = (timeUtcMs: number) => {
    story.noteSeek(timeUtcMs);
    onSeek(timeUtcMs);
  };
  const openPanelFromTimeline = (panel: { readonly id: string; readonly timeUtcMs: number }) => {
    seek(panel.timeUtcMs);
    story.open(panel.id);
  };

  /** A host `setSelected` or a story panel's select, taken from the store: the card follows as for a visitor's menu choice (it opens, the camera is left alone); a clear closes it. A quiet ask (a story panel's) follows the visitor-tap rule: on a phone it selects without opening the card, which would cover the panel's Back and Next. */
  const applyAskedCard = (asked: SelectionAsk | undefined, id: string) => {
    if (asked === undefined) return;
    if (id === "") {
      if (shownInfo?.kind === "object") panels.close("card");
    } else if (!asked.quiet || pickOpensInfo(phone)) showInfo({ kind: "object" });
  };
  // A view switch is told from other changes of the experience by the view's id changing.
  const { viewId, takeSwitchRule } = useViewSwitch(viewCamera);
  useEffect(() => {
    const switchRule = takeSwitchRule();
    const selected = experience.objects.find((object) => object.id === selectedObjectId);
    if (
      selectionLost(
        selected,
        snapshot.timeUtcMs,
        selection.hostCleared() && selectedObjectId === "",
        skyFigureById(experience, selectedObjectId) !== undefined,
      )
    ) {
      const fallbackId = firstAvailableObject(experience, snapshot.timeUtcMs)?.id ?? "";
      selection.choose(fallbackId, "move");
      // The card of an object the view took away closes with it.
      if (switchRule !== undefined && selected === undefined) panels.viewSwitch(shownInfo?.kind === "object", false);
    }

    onTimeShown?.(snapshot.timeUtcMs);
    const active = experience.cameraPresets.find((preset) => preset.id === activePresetId);
    const activeRequest = active?.request;
    if (switchRule?.rule === "start" && switchRule.framing?.always === true) {
      applyViewRule(switchRule); // opted in: the view's framing applies on every switch to it
    } else if (activeRequest !== undefined && activeRequest.kind !== "overview") {
      const target = experience.objects.find((object) => object.id === requestObjectId(activeRequest));
      if (switchRule !== undefined && target === undefined) {
        applyViewRule(switchRule);
      } else {
        loseCameraTarget(cameraTargetLoss(target, snapshot.timeUtcMs));
      }
    }
    applyAskedCard(selection.takeAsk(), selectedObjectId); // last, so a host `setSelected` is the last word over the fallback and the view rule above
    // eslint-disable-next-line react-hooks/exhaustive-deps -- re-runs only on these keys; panels and the info panel state are read as they are then, adding them would re-run the selection fallback on every panel change
  }, [
    activePresetId,
    experience,
    onCameraRequest,
    selection,
    selectedObjectId,
    selectionAsk,
    snapshot.timeUtcMs,
    viewId,
  ]);

  /** The camera's object is gone or not shown: "hold" keeps the pose and stops following (its shown time ended or has not begun, no jump); "overview" frames the overview. */
  const loseCameraTarget = (loss: "hold" | "overview" | undefined) => {
    if (loss === "hold") {
      setActivePresetId(null);
      onCameraHold?.();
    } else if (loss === "overview") {
      const overview = findCameraPreset(experience, "overview");
      if (overview !== undefined) {
        setActivePresetId(overview.id);
        onCameraRequest(overview.request);
      }
    }
  };

  /** The view's camera rule for a followed or focused object the new view does not show: `stay` keeps the pose and stops following; otherwise the rule's framing is requested. */
  const applyViewRule = (rule: ViewCameraRule) => {
    const asked = presetForViewRule(rule, experience);
    const target =
      asked === undefined || asked.request.kind === "overview"
        ? undefined
        : availableObjectById(experience, requestObjectId(asked.request) ?? "", snapshot.timeUtcMs);
    // A framing whose object is not available now falls back to the overview, like any other lost target.
    const preset =
      asked !== undefined && asked.request.kind !== "overview" && target === undefined
        ? findCameraPreset(experience, "overview")
        : asked;
    if (target !== undefined) {
      selection.choose(target.id, "move"); // only the move-driven effect applies a view rule
    }
    setActivePresetId(preset?.id ?? null);
    if (hostCameraSet?.() === true) return; // a host camera call made since the switch answers it and wins over the rule
    if (preset !== undefined) onCameraRequest(preset.request);
    else onCameraHold?.();
  };

  /** A moon chosen in the moon panel: flies to it (the same focus as the object picker) and opens its information. */
  const chooseMoon = (id: string) => {
    const object = availableObjectById(experience, id, snapshot.timeUtcMs);
    if (object === undefined) return;
    activatePreset(focusPresetFor(experience, object));
    showInfo({ kind: "object" });
  };

  /** An object tapped or clicked in the scene: the picker's focus; on a wide screen it also opens the card, on a phone it does not (T-138). A tapped body-set member that is no listed object just flies there. */
  const pickObject = (id: string, keepSky = false) => {
    const object = availableObjectById(experience, id, snapshot.timeUtcMs);
    if (skyFigureById(experience, id) !== undefined) {
      selectFigure(id, pickOpensInfo(phone, openCardOnTap));
    } else if (object !== undefined && keepSky) {
      // A tap from a look-out camera: select it and stay in the sky (owner, 2026-11-15); the menu's Focus and Follow still fly there.
      selection.choose(object.id, "visitor");
      if (pickOpensInfo(phone, openCardOnTap)) showInfo({ kind: "object" });
    } else if (object !== undefined && cameraTarget?.() === object.id) {
      // The camera already frames this body (a host's `setCamera` at its own distance, or a follow): select only, never re-frame it closer. A slid view eases back to it.
      selection.choose(object.id, "visitor");
      if (cameraSlid?.() === true) onCameraRequest({ kind: "follow", target: object.id });
      if (pickOpensInfo(phone, openCardOnTap)) showInfo({ kind: "object" });
    } else if (object !== undefined) {
      activatePreset(focusPresetFor(experience, object));
      if (pickOpensInfo(phone, openCardOnTap)) showInfo({ kind: "object" });
    } else if (!experience.objects.some((candidate) => candidate.id === id)) {
      if (cameraTarget?.() !== id) onCameraRequest({ kind: "focus", target: id });
      else if (cameraSlid?.() === true) onCameraRequest({ kind: "follow", target: id });
    }
  };
  const requestedPickSerial = serialOf(pickRequest);
  useEffect(() => {
    if (pickRequest !== null && pickRequest !== undefined) pickObject(pickRequest.id, pickRequest.keepSky === true);
    // Only a new request flies; the handler reads the current time and experience.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only a new pick request serial flies; the handler reads the current time and experience
  }, [requestedPickSerial]);

  /** A sky figure chosen in the object menu or tapped in the scene: it becomes the selection (the one selection path) and its card opens when `open`; the camera is left alone. */
  const selectFigure = (id: string, open: boolean) => {
    selection.choose(id, "visitor");
    if (open) showInfo({ kind: "object" });
  };

  const selectObject = (id: string) => {
    if (skyFigureById(experience, id) !== undefined) {
      selectFigure(id, true);
      return;
    }
    const object = availableObjectById(experience, id, snapshot.timeUtcMs);
    if (object === undefined) return;
    selection.choose(id, "visitor");
    showInfo({ kind: "object" });
    const active = experience.cameraPresets.find((preset) => preset.id === activePresetId);
    if (active?.request.kind === "focus" || active?.request.kind === "follow") {
      const next =
        findCameraPreset(experience, active.request.kind, id) ??
        (active.request.kind === "follow" ? findCameraPreset(experience, "focus", id) : undefined);
      if (next !== undefined) {
        setActivePresetId(next.id);
        onCameraRequest(next.request);
      } else {
        const overview = findCameraPreset(experience, "overview");
        setActivePresetId(overview?.id ?? null);
        if (overview !== undefined) onCameraRequest(overview.request);
      }
    }
  };

  const activatePreset = (preset: ExperienceCameraPreset, atUtcMs: number = snapshot.timeUtcMs) => {
    const objectId = requestObjectId(preset.request);
    if (objectId !== undefined) {
      const target = availableObjectById(experience, objectId, atUtcMs);
      if (target === undefined) return;
      selection.choose(target.id, "visitor");
    }
    setActivePresetId(preset.id);
    onCameraRequest(preset.request);
  };

  const seekToEvent = (event: TimelineEvent) => {
    seek(event.timeUtcMs);
    // The event's own object, framed as the picker's Focus does (and `camera.focus` opens): the event, never a default body, names it.
    const object =
      event.object === undefined ? undefined : availableObjectById(experience, event.object, event.timeUtcMs);
    if (object !== undefined) activatePreset(focusPresetFor(experience, object), event.timeUtcMs);
    // A sky figure is selected (its card stays as it is) and turned toward only while the camera looks out.
    else if (event.object !== undefined && skyFigureById(experience, event.object) !== undefined) {
      selectFigure(event.object, false);
      onTurnToFigure?.(event.object);
    }
    if (shownInfo?.kind === "event") setInfo({ kind: "event", id: event.id });
  };

  const seekToWindow = (window: TimelineWindow, timeUtcMs: number) => {
    seek(timeUtcMs);
    if (shownInfo?.kind === "window") setInfo({ kind: "window", id: window.id });
  };

  const { view, metrics } = infoContent(
    experience,
    shownInfo,
    selectedObjectId,
    snapshot.timeUtcMs,
    metricsFor,
    timeLook,
  );

  const { aboutOpen, titleAction } = useTitlePlace({
    about,
    panels,
    aboutPanelId,
    infoPanelId,
    info: shownInfo,
    cardDrawn: view !== null,
    showObjectCard: () => showInfo({ kind: "object" }),
  });
  // A shelf button that turns the camera tells the panel rule first (a phone's sheet closes so the move is seen); the rule decides, the part only asks.
  const { cameraTurned } = panels;
  const panelRuntime = useMemo(
    () =>
      shelfRuntime?.moveCamera === undefined
        ? shelfRuntime
        : {
            ...shelfRuntime,
            moveCamera: (request: Parameters<NonNullable<ShelfRuntime["moveCamera"]>>[0]) => {
              cameraTurned();
              shelfRuntime.moveCamera?.(request);
            },
          },
    [shelfRuntime, cameraTurned],
  );
  const { storyButtons, shelfPanel } = useShelfPanels({
    parts: shelfParts,
    runtime: panelRuntime,
    panels,
    request: shelfRequest,
    onOpenChange: onOpenShelfChange,
  });
  const { tileArea, tileSheet } = useShelfTile({ parts: shelfParts, runtime: panelRuntime, panels, phone });
  const moonsOpen = panels.state.left === "moons";
  const toggleMoons = () => panels.toggle("moons");

  const moonPanel =
    experience.moonFamilies === undefined ? null : (
      <PanelLoadBoundary message="The moon list could not load. Reload the page to try again.">
        <Suspense fallback={null}>
          <MoonFamilyPanel
            list={experience.moonFamilies}
            highlightedFamily={highlightedFamily}
            onHighlight={(id) => onHighlightFamily?.(id)}
            onSelectMoon={chooseMoon}
          />
        </Suspense>
      </PanelLoadBoundary>
    );

  const moonsToggle =
    moonPanel === null ? null : (
      <MoonsToggle
        key="moons"
        planetLabel={experience.moonFamilies?.planetLabel}
        open={moonsOpen}
        sheetId={moonsSheetId}
        onToggle={toggleMoons}
      />
    );
  // The bar's one item list (bar/): the title place (the About title, or on a phone the selected object's name), the switches, the engine controls and the cog.
  const entries = barEntries({
    experience,
    timeUtcMs: snapshot.timeUtcMs,
    selectedObjectId,
    activePresetId,
    onSelectObject: selectObject,
    onCameraPreset: activatePreset,
    infoOpen: shownInfo?.kind === "object",
    onToggleInfo: () => (shownInfo?.kind === "object" ? panels.close("card") : showInfo({ kind: "object" })),
    infoPanelId,
    hidden: hiddenBarItems,
    phone,
    selectedLabel: objectLabelOr(experience, selectedObjectId, "Controls"),
    about,
    titleAction,
    scaleId,
    onScaleChange,
    scaleChoices,
    switcher,
    displaySwitches,
    viewChoice,
    storyButtons,
    moonsToggle,
    moonsLabel: experience.moonFamilies?.planetLabel,
    developerPresent: developerTools !== undefined,
    developerDrawerId,
    developerMode,
    onDeveloperModeChange,
  });
  const fitting = useBarFit(entries, phone);
  const popupPlace = {
    openId: panels.state.popup,
    toggle: (id: string) => panels.togglePopup(id),
    close: (id?: string) => panels.closePopup(id),
  };
  const timelineLayer = timelineLayerFor(panels.state);

  return (
    <main
      className="astraeus-shell"
      ref={root}
      {...screenAttributes(screen)}
      data-timeline-hidden={experience.hideTimeline === true}
      style={{
        ...phoneLayoutStyle(phoneLayout),
        ...interfaceLookVars(interfaceLook, screen.motion === "reduced"),
        ...labelStyleVars(labelStyle),
      }}
    >
      <div className="shell-canvas">{children}</div>
      <PopupPlaceContext.Provider value={popupPlace}>
        <div className="astraeus-areas">
          <Area name="bar">
            <Bar
              entries={entries}
              fit={fitting.fit}
              rowRef={fitting.rowRef}
              ghostsRef={fitting.ghostsRef}
              phone={phone}
              menuOpen={panels.state.menu}
              drawerId={controlsDrawerId}
              onOpenChange={(open) => panels.set("menu", open)}
              swipeThresholdPx={phoneLayout.swipeThresholdPx}
            />
          </Area>
          <MenuArea
            entries={entries}
            fit={fitting.fit}
            id={controlsDrawerId}
            open={panels.state.menu}
            phone={phone}
            onOpenChange={(open) => panels.set("menu", open)}
            onItemChosen={() => panels.chooseInDrawer("menu")}
            swipeThresholdPx={phoneLayout.swipeThresholdPx}
          />
          <RecentreArea viewer={root} onRecentre={onRecentre} />
          {tileArea}
          <LeftArea
            tileSheet={tileSheet}
            shelfPanel={shelfPanel}
            about={about}
            aboutOpen={aboutOpen}
            aboutPanelId={aboutPanelId}
            onAboutClose={() => panels.close("about")}
            moonPanel={moonPanel}
            moonsSheetId={moonsSheetId}
            moonsOpen={moonsOpen}
            view={view}
            metrics={metrics}
            onClose={() => panels.close("card")}
            infoPanelId={infoPanelId}
          />
          <Area name="right">
            {story.openPanel !== null && (
              <StoryPanelView
                panel={story.openPanel}
                holding={story.holding}
                onClose={closePanel}
                onContinue={story.continuePlayback}
                step={stepNav}
              />
            )}
          </Area>
          <Area name="developer">
            <DeveloperDrawer developerMode={developerMode} drawerId={developerDrawerId}>
              {developerTools}
            </DeveloperDrawer>
          </Area>
          <Area name="timeline" layer={timelineLayer}>
            <ShellTimeline
              hidden={experience.hideTimeline === true}
              experience={experience}
              snapshot={snapshot}
              timeLook={timeLook}
              onTogglePlayback={onTogglePlayback}
              onRateChange={onRateChange}
              paceAuto={paceAuto}
              onSeek={seek}
              panels={storyPanels}
              openPanelId={openPanelId}
              onPanelOpen={openPanelFromTimeline}
              onEventSeek={seekToEvent}
              onEventInfo={(event) => showInfo({ kind: "event", id: event.id })}
              onWindowSeek={seekToWindow}
              onWindowInfo={(window) => showInfo({ kind: "window", id: window.id })}
              glowLook={timelineGlow}
              infoPanelId={view !== null ? infoPanelId : undefined}
              drawer={
                phone
                  ? {
                      open: panels.state.timeline,
                      onOpenChange: (open) => panels.set("timeline", open),
                      onItemChosen: () => panels.chooseInDrawer("timeline"),
                      swipeThresholdPx: phoneLayout.swipeThresholdPx,
                    }
                  : undefined
              }
            />
          </Area>
        </div>
      </PopupPlaceContext.Provider>
    </main>
  );
}
