import type { EqjQuaternionInput, EqjVectorInput, frameTag } from "../core/state";

/** A vector in the drawing library's axes. Its optional tag keeps plain literals assignable, yet a typed render value cannot pass as an EQJ vector. */
export type RenderVector = [x: number, y: number, z: number] & { readonly [frameTag]?: "render" };
/** A quaternion in the drawing library's axes; tagged like `RenderVector`. */
export type RenderQuaternion = [x: number, y: number, z: number, w: number] & { readonly [frameTag]?: "render" };

/** Drawn after Earth and Moon so overlays are never swallowed by a body in a compressed scale (a leaf here, so a lazy chunk can import it). */
export const TRACK_LAYER = 3;

/**
 * Fixed render-axis conversion: EQJ (x, y, z) -> Three.js (x, z, -y).
 * It is a proper rotation (determinant +1), so EQJ handedness is preserved.
 */
export function eqjToRenderVector(vector: EqjVectorInput): RenderVector {
  return [vector[0], vector[2], -vector[1]] as RenderVector;
}

/** The way back: Three.js (x, y, z) -> EQJ (x, -z, y). */
export function renderVectorToEqj(vector: RenderVector): [number, number, number] {
  return [vector[0], -vector[2], vector[1]];
}

/**
 * Conjugates a scientific EQJ quaternion [x,y,z,w] by the render-axis rotation.
 * The vector part transforms like a vector; the scalar part is unchanged.
 */
export function eqjToRenderQuaternion(quaternion: EqjQuaternionInput): RenderQuaternion {
  return [quaternion[0], quaternion[2], -quaternion[1], quaternion[3]] as RenderQuaternion;
}
