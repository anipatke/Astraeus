// The boundary sphere's drawing (scale-aids note, "boundarySphere"). Job: an edge-lit sphere (alpha = opacity x (1 - |n.v|)^2, both sides) and its equator ring about the set's
// middle or `centerKm`, at the `boundarySpheres.opacity` look. Loaded only by the factory's `load()`.
import { Color, DoubleSide, Group, Mesh, ShaderMaterial, SphereGeometry } from "three";
import type { AidFrame, SceneAidView } from "../../app/aidContract";
import { AID_LOOK_DEFAULTS } from "../../app/look";
import { eqjToRenderVector, TRACK_LAYER, type RenderVector } from "../../app/renderCoordinates";
import { AID_CLIP_CLAMP, AidLines, aidLineMaterial, centreAt, meanKm, planeBasis, ringKm, type Vec3 } from "../aid";
import type { BoundarySphereData } from "./factory";

const VERTEX = `varying vec3 vNormal;
varying vec3 vWorld;
#include <common>
#include <logdepthbuf_pars_vertex>
void main() {
  vNormal = normalize(position);
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
  #include <logdepthbuf_vertex>
  ${AID_CLIP_CLAMP}
}`;

const FRAGMENT = `uniform vec3 uColor;
uniform float uOpacity;
varying vec3 vNormal;
varying vec3 vWorld;
#include <logdepthbuf_pars_fragment>
void main() {
  #include <logdepthbuf_fragment>
  float edge = 1.0 - abs(dot(normalize(vNormal), normalize(cameraPosition - vWorld)));
  gl_FragColor = vec4(uColor, uOpacity * edge * edge);
}`;

/** The sphere's material: edge-lit, both sides, no depth write. */
export function sphereMaterial(color: string): ShaderMaterial {
  return new ShaderMaterial({
    uniforms: { uColor: { value: new Color(color) }, uOpacity: { value: AID_LOOK_DEFAULTS.boundarySpheres.opacity } },
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    transparent: true,
    side: DoubleSide,
    depthTest: true,
    depthWrite: false,
  });
}

/** One viewer's boundary sphere. */
export function boundarySphereView(data: BoundarySphereData): SceneAidView {
  const geometry = new SphereGeometry(1, 48, 24);
  const material = sphereMaterial(data.color);
  const sphere = new Mesh(geometry, material);
  sphere.frustumCulled = false;
  sphere.layers.set(TRACK_LAYER);
  sphere.renderOrder = 1;
  const ring = new AidLines(ringKm(data.radiusKm, planeBasis(data.plane)), aidLineMaterial(data.color, 1));
  const group = new Group();
  group.name = "aid-boundary-sphere";
  group.add(sphere, ring.object);
  let policyId = "";
  let radius = 0;
  let middle: { readonly positionsKm: Float64Array; readonly km: Vec3 } | undefined;
  /** Where the sphere's centre stands this frame (scaled absolute). */
  const centreOf = (frame: AidFrame): RenderVector => {
    const layer = frame.fixedSet(data.set);
    if (layer === undefined) return centreAt(frame, undefined, data.centerKm);
    if (data.centerKm !== undefined) return centreAt(frame, layer.center, data.centerKm);
    if (middle?.positionsKm !== layer.positionsKm)
      middle = { positionsKm: layer.positionsKm, km: meanKm(layer.positionsKm) };
    return centreAt(frame, layer.center, middle.km);
  };
  return {
    group,
    frame(frame) {
      const opacity = frame.look?.boundarySpheres.opacity ?? AID_LOOK_DEFAULTS.boundarySpheres.opacity;
      let changed = material.uniforms.uOpacity!.value !== opacity;
      material.uniforms.uOpacity!.value = opacity;
      ring.object.material.opacity = Math.min(1, 2 * opacity);
      if (frame.policy.id !== policyId) {
        policyId = frame.policy.id;
        const [x, y, z] = eqjToRenderVector(frame.policy.mapPosition([data.radiusKm, 0, 0]));
        radius = Math.hypot(x, y, z);
        sphere.scale.setScalar(radius);
        changed = true;
      }
      const centre = centreOf(frame);
      ring.sync(centre, frame.policy);
      const offset = frame.origin.toLocal(centre);
      if (sphere.position.x !== offset[0] || sphere.position.y !== offset[1] || sphere.position.z !== offset[2]) {
        sphere.position.fromArray(offset);
        changed = true;
      }
      return ring.place(frame.origin) || changed;
    },
    dispose: () => {
      geometry.dispose();
      material.dispose();
      ring.dispose();
    },
  };
}
