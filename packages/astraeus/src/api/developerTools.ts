import { SceneError } from "./errors";

/** `developerTools` on, less what `hide` names: sections (`DEVELOPER_SECTIONS`) or controls by look name or switch id. An unknown name is `bad-look` and nothing is drawn. */
export interface DeveloperToolsOptions {
  /** Left out of the drawer; a section with every control hidden goes too. */
  readonly hide?: readonly string[];
}

/**
 * Refuses `developerTools` whose `hide` is not a list of drawer section, look or switch names (`bad-look`, naming the entry and the known names).
 * The names live with the drawer's code, fetched here only when `hide` is given, so the first-open code does not grow with the drawer.
 */
export async function checkDeveloperTools(
  tools: boolean | DeveloperToolsOptions | undefined,
  where: string,
): Promise<void> {
  if (typeof tools !== "object") return;
  const fault = (await import("../app/DeveloperDrawer")).developerToolsFault(tools);
  if (fault !== undefined) throw new SceneError("bad-look", `${where}: developerTools.hide: ${fault}`);
}
