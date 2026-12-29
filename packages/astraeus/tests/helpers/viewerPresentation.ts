import type { LookRead } from "../../src/api/look";
import { aidLookOf } from "../../src/app/look";
import { DEFAULT_INTERFACE_LOOK } from "../../src/shell/look/interfaceLook";

/** The presentation part of a stand-in viewer reading (the scale, the looks and the switches), for tests that fake a `ViewerControl`. */
export const FAKE_LOOK: LookRead = {
  starBrightness: 1,
  milkyWay: false,
  milkyWayBrightness: 1,
  skyVisible: true,
  markerSwapRadiusPx: 3,
  featureMinBodyPx: 60,
  loadFadeSeconds: 0.6,
  skyFadeInSeconds: 0.5,
  desktopPictures: false,
  skyLines: {
    figure: "#8fb4ff",
    label: "#cfe0ff",
    boundary: "#5f7a9c",
    ecliptic: "#e0b25a",
    equator: "#7fd1b9",
    traced: "#ffd166",
    faded: "#44546d",
    selected: "#ffffff",
  },
  labels: { fontFamily: "inherit", sizePx: 12 },
  time: { zone: "UTC", precision: "second" },
  sheetMaxPercent: 50,
  interface: { ...DEFAULT_INTERFACE_LOOK },
  pointMaxPx: 6,
  pointMinPx: 1,
  pointBrightness: 1,
  ...aidLookOf({}, undefined),
};
export const FAKE_PRESENTATION = { scale: "true-scale", look: FAKE_LOOK, switches: {} } as const;

/** The presentation part of a stand-in `ViewerControl`. */
export const FAKE_PRESENTATION_CONTROL = {
  scales: ["true-scale", "readable-scale"],
  setScale: () => undefined,
  setLook: () => undefined,
  setSwitch: () => undefined,
  traceSkyFigure: () => undefined,
  clearSkyTrace: () => undefined,
  setSelected: () => undefined,
  panels: () => [],
  setPanel: () => undefined,
} as const;

/** A stand-in `ViewerControl` that shows one paused moment and answers nothing; a test spreads its own answers over it. */
export const FAKE_CONTROL = {
  ...FAKE_PRESENTATION_CONTROL,
  window: { startUtcMs: 0, endUtcMs: 10 },
  events: [],
  rates: [1],
  paced: false,
  playable: true,
  setPlaying: () => undefined,
  read: () => ({ timeUtcMs: 1, rate: 1, playing: false, ...FAKE_PRESENTATION }),
  seek: () => undefined,
  setRate: () => undefined,
  views: [],
  setView: () => undefined,
  cameraTargets: (): string[] => [],
  readCamera: () => undefined,
  setCamera: () => undefined,
};
