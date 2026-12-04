// The Hyades renderer spike (O-103): the 927 Hunt & Reffert 2024 members seen from Earth, on the public API only (`astraeus`) and its experimental `addFixedPoints`.
// The scene is centred on Earth: the points are measured from the scene's centre, so Earth at the centre puts the opening view exactly where a visitor stands (the Sun, 1 au away, is not in the scene; at 47 pc that offset is far below a pixel).
// Three renderers (T-473, `starGlow.ts`), chosen by address (`&variant=`; the site opens C, the owner's design): A plain dots (T-472), B Star Explorer's glow on every star, C dots with the glow on the brightest members
// at G <= 6, at most 5% of those shown. Which members: the main cluster (within 9 pc of the HR24 centre) or all 927 (`membership.ts`, the bar's toggle).
// Every variant sizes and colours through `starMapping.ts`. Aldebaran is its own sets, a foreground star and not one of the 927; it follows the members' magnitude rule (glow in B and C, spikes) but is never counted in C's 5% ceiling.
import {
  Scene,
  actions,
  earth,
  panel,
  type CameraPose,
  type FixedPointInput,
  type FixedPointsInput,
  type Provenance,
} from "astraeus";
import { KM_PER_PARSEC, catalogueToPositionsKm, distancePc, memberEntries, type MemberRow } from "../../catalogue";
import {
  dotSet,
  glowSets,
  curatedRichIndices,
  variantSets,
  type StarGroup,
  type Stars,
  type Variant,
} from "../../starGlow";
import { getStarPictures, type StarPictures } from "../../starGlowTextures";
import { DEFAULT_SIZES, gaiaFromJohnson, type StarSizes } from "../../starMapping";
import {
  EARTH_SCALE_VIEW,
  SIDE_ON_CAMERA,
  earthAidFigures,
  isCoreOnly,
  isSideOn,
  rowsInsideSphere,
  scaleMeasures,
  scalePicker,
  sideOnAidSets,
  type ScaleMode,
} from "./scaleCheck";
import { membershipPicker, membershipText, rowsShown, type Membership } from "./membership";
import { BAR_PARTS, type FlyTargets } from "./hyadesBar";
import { MOON_SWITCH, hyadesMoon } from "./moonToggle";

/** The member data file's shape (data/hyades-hr24.json). */
export interface HyadesSnapshot {
  readonly rows: readonly MemberRow[];
}
/** The Aldebaran record's shape (data/aldebaran.json). */
export interface AldebaranRecord {
  readonly name: string;
  readonly hip: number;
  readonly member: boolean;
  readonly raDeg: number;
  readonly decDeg: number;
  readonly parallaxMas: number;
  readonly vMag: number;
  readonly bMinusV: number;
}

export const HYADES_LABEL = "Hyades (renderer spike)";
export const MEMBERS_ID = "hyades-members";
export const ALDEBARAN_ID = "hyades-aldebaran";
/** J2016.0, the epoch of the Gaia DR3 positions (UTC vs TT is a 69 s difference, far below what this view shows). */
export const HYADES_EPOCH = "2016-01-01T12:00:00Z";
/** Where the view opens: the median member direction (T-471) in J2000 degrees, 40 degrees across so the cluster and its halo fill the view. */
export const OPENING = { direction: { raDeg: 68.97, decDeg: 15.85 }, fovDeg: 40 } as const;
/** Variant C's curated subset: the members at or brighter than this G (42 of the 927, under the 5% ceiling of 46). */
export const RICH_MAX_G_MAG = 6;

/** How the scene is drawn and where it opens. */
export interface HyadesOptions {
  /** The renderer (default A). */
  readonly variant?: Variant;
  /** Opens at this pose (the camera a switch carried over) instead of the Earth view toward the cluster. */
  readonly startView?: CameraPose;
  /** The glow pictures for B and C (default: drawn on the page's canvas, `getStarPictures`). */
  readonly pictures?: StarPictures;
  /** The developer scale check (T-476, `scaleCheck.ts`): its view and members, its display aids and its picker in place of the renderer switch. Absent: the normal scene. */
  readonly scale?: ScaleMode;
  /** Draws the Earth marker (default false, as T-472 and T-476 built the scene; the site turns it on). Never in the side-on scale view, which has its own Earth mark. */
  readonly earthMarker?: boolean;
  /** Starts the bar's Moon toggle on (default off); the normal scene only. */
  readonly moon?: boolean;
  /** The two ends of the star size scale (default `DEFAULT_SIZES`, 9 and 2 px), for every variant alike. */
  readonly sizes?: StarSizes;
  /** Which members (default "all", the whole catalogue as T-472 drew it; the site opens "main" unless the address says `members=all`). Ignored in the scale check, which picks its own. */
  readonly membership?: Membership;
}

