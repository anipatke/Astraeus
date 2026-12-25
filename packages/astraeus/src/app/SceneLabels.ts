import { Vector3, type Camera } from "three";
import type { ExperienceObject } from "../shell/experience";
import { createLabelElement } from "../shell/Label";
import { projectToScreen } from "./AnchorLabels";
import type { FloatingOrigin } from "./floatingOrigin";
import { NO_HOST_LABELS, type HostLabelSet } from "./hostLabels";
import type { RenderVector } from "./renderCoordinates";
import { fittingAngles, type ScreenPoint } from "./ringAnchor";
import type { SkyLabelSpec } from "./SkyFiguresView";
import type { SkyLineSwitches } from "./skyFigures";

interface ProjectedEntry {
  readonly object: ExperienceObject;
  /** Absent until the label may show, for a name that starts off (`showLabel: false`): thousands of selectable points then cost no elements. */
  element?: HTMLSpanElement;
  /** A colour given before the element exists (`setColor`). */
  colour?: string;
}

/** Shows or hides a label only on a change: writing `hidden` again makes the browser restyle the element, on every frame for every hidden label. */
function setHidden(element: HTMLElement | undefined, hidden: boolean): void {
  if (element !== undefined && element.hidden !== hidden) element.hidden = hidden;
}

interface Rect {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
}

/** Added to the selected object's label priority; larger than any labelPriority, so it is never the label hidden by an overlap. */
export const SELECTED_PRIORITY = 1_000;

/** Screen gap (px) a label keeps from a higher-priority label it is not hiding behind. */
export const LABEL_PADDING_PX = 6;

/**
 * Hysteresis (I-121): a label the last layout hid by overlap needs this much more clearance (px, on top of LABEL_PADDING_PX) before it shows again,
 * while a label already shown keeps its place at the plain padding. So a pair crossing at fast playback swaps winner once per crossing, not every frame.
 * One rule for every label; the selected label is placed first and never loses a collision (I-108).
 */
export const LABEL_REAPPEAR_MARGIN_PX = 14;

/** Sky labels rank below every object label, so a name on the sky never hides a body's (figures above outlines). */
export const SKY_LABEL_PRIORITY = { figure: -10, boundary: -20 } as const;

/** Where the sky labels stand this frame: which kinds show, and the distance (render units) from the camera they are projected at. */
export interface SkyLabelFrame {
  readonly on: Readonly<SkyLineSwitches>;
  readonly distance: number;
  /** The look's colour for a sky label that has no colour of its own. */
  readonly labelColor: string;
  /** The look's colour for the selected sky figure's name. */
  readonly selectedColor?: string;
  /** How much of a sky label shows, 0 (not drawn) to 1; absent: all show. */
  readonly opacity?: (id: string) => number;
}

/** How much of a sky label shows, 0 to 1 (1 for an object label and where the frame names no rule). */
const skyOpacity = (spec: SkyLabelSpec | undefined, sky: SkyLabelFrame | undefined): number =>
  spec === undefined ? 1 : (sky?.opacity?.(spec.id) ?? 1);

/** App adapter that places configured labels; the label presentation itself stays generic. */
export class SceneLabelLayer {
  readonly #root = document.createElement("div");
  readonly #entries: readonly ProjectedEntry[];
  readonly #byId: ReadonlyMap<string, ProjectedEntry>;
  readonly #local = new Vector3();
  readonly #direction = new Vector3();
  readonly #shown = new Map<string, Rect>();
  /** Per object id, whether the latest layout showed it; absent when it was not a candidate (unplaced, out of reach or switched off). */
  readonly #lastShown = new Map<string, boolean>();
  readonly #sky: ReadonlyMap<string, SkyLabelSpec>;
  /** For a host label that selects one group: that group's id, whose selection lifts the label as its own does. */
  readonly #selectedFor: ReadonlyMap<string, string>;
  /** The colour last set on each sky label (by id), so a change of look or selection repaints only what changed. */
  readonly #skyColours = new Map<string, string>();
  /** Each label's border-box size (padding and border in, as laid out), from a ResizeObserver or one measure; a size change re-measures only that label. */
  readonly #sizes = new Map<HTMLElement, { readonly width: number; readonly height: number }>();
  readonly #observer: ResizeObserver | undefined;

