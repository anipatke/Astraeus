// I-218 (C-231): every demo's About credit lines are Data page Credits rows. The About lists each `- ` line of the credit file the site's entry imports for a demo
// (`creditLines`), so a notes file fed in by mistake would show its notes to visitors as credits. The rule reads the files the entry actually imports (every
// `import("<package>/credits/<file>?raw")` in main.tsx), so a new demo is covered the day it is wired in, and holds each line to a row of assets.html's Credits
// section: "<row title>, <row label>: <row text>", ending with its source link.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import html from "../assets.html?raw";
import { creditLines } from "../src/demoAbout";

const MAIN = readFileSync(new URL("../src/main.tsx", import.meta.url), "utf8");

const decode = (text: string): string =>
  text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ");

/** Each Credits row of the Data page as the line a credit file carries for it (before its link). */
export function creditRows(page: string): Set<string> {
  const section = page.slice(page.indexOf("<h2>Credits</h2>"), page.indexOf("<h2>How it is made</h2>"));
  const rows = new Set<string>();
  for (const m of section.matchAll(
    /<div class="row"><div><h3>(.*?)<\/h3><span class="sub">(.*?)<\/span><\/div><p class="lic">(.*?)<\/p>/g,
  ))
    rows.add(`${decode(m[1]!)}, ${decode(m[2]!)}: ${decode(m[3]!)}`);
  return rows;
}

/** The credit files the site's entry imports for a demo's About, as `<package>/credits/<file>`. */
export const aboutCreditFiles = (main: string): string[] =>
  [...main.matchAll(/import\("([\w-]+\/credits\/[\w.-]+)\?raw"\)/g)].map((m) => m[1]!);

/** The lines of a credit file that are not a Data page Credits row, or carry no source link. */
export const strayCreditLines = (file: string, rows: ReadonlySet<string>): string[] =>
  creditLines(file)
    .filter((line) => !rows.has(line.text) || line.url === undefined)
    .map((line) => line.text);

/** A workspace package file by its `<package>/<path>` name. */
const read = (path: string): string => readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");

describe("every demo's About credit lines are Data page Credits rows (I-218)", () => {
  const rows = creditRows(html);
  const files = aboutCreditFiles(MAIN);

  it("reads the four demos' credit files from the site's entry", () => {
    expect(rows.size).toBeGreaterThan(10);
    expect(files.sort()).toEqual([
      "astraeus-demo-apollo11/credits/CREDITS.md",
      "astraeus-demo-hyades/credits/CREDITS.md",
      "astraeus-demo-planets/credits/CREDITS.md",
      "astraeus-demo-showers/credits/CREDITS.md",
    ]);
  });

  it("lists in each file only Data page rows, each with its source link", () => {
    for (const path of files) {
      expect(creditLines(read(path)).length, path).toBeGreaterThan(0);
      expect(strayCreditLines(read(path), rows), path).toEqual([]);
    }
  });

  it("gives the Hyades About exactly the Data page's three Hyades rows", () => {
    const titles = creditLines(read("astraeus-demo-hyades/credits/CREDITS.md")).map((line) => line.text.split(",")[0]);
    expect(titles).toEqual(["Hyades stars (Gaia DR3)", "Hyades membership", "Aldebaran (Hipparcos)"]);
  });

  it("fails for a planted non-credit line, and for a notes file wired in as credits", () => {
    const planted = `${read("astraeus-demo-hyades/credits/CREDITS.md")}\n- \`src/stress.ts\` is synthetic: made-up points, never data.\n`;
    expect(strayCreditLines(planted, rows)).toEqual(["`src/stress.ts` is synthetic: made-up points, never data."]);
    expect(strayCreditLines(read("astraeus-demo-hyades/credits/hyades.md"), rows).length).toBeGreaterThan(10);
  });
});
