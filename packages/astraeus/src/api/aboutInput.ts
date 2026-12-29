import { SceneError } from "./errors";
import { isPlainObject } from "./plainObject";
import { isText, absentOr } from "./inputChecks";
import { given } from "./given";

/** An optional list, each entry read by `read`, frozen; undefined when it was left out. */
const frozenMap = <T, R>(
  list: readonly T[] | undefined,
  read: (entry: T, index: number) => R,
): readonly R[] | undefined => list && Object.freeze(list.map(read));

/** The title and About content (`Scene.setAbout`): the bar's title opens the panel, which ends with "Built with Astraeus" and the engine's version. Without one a phone's title place shows the selected object. */
export interface AboutInput {
  /** The bar's title. */
  readonly title: string;
  /** Used when the bar is tight (then "i"). */
  readonly shortTitle?: string;
  /** A line of status. */
  readonly status?: string;
  /** Credits; an http(s) `url` adds a Source link. */
  readonly credits?: readonly { readonly text: string; readonly url?: string }[];
  /** Links; `url` is http(s). */
  readonly links?: readonly { readonly text: string; readonly url: string }[];
}

const isWebAddress = (value: unknown): value is string => typeof value === "string" && /^https?:\/\/\S+$/i.test(value);

/** Checks an About and returns a frozen copy of it; throws `bad-about` naming the field. `who` names the call in the message. */
export function checkedAbout(input: AboutInput, who: string): AboutInput {
  const bad = (message: string): SceneError => new SceneError("bad-about", `${who}: ${message}`);
  if (!isPlainObject(input)) throw bad("give an { title, shortTitle?, status?, credits?, links? } object");
  if (!isText(input.title)) throw bad("title must be a non-empty string");
  if (!absentOr(input.shortTitle, isText)) throw bad("shortTitle must be a non-empty string when given");
  if (input.status !== undefined && typeof input.status !== "string") throw bad("status must be a string when given");
  if (!absentOr(input.credits, Array.isArray)) throw bad("credits must be a list when given");
  if (!absentOr(input.links, Array.isArray)) throw bad("links must be a list when given");
  const credits = frozenMap(input.credits, (credit, index) => {
    if (!isPlainObject(credit)) throw bad(`credits[${index}] must be a { text, url? } object`);
    if (!isText(credit.text)) throw bad(`credits[${index}].text must be a non-empty string`);
    if (!absentOr(credit.url, isWebAddress))
      throw bad(`credits[${index}].url must be an http or https address when given`);
    return Object.freeze({ text: credit.text, ...given({ url: credit.url as string | undefined }) });
  });
  const links = frozenMap(input.links, (link, index) => {
    if (!isPlainObject(link)) throw bad(`links[${index}] must be a { text, url } object`);
    if (!isText(link.text)) throw bad(`links[${index}].text must be a non-empty string`);
    if (!isWebAddress(link.url)) throw bad(`links[${index}].url must be an http or https address`);
    return Object.freeze({ text: link.text, url: link.url });
  });
  return Object.freeze({
    title: input.title,
    ...given({ shortTitle: input.shortTitle, status: input.status }),
    ...given({ credits, links }),
  });
}
