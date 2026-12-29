/** The orbits of a made-up belt: the middle one, and how far the others spread from it. */
export const BELT_ORBITS = {
  base: {
    semiMajorAxisKm: 4.2e8,
    eccentricity: 0.15,
    inclinationDeg: 15,
    raanDeg: 100,
    argumentOfPeriapsisDeg: 200,
    trueAnomalyDeg: 90,
  },
  spread: {
    semiMajorAxisKm: 1e8,
    eccentricity: 0.1,
    inclinationDeg: 10,
    raanDeg: 180,
    argumentOfPeriapsisDeg: 180,
    trueAnomalyDeg: 180,
  },
};
