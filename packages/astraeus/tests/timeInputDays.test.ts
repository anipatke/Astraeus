// I-226: a moment that names a day which does not exist is refused, never rolled over to a later one, at every kind of entry that takes a moment; real edge days are read as before.
import { describe, expect, it } from "vitest";
import { earth } from "../src/api/bodies";
import { Scene } from "../src/api/scene";
import { timeInputMs } from "../src/core/timeInput";
import { codeOf, refusalOf } from "./helpers/refusals";
import { ROCK } from "./helpers/rock";

const NO_SUCH_DAY = [
  "2026-02-29",
  "2026-02-30",
  "2026-02-31T12:00:00Z",
  "2026-04-31T00:00:00Z",
  "2026-06-31T10:00+10:00",
  "2026-09-31",
  "2026-11-31T23:59:59.999-05:00",
  "2100-02-29",
  "1900-02-29",
  "2026-13-01",
  "2026-00-10",
  "2026-01-00",
  "2026-01-32",
];
const REAL = [
  ["2028-02-29", Date.UTC(2028, 1, 29)],
  ["2000-02-29T06:30Z", Date.UTC(2000, 1, 29, 6, 30)],
  ["2026-02-28", Date.UTC(2026, 1, 28)],
  ["2026-12-31T23:59:59.999Z", Date.UTC(2026, 11, 31, 23, 59, 59, 999)],
  ["2026-03-01T00:30+10:00", Date.UTC(2026, 1, 28, 14, 30)],
  ["2026-01-31T24:00:00Z", Date.UTC(2026, 1, 1)],
  ["0000-02-29", Date.parse("0000-02-29")],
  ["0004-02-29T00:00Z", Date.parse("0004-02-29T00:00Z")],
] as const;

describe("a day that does not exist", () => {
  it.each(NO_SUCH_DAY)("%s is no moment", (text) => expect(timeInputMs(text)).toBeNaN());
  it.each(REAL)("%s is read as before", (text, ms) => expect(timeInputMs(text)).toBe(ms));
  it("every day of 400 years, and only those, is a moment", () => {
    const pad = (n: number, size = 2) => String(n).padStart(size, "0");
    for (let year = 1900; year < 2300; year += 1)
      for (let month = 1; month <= 12; month += 1) {
        const days =
          month === 2
            ? new Date(Date.UTC(year, 1, 29)).getUTCMonth() === 1
              ? 29
              : 28
            : [4, 6, 9, 11].includes(month)
              ? 30
              : 31;
        const read = Array.from({ length: 31 }, (_, i) => timeInputMs(`${pad(year, 4)}-${pad(month)}-${pad(i + 1)}`));
        expect(read.filter((ms) => !Number.isNaN(ms)).length, `${year}-${month}`).toBe(days);
      }
  });

  const T = "2026-02-30";
  const scene = () => new Scene().addBody(earth);
  it.each<[string, string, () => unknown]>([
    ["setTime", "bad-time", () => scene().setTime(T)],
    ["stateOf", "bad-time", () => scene().stateOf("earth", T)],
    ["setTimeline", "bad-time", () => scene().setTimeline({ start: T, end: "2026-05-01" })],
    ["addEvents", "bad-time", () => scene().addEvents([{ id: "e", label: "E", time: T }])],
    [
      "addTrajectory",
      "bad-time",
      () =>
        scene().addTrajectory({
          id: "p",
          samples: [
            { time: T, positionKm: [1e5, 0, 0] },
            { time: "2026-05-01", positionKm: [2e5, 0, 0] },
          ],
        }),
    ],
    [
      "addBodyFromElements",
      "bad-element",
      () =>
        scene().addBodyFromElements({
          ...ROCK,
          accuracy: { ...ROCK.accuracy, valid: { start: T, end: "2030-01-01" } },
        }),
    ],
    [
      "setMoonPanel",
      "bad-moon-panel",
      () =>
        scene().setMoonPanel({
          label: "M",
          listDate: T,
          families: [{ id: "f", label: "F", description: "d", moons: [] }],
        } as never),
    ],
  ])("%s refuses it with its own code, %s, and names the text", (_name, code, call) => {
    expect(codeOf(call)).toBe(code);
    expect(refusalOf(call)).toContain(T);
  });
});
