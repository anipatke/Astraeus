// O-104 T-478: a selectable fixed point takes a body-set member's card fields (ARCH-03, made-up data): the same words make the same card, and the same bad words are
// refused by the one shared check, each call with its own code (one table across both input kinds).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { Scene, SceneError, type BodySetInput, type FixedPointsInput } from "../src/api";
import { earth, sun } from "../src/api/bodies";
import { definitionOf } from "../src/api/definitionOf";

const provenance = {
  sourceType: "illustrative",
  sources: ["Made up for the card test"],
  accuracy: "None.",
  notes: "Set.",
} as const;
const own = { sourceType: "modelled", sources: ["A made-up survey"], accuracy: "Rough.", notes: "Point." } as const;

/** The card words both kinds share. */
const card = {
  description: "A made-up point with a full card.",
  facts: [{ label: "Distance", value: "47 pc" }],
  knownLimitations: ["Made up."],
  provenance: own,
};

const points = (words: object): FixedPointsInput => ({
  id: "cloud",
  label: "Cloud",
  plane: "EQJ",
  positionsKm: [1e14, 0, 0, 0, 1e14, 0],
  colors: [1, 1, 1, 1, 1, 1],
  sizesPx: [2, 3],
  selectable: [{ index: 0, id: "cloud-a", label: "Point A", ...words }],
  provenance,
});

const swarm = (words: object): BodySetInput => ({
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
      ...words,
    },
  ],
  provenance,
});

const base = () => new Scene().addBody(sun).addBody(earth);
const cardOf = (scene: Scene, id: string) => {
  const found = definitionOf(scene).experience.objects.find((object) => object.id === id)!;
  const { description, facts, knownLimitations, provenance: source } = found;
  return { description, facts, knownLimitations, provenance: source };
};

describe("a selectable fixed point's card (O-104 Success Condition 2)", () => {
  it("shows facts, knownLimitations and its own provenance, matching a body-set member's card from the same words", () => {
    const fixed = cardOf(base().addFixedPoints(points(card)), "cloud-a");
    expect(fixed).toEqual(card);
    expect(fixed).toEqual(cardOf(base().addBodySet(swarm(card)), "bit-a"));
  });

  it("without card words of its own, a point keeps the set's provenance and shows no facts or limits", () => {
    expect(cardOf(base().addFixedPoints(points({})), "cloud-a")).toEqual({
      description: undefined,
      facts: undefined,
      knownLimitations: undefined,
      provenance,
    });
  });

  const bad: [string, object, string][] = [
    ["facts not a list", { facts: "far" }, "facts must be a list of { label, value } with both texts non-empty"],
    ["a fact without a value", { facts: [{ label: "Distance" }] }, "facts must be a list"],
    ["knownLimitations not texts", { knownLimitations: [""] }, "knownLimitations must be a list of non-empty texts"],
  ];
  it.each(bad)("%s: the shared check refuses it for both kinds, each with its own code", (_name, words, message) => {
    const thrown = (call: () => unknown): SceneError => {
      try {
        call();
      } catch (error) {
        return error as SceneError;
      }
      throw new Error("no error");
    };
    const fixed = thrown(() => base().addFixedPoints(points(words)));
    const set = thrown(() => base().addBodySet(swarm(words)));
    expect([fixed.code, set.code]).toEqual(["bad-fixed-points", "bad-body-set"]);
    expect(fixed.message).toContain(`point "cloud-a": ${message}`);
    expect(set.message).toContain(`member "bit-a": ${message}`);
  });

  it("a point's provenance that is not an object throws bad-fixed-points", () => {
    expect(() => base().addFixedPoints(points({ provenance: "made up" }))).toThrow(
      expect.objectContaining({ code: "bad-fixed-points" }),
    );
  });
});

describe("the README's addFixedPoints row names the input's fields (API-07)", () => {
  const lock = JSON.parse(readFileSync(join(__dirname, "..", "api-surface.lock.json"), "utf8")) as {
    root: Record<string, { members: { name: string; optional: boolean }[] }>;
  };
  /** The type's fields as the README writes them: `name` or `name?`. */
  const fieldsOf = (type: string) =>
    lock.root[type]!.members.map(({ name, optional }) => `${name}${optional ? "?" : ""}`);
  const row = readFileSync(join(__dirname, "..", "README.md"), "utf8")
    .split("\n")
    .find((line) => line.startsWith("| `scene.addFixedPoints("))!;
  /** The `{ ... }` lists in the row, as field lists. */
  const lists = [...row.matchAll(/`\{ ([^}]*) \}`/g)].map((found) => found[1]!.split(", "));

  it("lists every FixedPointsInput and FixedPointInput field, and no other", () => {
    expect(lists.map((list) => [...list].sort())).toEqual(
      [fieldsOf("FixedPointsInput"), fieldsOf("FixedPointInput")].map((list) => [...list].sort()),
    );
  });
});
