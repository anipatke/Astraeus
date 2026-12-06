/** The Sun's glow: the halo drawn round it. Every field is optional and keeps the Sun record's own value when absent. Has no effect in a scene without the Sun. */
export interface SunGlowLook {
  /** Least width of the glow on screen, in pixels, 0 to 400. Default 72. */
  readonly sizePx?: number;
  /** Strength of the glow, 0 to 2. Default 1. */
  readonly brightness?: number;
  /** The glow is at least this many times the Sun's projected diameter, 1 to 6, so close up it frames the disc. Default 2.5. */
  readonly scale?: number;
  /** `"fixed"` (default) keeps the glow `sizePx` wide at any distance; `"distance"` shrinks it with the camera's distance from the Sun past 1 parsec, down to `minPx`. Any other value throws `bad-look`. */
  readonly falloff?: "fixed" | "distance";
  /** The least width of the glow, in pixels, 0 to 400, once `falloff` is `"distance"`; no effect when fixed. Default 4. */
  readonly minPx?: number;
}

/** The colours of the lines drawn on the sky and of their names, as CSS colour texts (`#8fb4ff`, `rgb(143, 180, 255)`, `hsl(...)` with commas, or a colour name). Every field is optional and keeps its default when absent. A figure's own colours (`SkyFigureInput`) win over these. */
export interface SkyLinesLook {
  /** Lines of figures added with `addSkyFigures`. Default `"#8fb4ff"`. */
  readonly figure?: string;
  /** The names of the sky figures and outlines. Default `"#cfe0ff"`. */
  readonly label?: string;
  /** Outlines (`kind: "boundary"`). Default `"#5f7a9c"`. */
  readonly boundary?: string;
  /** The ecliptic circle. Default `"#e0b25a"`. */
  readonly ecliptic?: string;
  /** The celestial equator circle. Default `"#7fd1b9"`. */
  readonly equator?: string;
  /** A figure line that has been traced. Default `"#ffd166"`. */
  readonly traced?: string;
  /** A figure line that is fading back after a trace. Default `"#44546d"`. */
  readonly faded?: string;
  /** The lines and name of the selected sky figure. Default `"#ffffff"`. */
  readonly selected?: string;
}

/** The font and size of every label in the viewer (bodies, paths, sky figures and anchors). Every field is optional and keeps its default when absent. A sky figure's own `labelFont` and `labelSizePx` win over these. */
export interface LabelsLook {
  /** A CSS font-family text such as `"Georgia, serif"`; not empty. Default `"inherit"`: the page's own font. */
  readonly fontFamily?: string;
  /** Text size in pixels, 8 to 24. Default 12. */
  readonly sizePx?: number;
}

/**
 * The look of one viewer's own interface (bar, panels, cards, controls). Every field is optional and keeps its default. Colours are CSS colour texts. A custom block inherits it as
 * `--astraeus-` custom properties: `panel`, `text`, `muted`, `accent`, `border`, `data`, `font`, `text-size`, `text-s`, `text-l`, `space-1` to `space-6`, `radius`, `radius-pill`, `motion`.
 */
export interface InterfaceLook {
  /** Bar and panel background. Default `"rgba(13, 13, 13, .88)"`. */
  readonly panel?: string;
  /** Main text. Default `"#f0e6da"`. */
  readonly text?: string;
  /** Quieter text. Default `"#c7bdb3"`. */
  readonly muted?: string;
  /** Highlights: a pressed control, focus, the played timeline. Default `"#e8b06a"`. */
  readonly accent?: string;
  /** Lines round panels and controls. Default `"rgba(240, 230, 218, .18)"`. */
  readonly border?: string;
  /** Measured values and markers. Default `"#b1a1df"`. */
  readonly data?: string;
  /** A CSS font-family text; not empty. Default the system font stack. */
  readonly fontFamily?: string;
  /** Base text size in pixels, 11 to 18. Default 14. */
  readonly textSizePx?: number;
  /** Panel corner radius in pixels, 0 to 20. Default 12. */
  readonly radiusPx?: number;
  /** How long slides and fades take, in ms, 0 to 800; reduced motion forces 0. Default 240. */
  readonly motionMs?: number;
}

/** The zone and precision of the viewer's times. */
export interface TimeLook {
  /** `"UTC"` (default, ISO text), `"local"` (the visitor's zone) or an IANA name such as `"Australia/Sydney"`; else `bad-look`. */
  readonly zone?: string;
  /** `"day"`, `"minute"` or `"second"` (default). */
  readonly precision?: "day" | "minute" | "second";
}

/** A scale aid's look: its switch state (default: the switch's own start, which is on) and, for those that have them, its opacity and spacing. */
export interface AidLookInput {
  /** Whether the aids of this kind are drawn. Default on, unless `setSwitches` starts the switch off. */
  readonly on?: boolean;
}
/** The distance rings. */
export interface DistanceShellsLook extends AidLookInput {
  /** Strength of the rings, 0 to 1. Default 0.35. */
  readonly opacity?: number;
}
/** The boundary spheres. */
export interface BoundarySpheresLook extends AidLookInput {
  /** Strength of the spheres, 0 to 1. Default 0.25. */
  readonly opacity?: number;
}
/** The floor grid. */
export interface FloorGridLook extends AidLookInput {
  /** Strength of the grid, 0 to 1. Default 0.3. */
  readonly opacity?: number;
  /** A multiplier of the grid's own spacing, 0.25 to 4. Default 1. */
  readonly spacing?: number;
}

