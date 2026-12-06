// Sphere + material adapted from planetary-explorer MoonMesh.tsx / CompanionMoon.tsx and
// src/entities/{earth,moon}.ts. Donor rotation/drag/store logic is deliberately not imported.
import { createContext, forwardRef, Suspense, useContext, useLayoutEffect } from "react";
import type { Mesh } from "three";
import type { BodyMaterialConfig } from "../assets/visual";
import { useBodyTexture } from "./useBodyTexture";

interface BodyMeshProps {
  readonly radius: number;
  /** Absent means a flat colour from the material. */
  readonly textureUrl?: string;
  readonly material: BodyMaterialConfig;
  readonly layer: number;
  /** Self-bright: drawn in its flat colour whatever the light. */
  readonly unlit?: boolean;
  readonly children?: React.ReactNode;
}

export const BodyMesh = forwardRef<Mesh, BodyMeshProps>(function BodyMesh(
  { radius, textureUrl, material, layer, unlit, children },
  ref,
) {
  return (
    <mesh ref={ref} layers={layer}>
      <sphereGeometry args={[radius, 64, 64]} />
      {unlit === true ? (
        textureUrl === undefined ? (
          <meshBasicMaterial color={material.color} />
        ) : (
          <Suspense
            fallback={
              <Loading>
                <meshBasicMaterial color={material.color} />
              </Loading>
            }
          >
            <UnlitTexturedMaterial url={textureUrl} />
          </Suspense>
        )
      ) : textureUrl === undefined ? (
        <FlatMaterial material={material} />
      ) : (
        <Suspense
          fallback={
            <Loading>
              <FlatMaterial material={material} />
            </Loading>
          }
        >
          <TexturedMaterial url={textureUrl} material={material} />
        </Suspense>
      )}
      {children}
    </mesh>
  );
});

/** The scene's frame state, told of the pictures loading (`picturesLoading`) and woken when one lands; none outside a scene. */
export const PictureLoads = createContext<{ readonly current: { picturesLoading: number; wakes: number } } | null>(
  null,
);

/**
 * A surface whose picture is loading draws flat and is counted, so the scene's first draw waits for the pictures of the bodies drawn as discs at
 * open (as when they held up the whole scene); a later disc's picture lands behind its flat surface and wakes a draw.
 */
function Loading({ children }: { readonly children: React.ReactNode }) {
  const loads = useContext(PictureLoads);
  useLayoutEffect(() => {
    if (loads === null) return;
    const state = loads.current;
    state.picturesLoading += 1;
    return () => {
      state.picturesLoading -= 1;
      state.wakes += 1;
    };
  }, [loads]);
  return children;
}

/** A self-bright textured surface: the map as it is, whatever the light. */
function UnlitTexturedMaterial({ url }: { readonly url: string }) {
  const texture = useBodyTexture(url);
  return <meshBasicMaterial map={texture ?? undefined} color="#ffffff" />;
}

function FlatMaterial({ material }: { readonly material: BodyMaterialConfig }) {
  return <meshStandardMaterial color={material.color} roughness={material.roughness} metalness={material.metalness} />;
}

function TexturedMaterial({ url, material }: { readonly url: string; readonly material: BodyMaterialConfig }) {
  const texture = useBodyTexture(url);
  return (
    <meshStandardMaterial
      map={texture ?? undefined}
      color={texture ? "#ffffff" : material.color}
      roughness={material.roughness}
      metalness={material.metalness}
      {...(material.emissive === undefined
        ? {}
        : { emissive: material.emissive, emissiveIntensity: material.emissiveIntensity ?? 1 })}
    />
  );
}
