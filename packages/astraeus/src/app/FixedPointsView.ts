// Points at fixed places (`Scene.addFixedPoints`): one batched draw per set, each point with its own colour and size.
// Loaded only when a scene holds a set (`prepare` imports it), so it adds nothing to the first download of a scene without one.
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  Group,
  Points,
  SRGBColorSpace,
  TextureLoader,
  Vector3,
  type Camera,
  type PerspectiveCamera,
  type PointsMaterial,
  type WebGLProgramParametersWithUniforms,
} from "three";
import type { ScalePolicy } from "../presentation/scalePolicy";
import type { FixedPointsLayer } from "./experienceDefinition";
import { dotMaterial } from "./dotMaterial";
import type { FloatingOrigin } from "./floatingOrigin";
import { eqjToRenderVector, TRACK_LAYER, type RenderVector } from "./renderCoordinates";
import { pointBrightnessOf, pointPxOf } from "./look";
import type { LookInput } from "../api/look";
import type { PointsScreenReadout } from "./PointsView";

/** How often a twinkling set asks for a frame by itself (O-104): a still scene draws at this rate, not every frame; a moving one draws every frame anyway. */
export const TWINKLE_STEPS_PER_SECOND = 12;

/** Inserted into three's point vertex shader: a size per point (`uSize.x + uSize.y * pointSize` px), an optional brightness wobble, and an in-front point kept inside the clip volume (a point nearer than the near plane still draws). */
export const FIXED_POINTS_GLSL = {
  head: "attribute float pointSize;\nuniform vec2 uFlicker;\nuniform vec2 uSize;\nuniform float uBright;\nvoid main() {",
  color:
    "#include <color_vertex>\nvColor *= uBright * (1.0 + uFlicker.x * sin(uFlicker.y + float(gl_VertexID) * 2.39996));",
  size: "gl_PointSize = size * (uSize.x + uSize.y * pointSize);",
  clip: "#include <project_vertex>\nif (gl_Position.w > 0.0) gl_Position.z = clamp(gl_Position.z, -gl_Position.w, gl_Position.w);",
};

/** Where a selectable point is on screen this frame (CSS px from the canvas's top left). */
interface PointScreen {
  x: number;
  y: number;
  radiusPx: number;
  visible: boolean;
}

export class FixedPointsView {
  readonly group = new Group();
  readonly points: Points<BufferGeometry, PointsMaterial>;
  /** The selectable points' places on screen, in `layer.members` order (read by the tap targets). */
  readonly screen: PointScreen[];
  readonly #positions: BufferAttribute;
  /** Each point from the centre in render units under the last policy, Float64. */
  readonly #local: Float64Array;
  readonly #index: Map<string, number>;
  readonly #flicker = { value: [0, 0] };
  /** The px a point of size 0 has, and the px added per unit of size: from the looks for a weighted set, else (0, 1); both times `sizeScale`. */
  readonly #size = { value: [0, 0] };
  /** Every point's colour is scaled by this (the look `pointBrightness`, glow layers included). */
  readonly #bright = { value: 1 };
  readonly #sizes: Float32Array;
  /** The offset last written into the 32-bit positions (centre minus floating origin); NaN: never written. */
  readonly #written: [number, number, number] = [Number.NaN, 0, 0];
  #policyId = "";
  #centre: RenderVector = [0, 0, 0];
  #centroid: RenderVector = [0, 0, 0];
  #extent = 0;
  #seconds = 0;
  /** Seconds since the wobble last asked for a frame, and the wobble amount then. */
  #sinceStep = 0;
  #amount = 0;
  readonly #projected = new Vector3();

