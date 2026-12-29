// Points at fixed places (`Scene.addFixedPoints`): the input, its check and one copy at the call, and what the viewer draws from it.
import type { BodyId } from "../core/body";
import type { Provenance } from "../core/provenance";
import type { ExperienceObject } from "../shell/experience";
import type { FixedPointsLayer } from "../app/experienceDefinition";
import type { BodyRef } from "./bodies";
import type { BodySetMemberInput } from "./bodySetInput";
import { cardFault, idOf } from "./bodySetChecks";
import { SceneError } from "./errors";
import { frozenCopy } from "./frozenCopy";
import { isObject, isPositive, isText } from "./inputChecks";

/** One point of a set that a tap can select: its index in the set, its own id (a focus target) and a body-set member's card fields. */
export interface FixedPointInput extends Pick<
  BodySetMemberInput,
  "description" | "facts" | "knownLimitations" | "provenance"
> {
  readonly index: number;
  readonly id: string;
  readonly label: string;
  /** Puts the point's name in the label layer (default false: the name shows only on its card, and the viewer's Labels switch does not turn it on). */
  readonly showLabel?: boolean;
}

/** A set of points at fixed places, drawn as one batch (`Scene.addFixedPoints`). */
export interface FixedPointsInput {
  /** The set's id: one object menu item and a focus target framed by the set's extent. */
  readonly id: string;
  readonly label: string;
  /** The frame the positions are given in; only "EQJ" for now. */
  readonly plane: "EQJ";
  /** The body the positions are measured from, and fixed to (default: the scene's centre). */
  readonly center?: BodyRef | BodyId;
  /** x, y, z per point, in km. */
  readonly positionsKm: Float64Array | readonly number[];
  /** r, g, b per point, sRGB from 0 to 1. */
  readonly colors: Float32Array | readonly number[];
  /** Each point's size in CSS px; or give `sizeWeights`. */
  readonly sizesPx?: Float32Array | readonly number[];
  /** Each point's size, 0 to 1: looks `pointMinPx` to `pointMaxPx`. */
  readonly sizeWeights?: Float32Array | readonly number[];
  /** Draws every point this many times its size, above 0 (default 1): a layer over another set that follows the same sliders. */
  readonly sizeScale?: number;
  /** A picture (URL or data URL) each point is drawn with in place of the round dot. */
  readonly picture?: string;
  /** "additive" adds each point's light to what is behind it (default "normal"). */
  readonly blending?: "normal" | "additive";
  /** A slow per-point brightness wobble: `amountFraction` from 0 to 1 over `periodSeconds`. Off when the visitor asks for reduced motion. */
  readonly flicker?: { readonly amountFraction: number; readonly periodSeconds: number };
  /** Whether the set is an Object menu item with its own label (default true); false: it only adds to another set's look (still drawn and tappable). */
  readonly listed?: boolean;
  /** The points a tap can select. Absent: none. */
  readonly selectable?: readonly FixedPointInput[];
  /** Shown on the set's card and on a selectable point's card that has none. */
  readonly provenance: Provenance;
}

const fine = (value: unknown, low: number, high = Infinity): boolean =>
  typeof value === "number" && value >= low && value <= high;

/** A typed copy of a list of finite numbers each passing `each` (the one copy the scene keeps), or null when one does not. */
function numbers<T extends Float64Array | Float32Array>(
  value: unknown,
  make: new (length: number) => T,
  each: (item: number) => boolean,
): T | null {
  if (!(Array.isArray(value) || ArrayBuffer.isView(value))) return null;
  const list = value as ArrayLike<unknown>;
  const out = new make(list.length);
  for (let i = 0; i < list.length; i += 1) {
    const item = list[i];
    if (typeof item !== "number" || !Number.isFinite(item) || !each(item)) return null;
    out[i] = item;
  }
  return out;
}

type Bad = (message: string) => SceneError;

/** The positions, colours and sizes as typed copies, checked against one another. */
function checkArrays(input: FixedPointsInput, bad: Bad) {
  const positionsKm = numbers(input.positionsKm, Float64Array, () => true);
  const count = (positionsKm?.length ?? 0) / 3;
  if (positionsKm === null || count < 1 || !Number.isInteger(count))
    throw bad("positionsKm must list x, y, z in km (finite numbers) for at least one point");
  const colors = numbers(input.colors, Float32Array, (c) => fine(c, 0, 1));
  if (colors?.length !== 3 * count) throw bad(`colors must list r, g, b from 0 to 1 for each of the ${count} points`);
  return { positionsKm, colors, ...checkSizes(input, count, bad) };
}

