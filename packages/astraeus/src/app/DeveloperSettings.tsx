import { Color } from "three";
import type { MutableRefObject } from "react";
import { isFontFamily } from "../presentation/lookValues";
import { LABEL_SIZE_LIMITS, type LabelStyle } from "./labelStyle";
import type { SkyColours } from "./skyFigures";
import { DEFAULT_GLOW_MIN_PX, type GlowLook } from "./bodyDraw";
import { GLOW_LIMITS } from "./bodyDraw";
import {
  BODY_SET_LOOK_LIMITS,
  DEFAULT_BODY_SET_LOOK,
  familyColorOf,
  type BodySetLayer,
  type BodySetLook,
} from "./bodySet";
import { ringBandsWithLook, type RingLook, type RingSystem } from "../assets/rings";
import { HOVER_BRIGHTNESS_LIMITS } from "./scenePicking";
import { MAX_PANEL_PAUSE_SECONDS } from "../shell/storyPanels";
import type { SceneControls } from "./AstraeusScene";
import { DebugOverlay, type DebugReadout } from "./DebugOverlay";
import { FrameRateSection, type GroupFill } from "./FrameRateSection";
import type { FrameSnapshot } from "./frameStats";
import { formatView, type CameraView } from "./viewLink";
import { isSkyView } from "../presentation/startView";
import type { ViewUp } from "./viewUp";
import { HudSection, SettingButtons, SettingColor, SettingGroup, SettingSlider } from "./SettingControls";
import { useDrawerShown } from "./drawerHide";

/** The Developer tools' settings bodies that App.tsx hands whole to its folds; each only reads its props and writes the scene's live controls. */
type Controls = MutableRefObject<SceneControls>;

export function StoryPanelSettings({
  storyAutoOpen,
  setStoryAutoOpen,
  storyPauseSeconds,
  setStoryPauseSeconds,
}: {
  readonly storyAutoOpen: boolean;
  readonly setStoryAutoOpen: (on: boolean) => void;
  readonly storyPauseSeconds: number;
  readonly setStoryPauseSeconds: (seconds: number) => void;
}) {
  return (
    <SettingGroup name="story-panels" section="storyPanels" title="Story panels">
      <SettingButtons>
        <button aria-pressed={storyAutoOpen} onClick={() => setStoryAutoOpen(!storyAutoOpen)}>
          Open panels automatically
        </button>
      </SettingButtons>
      <SettingSlider
        label="Pause when a panel opens (s)"
        ariaLabel="Story panel pause"
        testId="story-pause-value"
        display={storyPauseSeconds === 0 ? "off" : storyPauseSeconds.toFixed(1)}
        min={0}
        max={MAX_PANEL_PAUSE_SECONDS}
        step={0.5}
        value={storyPauseSeconds}
        onChange={setStoryPauseSeconds}
      />
    </SettingGroup>
  );
}