  constructor(
    host: HTMLElement,
    objects: readonly ExperienceObject[],
    skyLabels: readonly SkyLabelSpec[] = [],
    hostLabels: HostLabelSet = NO_HOST_LABELS,
  ) {
    this.#root.className = "scene-labels";
    this.#selectedFor = hostLabels.selectedFor;
    // A sky label is an object-like entry (its id, text and colour) with a priority below every object's and a place at infinity; it joins the one layout below, so it collides and keeps its place by the same rule.
    // A host label is the same kind of entry (its id, text, colour and priority) with its place from the host; a group one covers draws no name of its own.
    const asObjects: readonly ExperienceObject[] = [
      ...objects.filter((object) => !hostLabels.covered.has(object.id) && !hostLabels.ids.has(object.id)),
      ...hostLabels.objects,
      ...skyLabels.map((spec): ExperienceObject => ({
        id: spec.id,
        label: spec.label,
        ...(spec.color === undefined ? {} : { color: spec.color }),
        labelPriority: SKY_LABEL_PRIORITY[spec.kind],
      })),
    ];
    this.#observer = globalThis.ResizeObserver
      ? new ResizeObserver((changes) => {
          for (const c of changes) {
            // The border box, as the -50%/-100% translate and the page use it; contentRect leaves out padding and border (only where borderBoxSize is missing).
            const b = c.borderBoxSize?.[0];
            const size = b ? { width: b.inlineSize, height: b.blockSize } : c.contentRect;
            if (size.width) this.#sizes.set(c.target as HTMLElement, size); // a hidden label reports 0: keep its size
          }
        })
      : undefined;
    this.#sky = new Map(skyLabels.map((spec) => [spec.id, spec]));
    this.#entries = asObjects.map((object) => {
      const entry: ProjectedEntry = { object };
      if (object.showLabel !== false) this.#elementOf(entry);
      return entry;
    });
    this.#byId = new Map(this.#entries.map((entry) => [entry.object.id, entry]));
    host.appendChild(this.#root);
  }

  /** The label's element, made on first use. */
  #elementOf(entry: ProjectedEntry): HTMLSpanElement {
    if (entry.element !== undefined) return entry.element;
    const { object } = entry;
    const element = createLabelElement(object.label, entry.colour ?? object.color, "scene-object-label");
    element.dataset.labelId = object.id;
    // A figure's own font and size go on its label through the same variables the viewer root sets for every label.
    const own = this.#sky.get(object.id);
    if (own?.font !== undefined) element.style.setProperty("--label-font", own.font);
    if (own?.sizePx !== undefined) element.style.setProperty("--label-size", `${own.sizePx}px`);
    element.hidden = true; // not shown until the first layout places it (I-108: unplaced labels all showed for a moment, so a reader could see a label the settled layout then hides)
    this.#root.appendChild(element);
    this.#observer?.observe(element, { box: "border-box" });
    return (entry.element = element);
  }

  /** Gives the object label `id` the colour `colour` (a group's live colour, `setGroupLook`); an id with no object label, or the colour it already has, changes nothing. */
  setColor(id: string, colour: string): void {
    const entry = this.#byId.get(id);
    if (entry === undefined || this.#sky.has(id)) return;
    entry.colour = colour;
    if (entry.element?.style.getPropertyValue("--label-color") !== colour)
      entry.element?.style.setProperty("--label-color", colour);
  }

  /** The page rectangles of the labels shown after the latest update, by object id: the targets a tap on a name can hit. */
  get shownRects(): ReadonlyMap<string, Rect> {
    return this.#shown;
  }

  /** Brightens the name of the hovered object by `gain` (1 leaves it alone); null clears it. */
  setHover(id: string | null, gain: number): void {
    for (const { element, object } of this.#entries) {
      const filter = object.id === id && gain !== 1 ? `brightness(${gain})` : "";
      if (element !== undefined && element.style.filter !== filter) element.style.filter = filter;
    }
  }

  update(
    positionFor: (objectId: string) => RenderVector | null,
    camera: Camera,
    widthPx: number,
    heightPx: number,
    origin: FloatingOrigin,
    selectedObjectId: string,
    hiddenIds?: ReadonlySet<string>,
    sky?: SkyLabelFrame,
    page: { readonly left: number; readonly top: number } = { left: 0, top: 0 },
    ringFor?: (objectId: string) => ((angle: number) => RenderVector) | null,
  ): void {
    camera.updateMatrixWorld(true);
    if (sky !== undefined) {
      // A sky label takes its figure's own colour, else the look's; the selected figure's name takes the look's selected colour.
      for (const entry of this.#entries) {
        const spec = this.#sky.get(entry.object.id);
        if (spec === undefined) continue;
        const colour =
          entry.object.id === selectedObjectId ? (sky.selectedColor ?? sky.labelColor) : (spec.color ?? sky.labelColor);
        if (this.#skyColours.get(spec.id) !== colour) {
          this.#skyColours.set(spec.id, colour);
          this.#elementOf(entry).style.setProperty("--label-color", colour);
        }
      }
    }
    this.#shown.clear();
    const previous = new Map(this.#lastShown);
    this.#lastShown.clear();
    const candidates = this.#entries
      .flatMap((entry) => {
        if (hiddenIds?.has(entry.object.id) === true) {
          setHidden(entry.element, true);
          return [];
        }
        const spec = this.#sky.get(entry.object.id);
        const absolute = spec === undefined ? positionFor(entry.object.id) : null;
        const opacity = skyOpacity(spec, sky);
        const skyShown =
          spec !== undefined &&
          sky !== undefined &&
          opacity > 0 &&
          sky.on[spec.kind === "figure" ? "figures" : "boundaries"];
        if (spec === undefined ? absolute === null : !skyShown) {
          setHidden(entry.element, true);
          return [];
        }
        const element = this.#elementOf(entry);
        if (spec !== undefined) element.style.opacity = String(opacity);
        // A sky label is projected from the camera's own place, at a fixed distance along its direction: it never moves with the scene, only with the camera's turn.
        if (spec !== undefined)
          this.#local.copy(camera.position).addScaledVector(this.#direction.fromArray(spec.direction), sky!.distance);
        else this.#local.fromArray(origin.toLocal(absolute!));
        const own = projectToScreen(this.#local, camera, widthPx, heightPx);
        const ring = ringFor?.(entry.object.id);
        const place = ring ? this.#onRing(element, ring, own, camera, origin, widthPx, heightPx) : { first: own };
        const screen = place.first;
        const distance = this.#local.distanceTo(camera.position);
        const maxDistance = entry.object.labelMaxDistance ?? Number.POSITIVE_INFINITY;
        if (screen === null || distance > maxDistance) {
          setHidden(element, true);
          return [];
        }
        // The selected (and so followed) object's label wins every collision: the bonus outranks any labelPriority (I-108).
        const selected =
          entry.object.id === selectedObjectId || this.#selectedFor.get(entry.object.id) === selectedObjectId;
        const selectedPriority = selected ? SELECTED_PRIORITY : 0;
        return [
          {
            object: entry.object,
            element,
            screen,
            bounded: !!ring,
            // A ring label's further ring points, tried in order when every place beside `screen` is taken (I-230).
            more: place.more,
            priority: (entry.object.labelPriority ?? 0) + selectedPriority,
          },
        ];
      })
      .sort((a, b) => b.priority - a.priority || a.object.id.localeCompare(b.object.id));

    const occupied: Rect[] = [];
    for (const candidate of candidates) {
      let placed: Rect | null = null;
      let at = "";
      const padding = LABEL_PADDING_PX + (previous.get(candidate.object.id) === false ? LABEL_REAPPEAR_MARGIN_PX : 0);
      const size = this.#sizeOf(candidate.element);
      // A label tries the places beside its point; a ring label whose point is taken then tries its ring's other fitting points, nearest the view's centre first,
      // with the same padding (the reappear margin included), so it hides only when no ring point that fits the view is clear (I-230).
      const points = function* (): Generator<ScreenPoint> {
        yield candidate.screen;
        if (candidate.more !== undefined) yield* candidate.more();
      };
      search: for (const point of points())
        for (const [dx, dy] of PLACEMENTS) {
          const x = point.x + dx;
          const y = point.y + dy;
          const back = dx < 0;
          const rect = placedRect(x, y, back, size);
          // A label on a ring keeps its whole box in the view (the view's own coordinates, before the page offset).
          if (candidate.bounded && !insideView(rect, widthPx, heightPx)) continue;
          rect.left += page.left;
          rect.right += page.left;
          rect.top += page.top;
          rect.bottom += page.top;
          if (occupied.every((other) => !overlapsWithPadding(rect, other, padding))) {
            placed = rect;
            at = `translate(${x}px, ${y}px) translate(${back ? "-100%" : "0"}, -50%)`;
            break search;
          }
        }
      this.#lastShown.set(candidate.object.id, placed !== null);
      setHidden(candidate.element, placed === null);
      if (placed !== null) {
        candidate.element.style.transform = at;
        occupied.push(placed);
        this.#shown.set(candidate.object.id, placed);
      }
    }
  }

  /**
   * A label on a ring keeps its own point while its box fits the view; else it slides to the on-screen ring point nearest the view's centre (left in `#local` for the distance test), or hides (`first` null) when no ring point fits the view.
   * `more` gives the ring's other fitting points, nearest the centre first, for the layout to try when `first` is taken by a label placed before it; it projects only when called.
   */
  #onRing(
    element: HTMLElement,
    ring: (angle: number) => RenderVector,
    own: { x: number; y: number } | null,
    camera: Camera,
    origin: FloatingOrigin,
    widthPx: number,
    heightPx: number,
  ): { readonly first: ScreenPoint | null; readonly more?: () => readonly ScreenPoint[] } {
    const screenAt = (angle: number): ScreenPoint | null =>
      projectToScreen(this.#local.fromArray(origin.toLocal(ring(angle))), camera, widthPx, heightPx);
    const fitting = (): readonly number[] =>
      fittingAngles(screenAt, (at) => this.#fits(element, at, widthPx, heightPx), { x: widthPx / 2, y: heightPx / 2 });
    const pointsAt = (angles: readonly number[]): readonly ScreenPoint[] =>
      angles.flatMap((angle) => screenAt(angle) ?? []);
    if (own !== null && this.#fits(element, own, widthPx, heightPx))
      return { first: own, more: () => pointsAt(fitting()) };
    const angles = fitting();
    if (angles.length === 0) return { first: null };
    const rest = angles.slice(1);
    const first = screenAt(angles[0]!)!;
    return { first, more: () => pointsAt(rest) };
  }

  /** The label's border-box size: observed, else measured once, shown for the measure (a hidden label has no size; the layout then shows or hides it). */
  #sizeOf(element: HTMLElement): { readonly width: number; readonly height: number } {
    let size = this.#sizes.get(element);
    if (size === undefined) {
      setHidden(element, false);
      this.#sizes.set(element, (size = element.getBoundingClientRect()));
    }
    return size;
  }

  /** Whether the label, set beside `at` (right of it, else left of it, as the layout does), lies inside the view. */
  #fits(element: HTMLElement, at: { x: number; y: number }, widthPx: number, heightPx: number): boolean {
    const size = this.#sizeOf(element);
    return PLACEMENTS.some(([dx, dy]) => insideView(placedRect(at.x + dx, at.y + dy, dx < 0, size), widthPx, heightPx));
  }

  dispose(): void {
    this.#observer?.disconnect();
    this.#root.remove();
  }
}

/** Where a label sits beside its point, in order tried: right of it, left of it, above it (px from the point). */
const PLACEMENTS = [
  [8, 0],
  [-8, 0],
  [0, -20],
] as const;

/** The box of a label of `size` whose point is (x, y), set to the left of it when `back`. */
function placedRect(
  x: number,
  y: number,
  back: boolean,
  size: { readonly width: number; readonly height: number },
): Rect & { left: number; top: number; right: number; bottom: number } {
  const left = x - (back ? size.width : 0);
  const top = y - size.height / 2;
  return { left, top, right: left + size.width, bottom: top + size.height };
}

const insideView = (rect: Rect, widthPx: number, heightPx: number): boolean =>
  rect.left >= 0 && rect.top >= 0 && rect.right <= widthPx && rect.bottom <= heightPx;

function overlapsWithPadding(a: Rect, b: Rect, padding: number): boolean {
  return (
    a.left < b.right + padding && a.right + padding > b.left && a.top < b.bottom + padding && a.bottom + padding > b.top
  );
}
