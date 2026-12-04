import { describe, expect, it } from "vitest";
import { isFacts, isNumber, isObject, isPositive, isText, isTexts } from "../src/api/inputChecks";

describe("shared input checks", () => {
  it("isText takes only non-empty strings", () => {
    expect([isText("a"), isText(""), isText(1), isText(undefined)]).toEqual([true, false, false, false]);
  });
  it("isTexts takes lists of non-empty strings, empty list included", () => {
    expect([isTexts([]), isTexts(["a"]), isTexts(["a", ""]), isTexts("a")]).toEqual([true, true, false, false]);
  });
  it("isNumber and isPositive take finite numbers only", () => {
    expect([isNumber(0), isNumber(NaN), isNumber(Infinity), isNumber("1")]).toEqual([true, false, false, false]);
    expect([isPositive(1), isPositive(0), isPositive(-1), isPositive(Infinity)]).toEqual([true, false, false, false]);
  });
  it("isObject takes any non-null object", () => {
    expect([isObject({}), isObject([]), isObject(null), isObject(1)]).toEqual([true, true, false, false]);
  });
  it("isFacts needs label and value texts on every fact", () => {
    expect([
      isFacts([]),
      isFacts([{ label: "a", value: "b" }]),
      isFacts([{ label: "a", value: "" }]),
      isFacts([null]),
      isFacts({}),
    ]).toEqual([true, true, false, false, false]);
  });
});