export function MoonsAndRingsSettings({
  bodySets,
  ringSystems,
  setLook,
  changeSetLook,
  ringLook,
  changeRing,
  controls,
  setSetLook,
  setRingLook,
}: {
  readonly bodySets: readonly BodySetLayer[];
  readonly ringSystems: readonly RingSystem[];
  readonly setLook: BodySetLook;
  readonly changeSetLook: (change: Partial<BodySetLook>) => void;
  readonly ringLook: RingLook;
  readonly changeRing: (band: string, change: { color?: string; opacity?: number }) => void;
  readonly controls: Controls;
  readonly setSetLook: (look: BodySetLook) => void;
  readonly setRingLook: (look: RingLook) => void;
}) {
  return (
    <>
      {bodySets.length > 0 && (
        <SettingGroup name="body-set-dots" section="smallMoons" title="Small moons">
          <SettingSlider
            label="Dot size (px)"
            ariaLabel="Small moon dot size"
            testId="body-set-dot-px"
            display={setLook.dotPx.toFixed(1)}
            min={BODY_SET_LOOK_LIMITS.dotPx.min}
            max={BODY_SET_LOOK_LIMITS.dotPx.max}
            step={0.5}
            value={setLook.dotPx}
            onChange={(dotPx) => changeSetLook({ dotPx })}
          />
          <SettingColor
            label="Dot colour"
            ariaLabel="Small moon dot colour"
            testId="body-set-dot-color"
            value={setLook.dotColor}
            onChange={(dotColor) => changeSetLook({ dotColor })}
          />
          <SettingSlider
            label="Name when ball is (px)"
            ariaLabel="Small moon name distance"
            testId="body-set-label-px"
            display={setLook.labelNearPx.toFixed(0)}
            min={BODY_SET_LOOK_LIMITS.labelNearPx.min}
            max={BODY_SET_LOOK_LIMITS.labelNearPx.max}
            step={1}
            value={setLook.labelNearPx}
            onChange={(labelNearPx) => changeSetLook({ labelNearPx })}
          />
        </SettingGroup>
      )}
      {bodySets.length > 0 && (
        <SettingGroup name="body-set-orbits" section="moonOrbits" title="Moon orbits by family">
          <SettingButtons>
            <button aria-pressed={setLook.orbitsOn} onClick={() => changeSetLook({ orbitsOn: !setLook.orbitsOn })}>
              Moon orbits
            </button>
          </SettingButtons>
          <SettingSlider
            label="Orbit opacity"
            ariaLabel="Moon orbit opacity"
            testId="body-set-orbit-opacity"
            display={setLook.orbitOpacity.toFixed(2)}
            min={BODY_SET_LOOK_LIMITS.orbitOpacity.min}
            max={BODY_SET_LOOK_LIMITS.orbitOpacity.max}
            step={0.01}
            value={setLook.orbitOpacity}
            onChange={(orbitOpacity) => changeSetLook({ orbitOpacity })}
          />
          <SettingSlider
            label="Zoom boost"
            ariaLabel="Moon orbit zoom boost"
            testId="body-set-orbit-boost"
            display={setLook.orbitZoomBoost.toFixed(2)}
            min={BODY_SET_LOOK_LIMITS.orbitZoomBoost.min}
            max={BODY_SET_LOOK_LIMITS.orbitZoomBoost.max}
            step={0.01}
            value={setLook.orbitZoomBoost}
            onChange={(orbitZoomBoost) => changeSetLook({ orbitZoomBoost })}
          />
          <SettingColor
            label="Highlight colour"
            ariaLabel="Moon family highlight colour"
            testId="body-set-highlight-color"
            value={setLook.highlightColor}
            onChange={(highlightColor) => changeSetLook({ highlightColor })}
          />
          <SettingSlider
            label="Highlight orbit brightness"
            ariaLabel="Moon family highlight orbit brightness"
            testId="body-set-highlight-gain"
            display={setLook.highlightOrbitGain.toFixed(1)}
            min={BODY_SET_LOOK_LIMITS.highlightOrbitGain.min}
            max={BODY_SET_LOOK_LIMITS.highlightOrbitGain.max}
            step={0.5}
            value={setLook.highlightOrbitGain}
            onChange={(highlightOrbitGain) => changeSetLook({ highlightOrbitGain })}
          />
          {bodySets.flatMap((layer) =>
            layer.families.map((family) => (
              <SettingColor
                key={`${layer.id}-${family.id}`}
                label={family.label}
                ariaLabel={`${family.label} orbit colour`}
                testId={`body-set-family-${family.id}`}
                value={familyColorOf(layer, setLook, family.id)}
                onChange={(color) => changeSetLook({ familyColors: { ...setLook.familyColors, [family.id]: color } })}
              />
            )),
          )}
          <SettingButtons>
            <button
              onClick={() => {
                delete controls.current.bodySetLook;
                setSetLook(DEFAULT_BODY_SET_LOOK);
              }}
            >
              Reset moons
            </button>
          </SettingButtons>
        </SettingGroup>
      )}
      {ringSystems.map((rings) => (
        <SettingGroup key={rings.body} name={`rings-${rings.body}`} section="rings" title="Rings">
          {ringBandsWithLook(rings, ringLook).map((band) => (
            <div key={band.id}>
              <SettingColor
                label={band.label}
                ariaLabel={`${band.label} colour`}
                testId={`ring-${band.id}-color`}
                value={band.color}
                onChange={(color) => changeRing(band.id, { color })}
              />
              <SettingSlider
                label={`${band.label} opacity`}
                ariaLabel={`${band.label}: opacity`}
                testId={`ring-${band.id}-opacity`}
                display={band.opacity.toFixed(3)}
                min={0}
                max={1}
                step={0.005}
                value={band.opacity}
                onChange={(opacity) => changeRing(band.id, { opacity })}
              />
            </div>
          ))}
          <SettingButtons>
            <button
              onClick={() => {
                delete controls.current.ringLook;
                setRingLook({});
              }}
            >
              Reset rings
            </button>
          </SettingButtons>
        </SettingGroup>
      ))}
    </>
  );
}