/** The dot sizes, in pixels or as weights. */
function checkSizes(input: FixedPointsInput, count: number, bad: Bad) {
  const weighted = input.sizeWeights !== undefined;
  const sizes = numbers(weighted ? input.sizeWeights : input.sizesPx, Float32Array, (s) =>
    weighted ? s <= 1 && s >= 0 : s > 0,
  );
  if (sizes?.length !== count || (weighted && input.sizesPx !== undefined))
    throw bad(`give sizesPx above 0 or sizeWeights from 0 to 1 for each of the ${count} points`);
  if (input.sizeScale !== undefined && !isPositive(input.sizeScale)) throw bad("sizeScale must be above 0");
  return weighted ? { sizeWeights: sizes } : { sizesPx: sizes };
}

/** The picture, blending and flicker. */
function checkLook(input: FixedPointsInput, bad: Bad): void {
  if (input.picture !== undefined && !isText(input.picture)) throw bad("picture must be a non-empty URL");
  if (input.blending !== undefined && input.blending !== "normal" && input.blending !== "additive")
    throw bad('blending must be "normal" or "additive"');
  const flicker = input.flicker;
  if (flicker !== undefined && !(fine(flicker?.amountFraction, 0, 1) && fine(flicker.periodSeconds, Number.MIN_VALUE)))
    throw bad("flicker must be { amountFraction from 0 to 1, periodSeconds above 0 }");
  if (input.listed !== undefined && typeof input.listed !== "boolean") throw bad("listed must be true or false");
}

function checkPoint(point: FixedPointInput, count: number, bad: Bad): void {
  if (!(Number.isInteger(point?.index) && point.index >= 0 && point.index < count))
    throw bad(`a selectable point's index must be a whole number from 0 to ${count - 1}`);
  if (!isText(point.id) || !isText(point.label)) throw bad("a selectable point needs a non-empty id and label");
  checkPointCard(point, (message) => bad(`point "${point.id}": ${message}`));
}

function checkPointCard(point: FixedPointInput, bad: Bad): void {
  if (point.description !== undefined && !isText(point.description)) throw bad("description must be a non-empty text");
  const fault = cardFault(point);
  if (fault !== undefined) throw bad(fault);
  if (point.provenance !== undefined && !isObject(point.provenance)) throw bad("provenance must be an object");
  if (point.showLabel !== undefined && typeof point.showLabel !== "boolean")
    throw bad("showLabel must be true or false");
}

/** The selectable points; returns the set's id and theirs. */
function checkSelectable(id: string, selectable: unknown, count: number, bad: Bad): Set<string> {
  if (!Array.isArray(selectable)) throw bad("selectable must be a list");
  const ids = new Set([id]);
  for (const point of selectable as FixedPointInput[]) {
    checkPoint(point, count, bad);
    if (ids.has(point.id)) throw bad(`point id "${point.id}" appears twice`);
    ids.add(point.id);
  }
  return ids;
}

/** A checked set: what the viewer draws, and the card words of the set and its points. */
interface CheckedSet {
  readonly input: FixedPointsInput;
  readonly center: BodyId | undefined;
  readonly layer: Omit<FixedPointsLayer, "center">;
}

/** The scene's fixed-point sets in the order added. */
export class FixedPointsPlan {
  readonly #sets = new Map<string, CheckedSet>();
  readonly #ids = new Set<string>();
  readonly #taken: (id: string) => boolean;

  constructor(taken: (id: string) => boolean) {
    this.#taken = taken;
  }

  /** Whether a set or one of its selectable points has this id. */
  has(id: string): boolean {
    return this.#ids.has(id);
  }

  get size(): number {
    return this.#sets.size;
  }