  constructor(readonly layer: FixedPointsLayer) {
    this.#sizes = layer.sizeWeights ?? layer.sizesPx!;
    const count = this.#sizes.length;
    this.#local = new Float64Array(3 * count);
    this.#index = new Map(layer.members.map(({ id, index }) => [id, index]));
    this.screen = layer.members.map(() => ({ x: 0, y: 0, radiusPx: 0, visible: false }));
    const colors = new Float32Array(3 * count);
    const color = new Color();
    for (let i = 0; i < count; i += 1) {
      color.setRGB(layer.colors[3 * i]!, layer.colors[3 * i + 1]!, layer.colors[3 * i + 2]!, SRGBColorSpace);
      colors.set([color.r, color.g, color.b], 3 * i);
    }
    const geometry = new BufferGeometry();
    this.#positions = new BufferAttribute(new Float32Array(3 * count), 3);
    geometry.setAttribute("position", this.#positions);
    geometry.setAttribute("color", new BufferAttribute(colors, 3));
    geometry.setAttribute("pointSize", new BufferAttribute(this.#sizes, 1));
    const picture = layer.picture === undefined ? undefined : new TextureLoader().load(layer.picture); // the default loading manager wakes the draw rule when it arrives
    if (picture !== undefined) picture.colorSpace = SRGBColorSpace;
    const material = dotMaterial({
      size: 1, // three multiplies by the pixel ratio; the shader by each point's own size
      sizeAttenuation: false,
      vertexColors: true,
      transparent: true,
      depthWrite: !layer.additive,
      ...(layer.additive ? { blending: AdditiveBlending } : {}),
      ...(picture === undefined ? {} : { map: picture, alphaTest: 0 }),
    });
    material.onBeforeCompile = (shader) => this.#patch(shader);
    material.customProgramCacheKey = () => "astraeus-fixed-points";
    this.points = new Points(geometry, material);
    this.points.frustumCulled = false;
    this.points.layers.set(TRACK_LAYER);
    this.group.add(this.points);
  }

  get id(): string {
    return this.layer.id;
  }

  /** Takes the centre's place this frame (scaled absolute) and maps every point again only when the scale policy changed. */
  sync(centre: RenderVector, policy: ScalePolicy): void {
    this.#centre = centre;
    if (policy.id === this.#policyId) return;
    this.#policyId = policy.id;
    const km = this.layer.positionsKm;
    const sum = [0, 0, 0];
    for (let i = 0; i < km.length; i += 3) {
      const at = eqjToRenderVector(policy.mapPosition([km[i]!, km[i + 1]!, km[i + 2]!]));
      for (let k = 0; k < 3; k += 1) {
        this.#local[i + k] = at[k]!;
        sum[k]! += at[k]!;
      }
    }
    const n = km.length / 3;
    this.#centroid = [sum[0]! / n, sum[1]! / n, sum[2]! / n];
    let extent = 0;
    for (let i = 0; i < km.length; i += 3)
      extent = Math.max(
        extent,
        Math.hypot(
          this.#local[i]! - this.#centroid[0],
          this.#local[i + 1]! - this.#centroid[1],
          this.#local[i + 2]! - this.#centroid[2],
        ),
      );
    this.#extent = extent;
    this.#written[0] = Number.NaN;
  }

  /**
   * Rewrites the 32-bit positions about the floating origin whenever the centre or the origin moved (subtracted in Float64, so a point the camera is flown to stays exact),
   * takes the point sizes from `look` (live), moves the wobble on by `delta` seconds (none under reduced motion) and finds the selectable points on screen. Returns whether the picture changed by itself:
   * a rewrite, a size change, a change of wobble amount, or a wobble step (at most `TWINKLE_STEPS_PER_SECOND`, so a twinkling set does not keep a still scene drawing every frame).
   */
  place(
    origin: FloatingOrigin,
    camera: PerspectiveCamera,
    widthPx: number,
    heightPx: number,
    delta: number,
    reducedMotion: boolean,
    look: Pick<LookInput, "pointMaxPx" | "pointMinPx" | "pointBrightness"> = {},
  ): boolean {
    const offset = origin.toLocal(this.#centre);
    const { pointMaxPx, pointMinPx } = pointPxOf(look);
    const size = this.#size.value;
    const scale = this.layer.sizeScale ?? 1;
    // Weight 0 draws the smaller of the two looks and weight 1 the larger, whichever way round they were set.
    const [low, per] = this.layer.sizeWeights
      ? [Math.min(pointMinPx, pointMaxPx), Math.abs(pointMaxPx - pointMinPx)]
      : [0, 1];
    let changed = size[0] !== low * scale || size[1] !== per * scale;
    size[0] = low * scale;
    size[1] = per * scale;
    const { pointBrightness } = pointBrightnessOf(look);
    if (this.#bright.value !== pointBrightness) {
      this.#bright.value = pointBrightness;
      changed = true;
    }
    if (offset.some((v, k) => v !== this.#written[k])) {
      const out = this.#positions.array as Float32Array;
      for (let i = 0; i < out.length; i += 1) out[i] = this.#local[i]! + offset[i % 3]!;
      this.#positions.needsUpdate = true;
      this.#written.splice(0, 3, ...offset);
      changed = true;
    }
    const flicker = this.layer.flicker;
    const amount = flicker === undefined || reducedMotion ? 0 : flicker.amountFraction;
    this.#seconds += delta;
    this.#sinceStep += delta;
    const step = amount !== this.#amount || (amount > 0 && this.#sinceStep >= 1 / TWINKLE_STEPS_PER_SECOND - 1e-9);
    if (step) this.#sinceStep = 0;
    this.#amount = amount;
    this.#flicker.value[0] = amount;
    this.#flicker.value[1] = flicker === undefined ? 0 : (2 * Math.PI * this.#seconds) / flicker.periodSeconds;
    camera.updateMatrixWorld(true);
    this.layer.members.forEach(({ index }, i) => {
      const p = this.#projected
        .set(this.#local[3 * index]!, this.#local[3 * index + 1]!, this.#local[3 * index + 2]!)
        .add({ x: offset[0], y: offset[1], z: offset[2] })
        .project(camera);
      const screen = this.screen[i]!;
      screen.x = ((p.x + 1) / 2) * widthPx;
      screen.y = ((1 - p.y) / 2) * heightPx;
      screen.radiusPx = (size[0]! + size[1]! * this.#sizes[index]!) / 2;
      screen.visible = this.group.visible && p.z > -1 && p.z < 1 && Math.abs(p.x) <= 1 && Math.abs(p.y) <= 1;
    });
    return changed || step;
  }

  /** The set's middle (the mean of its points), scaled absolute: where the camera looks when the set is focused. */
  absolute(): RenderVector {
    return [
      this.#centre[0] + this.#centroid[0],
      this.#centre[1] + this.#centroid[1],
      this.#centre[2] + this.#centroid[2],
    ];
  }

  /** The farthest point from the set's middle, in scaled units (the camera frames the set by it). */
  extentUnits(): number {
    return this.#extent;
  }

  /** Where a selectable point is (scaled absolute), or null when this set has no point with that id. */
  memberAbsolute(id: string): RenderVector | null {
    const index = this.#index.get(id);
    if (index === undefined) return null;
    const at = this.#local.subarray(3 * index, 3 * index + 3);
    return [this.#centre[0] + at[0]!, this.#centre[1] + at[1]!, this.#centre[2] + at[2]!];
  }

  /** The points as the scene's point readout reports a point group (`data-points`, diagnostics only): every point as last placed, counted when in front of the camera and inside the view. */
  screenReadout(camera: Camera): PointsScreenReadout {
    const at = this.#positions.array;
    const out = {
      id: this.id,
      drawn: this.group.visible,
      members: at.length / 3,
      sampled: at.length / 3,
      inView: 0,
      minX: 1,
      maxX: 0,
      minY: 1,
      maxY: 0,
    };
    for (let i = 0; out.drawn && i < at.length; i += 3) {
      const p = this.#projected.set(at[i]!, at[i + 1]!, at[i + 2]!).project(camera);
      if (!(p.z > -1 && p.z < 1 && Math.abs(p.x) <= 1 && Math.abs(p.y) <= 1)) continue;
      out.inView += 1;
      out.minX = Math.min(out.minX, (p.x + 1) / 2);
      out.maxX = Math.max(out.maxX, (p.x + 1) / 2);
      out.minY = Math.min(out.minY, (1 - p.y) / 2);
      out.maxY = Math.max(out.maxY, (1 - p.y) / 2);
    }
    return out;
  }

  dispose(): void {
    this.points.geometry.dispose();
    this.points.material.map?.dispose();
    this.points.material.dispose();
  }

  #patch(shader: WebGLProgramParametersWithUniforms): void {
    shader.uniforms.uFlicker = this.#flicker;
    shader.uniforms.uSize = this.#size;
    shader.uniforms.uBright = this.#bright;
    shader.vertexShader = shader.vertexShader
      .replace("void main() {", FIXED_POINTS_GLSL.head)
      .replace("#include <color_vertex>", FIXED_POINTS_GLSL.color)
      .replace("gl_PointSize = size;", FIXED_POINTS_GLSL.size)
      .replace("#include <project_vertex>", FIXED_POINTS_GLSL.clip);
  }
}
