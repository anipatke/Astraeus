// The sky module without its star download: `vi.mock("../src/assets/sky", async (original) => (await import("./helpers/skyOffline")).skyOffline(original));`.
import { vi } from "vitest";

export const skyOffline = async (original: () => Promise<unknown>) => ({
  ...((await original()) as object),
  loadStarCatalogue: vi.fn().mockResolvedValue(null),
});
