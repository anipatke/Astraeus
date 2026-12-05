// I-219 (C-231): the real-data demos a public build keeps, read from the one source the site uses: the keys of the `DEMOS` record in src/main.tsx (`?experience=<key>`).
// The smoke step opens one view per key, so a demo made public is smoke-loaded the day it is wired in; the limits guard (tests/publicPageSets.test.ts) reads the same keys.
import { readFileSync } from "node:fs";

/** The keys of main.tsx's `DEMOS` record, in source order, from the file's text. */
export function demoKeys(main) {
  const demos = main.match(/^const DEMOS\b[^\n]*\{\n([\s\S]*?)\n\};/m)?.[1] ?? "";
  return [...demos.matchAll(/^ {2}"?([\w-]+)"?: async/gm)].map((match) => match[1]);
}

/** The `DEMOS` keys of the site's own src/main.tsx. */
export const siteDemoKeys = () => demoKeys(readFileSync(new URL("../../src/main.tsx", import.meta.url), "utf8"));

/** One smoke view per demo key: `<appUrl>?experience=<key>`, checked like every other scene view. */
export const demoViews = (appUrl, keys) =>
  keys.map((key) => ({ id: key, url: `${appUrl}?experience=${key}`, scene: true }));