export function SkyAndSunSettings({
  illuminateAll,
  setIlluminateAll,
  visible,
  glowShown,
  setGlowShown,
  controls,
  milkyWayOn,
  setMilkyWayOn,
  starBrightness,
  setStarBrightness,
  milkyWayBrightness,
  setMilkyWayBrightness,
}: {
  /** Light every body from the camera's side, keeping its shading; off is true sunlight. */
  readonly illuminateAll: boolean;
  readonly setIlluminateAll: (on: boolean) => void;
  readonly visible: boolean;
  readonly glowShown: GlowLook | null;
  readonly setGlowShown: (look: GlowLook) => void;
  readonly controls: Controls;
  readonly milkyWayOn: boolean;
  readonly setMilkyWayOn: (on: boolean) => void;
  readonly starBrightness: number;
  readonly setStarBrightness: (value: number) => void;
  readonly milkyWayBrightness: number;
  readonly setMilkyWayBrightness: (value: number) => void;
}) {
  const shown = useDrawerShown();
  return (
    <>
      <SettingGroup name="lighting" section="lighting" title="Lighting">
        <SettingButtons>
          <button
            aria-pressed={illuminateAll}
            aria-label="Illuminate all"
            onClick={() => {
              controls.current.illuminateAll = !illuminateAll;
              setIlluminateAll(!illuminateAll);
            }}
          >
            Illuminate all
          </button>
        </SettingButtons>
      </SettingGroup>
      {visible && (
        <SettingGroup name="sky" section="sky" title="Sky">
          {shown("milkyWay") && (
            <SettingButtons>
              <button
                aria-pressed={milkyWayOn}
                onClick={() => {
                  controls.current.showMilkyWay = !milkyWayOn;
                  setMilkyWayOn(!milkyWayOn);
                }}
              >
                Milky Way picture
              </button>
            </SettingButtons>
          )}
          <SettingSlider
            setting="starBrightness"
            label="Star brightness"
            ariaLabel="Star brightness"
            testId="star-brightness-value"
            display={starBrightness.toFixed(2)}
            min={0}
            max={2}
            step={0.05}
            value={starBrightness}
            onChange={(value) => {
              controls.current.starBrightness = value;
              setStarBrightness(value);
            }}
          />
          <SettingSlider
            setting="milkyWayBrightness"
            label="Milky Way brightness"
            ariaLabel="Milky Way brightness"
            testId="milky-way-brightness-value"
            display={milkyWayBrightness.toFixed(2)}
            min={0}
            max={2}
            step={0.05}
            value={milkyWayBrightness}
            onChange={(value) => {
              controls.current.milkyWayBrightness = value;
              setMilkyWayBrightness(value);
            }}
          />
        </SettingGroup>
      )}
      {glowShown !== null && (
        <SettingGroup name="glow" section="sunGlow" title="Sun glow">
          {shown("sunGlow.falloff") && (
            <SettingButtons>
              <button
                aria-pressed={glowShown.falloff === "distance"}
                onClick={() => {
                  controls.current.glowLook!.falloff = glowShown.falloff === "distance" ? "fixed" : "distance";
                  setGlowShown({ ...controls.current.glowLook! });
                }}
              >
                Shrink with distance
              </button>
            </SettingButtons>
          )}
          <SettingSlider
            setting="sunGlow.minPx"
            label="Smallest Sun (px)"
            ariaLabel="Smallest Sun"
            testId="sun-glow-min-value"
            display={(glowShown.minPx ?? DEFAULT_GLOW_MIN_PX).toFixed(0)}
            min={GLOW_LIMITS.minPx.min}
            max={GLOW_LIMITS.minPx.max}
            step={1}
            value={glowShown.minPx ?? DEFAULT_GLOW_MIN_PX}
            onChange={(value) => {
              controls.current.glowLook!.minPx = value;
              setGlowShown({ ...controls.current.glowLook! });
            }}
          />
          <SettingSlider
            setting="sunGlow.sizePx"
            label="Glow size (px)"
            ariaLabel="Sun glow size"
            testId="sun-glow-size-value"
            display={glowShown.sizePx.toFixed(0)}
            min={GLOW_LIMITS.sizePx.min}
            max={GLOW_LIMITS.sizePx.max}
            step={1}
            value={glowShown.sizePx}
            onChange={(value) => {
              controls.current.glowLook!.sizePx = value;
              setGlowShown({ ...controls.current.glowLook! });
            }}
          />
          <SettingSlider
            setting="sunGlow.brightness"
            label="Glow brightness"
            ariaLabel="Sun glow brightness"
            testId="sun-glow-brightness-value"
            display={glowShown.brightness.toFixed(2)}
            min={GLOW_LIMITS.brightness.min}
            max={GLOW_LIMITS.brightness.max}
            step={0.05}
            value={glowShown.brightness}
            onChange={(value) => {
              controls.current.glowLook!.brightness = value;
              setGlowShown({ ...controls.current.glowLook! });
            }}
          />
          <SettingSlider
            setting="sunGlow.scale"
            label="Glow reach (× disc)"
            ariaLabel="Sun glow reach"
            testId="sun-glow-scale-value"
            display={glowShown.scale.toFixed(1)}
            min={GLOW_LIMITS.scale.min}
            max={GLOW_LIMITS.scale.max}
            step={0.1}
            value={glowShown.scale}
            onChange={(value) => {
              controls.current.glowLook!.scale = value;
              setGlowShown({ ...controls.current.glowLook! });
            }}
          />
        </SettingGroup>
      )}
    </>
  );
}