  /** The sets as given (each a menu item with a Focus choice). */
  sets(): FixedPointsInput[] {
    return [...this.#sets.values()].map(({ input }) => input);
  }

  /** The ids of the sets themselves (what a view may name), in the order added. */
  setIds(): string[] {
    return [...this.#sets.keys()];
  }

  /** Every set and selectable point id. */
  ids(): string[] {
    return [...this.#ids];
  }

  /** Checks a set at the call (API-05) and keeps its own copy (API-04): the number lists once, as typed arrays, and the rest frozen. */
  add(input: FixedPointsInput): void {
    const id = input?.id;
    const bad = (message: string) => new SceneError("bad-fixed-points", `addFixedPoints("${String(id)}"): ${message}`);
    if (!isText(id) || !isText(input.label)) throw bad("the set needs a non-empty id and label");
    if (input.plane !== "EQJ") throw bad('plane must be "EQJ"');
    const arrays = checkArrays(input, bad);
    checkLook(input, bad);
    if (typeof input.provenance !== "object" || input.provenance === null) throw bad("the set needs a provenance");
    const ids = checkSelectable(id, input.selectable ?? [], arrays.positionsKm.length / 3, bad);
    for (const each of ids)
      if (this.#taken(each))
        throw new SceneError("duplicate-id", `addFixedPoints("${id}"): "${each}" is already in the scene`);
    for (const each of ids) this.#ids.add(each);
    const { positionsKm: _p, colors: _c, sizesPx: _s, sizeWeights: _w, ...rest } = input;
    const copy: FixedPointsInput = { ...frozenCopy({ ...rest, selectable: input.selectable ?? [] }), ...arrays };
    const flicker = copy.flicker;
    this.#sets.set(id, {
      input: copy,
      center: copy.center === undefined ? undefined : (idOf(copy.center) as BodyId),
      layer: {
        id,
        ...arrays,
        ...(copy.sizeScale === undefined ? {} : { sizeScale: copy.sizeScale }),
        ...(copy.picture === undefined ? {} : { picture: copy.picture }),
        additive: copy.blending === "additive",
        ...(flicker === undefined
          ? {}
          : { flicker: { amountFraction: flicker.amountFraction, periodSeconds: flicker.periodSeconds } }),
        members: (copy.selectable ?? []).map(({ id: member, index }) => ({ id: member, index })),
      },
    });
  }

  /** The sets as drawn, each about its centre; a centre the scene does not hold throws `bad-fixed-points`. */
  layers(ids: readonly BodyId[]): FixedPointsLayer[] {
    return [...this.#sets.values()].map(({ layer, center }) => {
      if (center !== undefined && !ids.includes(center))
        throw new SceneError(
          "bad-fixed-points",
          `addFixedPoints("${layer.id}"): center "${center}" is not a body of the scene; add it with addBody`,
        );
      return { ...layer, center: center ?? ids[0]! };
    });
  }

  /** The cards: each set is a listed object, each selectable point an unlisted one with its own card words and provenance (default: the set's). */
  objects(): ExperienceObject[] {
    return [...this.#sets.values()].flatMap(({ input }) => [
      {
        id: input.id,
        label: input.label,
        labelPriority: 60,
        provenance: input.provenance,
        ...(input.listed === false ? { showLabel: false, listed: false } : {}),
      },
      ...(input.selectable ?? []).map((point): ExperienceObject => ({
        id: point.id,
        label: point.label,
        listed: false,
        memberOf: input.id,
        showLabel: point.showLabel === true,
        provenance: point.provenance ?? input.provenance,
        ...(point.description === undefined ? {} : { description: point.description }),
        ...(point.facts === undefined ? {} : { facts: point.facts }),
        ...(point.knownLimitations === undefined ? {} : { knownLimitations: point.knownLimitations }),
      })),
    ]);
  }

  /** Twice the farthest point's distance from its centre (km), for the camera's reach (`cover`, I-114), with `paths` (the paths' own cover) when given. */
  cover(paths: (() => number) | undefined): (() => number) | undefined {
    if (this.#sets.size === 0) return paths;
    let farthest = 0;
    for (const { layer } of this.#sets.values()) {
      const p = layer.positionsKm;
      for (let i = 0; i < p.length; i += 3) farthest = Math.max(farthest, Math.hypot(p[i]!, p[i + 1]!, p[i + 2]!));
    }
    return () => Math.max(2 * farthest, paths?.() ?? 0);
  }
}
