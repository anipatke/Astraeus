// The one contract every scale aid draws through (scale-aids note, "Drawing and cost"). Job: the part a shelf aid factory hands the scene (its checks, its labels and a lazy
// loader), the view each viewer makes from it, and what one frame tells that view; the frame stage `placeAids` (sceneFrame.ts) drives them. It must not draw: a factory's own
// folder and `shelf/aid.ts` do that, loaded by `load()` only for a scene that holds the aid.
import type { Group, PerspectiveCamera } from "three";
import type { LabelInput } from "../api/labelInput";
import type { BodyId } from "../core/body";
import type { ScalePolicy } from "../presentation/scalePolicy";
import type { FixedPointsLayer } from "./experienceDefinition";
import type { FloatingOrigin } from "./floatingOrigin";
import type { AidLookRead } from "./look";
import type { RenderVector } from "./renderCoordinates";
import type { ShelfCell } from "./shelfContract";

/** The plane an aid lies in: "galactic" (the galactic plane), "ecliptic" (the ecliptic, J2000) or "equatorial" (the celestial equator, J2000). */
export type AidPlane = "galactic" | "ecliptic" | "equatorial";

/** A scene aid as the scene plans it: checked when the scene is built, its drawing code fetched by `load()` in `prepare`. */
export interface SceneAidPart {
  readonly kind: "sceneAid";
  readonly id: string;
  /** The display switch whose boolean look shows it (`aidLook[switch].on`). */
  readonly switch: string;
  /** An object id the aid goes with: a view that hides that object hides the aid. Absent: none. */
  readonly follows?: string;
  /** The scene object ids the aid names; one the scene does not hold is `bad-part` when the scene is built. */
  readonly refs: readonly string[];
  /** The ids the aid names as fixed-point sets (`Scene.addFixedPoints`); one that is not such a set is `bad-part` when the scene is built. Absent: none. */
  readonly sets?: readonly string[];
  /** Host labels the aid places (a fixed point without `center` stands about the scene's centre); they join the one label layer and hide with the aid. Absent: none. */
  readonly labels?: readonly LabelInput[];
  /** The same labels placed once the scene holds its fixed-point set `follows` (its layer); assembly prefers it to `labels` (which gives the ids). */
  readonly labelsAt?: (set: FixedPointsLayer | undefined) => readonly LabelInput[];
  /** Fetches the drawing code once per scene; the maker gives each viewer its own view. */
  readonly load: () => Promise<() => SceneAidView>;
  /** Fetches the shared aid stage (`app/aidStage.ts`); set by `scenePart`, so the core never imports it. */
  readonly stage: () => Promise<typeof import("./aidStage")>;
}

/** What one frame tells a shown aid view. */
export interface AidFrame {
  readonly timeUtcMs: number;
  readonly origin: FloatingOrigin;
  readonly camera: PerspectiveCamera;
  readonly policy: ScalePolicy;
  /** Where a scene body stands this frame (scaled absolute). */
  readonly absoluteOf: (id: BodyId) => RenderVector;
  /** The scene's centre: the body an aid with no centre of its own stands about. */
  readonly centre: BodyId;
  /** The fixed-point set (`Scene.addFixedPoints`) of id `id`, or undefined when the scene has none. */
  readonly fixedSet: (id: string) => FixedPointsLayer | undefined;
  readonly look: AidLookRead | undefined;
  readonly widthPx: number;
  readonly heightPx: number;
  /** The render-frame up vector in force. */
  readonly up: RenderVector;
  /** A shelf block's cell for this viewer, or undefined (a tile's scene half writes it). */
  readonly cell?: (id: string) => ShelfCell | undefined;
}

/** One viewer's drawing of one aid. */
export interface SceneAidView {
  readonly group: Group;
  /** Places the drawing for this frame (called only while shown); true when the picture changed by itself, which wakes a draw. */
  frame(frame: AidFrame): boolean;
  dispose(): void;
}

/** A scene's aids as the definition carries them: empty until `prepare` loads them, then one maker per aid (each viewer makes its own) and the stage that places them each frame. */
export interface SceneAids {
  readonly makers: (() => PlacedAid)[];
  stage?: {
    readonly placeAids: typeof import("./aidStage").placeAids;
    readonly withAidLabels: typeof import("./aidStage").withAidLabels;
  };
}

/** One viewer's aid: the part, its view and whether the last frame showed it; `dispose` frees the view. */
export interface PlacedAid {
  readonly part: SceneAidPart;
  readonly view: SceneAidView;
  shown: boolean;
  dispose(): void;
}

// The descriptor maker lives with the factories' other light helpers, so the engine entry, which re-exports the factories, never reaches this file.
export { scenePart } from "../shelf/aidPart";