/** The five member cards: stars cross-matched by position (within 0.3 arcmin) and magnitude in the 927 (T-472 evidence). `gaiaDr3` is the matched Gaia DR3 id. */
export const TEST_STARS = [
  { id: "gamma-tau", label: "γ Tauri", gaiaDr3: "3312052249215275904" },
  { id: "delta1-tau", label: "δ¹ Tauri", gaiaDr3: "3314024566919613952" },
  { id: "epsilon-tau", label: "ε Tauri", gaiaDr3: "48026706558487040" },
  { id: "theta1-tau", label: "θ¹ Tauri", gaiaDr3: "3312748824193704832" },
  { id: "theta2-tau", label: "θ² Tauri", gaiaDr3: "3312744219988782720" },
] as const;

const memberProvenance: Provenance = {
  sourceType: "observed",
  sources: [
    "Hunt & Reffert 2024, A&A 686, A42 (VizieR J/A+A/686/A42, members of Melotte 25), from Gaia DR3 (ESA/Gaia/DPAC)",
  ],
  accuracy:
    "ICRS positions at J2016.0; each distance is 1/parallax, every parallax error under 10%. Dot colour is from BP-RP and size from G through a display mapping, not a measured colour.",
  notes: "All 927 members of the catalogue, 386 of them inside the tidal radius.",
};
/** The member set's name and provenance notes: all 927, or (scale check) the ones inside 9 pc of the centre. */
interface MemberText {
  readonly label: string;
  readonly notes: string;
}
const ALL_MEMBERS: MemberText = { label: "Hyades members (927)", notes: memberProvenance.notes };
const aldebaranProvenance: Provenance = {
  sourceType: "observed",
  sources: [
    "Hipparcos new reduction, van Leeuwen 2007 (VizieR I/311/hip2); V from ESA 1997 (I/239/hip_main)",
    "Gaia G and BP-RP derived from V and B-V (Gaia DR3 documentation photometric relations, Riello et al. 2021)",
  ],
  accuracy:
    "Position at J1991.25, not propagated (about 5 arcsec by J2016.0). Gaia does not measure this star (saturated); its dot colour and size use a converted G and BP-RP, good to about 0.07 mag.",
  notes: "A foreground star about 20 pc away. Not a Hyades member and not one of the 927.",
};

const aldebaranCard: FixedPointInput = {
  index: 0,
  id: "aldebaran",
  label: "Aldebaran",
  description:
    "Aldebaran (HIP 21421) is a foreground star about 20 pc away, in front of the Hyades. It is NOT a cluster member and is not one of the 927. A red-orange giant.",
  // One label: the set's own ("Aldebaran (foreground)") stands at the star.
  showLabel: false,
};

/** The member set's cards: the five test stars found in the member rows by Gaia DR3 id. */
function memberCards(entries: ReturnType<typeof memberEntries>): FixedPointInput[] {
  return TEST_STARS.map((star) => {
    const index = entries.findIndex((entry) => entry.gaiaDr3 === star.gaiaDr3);
    if (index < 0) throw new RangeError(`${star.label}: Gaia DR3 ${star.gaiaDr3} is not among the members`);
    const row = entries[index]!;
    const description =
      `${star.label} is a Hyades member (Hunt & Reffert 2024, from Gaia DR3 ${star.gaiaDr3}). ` +
      `G ${row.gMag.toFixed(2)}, BP-RP ${row.bpRp.toFixed(2)}, distance ${distancePc(row.parallaxMas).toFixed(1)} pc (1/parallax).`;
    return { index, id: star.id, label: star.label, description, showLabel: true };
  });
}

/** The Earth marker's id, its point's id, and its colour (a bright blue-green no star mapping gives, owner: "a bright blue / green colour zoomed out"). */
export const EARTH_MARKER_ID = "hyades-earth-marker";
export const EARTH_MARKER_POINT_ID = "earth-marker";
export const EARTH_MARKER_RGB = [0x3e / 255, 0xe6 / 255, 0xc8 / 255] as const; // #3ee6c8
export const EARTH_MARKER_SIZE_PX = 6;
/**
 * Where the stars are seen from, once the camera has left Earth (owner: "earth needs a label"): one bright blue-green point at the scene's centre with the label "Earth".
 * A display aid, not a star: its own unlisted set, never counted, never sized by the star mapping, the same in every variant. From the opening view the camera stands at
 * this point, which is then behind the near plane: neither the point nor its label is drawn there.
 */