/** A colour input takes `#rrggbb` only; the look may hold any CSS colour the viewer accepts, so show it as hex. */
const hexOf = (colour: string): string => `#${new Color(colour).getHexString()}`;

const SKY_COLOUR_ROWS = [
  ["figure", "Figure lines"],
  ["label", "Figure names"],
  ["boundary", "Outlines"],
  ["ecliptic", "Ecliptic"],
  ["equator", "Celestial equator"],
  ["traced", "Traced lines"],
  ["faded", "Faded lines"],
  ["selected", "Selected figure"],
] as const;

export function LabelSettings({
  controls,
  hoverBrightness,
  setHoverBrightness,
  labelToggles,
  trackedCount,
  anchorLabels,
  setAnchorLabels,
  hiddenLabels,
  setHiddenLabels,
  labelStyle,
  setLabelStyle,
  skyColours,
  setSkyColours,
  hasSky,
}: {
  readonly controls: Controls;
  readonly labelStyle: LabelStyle;
  readonly setLabelStyle: (style: LabelStyle) => void;
  readonly skyColours: SkyColours;
  readonly setSkyColours: (colours: SkyColours) => void;
  /** Whether the sky is drawn, so its line colours have something to act on. */
  readonly hasSky: boolean;
  readonly hoverBrightness: number;
  readonly setHoverBrightness: (value: number) => void;
  readonly labelToggles: readonly { readonly id: string; readonly label: string }[];
  readonly trackedCount: number;
  readonly anchorLabels: boolean;
  readonly setAnchorLabels: (on: boolean) => void;
  readonly hiddenLabels: ReadonlySet<string>;
  readonly setHiddenLabels: (hidden: ReadonlySet<string>) => void;
}) {
  const shown = useDrawerShown();
  return (
    <>
      <SettingSlider
        label="Hover name brightness"
        ariaLabel="Hover name brightness"
        testId="hover-brightness-value"
        display={hoverBrightness.toFixed(2)}
        min={HOVER_BRIGHTNESS_LIMITS.min}
        max={HOVER_BRIGHTNESS_LIMITS.max}
        step={0.05}
        value={hoverBrightness}
        onChange={(value) => {
          controls.current.hoverBrightness = value;
          setHoverBrightness(value);
        }}
      />
      <SettingSlider
        setting="labels.sizePx"
        label="Label size (px)"
        ariaLabel="Label size"
        testId="label-size-value"
        display={labelStyle.sizePx.toFixed(0)}
        min={LABEL_SIZE_LIMITS.min}
        max={LABEL_SIZE_LIMITS.max}
        step={1}
        value={labelStyle.sizePx}
        onChange={(sizePx) => {
          controls.current.labelStyle = { ...controls.current.labelStyle, sizePx };
          setLabelStyle(controls.current.labelStyle);
        }}
      />
      {shown("labels.fontFamily") && (
        <label className="setting">
          <span className="setting-label">Label font</span>
          <input
            type="text"
            aria-label="Label font"
            data-testid="label-font"
            defaultValue={labelStyle.fontFamily}
            spellCheck={false}
            onChange={(event) => {
              if (isFontFamily(event.target.value)) {
                controls.current.labelStyle = { ...controls.current.labelStyle, fontFamily: event.target.value.trim() };
                setLabelStyle(controls.current.labelStyle);
              }
            }}
          />
        </label>
      )}
      {hasSky && (
        <SettingGroup name="sky-line-colours" section="skyLineColours" title="Sky line colours">
          {SKY_COLOUR_ROWS.map(([key, label]) => (
            <SettingColor
              key={key}
              setting={`skyLines.${key}`}
              label={label}
              ariaLabel={`Sky ${label} colour`}
              testId={`sky-colour-${key}`}
              value={hexOf(skyColours[key])}
              onChange={(value) => {
                controls.current.skyColours = { ...controls.current.skyColours, [key]: value };
                setSkyColours(controls.current.skyColours);
              }}
            />
          ))}
        </SettingGroup>
      )}
      {(labelToggles.length > 0 || trackedCount > 0) && (
        <SettingButtons>
          {trackedCount > 0 && (
            <button
              aria-pressed={anchorLabels}
              onClick={() => {
                controls.current.showAnchorLabels = !anchorLabels;
                setAnchorLabels(!anchorLabels);
              }}
            >
              Anchor labels
            </button>
          )}
          {labelToggles.map((object) => (
            <button
              key={object.id}
              aria-pressed={!hiddenLabels.has(object.id)}
              onClick={() => {
                const hidden = new Set(controls.current.hiddenLabels);
                if (hidden.has(object.id)) hidden.delete(object.id);
                else hidden.add(object.id);
                controls.current.hiddenLabels = hidden;
                setHiddenLabels(hidden);
              }}
            >{`${object.label} label`}</button>
          ))}
        </SettingButtons>
      )}
    </>
  );
}

