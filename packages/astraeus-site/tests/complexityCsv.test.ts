// The Code Health complexity reading (O-120): the converter lists every function ESLint sees, and never reads a file it cannot parse as simple code.
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";

const project = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const folders: string[] = [];
afterEach(() => folders.splice(0).forEach((folder) => rmSync(folder, { recursive: true })));

/** Runs the converter over made-up files; `rows` holds [score, file, function, start line]. */
function read(files: Record<string, string>) {
  const root = mkdtempSync(join(tmpdir(), "complexity-csv-"));
  folders.push(root);
  for (const [name, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, name)), { recursive: true });
    writeFileSync(join(root, name), text);
  }
  const out = join(root, "report/out.csv");
  const tool = ["--require", "./tools/lint/use-typescript6.cjs", "tools/health/complexity-csv.mjs"];
  const run = spawnSync("node", [...tool, "--root", root, "--out", out], { cwd: project, encoding: "utf8" });
  const rows =
    run.status === 0
      ? readFileSync(out, "utf8")
          .trim()
          .split("\n")
          .map((line) => [...`,${line}`.matchAll(/,(?:"((?:[^"]|"")*)"|([^,]*))/g)].map((cell) => cell[1] ?? cell[2]))
      : [];
  return { status: run.status, error: run.stderr, rows };
}
const branches = (count: number) => Array.from({ length: count }, (_, i) => `if (x === ${i}) return ${i};`).join(" ");

describe("complexity-csv", () => {
  it("lists every function in 11 columns: simple, unnamed, hidden by a comment, JSX and generic arrows", () => {
    const { status, rows } = read({
      "a.ts": `export function busy(x: number) { ${branches(24)} return -1; }\nexport const same = <T,>(x: T): T => x;\n[1].map((x) => x);`,
      "b.tsx": `export function View({ on }: { on: boolean }) { return <p>{on ? "yes" : "no"}</p>; }\nexport function After() { return <br />; }`,
      "c.cjs": `// eslint-disable-next-line complexity\nmodule.exports = function hidden(x) { ${branches(21)} };`,
    });
    expect(status).toBe(0);
    expect(new Set(rows.map((row) => row.length))).toEqual(new Set([11]));
    expect(rows.map((row) => [Number(row[1]), row[6], row[7], Number(row[9])])).toEqual([
      [25, "a.ts", "Function 'busy'", 1],
      [1, "a.ts", "Arrow function", 2],
      [1, "a.ts", "Arrow function", 3],
      [2, "b.tsx", "Function 'View'", 1],
      [1, "b.tsx", "Function 'After'", 2],
      [22, "c.cjs", "Function 'hidden'", 2],
    ]);
  });

  it("skips what the health config skips", () => {
    const { rows } = read({
      "a.ts": "export const a = () => 1;",
      "coverage/b.ts": "export const b = () => 1;",
      "packages/p/dist/c.js": "export const c = () => 1;",
    });
    expect(rows.map((row) => row[6])).toEqual(["a.ts"]);
  });

  it("fails, and says where, on a file it cannot parse; fails on an empty scan", () => {
    const broken = read({ "a.ts": "export const a = () => 1;", "b.ts": "export function (" });
    expect(broken.status).toBe(1);
    expect(broken.error).toContain("b.ts:1:");
    expect(read({ "a.ts": "export const a = 1;" }).status).toBe(1);
  });

  it("is what the health config runs, with Good and Watch at the lint gate's limit", () => {
    const config = JSON.parse(readFileSync(join(project, ".savepoint/health/config.json"), "utf8"));
    const complexity = config.capabilities.find((each: { capability: string }) => each.capability === "complexity");
    const limit = Number(
      /complexity: \["error", (\d+)\]/.exec(readFileSync(join(project, "eslint.config.js"), "utf8"))![1],
    );
    expect(complexity).toMatchObject({ name: "eslint", executable: "node", thresholds: { good: limit, watch: limit } });
    expect(complexity.args).toContain("tools/health/complexity-csv.mjs");
  });
});
