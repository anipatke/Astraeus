// O-116 T-536: the scene for sliding the view, for the slide browser step and the owner's look (dev page only, ARCH-01: no real mission or story).
// The Sun, Earth and the Moon at true scale, and a made-up cloud of stars thousands of light-years across: the same gestures close to a body, on a moving one, and far from everything.
// The site mounts it with `panning: true`.
import { earth, KM_PER_LY, moon, Scene, sun, trueScale } from "astraeus";

export const SLIDE_START_UTC_MS = Date.UTC(2030, 0, 1, 12);
const DAY_MS = 86_400_000;
const HOUR_S = 3_600;
const STAR_COUNT = 400;
/** Half the cloud's width, light-years. */
const CLOUD_LY = 4_000;
const EARTH_RADIUS_KM = 6_371;
/** The stars that have a name and answer a tap: where each stands, light-years. */
const NAMED = [
  { id: "slide-near", label: "Near Star", atLy: [300, 200, -100] },
  { id: "slide-far", label: "Far Star", atLy: [3_000, -1_500, 900] },
] as const;

/** An even, repeatable spread between -1 and 1 (no random numbers, so every run draws the same cloud). */
const spread = (index: number, step: number): number => 2 * ((index * step) % 1) - 1;

export function buildSyntheticSlideScene(): Scene {
  const placesLy = Array.from({ length: STAR_COUNT }, (_, i) =>
    i < NAMED.length ? NAMED[i]!.atLy : [0.618034, 0.754878, 0.569841].map((step) => CLOUD_LY * spread(i, step)),
  );
  const scene = new Scene()
    .addBody(sun)
    .addBody(earth, { orbit: true })
    .addBody(moon, { orbit: true })
    .addFixedPoints({
      id: "slide-cloud",
      label: "Star cloud",
      plane: "EQJ",
      positionsKm: placesLy.flatMap((place) => place.map((ly) => ly * KM_PER_LY)),
      colors: placesLy.flatMap((_, i) => (i % 3 === 0 ? [1, 0.85, 0.7] : [0.8, 0.9, 1])),
      sizesPx: placesLy.map((_, i) => (i < NAMED.length ? 7 : 3)),
      selectable: NAMED.map(({ id, label }, index) => ({ index, id, label, showLabel: true })),
      provenance: {
        sourceType: "illustrative",
        sources: ["Made up for the sliding check; not real stars"],
        accuracy: "None claimed. Places invented for this fixture.",
        notes: "Exists so the view can be slid at thousands of light-years as well as beside Earth.",
      },
    })
    // Opened by the browser step through the handle, so both side columns are in use at once; its moment is far from the opening time, so playback never opens it.
    .addStoryPanels([
      {
        id: "slide-note",
        at: { time: SLIDE_START_UTC_MS + 30 * DAY_MS },
        title: "A made-up note",
        body: "Fills the right-hand column, so the Back to centre button can be checked between two open panels.",
        provenance: {
          sourceType: "illustrative",
          sources: ["Made up for the sliding check"],
          accuracy: "None claimed.",
          notes: "Not a story.",
        },
      },
    ])
    .setScale(trueScale, { only: true })
    .setTimeline({
      start: SLIDE_START_UTC_MS,
      end: SLIDE_START_UTC_MS + 60 * DAY_MS,
      rates: [HOUR_S, 24 * HOUR_S],
      rate: HOUR_S,
    })
    .setTime(SLIDE_START_UTC_MS);
  scene.camera
    .setReach((3 * CLOUD_LY * KM_PER_LY) / EARTH_RADIUS_KM)
    .focus("earth", { azimuthDeg: 40, elevationDeg: 15, distance: 12 });
  return scene;
}
