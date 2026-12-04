// The Hyades renderer spike, variant A (O-103 T-472): the 927 Hunt & Reffert 2024 members as plain round dots, seen from Earth, on the public API only (`astraeus`) and its experimental `addFixedPoints`.
// The scene is centred on Earth: the points are measured from the scene's centre, so Earth at the centre puts the opening view exactly where a visitor stands (the Sun, 1 au away, is not in the scene; at 47 pc that offset is far below a pixel).
// Dots: size from G and colour from BP-RP through `starMapping.ts`, the mapping every later variant shares. No picture, no blending, no flicker. Aldebaran is its own set, a foreground star and not one of the 927.
import { Scene, earth, type FixedPointInput, type Provenance } from "astraeus";
import { catalogueToPositionsKm, distancePc, memberEntries, type MemberRow } from "../../catalogue";
import { dotsFromPhotometry, gaiaFromJohnson } from "../../starMapping";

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

/** The scene: the members (927 dots), Aldebaran (one dot), the Earth view toward the cluster, no sky, time frozen at J2016.0. */
export function buildHyadesScene(snapshot: HyadesSnapshot, aldebaran: AldebaranRecord): Scene {
  if (aldebaran.member) throw new RangeError("Aldebaran is a foreground star and must not be flagged a member");
  const entries = memberEntries(snapshot.rows);
  const dots = dotsFromPhotometry(entries);
  const star = gaiaFromJohnson(aldebaran.vMag, aldebaran.bMinusV);
  const aldebaranDots = dotsFromPhotometry([star]);
  const scene = new Scene()
    .addBody(earth)
    .addFixedPoints({
      id: MEMBERS_ID,
      label: "Hyades members (927)",
      plane: "EQJ",
      positionsKm: catalogueToPositionsKm(entries),
      ...dots,
      selectable: memberCards(entries),
      provenance: memberProvenance,
    })
    .addFixedPoints({
      id: ALDEBARAN_ID,
      label: "Aldebaran (foreground)",
      plane: "EQJ",
      positionsKm: catalogueToPositionsKm([aldebaran]),
      ...aldebaranDots,
      selectable: [
        {
          index: 0,
          id: "aldebaran",
          label: "Aldebaran",
          description:
            "Aldebaran (HIP 21421) is a foreground star about 20 pc away, in front of the Hyades. It is NOT a cluster member and is not one of the 927. A red-orange giant.",
          showLabel: true,
        },
      ],
      provenance: aldebaranProvenance,
    })
    .setLook({ skyVisible: false })
    .setTimeline({ none: true, at: HYADES_EPOCH });
  scene.camera.lookOut("earth", OPENING);
  return scene;
}
