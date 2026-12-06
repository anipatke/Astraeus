// O-112 T-517: the README "Scale aids" example is real code. The lines between the README markers below are the README's code block after its import line, character for
// character, so `npm run typecheck` compiles the README example against the public types and this test builds it (the boundary sphere and distance line, their switches in the
// Display panel and their strengths as looks; T-522: no switchToggles block, owner 2026-12-06).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { boundarySphere, distanceLine, KM_PER_PC, Scene, sun, type FixedPointsInput } from "../src/api";
import { definitionOf } from "../src/api/definitionOf";

const README_IMPORT = 'import { boundarySphere, distanceLine, KM_PER_PC } from "astraeus";';

const cluster: FixedPointsInput = {
  id: "cluster",
  label: "Cluster",
  plane: "EQJ",
  positionsKm: [40 * KM_PER_PC, 0, 0, 42 * KM_PER_PC, 3 * KM_PER_PC, 0],
  colors: [1, 1, 1, 1, 1, 1],
  sizesPx: [2, 3],
  provenance: { sourceType: "illustrative", sources: ["Made up"], accuracy: "None claimed.", notes: "Fixture." },
} as FixedPointsInput;

/** The README example, run on a scene holding the Sun and a fixed-point set "cluster". */
function readmeExample(scene: Scene): Scene {
  // README:start
  scene.setSwitches({
    boundarySpheres: { place: "panel", label: "Sphere" },
    distanceLines: { place: "panel", on: false, label: "Line" },
  });
  scene.addParts([
    boundarySphere({ id: "edge", set: "cluster", radiusKm: 10 * KM_PER_PC, label: "10 pc" }),
    distanceLine({ id: "span", to: { set: "cluster" } }),
  ]);
  scene.setLook({ boundarySpheres: { opacity: 0.4 }, distanceLines: { opacity: 0.8 } });
  // README:end
  return scene;
}

/** The README's code block that follows the "Scale aids" heading. */
function readmeBlock(): string {
  const readme = readFileSync(join(__dirname, "..", "README.md"), "utf8");
  const section = readme.slice(readme.indexOf("### Scale aids"));
  const block = /```js\n([\s\S]*?)```/.exec(section);
  expect(block, "the Scale aids section has a js code block").not.toBeNull();
  return block![1]!;
}

describe("the README Scale aids example", () => {
  it("is this file's example, after the import line", () => {
    const source = readFileSync(__filename, "utf8");
    const marked = /\/\/ README:start\n([\s\S]*?)\n\s*\/\/ README:end/.exec(source)![1]!;
    const body = marked
      .split("\n")
      .map((line) => line.replace(/^ {2}/, ""))
      .join("\n");
    expect(readmeBlock()).toBe(`${README_IMPORT}\n\n${body}\n`);
  });

  it("builds: the sphere and line load, their switches sit in the Display panel and their strengths are looks", async () => {
    const definition = definitionOf(readmeExample(new Scene().addBody(sun).addFixedPoints(cluster)));
    await expect(definition.prepare!()).resolves.toBeUndefined();
    expect(definition.aids!.makers).toHaveLength(2);
    expect(definition.displaySwitches).toMatchObject({
      boundarySpheres: { place: "panel", label: "Sphere" },
      distanceLines: { place: "panel", on: false, label: "Line" },
    });
    expect(definition.look).toMatchObject({ boundarySpheres: { opacity: 0.4 }, distanceLines: { opacity: 0.8 } });
  });
});
