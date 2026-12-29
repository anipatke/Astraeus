/** The angle between two directions, in degrees. */
export const angleDeg = (a: ArrayLike<number>, b: ArrayLike<number>) =>
  (Math.acos(
    Math.max(
      -1,
      Math.min(
        1,
        (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (Math.hypot(a[0], a[1], a[2]) * Math.hypot(b[0], b[1], b[2])),
      ),
    ),
  ) *
    180) /
  Math.PI;
