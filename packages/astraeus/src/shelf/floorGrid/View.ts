// The floor grid's drawing (scale-aids note, "floorGrid"). Job: one batch of grid lines in the aid's plane about its centre, held in cell units so the `floorGrid.spacing` look
// rescales a uniform (no new geometry), faded toward its rim and away from the camera, at the `floorGrid.opacity` look. Loaded only by the factory's `load()`.
import { BufferAttribute, BufferGeometry, Color, Group, LineSegments, ShaderMaterial, Vector3 } from "three";
import type { AidFrame, SceneAidView } from "../../app/aidContract";
import { AID_LOOK_DEFAULTS } from "../../app/look";
import { eqjToRenderVector, TRACK_LAYER, type RenderVector } from "../../app/renderCoordinates";
import { AID_CLIP_CLAMP, centreAt, meanKm, planeBasis, type Vec3 } from "../aid";
import type { FloorGridData } from "./factory";

/** The grid's line ends in cell units (x along the plane's `u`, y along `v`, z 0), `cells` cells across, centred on 0. */
export function gridCells(cells: number): Float32Array {
  const half = cells / 2;
  const out = new Float32Array(12 * (cells + 1));
  for (let j = 0; j <= cells; j += 1) {
    const at = j - half;
    out.set([at, -half, 0, at, half, 0, -half, at, 0, half, at, 0], 12 * j);
  }
  return out;
}

const VERTEX = `uniform vec3 uU;
uniform vec3 uV;
uniform vec3 uOffset;
uniform float uScale;
varying vec2 vCell;
varying vec3 vWorld;
#include <common>
#include <logdepthbuf_pars_vertex>
void main() {
  vCell = position.xy;
  vec4 world = modelMatrix * vec4(uOffset + (position.x * uU + position.y * uV) * uScale, 1.0);
  vWorld = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
  #include <logdepthbuf_vertex>
  ${AID_CLIP_CLAMP}
}`;

const FRAGMENT = `uniform vec3 uColor;
uniform float uOpacity;
uniform float uHalf;
uniform float uRadius;
varying vec2 vCell;
varying vec3 vWorld;
#include <logdepthbuf_pars_fragment>
void main() {
  #include <logdepthbuf_fragment>
  float rim = 1.0 - smoothstep(0.6 * uHalf, uHalf, length(vCell));
  float near = 1.0 - smoothstep(0.5 * uRadius, 2.0 * uRadius, distance(vWorld, cameraPosition));
  gl_FragColor = vec4(uColor, uOpacity * rim * near);
}`;

/** The grid's material: its plane axes per cell (render units), centre offset, spacing scale and fade as uniforms. */
export function gridMaterial(color: string, cells: number): ShaderMaterial {
  return new ShaderMaterial({
    uniforms: {
      uU: { value: new Vector3() },
      uV: { value: new Vector3() },
      uOffset: { value: new Vector3() },
      uScale: { value: AID_LOOK_DEFAULTS.floorGrid.spacing },
      uColor: { value: new Color(color) },
      uOpacity: { value: AID_LOOK_DEFAULTS.floorGrid.opacity },
      uHalf: { value: cells / 2 },
      uRadius: { value: 0 },
    },
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    transparent: true,
    depthTest: true,
    depthWrite: false,
  });
}

/** One viewer's floor grid. */
export function floorGridView(data: FloorGridData): SceneAidView {
  const basis = planeBasis(data.plane);
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(gridCells(data.cells), 3));
  const material = gridMaterial(data.color, data.cells);
  const lines = new LineSegments(geometry, material);
  lines.frustumCulled = false;
  lines.layers.set(TRACK_LAYER);
  lines.renderOrder = 1;
  const group = new Group();
  group.name = "aid-floor-grid";
  group.add(lines);
  const u = material.uniforms;
  let policyId = "";
  let middle: { readonly positionsKm: Float64Array; readonly km: Vec3 } | undefined;
  const cellOf = (axis: Vec3, frame: AidFrame): RenderVector =>
    eqjToRenderVector(frame.policy.mapPosition(axis.map((value) => value * data.spacingKm)));
  /** Where the grid's centre stands this frame (scaled absolute). */
  const centreOf = (frame: AidFrame): RenderVector => {
    const at = data.center;
    if (at === undefined || "body" in at) return centreAt(frame, at?.body);
    if ("positionKm" in at) return centreAt(frame, at.center, at.positionKm);
    const layer = frame.fixedSet(at.set);
    if (layer === undefined) return centreAt(frame, undefined);
    if (middle?.positionsKm !== layer.positionsKm)
      middle = { positionsKm: layer.positionsKm, km: meanKm(layer.positionsKm) };
    return centreAt(frame, layer.center, middle.km);
  };
  return {
    group,
    frame(frame) {
      const look = frame.look?.floorGrid ?? AID_LOOK_DEFAULTS.floorGrid;
      let changed = false;
      if (frame.policy.id !== policyId) {
        policyId = frame.policy.id;
        (u.uU!.value as Vector3).fromArray(cellOf(basis.u, frame));
        (u.uV!.value as Vector3).fromArray(cellOf(basis.v, frame));
        changed = true;
      }
      const offset = frame.origin.toLocal(centreOf(frame));
      const before = u.uOffset!.value as Vector3;
      if (before.x !== offset[0] || before.y !== offset[1] || before.z !== offset[2]) {
        before.fromArray(offset);
        changed = true;
      }
      if (u.uScale!.value !== look.spacing || u.uOpacity!.value !== look.opacity) {
        u.uScale!.value = look.spacing;
        u.uOpacity!.value = look.opacity;
        changed = true;
      }
      u.uRadius!.value = (data.cells / 2) * (u.uU!.value as Vector3).length() * look.spacing;
      return changed;
    },
    dispose: () => {
      geometry.dispose();
      material.dispose();
    },
  };
}
