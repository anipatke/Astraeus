import type { TimelineEvent } from "../core/events";
import type { Provenance } from "../core/provenance";
import type { TimelineWindow, WindowProvenanceSpan } from "../core/timeWindow";
import type { TimeBounds } from "../core/trajectory";
import type { BodyFeatureSet } from "./bodyFeatures";
import type { MoonFamilyList } from "./moonFamilies";
import type { StoryPanelSet } from "./storyPanels";

/** When an object is shown, in Unix milliseconds: `startUtcMs <= t < endUtcMs`; an absent end is unbounded. Presentation only (`shownDuring`); not the object's `availability`. */
export interface ShownSpan {
  readonly startUtcMs?: number;
  readonly endUtcMs?: number;
}

export interface ExperienceObject {
  readonly id: string;
  readonly label: string;
  readonly color?: string;
  /** Omit for objects that are always available. */
  readonly availability?: TimeBounds;
  /** Omit to show the object at every time. Outside the span the scene draws none of it (marker, line, label) and it cannot be picked; its state is unchanged. */
  readonly shownDuring?: ShownSpan;
  /** Higher values win when projected labels would overlap. */
  readonly labelPriority?: number;
  /**
   * Whether the scene draws this object's label (default true). An object that sets it can be switched live in Developer > Display settings
   * and by `?labels=<id>:on|off`. The object stays in the Object menu and stays selectable either way.
   */
  readonly showLabel?: boolean;
  /** Hide this label when its object is farther from the camera than this render distance. */
  readonly labelMaxDistance?: number;
  /**
   * Whether the Object list offers this object (default true). An unlisted object is still drawn and still selectable: the object it is
   * `partOf` offers it as a related button, and the list shows it while it is the selected one.
   */
  readonly listed?: boolean;
  /** The id of the listed object this one belongs to (an orbit line to its body). A path object that names one is left out of the Object list; that object's top bar offers a button for it. */
  readonly partOf?: string;
  /** The ids this object stands for together (a label that selects several groups): a view that hides every one of them hides it too. */
  readonly partOfAll?: readonly string[];
  /** The id of the point set this object is a selectable point of: a view that hides the set hides it too. Unlike `partOf`, it adds no related button. */
  readonly memberOf?: string;
  /** One or two plain sentences for the info panel. */
  readonly description?: string;
  /** Where this object's data comes from. Anything reconstructed or illustrative must carry one. */
  readonly provenance?: Provenance;
  /** Provenance by time: while a span covers the clock its provenance shows in place of `provenance`. */
  readonly provenanceSpans?: readonly WindowProvenanceSpan[];
  /** Labelled values for the info panel (a moon's family, size, discovery and sources). */
  readonly facts?: readonly { readonly label: string; readonly value: string | readonly string[] }[];
  /** Published limitations, shown with the provenance. Figures come from the experience's own data. */
  readonly knownLimitations?: readonly string[];
}

export type ExperienceCameraRequest =
  | { readonly kind: "overview" }
  | { readonly kind: "focus" | "follow"; readonly target: string }
  /** Stand inside `body` looking out: `direction` is a unit vector in the J2000 equatorial frame, or an object id to turn toward. */
  | {
      readonly kind: "lookOut";
      readonly body: string;
      readonly direction: readonly [number, number, number] | string;
      readonly fovDeg?: number;
    };

/** The object a camera request frames or stands in: none for the overview. */
export function requestObjectId(request: ExperienceCameraRequest): string | undefined {
  return request.kind === "overview" ? undefined : request.kind === "lookOut" ? request.body : request.target;
}

export interface ExperienceCameraPreset {
  readonly id: string;
  readonly label: string;
  readonly request: ExperienceCameraRequest;
}

/** The labels and timeline data a reusable viewer shell needs from an experience. */
/** What the info card and object menu show for a sky figure (`Scene.addSkyFigures`); the figure's lines and name are drawn by the app, not by the shell. */
export interface SkyFigureCard {
  readonly id: string;
  readonly label: string;
  readonly description?: string;
  readonly facts?: readonly { readonly label: string; readonly value: string | readonly string[] }[];
  readonly provenance: Provenance;
  /** False leaves it out of the object menu (the menu shows it while it is selected). */
  readonly listed: boolean;
}

export interface ExperienceConfig {
  readonly objects: readonly ExperienceObject[];
  readonly cameraPresets: readonly ExperienceCameraPreset[];
  /** True: a Focus button shows only for an object with a focus preset (the scene chose its Focus choices); absent: every listed object has one. */
  readonly focusListed?: boolean;
  /** The camera preset that is already in force when the shell opens (for example a Follow preset, so the scene starts following). Absent: none, as before. */
  readonly startCameraPresetId?: string;
  readonly events: readonly TimelineEvent[];
  /** Periods with an optional rate and peak, drawn on the timeline. Omit for an experience of instants only. */
  readonly windows?: readonly TimelineWindow[];
  readonly window: TimeBounds;
  readonly rates: readonly number[];
  /** True draws no timeline bar (and no phone timeline drawer or reserved space); the clock then runs or stays frozen as the definition says. Absent: the bar is shown. */
  readonly hideTimeline?: boolean;
  /** Short story panels that open as playback reaches their time; see `resolveStoryPanels`. Omit for an experience with none. */
  readonly storyPanels?: StoryPanelSet;
  /** A planet's moons by family for the sliding moon panel; omit for an experience with none. Every moon listed must also be an object. */
  readonly moonFamilies?: MoonFamilyList;
  /** Tagged places on bodies (a body package's features): drawn as markers on the body and opened in the information panel. Omit for an experience with none. */
  readonly bodyFeatures?: readonly BodyFeatureSet[];
  /** Sky figures a visitor can select (tap or object menu): their cards and menu flags. Omit for an experience with none. Ids are distinct from every object id. */
  readonly skyFigures?: readonly SkyFigureCard[];
  /** Where the event times come from, shown with every event. */
  readonly eventProvenance?: Provenance;
  /** Provenance of single events by event id; an event listed here shows it instead of `eventProvenance`. */
  readonly eventProvenanceById?: Readonly<Record<string, Provenance>>;
}
