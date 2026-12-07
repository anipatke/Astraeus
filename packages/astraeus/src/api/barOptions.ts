import { SceneError } from "./errors";

/** The bar items an app may hide. */
export const BAR_HIDEABLE = ["info", "picker"] as const;

/** A name `BarOptions.hide` takes. */
export type BarItemName = (typeof BAR_HIDEABLE)[number];

/** Options of the viewer's bar. */
export interface BarOptions {
  /** Left out of the bar and Menu. Absent: shown. Unknown name: `bad-look`. */
  readonly hide?: readonly BarItemName[];
}

/**
 * Refuses a `bar` option whose `hide` is not a list of known item names (`bad-look`, naming the entry and the known names), as `developerTools.hide` does.
 * The code is `bad-look` because both are a list of names to leave out of the viewer; no code of its own was added.
 */
export function checkBarOptions(bar: BarOptions | undefined, where: string): void {
  if (bar === undefined) return;
  const known = BAR_HIDEABLE.join(", ");
  if (typeof bar !== "object" || bar === null)
    throw new SceneError("bad-look", `${where}: bar must be an object like { hide: ["info"] }; known names: ${known}`);
  const { hide } = bar;
  if (hide === undefined) return;
  if (!Array.isArray(hide))
    throw new SceneError("bad-look", `${where}: bar.hide must be a list of names; known names: ${known}`);
  for (const name of hide as readonly unknown[])
    if (!(BAR_HIDEABLE as readonly unknown[]).includes(name))
      throw new SceneError(
        "bad-look",
        `${where}: bar.hide: unknown name ${JSON.stringify(name)}; known names: ${known}`,
      );
}
