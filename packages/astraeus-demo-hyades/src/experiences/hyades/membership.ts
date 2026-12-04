// Which Hyades stars the spike shows (O-103 T-473, owner 2026-12-04: "Main cluster, all 927 as toggle (Recommended)"): by default the main cluster, the HR24 members within
// 9 pc of the HR24 centre (the scale check's sphere, `rowsInsideSphere`: one rule, one place); "all" shows the whole 927-star catalogue list.
// The choice is the bar's picker (owner: "I want the main cluster /all as a toggle"), carried in the address (`&members=all`); a press reopens with the camera carried.
import type { CameraPose, PickerInput, ViewerHandle } from "astraeus";
import { memberEntries, type MemberRow } from "../../catalogue";
import { SPHERE_PC, rowsInsideSphere } from "./scaleCheck";

/** The address parameter. */
export const MEMBERS_PARAM = "members";
export const MEMBERSHIPS = ["main", "all"] as const;
export type Membership = (typeof MEMBERSHIPS)[number];

/** The membership a page address asks for: `members=all` is all 927; anything else the main cluster. */
export function membershipFromSearch(search: string): Membership {
  return new URLSearchParams(search).get(MEMBERS_PARAM) === "all" ? "all" : "main";
}

/** The rows shown: the main cluster (within 9 pc of the centre; rows left out, none moved) or all of them. */
export function rowsShown(rows: readonly MemberRow[], membership: Membership): readonly MemberRow[] {
  return membership === "all" ? rows : rowsInsideSphere(rows);
}

const median = (values: number[]): number => {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)]!;
};

/** What the members' set says it is: its label and its provenance notes (which set, the 9 pc rule, and the outer candidates' membership probabilities). */
export function membershipText(rows: readonly MemberRow[], membership: Membership): { label: string; notes: string } {
  const main = new Set(rowsInsideSphere(rows));
  const probability = (inside: boolean) =>
    median(memberEntries(rows.filter((row) => main.has(row) === inside)).map((entry) => entry.membershipProbability));
  const outer = rows.length - main.size;
  const rule =
    `The main cluster is the ${main.size} catalogue members within ${SPHERE_PC} pc of the HR24 cluster centre (just over its 8.6 pc tidal radius). ` +
    `The other ${outer} are wider catalogue candidates: their median membership probability is ${probability(false).toFixed(2)} (inside: ${probability(true).toFixed(2)}), ` +
    "so they are shown as candidates, not called tidal-tail members.";
  return membership === "all"
    ? {
        label: `Hyades: all catalogue candidates (${rows.length})`,
        notes: `Shown: all ${rows.length} catalogue candidates. ${rule}`,
      }
    : {
        label: `Hyades main cluster (${main.size} of ${rows.length})`,
        notes: `Shown: the main cluster, ${main.size} of the ${rows.length} catalogue members; the others are left out, none is moved. ${rule}`,
      };
}

/** The bar's two-state toggle: the main cluster or all, with the shown one pressed (short labels for a phone's bar). */
export function membershipPicker(rows: readonly MemberRow[], shown: Membership): PickerInput {
  return {
    id: MEMBERS_PARAM,
    label: "Stars shown",
    options: [
      { value: "main", label: `Main cluster (${rowsInsideSphere(rows).length})`, shortLabel: "Main" },
      { value: "all", label: `All ${rows.length}`, shortLabel: "All" },
    ],
    value: shown,
  };
}

/** Listens to the toggle: a press on the other choice hands `open` it and the camera pose now. Returns what stops it. */
export function onMembershipPick(
  handle: Pick<ViewerHandle, "onPick" | "camera">,
  open: (membership: Membership, camera: CameraPose | undefined) => void,
): () => void {
  return handle.onPick(({ picker, value }) => {
    const chosen = MEMBERSHIPS.find((membership) => membership === value);
    if (picker === MEMBERS_PARAM && chosen !== undefined) open(chosen, handle.camera);
  });
}