const earthMarker: FixedPointsInput = {
  id: EARTH_MARKER_ID,
  label: "Earth (marker)",
  plane: "EQJ",
  listed: false,
  positionsKm: [0, 0, 0],
  colors: [...EARTH_MARKER_RGB],
  sizesPx: [EARTH_MARKER_SIZE_PX],
  selectable: [
    {
      index: 0,
      id: EARTH_MARKER_POINT_ID,
      label: "Earth",
      description:
        "Earth: where every star here is seen from (the opening view stands here). A marker drawn to find it from afar, not a star and not counted.",
      showLabel: true,
    },
  ],
  provenance: {
    sourceType: "illustrative",
    sources: ["Display aid: the scene's centre, Earth (the star positions are measured from it)."],
    accuracy: "Exact place (the scene's centre); the colour and size are a display choice.",
    notes: "A marker, not catalogue data, never counted with the stars.",
  },
};

/** One parsec in the camera's orbit distance unit (Earth radii, 6,371 km). */
const PARSEC_EARTH_RADII = KM_PER_PARSEC / 6371;

const orbit = (focus: string, pc: number) => ({
  focus,
  azimuthDeg: 0,
  elevationDeg: 20,
  distance: pc * PARSEC_EARTH_RADII,
});

/** Where the bar's fly buttons take the camera: the cluster's middle from 10 pc out, and the opening view from Earth. */
export const FLY_TARGETS: FlyTargets = { core: orbit(MEMBERS_ID, 10), earth: { lookOut: "earth", ...OPENING } };

/** The scale check's Camera panel (T-476; the normal scene has the bar's fly buttons instead): the Earth view, the cluster core, close to γ Tauri, and its own view. */
function cameraPanel(scale: ScaleMode) {
  return panel({
    id: "hyades-camera",
    button: { label: "Camera", shortLabel: "Cam" },
    title: "Camera",
    blocks: [
      actions({
        id: "hyades-fly",
        actions: [
          { id: "earth-view", label: "From Earth (the opening view)", camera: FLY_TARGETS.earth },
          { id: "cluster-core", label: "Fly to the cluster core", camera: FLY_TARGETS.core },
          { id: "near-gamma", label: "Close to γ Tauri", camera: orbit("gamma-tau", 1) },
          isSideOn(scale)
            ? { id: "scale-side-on", label: "Side-on (scale check)", camera: SIDE_ON_CAMERA }
            : {
                id: "scale-earth",
                label: "From Earth, on the HR24 centre (scale check)",
                camera: { lookOut: "earth", ...EARTH_SCALE_VIEW },
              },
        ],
      }),
    ],
  });
}

/** The sets of one variant: the members (cards on the base set, rich subset G <= 6 in C) then Aldebaran (its card on its base set; in C its dot plus the glow, outside the ceiling). */
export function hyadesSets(
  snapshot: HyadesSnapshot,
  aldebaran: AldebaranRecord,
  variant: Variant,
  pictures: () => StarPictures,
  memberText: MemberText = ALL_MEMBERS,
  sizes: StarSizes = DEFAULT_SIZES,
): FixedPointsInput[] {
  const entries = memberEntries(snapshot.rows);
  const members: Stars = {
    positionsKm: catalogueToPositionsKm(entries),
    gMag: entries.map((entry) => entry.gMag),
    bpRp: entries.map((entry) => entry.bpRp),
  };
  const memberGroup: StarGroup = {
    id: MEMBERS_ID,
    label: memberText.label,
    // No set label or menu item: a label at the members' middle crowded out the card stars' labels; the camera menu and the bar's Fly to core still fly to the set.
    listed: false,
    provenance: { ...memberProvenance, notes: memberText.notes },
    selectable: memberCards(entries),
  };
  const star = gaiaFromJohnson(aldebaran.vMag, aldebaran.bMinusV);
  const foreground: Stars = {
    positionsKm: catalogueToPositionsKm([aldebaran]),
    gMag: [star.gMag],
    bpRp: [star.bpRp],
  };
  const aldebaranGroup: StarGroup = {
    id: ALDEBARAN_ID,
    label: "Aldebaran (foreground)",
    provenance: aldebaranProvenance,
    selectable: [aldebaranCard],
  };
  if (variant === "A") return [dotSet(memberGroup, members, sizes), dotSet(aldebaranGroup, foreground, sizes)];
  const glow = pictures();
  const rich = curatedRichIndices(members.gMag, RICH_MAX_G_MAG);
  const aldebaranSets =
    variant === "B"
      ? variantSets("B", aldebaranGroup, foreground, glow, [], sizes)
      : [
          dotSet(aldebaranGroup, foreground, sizes),
          ...glowSets(
            foreground,
            glow,
            {
              prefix: `${ALDEBARAN_ID}-rich`,
              coreId: `${ALDEBARAN_ID}-rich-core`,
              coreLabel: "Aldebaran (foreground): core",
              coreIsBase: false,
            },
            aldebaranGroup,
            undefined,
            sizes,
          ),
        ];
  return [...variantSets(variant, memberGroup, members, glow, rich, sizes), ...aldebaranSets];
}

