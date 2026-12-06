import { describe, expect, it } from "vitest";
import { ChebyshevEphemeris, parseEphemerisIndex } from "../src/core/chebyshevEphemeris";
import { readBytes, readJson } from "../tools/import/test-io.mjs";
import { moonDataFolder } from "./moonData";

// O-111 T-508 (audit 1.4): `loadedFromUtcMs` answers null past the end of the coverage, even when the last chunk is loaded.
const folder = moonDataFolder("jupiter");
const set = new ChebyshevEphemeris(parseEphemerisIndex(readJson(`${folder}index.json`)));
for (const body of ["io", "jupiter"]) set.addChunk(body, `${body}/2029.bin`, readBytes(`${folder}${body}/2029.bin`));

describe("loadedFromUtcMs at the end of the coverage", () => {
  it("answers inside the last loaded chunk and null past the end of the span", () => {
    const { endUtcMs } = set.boundsOf("io");
    expect(set.loadedFromUtcMs("io", endUtcMs - 86_400_000)).not.toBeNull();
    expect(set.loadedFromUtcMs("io", endUtcMs + 86_400_000)).toBeNull();
    expect(set.loadedFromUtcMs("io", Date.UTC(2031, 0, 1))).toBeNull();
  });
});