/** The looks a scene may set with `Scene.setLook`: presentation settings that change how the scene is drawn, never where anything is. Each is optional and keeps its default when absent. */
export interface LookInput {
  /** Brightness of the catalogue stars, 0 to 2; 1 is the baseline star curve and 0 hides them in effect. Default 1. */
  readonly starBrightness?: number;
  /** Whether the Milky Way picture is drawn behind the stars (needs the `milky-way` picture in the viewer's `pictures`). Default off, unless `setSwitches` starts the Milky Way switch on. */
  readonly milkyWay?: boolean;
  /** Brightness of the Milky Way picture, 0 to 2; 1 is the baseline strength. Default 1. */
  readonly milkyWayBrightness?: number;
  /** False hides the whole sky (stars and Milky Way), for a comparison. Default true. */
  readonly skyVisible?: boolean;
  /** The Sun's glow. Default: the Sun record's own. */
  readonly sunGlow?: SunGlowLook;
  /** A sphere whose drawn radius is under this many screen pixels is drawn as a marker dot instead, 0 to 100; 0 never swaps. Default 3. */
  readonly markerSwapRadiusPx?: number;
  /** The narrowest body, in screen pixels across, that still shows its surface feature markers, 0 to 2000. Default 60. */
  readonly featureMinBodyPx?: number;
  /** How long the host's loading cover fades out at the first drawn frame, in seconds, 0 to 3. Default 0.6 (a value saved from the Developer drawer stands in its place). */
  readonly loadFadeSeconds?: number;
  /** How long sky figures, outlines and the reference circles take to fade in, lines and names together, when they appear (when the viewer opens, or when their switch turns on), in seconds, 0 to 3; 0 shows them at once. Default 0.5. A person who asked for less motion sees them at once. Figures shown only when traced appear by their trace instead. */
  readonly skyFadeInSeconds?: number;
  /** Whether bodies with a larger desktop picture use it on a wide screen (default false: the phone-sized picture everywhere). Read when the viewer is built: a later `setLook` neither swaps pictures nor changes what `look` reads. */
  readonly desktopPictures?: boolean;
  /** Colours of the sky lines and their names. Default: see `SkyLinesLook`. */
  readonly skyLines?: SkyLinesLook;
  /** The font and size of every label. Default: the page's font at 12 pixels, as before. */
  readonly labels?: LabelsLook;
  /** How times read in the clock bar, event list and cards. Default UTC to the second. */
  readonly time?: TimeLook;
  /** The tallest a phone's information or story sheet grows, as a percent of the screen height, 30 to 85. Default 50. Has no page address parameter; the Developer drawer's "Sheet height" slider is this same value. */
  readonly sheetMaxPercent?: number;
  /** The look of the viewer's own interface. Default: see `InterfaceLook`. No page address parameter. */
  readonly interface?: InterfaceLook;
  /** Px of a `sizeWeights` 1 point, 0 to 32. Default 6. */
  readonly pointMaxPx?: number;
  /** Px of a `sizeWeights` 0 point, 0 to 32. Default 1. */
  readonly pointMinPx?: number;
  /** How bright every fixed-point set draws, 0 to 2 (glow layers included), page address `pointbrightness`. Default 1, which draws as before. */
  readonly pointBrightness?: number;
  /** The distance rings (`on`, `opacity`); page address `shells`, `shellsopacity`. */
  readonly distanceShells?: DistanceShellsLook;
  /** The boundary spheres (`on`, `opacity`); page address `boundary`, `boundaryopacity`. */
  readonly boundarySpheres?: BoundarySpheresLook;
  /** The distance readout tile (`on`); page address `distances`. */
  readonly distanceReadout?: AidLookInput;
  /** The floor grid (`on`, `opacity`, `spacing`); page address `grid`, `gridopacity`, `gridspacing`. */
  readonly floorGrid?: FloorGridLook;
}

/** The looks a running viewer shows, every one filled in (`ViewerHandle.look`): the scene's `setLook`, the page address and the Developer drawer laid over the defaults. `sunGlow` is absent in a scene without the Sun. */
export interface LookRead {
  readonly starBrightness: number;
  readonly milkyWay: boolean;
  readonly milkyWayBrightness: number;
  readonly skyVisible: boolean;
  readonly sunGlow?: {
    readonly sizePx: number;
    readonly brightness: number;
    readonly scale: number;
    readonly falloff: "fixed" | "distance";
    readonly minPx: number;
  };
  readonly markerSwapRadiusPx: number;
  readonly featureMinBodyPx: number;
  readonly loadFadeSeconds: number;
  readonly skyFadeInSeconds: number;
  /** Whether wide screens use the larger desktop pictures: the value the viewer was built with (the scene's look, or the page address); `setLook` does not change it. */
  readonly desktopPictures: boolean;
  /** The sky line colours in force, every one filled in. */
  readonly skyLines: {
    readonly figure: string;
    readonly label: string;
    readonly boundary: string;
    readonly ecliptic: string;
    readonly equator: string;
    readonly traced: string;
    readonly faded: string;
    readonly selected: string;
  };
  /** The label font and size in force. */
  readonly labels: { readonly fontFamily: string; readonly sizePx: number };
  readonly time: Required<TimeLook>;
  /** The phone sheet's height cap in force, a percent of the screen height (30 to 85). */
  readonly sheetMaxPercent: number;
  /** The interface look in force, every one filled in. */
  readonly interface: Required<InterfaceLook>;
  readonly pointMaxPx: number;
  readonly pointMinPx: number;
  readonly pointBrightness: number;
  /** The scale aids' looks in force, every one filled in. */
  readonly distanceShells: { readonly on: boolean; readonly opacity: number };
  readonly boundarySpheres: { readonly on: boolean; readonly opacity: number };
  readonly distanceReadout: { readonly on: boolean };
  readonly floorGrid: { readonly on: boolean; readonly opacity: number; readonly spacing: number };
}
