// Star Explorer's three glow pictures, ported unchanged for the Hyades spike's variants B and C (O-103 T-473).
// Source: Star Explorer (the owner's own project), src/features/starMap/starGlowTextures.ts. The canvases, their sizes, gradient stops, rays and line width are the same;
// the only change is the hand-over: each canvas becomes a PNG data URL (what `addFixedPoints`' `picture` takes) instead of a three.js CanvasTexture, so the engine stays star-agnostic.

/** The three pictures as data URLs: a white-hot core, a soft halo and the diffraction spikes. */
export interface StarPictures {
  readonly core: string;
  readonly halo: string;
  readonly spikes: string;
}

/** The one part of `document` the pictures need (a stub in node tests). */
export type CanvasMaker = Pick<Document, "createElement">;

export const GLOW_TEXTURE_SIZE = 128;
export const SPIKE_TEXTURE_SIZE = 256;
/** Gradient stops (offset, alpha) of the core and halo, as Star Explorer's `getStarGlowTextures`. */
export const CORE_STOPS: readonly (readonly [number, number])[] = [
  [0, 1],
  [0.35, 0.6],
  [1, 0],
];
export const HALO_STOPS: readonly (readonly [number, number])[] = [
  [0, 1],
  [0.1, 0.55],
  [0.3, 0.16],
  [0.6, 0.04],
  [1, 0],
];
/** Six long rays plus a short horizontal pair (angle in radians, length as a fraction of the half-size): the diffraction pattern of a segmented-mirror space telescope. */
export const SPIKE_RAYS: readonly (readonly [number, number])[] = [
  ...Array.from({ length: 6 }, (_, i): [number, number] => [Math.PI / 2 + (i * Math.PI) / 3, 1]),
  [0, 0.4],
  [Math.PI, 0.4],
];
export const SPIKE_LINE_WIDTH = 1.5;

function createCanvas(maker: CanvasMaker, size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = maker.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  return [canvas, canvas.getContext("2d")!];
}

function createRadialPicture(maker: CanvasMaker, stops: readonly (readonly [number, number])[]): string {
  const [canvas, ctx] = createCanvas(maker, GLOW_TEXTURE_SIZE);
  const centre = GLOW_TEXTURE_SIZE / 2;
  const gradient = ctx.createRadialGradient(centre, centre, 0, centre, centre, centre);
  for (const [offset, alpha] of stops) gradient.addColorStop(offset, `rgba(255,255,255,${alpha})`);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, GLOW_TEXTURE_SIZE, GLOW_TEXTURE_SIZE);
  return canvas.toDataURL("image/png");
}

function createSpikePicture(maker: CanvasMaker): string {
  const [canvas, ctx] = createCanvas(maker, SPIKE_TEXTURE_SIZE);
  const centre = SPIKE_TEXTURE_SIZE / 2;
  ctx.lineWidth = SPIKE_LINE_WIDTH;
  for (const [angle, length] of SPIKE_RAYS) {
    const endX = centre + Math.cos(angle) * centre * length;
    const endY = centre + Math.sin(angle) * centre * length;
    const gradient = ctx.createLinearGradient(centre, centre, endX, endY);
    gradient.addColorStop(0, "rgba(255,255,255,0.9)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    ctx.strokeStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(centre, centre);
    ctx.lineTo(endX, endY);
    ctx.stroke();
  }
  return canvas.toDataURL("image/png");
}

const cached = new WeakMap<CanvasMaker, StarPictures>();

/** The three pictures, drawn once per document. */
export function getStarPictures(maker: CanvasMaker = document): StarPictures {
  let pictures = cached.get(maker);
  if (pictures === undefined) {
    pictures = {
      core: createRadialPicture(maker, CORE_STOPS),
      halo: createRadialPicture(maker, HALO_STOPS),
      spikes: createSpikePicture(maker),
    };
    cached.set(maker, pictures);
  }
  return pictures;
}
