// Shared drawing helpers of the scale aids (scale-aids note, "Drawing and cost"). Job: ring geometry in km, where an aid's centre stands, the aids' line material and a line batch
// mapped through the scale policy and rebased about the floating origin in Float64. Loaded only by an aid's `load()` (never from the engine entry): a scene without aids fetches none of it.
import { BufferAttribute, BufferGeometry, Color, LineBasicMaterial, LineSegments } from "three";
import { onRing, type PlaneBasis, type Vec3 } from "./aidPart";
import type { BodyId } from "../core/body";
import type { AidFrame } from "../app/aidContract";
import type { ScalePolicy } from "../presentation/scalePolicy";
import type { FloatingOrigin } from "../app/floatingOrigin";
import { eqjToRenderVector, TRACK_LAYER, type RenderVector } from "../app/renderCoordinates";

export { onRing, planeBasis, type PlaneBasis, type Vec3 } from "./aidPart";

/** A circle of `radiusKm` in `basis` about its centre, as `segments` line segments (pairs of ends, EQJ km, ready for `LineSegments`). */
export function ringKm(radiusKm: number, basis: PlaneBasis, segments = 128): Float64Array {
  const out = new Float64Array(6 * segments);
  for (let i = 0; i < segments; i += 1) {
    out.set(onRing(radiusKm, basis, (2 * Math.PI * i) / segments), 6 * i);
    out.set(onRing(radiusKm, basis, (2 * Math.PI * (i + 1)) / segments), 6 * i + 3);
  }
  return out;
}

/** Keeps an in-front vertex inside the clip volume, so a line nearer than the near plane or past the far plane still draws (the fixed points' clamp, `FIXED_POINTS_GLSL.clip`). */
export const AID_CLIP_CLAMP =
  "if (gl_Position.w > 0.0) gl_Position.z = clamp(gl_Position.z, -gl_Position.w, gl_Position.w);";

/** The clamp put after three's own projection step (for a built-in material's vertex shader). */
export const AID_CLIP_GLSL = `#include <project_vertex>\n${AID_CLIP_CLAMP}`;

/** The aids' line material: the sky figures' settings (transparent, depth-tested, writing no depth) with the clip clamp; `color` is a CSS colour, `opacity` 0 to 1. */
export function aidLineMaterial(color: string, opacity: number): LineBasicMaterial {
  const material = new LineBasicMaterial({
    color: new Color(color),
    transparent: true,
    opacity,
    depthTest: true,
    depthWrite: false,
  });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace("#include <project_vertex>", AID_CLIP_GLSL);
  };
  material.customProgramCacheKey = () => "astraeus-aid-line";
  return material;
}

/**
 * One batch of aid lines: ends given in EQJ km about a centre, mapped through the scale policy whenever it changes and written about the floating origin each frame it or the centre moved
 * (subtracted in Float64, so lines 300 pc out stay exact near the camera), as `FixedPointsView` places its points.
 */
export class AidLines {
  readonly object: LineSegments<BufferGeometry, LineBasicMaterial>;
  readonly #km: Float64Array;
  /** Each end from the centre in render units under the last policy, Float64. */
  readonly #local: Float64Array;
  readonly #positions: BufferAttribute;
  /** The offset last written into the 32-bit positions; NaN: never written. */
  readonly #written: [number, number, number] = [Number.NaN, 0, 0];
  #policyId = "";
  #centre: RenderVector = [0, 0, 0];

  constructor(km: Float64Array, material: LineBasicMaterial) {
    this.#km = km;
    this.#local = new Float64Array(km.length);
    const geometry = new BufferGeometry();
    this.#positions = new BufferAttribute(new Float32Array(km.length), 3);
    geometry.setAttribute("position", this.#positions);
    this.object = new LineSegments(geometry, material);
    this.object.frustumCulled = false;
    this.object.layers.set(TRACK_LAYER);
    this.object.renderOrder = 1;
  }

  /** Takes the centre's place this frame (scaled absolute) and maps every end again only when the scale policy changed. */
  sync(centre: RenderVector, policy: ScalePolicy): void {
    this.#centre = centre;
    if (policy.id === this.#policyId) return;
    this.#policyId = policy.id;
    const km = this.#km;
    for (let i = 0; i < km.length; i += 3)
      this.#local.set(eqjToRenderVector(policy.mapPosition([km[i]!, km[i + 1]!, km[i + 2]!])), i);
    this.#written[0] = Number.NaN;
  }

  /** Rewrites the 32-bit positions about the floating origin when the centre or the origin moved; true when it did (the picture changed). */
  place(origin: FloatingOrigin): boolean {
    const offset = origin.toLocal(this.#centre);
    if (offset.every((v, k) => v === this.#written[k])) return false;
    const out = this.#positions.array as Float32Array;
    for (let i = 0; i < out.length; i += 1) out[i] = this.#local[i]! + offset[i % 3]!;
    this.#positions.needsUpdate = true;
    this.#written.splice(0, 3, ...offset);
    return true;
  }

  dispose(): void {
    this.object.geometry.dispose();
    this.object.material.dispose();
  }
}

/** Where an aid's centre stands this frame (scaled absolute): body `center` (the scene's centre when absent), moved by `offsetKm` (EQJ) mapped through the scale policy. */
export function centreAt(frame: AidFrame, center: BodyId | undefined, offsetKm?: Vec3): RenderVector {
  const body = frame.absoluteOf(center ?? frame.centre);
  if (offsetKm === undefined) return body;
  const offset = eqjToRenderVector(frame.policy.mapPosition(offsetKm));
  return [body[0] + offset[0], body[1] + offset[1], body[2] + offset[2]];
}

/** The middle of a set of positions (x, y, z per point, km): their mean, EQJ km from the set's centre body. */
export function meanKm(positionsKm: Float64Array): Vec3 {
  const sum = [0, 0, 0];
  const count = positionsKm.length / 3;
  for (let i = 0; i < positionsKm.length; i += 1) sum[i % 3]! += positionsKm[i]!;
  return count === 0 ? [0, 0, 0] : [sum[0]! / count, sum[1]! / count, sum[2]! / count];
}