/** The members shown and what their set says: the scale check's own choice, else the membership (default all). */
function shownMembers(
  all: readonly MemberRow[],
  options: HyadesOptions,
): { rows: readonly MemberRow[]; memberText: MemberText } {
  const scale = options.scale;
  if (scale === undefined) {
    const membership = options.membership ?? "all";
    return { rows: rowsShown(all, membership), memberText: membershipText(all, membership) };
  }
  if (!isCoreOnly(scale)) return { rows: all, memberText: ALL_MEMBERS };
  const rows = rowsInsideSphere(all);
  return {
    rows,
    memberText: {
      label: `Hyades members inside 9 pc of the centre (${rows.length} of ${all.length})`,
      notes: `Scale check: the ${rows.length} of the ${all.length} members within 9 pc of the HR24 cluster centre; the others are left out, none is moved.`,
    },
  };
}

/** The display aids: the Earth marker when asked (not side-on, which has its own Earth mark), and the scale check's aids. */
function addAids(scene: Scene, options: HyadesOptions, shown: number, all: readonly MemberRow[]): void {
  const scale = options.scale;
  if (options.earthMarker === true && (scale === undefined || !isSideOn(scale))) scene.addFixedPoints(earthMarker);
  if (scale === undefined) {
    // The Moon reference behind the bar's "Moon" button (`hyadesBar.ts`), which flips the built-in sky-figures switch (this is the scene's only figure); the switch itself
    // sits in the Developer drawer only, so the bar shows the named button rather than the switch's icon (owner, 2026-12-04).
    scene
      .addSkyFigures([hyadesMoon])
      .setSwitches({ [MOON_SWITCH]: { place: "developer", on: options.moon === true, label: "Moon" } });
    return;
  }
  if (isSideOn(scale)) for (const set of sideOnAidSets(shown, scaleMeasures(all))) scene.addFixedPoints(set);
  else scene.addSkyFigures(earthAidFigures());
}

/** The scene: the members (927 stars), Aldebaran (one), the variant switch, the Earth view toward the cluster (or the carried pose), no sky, time frozen at J2016.0. */
export function buildHyadesScene(
  snapshot: HyadesSnapshot,
  aldebaran: AldebaranRecord,
  options: HyadesOptions = {},
): Scene {
  if (aldebaran.member) throw new RangeError("Aldebaran is a foreground star and must not be flagged a member");
  const variant = options.variant ?? "A";
  const scale = options.scale;
  const { rows, memberText } = shownMembers(snapshot.rows, options);
  const scene = new Scene().addBody(earth);
  for (const set of hyadesSets(
    { rows },
    aldebaran,
    variant,
    () => options.pictures ?? getStarPictures(),
    memberText,
    options.sizes,
  ))
    scene.addFixedPoints(set);
  addAids(scene, options, rows.length, snapshot.rows);
  scene
    .setLook({ skyVisible: false })
    .setTimeline({ none: true, at: HYADES_EPOCH })
    .setPicker(scale === undefined ? membershipPicker(snapshot.rows, options.membership ?? "all") : scalePicker(scale));
  scene.camera.setFocusChoices([MEMBERS_ID]).setFollowChoices([]);
  // The normal scene's bar: the membership toggle (the picker), Fly to core, Fly to Earth and Sizes; the scale check keeps T-476's Camera panel.
  scene.addParts(scale === undefined ? [...BAR_PARTS] : [cameraPanel(scale)]);
  // The side-on camera stands at a display-aid point, which an opening camera cannot name: the scale check opens from Earth and the host turns it side-on (`showSideOn`).
  if (scale !== undefined) scene.camera.lookOut("earth", EARTH_SCALE_VIEW);
  else if (options.startView === undefined) scene.camera.lookOut("earth", OPENING);
  else scene.camera.setStartView(options.startView);
  return scene;
}
