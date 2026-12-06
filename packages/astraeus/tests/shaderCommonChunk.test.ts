// O-112 T-517: a hand-written vertex shader that takes three's log-depth chunks also includes `<common>`, which declares `isPerspectiveMatrix` that `logdepthbuf_vertex` calls.
// Without it the shader fails to compile in a real browser (the catalogue browser step caught it on the floor grid and the boundary sphere), which happy-dom tests never see.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

const SRC = join(__dirname, "..", "src");

const sourceFiles = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return /\.tsx?$/.test(name) ? [path] : [];
  });

/** The `#include <logdepthbuf_pars_vertex>` lines of a file that no `#include <common>` comes before within the same template string. */
function missingCommon(source: string): number[] {
  const lines = source.split("\n");
  const missing: number[] = [];
  lines.forEach((line, i) => {
    if (!line.includes("#include <logdepthbuf_pars_vertex>")) return;
    let j = i - 1;
    while (j >= 0 && !lines[j]!.includes("`") && !lines[j]!.includes("#include <common>")) j -= 1;
    if (j < 0 || !lines[j]!.includes("#include <common>")) missing.push(i + 1);
  });
  return missing;
}

describe("hand-written vertex shaders with log-depth chunks include <common>", () => {
  it("holds for every file under src", () => {
    const broken = sourceFiles(SRC).flatMap((path) =>
      missingCommon(readFileSync(path, "utf8")).map((line) => `${relative(SRC, path)}:${line}`),
    );
    expect(broken).toEqual([]);
  });

  it("sees a shader that leaves <common> out (the check's own proof)", () => {
    expect(missingCommon("const V = `varying vec3 a;\n#include <logdepthbuf_pars_vertex>\nvoid main() {}`;")).toEqual([
      2,
    ]);
    expect(missingCommon("const V = `#include <common>\n#include <logdepthbuf_pars_vertex>\nvoid main() {}`;")).toEqual(
      [],
    );
    expect(
      missingCommon("const A = `#include <common>`;\nconst V = `varying vec3 a;\n#include <logdepthbuf_pars_vertex>`;"),
    ).toEqual([3]);
  });
});
