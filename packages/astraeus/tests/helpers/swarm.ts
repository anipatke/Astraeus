/** A made-up set of small bodies about the scene's centre; each call gives a fresh one. */
export const swarmOf = <P>(provenance: P, count = 3) => ({
  id: "swarm",
  families: [{ id: "inner", label: "Inner swarm" }],
  provenance,
  members: Array.from({ length: count }, (_, k) => ({
    id: `bit-${k}`,
    label: `Bit ${k}`,
    radiusKm: 4,
    family: "inner",
    elements: {
      semiMajorAxisKm: 30_000 + 4_000 * k,
      eccentricity: 0.05,
      inclinationDeg: 3,
      raanDeg: 20,
      argumentOfPeriapsisDeg: 40,
      trueAnomalyDeg: 10 + 30 * k,
    },
  })),
  centerGmKm3S2: 4.0e5,
});
