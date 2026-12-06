// O-110 T-503: a card fact's value may be a list of lines. One shared check serves every input that takes card facts; the card draws one line per entry, and rows are keyed by position.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Scene, SceneError, earth, sun } from "../src/api";
import { definitionOf } from "../src/api/definitionOf";
import type { InfoView } from "../src/shell/infoModel";
import { InfoPanel } from "../src/shell/InfoPanel";

const render = (facts: InfoView["facts"]) =>
  renderToStaticMarkup(
    createElement(InfoPanel, {
      view: { target: { kind: "feature", id: "x" }, title: "X", provenance: null, facts } as InfoView,
      metrics: [],
      onClose: () => undefined,
      id: "info",
    }),
  );

afterEach(() => vi.restoreAllMocks());

describe("card fact lists", () => {
  it("draws each entry of a list as its own line, in order, and a string exactly as before", () => {
    const html = render([
      { label: "Members", value: ["Alpha", "Beta", "Gamma"] },
      { label: "Age", value: "625 Myr" },
    ]);
    expect(html).toContain("<dt>Members</dt><dd><span>Alpha</span><span>Beta</span><span>Gamma</span></dd>");
    expect(html).toContain("<dt>Age</dt><dd>625 Myr</dd>");
  });

  it("renders two facts with the same label and reports no duplicate-key warning", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const html = render([
      { label: "Note", value: "one" },
      { label: "Note", value: ["a", "a"] },
    ]);
    expect(html.match(/class="info-panel-fact"/g)).toHaveLength(2);
    expect(error).not.toHaveBeenCalled();
  });

  const star = {
    id: "kite",
    label: "The Kite",
    segments: [
      [
        { raDeg: 10, decDeg: 20 },
        { raDeg: 20, decDeg: 30 },
      ],
    ],
  };
  const swarm = (facts: unknown) => ({
    id: "swarm",
    families: [{ id: "inner", label: "Inner" }],
    members: [
      {
        id: "bit-a",
        family: "inner",
        label: "Bit A",
        radiusKm: 4,
        elements: {
          semiMajorAxisKm: 30_000,
          eccentricity: 0.05,
          inclinationDeg: 3,
          raanDeg: 10,
          argumentOfPeriapsisDeg: 20,
          trueAnomalyDeg: 30,
        },
        facts,
      },
    ],
    provenance: { sourceType: "illustrative", sources: ["Made up"], accuracy: "None.", notes: "Set." },
  });
  const points = (facts: unknown) => ({
    id: "cloud",
    label: "Cloud",
    plane: "EQJ",
    positionsKm: [1e14, 0, 0],
    colors: [1, 1, 1],
    sizesPx: [2],
    selectable: [{ index: 0, id: "cloud-a", label: "Point A", facts }],
    provenance: { sourceType: "illustrative", sources: ["Made up"], accuracy: "None.", notes: "Set." },
  });
  const base = () => new Scene().addBody(sun).addBody(earth);
  const paths: [string, (facts: unknown) => unknown, string][] = [
    ["body", (facts) => new Scene().addBody(earth, { facts } as never), "bad-body"],
    ["body set", (facts) => base().addBodySet(swarm(facts) as never), "bad-body-set"],
    ["fixed points", (facts) => base().addFixedPoints(points(facts) as never), "bad-fixed-points"],
    ["sky figure", (facts) => base().addSkyFigures([{ ...star, facts } as never]), "bad-sky-figure"],
  ];
  const codeOf = (fn: () => unknown) => {
    try {
      fn();
    } catch (error) {
      return error instanceof SceneError ? error.code : String(error);
    }
    return "accepted";
  };
  const values: [string, unknown, boolean][] = [
    ["a text", "x", true],
    ["a list of texts", ["a", "b"], true],
    ["an empty list", [], false],
    ["a list with an empty entry", ["a", ""], false],
    ["a list with a non-text entry", ["a", 4], false],
    ["a number", 4, false],
    ["null", null, false],
  ];
  for (const [path, run, code] of paths)
    it.each(values)(`${path}: value %s`, (_name, value, ok) => {
      expect(codeOf(() => run([{ label: "L", value }]))).toBe(ok ? "accepted" : code);
    });

  it("a list value reads back through the card", () => {
    const scene = base().addFixedPoints(points([{ label: "L", value: ["a", "b"] }]) as never);
    const found = definitionOf(scene).experience.objects.find((object) => object.id === "cloud-a")!;
    expect(found.facts).toEqual([{ label: "L", value: ["a", "b"] }]);
  });
});
