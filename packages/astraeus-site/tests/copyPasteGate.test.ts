// The copy-paste gate (O-121): it fails above its limit and names the repeats, passes below it, never passes on nothing read, and runs with the lint gate.
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";

const project = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const folders: string[] = [];
afterEach(() => folders.splice(0).forEach((folder) => rmSync(folder, { recursive: true })));

function gate(files: Record<string, string>, args = (root: string) => ["--root", root]) {
  const root = mkdtempSync(join(tmpdir(), "copy-paste-gate-"));
  folders.push(root);
  for (const [name, text] of Object.entries(files)) writeFileSync(join(root, name), text);
  const run = spawnSync("node", ["tools/health/copy-paste.mjs", ...args(root)], { cwd: project, encoding: "utf8" });
  return { status: run.status, said: run.stdout + run.stderr };
}
/** `count` lines of code no other `name` repeats. */
const code = (name: string, count: number) =>
  Array.from({ length: count }, (_, i) => `export const ${name}${i} = ${name}(${i} * ${i + 7}, "${name}-${i}");`).join(
    "\n",
  );

describe("the copy-paste gate", () => {
  it("fails above 3 percent and names both places", () => {
    const { status, said } = gate({ "a.ts": code("a", 40), "b.ts": `${code("a", 40)}\n${code("b", 40)}` });
    expect(status).toBe(1);
    expect(said).toMatch(/lines: [ab]\.ts:1 and [ab]\.ts:1/);
  });
  it("passes when little is repeated", () => {
    const { status, said } = gate({
      "a.ts": `${code("a", 400)}\n${code("s", 8)}`,
      "b.ts": `${code("b", 400)}\n${code("s", 8)}`,
    });
    expect(said).toMatch(/copy-paste: [0-2]\.\d\d%/);
    expect(status).toBe(0);
  });
  it("fails when it reads nothing", () => expect(gate({}).status).toBe(1));
  it.each<[string, (root: string) => string[]]>([
    ["no folder", () => ["--root"]],
    ["an empty folder", () => ["--root", ""]],
    ["the equals form", (root) => [`--root=${root}`]],
    ["a mistyped option", (root) => ["--rot", root]],
    ["a folder alone", (root) => [root]],
    ["two folders", (root) => ["--root", root, "--root", root]],
    ["something after the folder", (root) => ["--root", root, "x"]],
  ])("refuses %s, and reads nothing (I-247)", (_name, args) => {
    const { status, said } = gate({ "a.ts": code("a", 400) }, args);
    expect(status).toBe(1);
    expect(said).toMatch(/^copy-paste: use --root <folder>, or nothing for the whole project; got /);
  });
  it("runs with the lint gate, on the health config's Good line", () => {
    expect(JSON.parse(readFileSync(join(project, "package.json"), "utf8")).scripts.lint).toContain(
      "&& node tools/health/copy-paste.mjs",
    );
  });
});