export function ViewLinkReadout({
  viewNow,
  viewLink,
  scale,
  upChoice,
}: {
  readonly viewNow: CameraView | null;
  readonly viewLink: { readonly url: string; readonly copied: boolean } | null;
  readonly scale: string;
  readonly upChoice: ViewUp;
}) {
  return (
    <>
      {viewNow !== null && (
        <p
          className="view-link-values"
          data-testid="view-values"
        >{`View: ${formatView(viewNow).replace(/%2C/g, ",")} ${isSkyView(viewNow) ? "(body, right ascension °, declination °, field of view °, sky)" : viewNow.offsetEarthRadii === undefined ? "(focus, azimuth °, elevation °, distance)" : "(focus, azimuth °, elevation °, distance, slide x, y, z)"} · scale ${scale} · up ${upChoice}`}</p>
      )}
      {viewLink !== null && (
        <p className="view-link-field">
          <input
            readOnly
            aria-label="View link"
            data-testid="view-link"
            value={viewLink.url}
            onFocus={(event) => event.currentTarget.select()}
          />
          <span>
            {viewLink.copied ? "Copied to the clipboard." : "Clipboard unavailable: select the link above and copy it."}
          </span>
        </p>
      )}
    </>
  );
}

export function UnderTheHoodSettings({
  hud,
  frames,
  fills,
  fpsHistory,
}: {
  readonly hud: DebugReadout | null;
  readonly frames: FrameSnapshot | null;
  readonly fills: readonly GroupFill[];
  readonly fpsHistory: readonly number[];
}) {
  return (
    <>
      {hud !== null && (
        <HudSection level={4} heading="Scene instrumentation">
          <DebugOverlay readout={hud} />
        </HudSection>
      )}
      <FrameRateSection frames={frames} fills={fills} fpsHistory={fpsHistory} />
    </>
  );
}
