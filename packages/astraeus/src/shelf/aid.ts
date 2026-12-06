// Shared drawing helpers of the scale aids (scale-aids note, "Drawing and cost"). Job: the plane bases an aid lies in, ring geometry in km, the aids' line material and a line batch
// mapped through the scale policy and rebased about the floating origin in Float64. Loaded only by an aid's `load()` (never from the engine entry): a scene without aids fetches none of it.
import { BufferAttribute, BufferGeometry, Color, LineBasicMaterial, LineSegments } from "three";
import { galacticAxes } from "../assets/sky";
import { createOrbTwoBodyAdapter } from "../core/twoBodyAdapter";
import type { ScalePolicy } from "../presentation/scalePolicy";
import type { AidPlane } from "../app/aidContract";
import type { FloatingOrigin } from "../app/floatingOrigin";
import { eqjToRenderVector, TRACK_LAYER, type RenderVector } from "../app/renderCoordinates";

/** A vector in EQJ (x toward the J2000 equinox, z the celestial north pole). */
export type Vec3 = readonly [number, number, number];

/** A plane's EQJ unit axes: `u` and `v` span it, `n` is its north normal (u × v). */
export interface PlaneBasis {
  readonly u: Vec3;
  readonly v: Vec3;
  readonly n: Vec3;
}

/** The axes of `plane`: galactic (x toward the centre, z the north galactic pole), ecliptic (J2000, the engine's own obliquity, as `viewUp`) or equatorial (EQJ itself). */
export function planeBasis(plane: AidPlane): PlaneBasis {
  if (plane === "galactic") {
    const { x, y, z } = galacticAxes();
    return { u: x, v: y, n: z };
  }
  if (plane === "ecliptic") {
    const m = createOrbTwoBodyAdapter().eclipticJ2000ToEqjMatrix();
    const column = (j: number): Vec3 => [m[j]!, m[3 + j]!, m[6 + j]!];
    return { u: column(0), v: column(1), n: column(2) };
  }
  return { u: [1, 0, 0], v: [0, 1, 0], n: [0, 0, 1] };
}

/** The point at `angle` (radians from `u` toward `v`) on the circle of `radiusKm` in `basis`, from its centre, EQJ km. */
export function onRing(radiusKm: number, basis: PlaneBasis, angle: number): Vec3 {
  const c = radiusKm * Math.cos(angle);
  const s = radiusKm * Math.sin(angle);
  return [0, 1, 2].map((k) => c * basis.u[k]! + s * basis.v[k]!) as unknown as Vec3;
}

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
export const AID_CLIP_GLSL =
  "#include <project_vertex>\nif (gl_Position.w > 0.0) gl_Position.z = clamp(gl_Position.z, -gl_Position.w, gl_Position.w);";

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
