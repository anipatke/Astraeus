/**
 * A camera view as a short text: `?view=<focus>,<azimuthDeg>,<elevationDeg>,<distance>`, with the scale (`scale=`), up direction (`up=`)
 * and time (`t=`, ISO UTC) beside it. Azimuth and elevation are the scene camera's own angles about the up direction in force;
 * distance is the scene camera's own (scaled units, camera to focus, or to the view's centre once slid). A slid view adds `,<x>,<y>,<z>`, its `offsetEarthRadii`. Pure text handling: no body is named here.
 */
export interface StartView {
  /** The focus target's id (a body, group or path the scene knows). */
  readonly focus: string;
  /** Degrees, 0 up to 360, about the up direction. */
  readonly azimuthDeg: number;
  /** Degrees above the orbit plane, within ±89. */
  readonly elevationDeg: number;
  /** Camera-to-focus distance in scaled units; positive. */
  readonly distance: number;
  /** How far the view's centre is slid from the focus: scaled units, J2000 equatorial axes. Absent when the view is centred. */
  readonly offsetEarthRadii?: readonly [number, number, number];
}

export const MAX_ELEVATION_DEG = 89;

export const wrapAzimuth = (deg: number): number => ((deg % 360) + 360) % 360;

/** Checks a view's fields, naming the offending one (`where` is its path, e.g. `look.startView`). Returns the view with the azimuth wrapped. */
export function validateStartView(raw: unknown, where = "startView"): StartView {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw))
    throw new RangeError(`${where} must be an object with focus, azimuthDeg, elevationDeg and distance`);
  const record = raw as Record<string, unknown>;
  for (const key of Object.keys(record)) {
    if (!["focus", "azimuthDeg", "elevationDeg", "distance", "offsetEarthRadii"].includes(key))
      throw new RangeError(`${where}.${key} is not a view field`);
  }
  if (typeof record.focus !== "string" || record.focus === "")
    throw new RangeError(`${where}.focus must be a non-empty id, got ${String(record.focus)}`);
  const number = (key: "azimuthDeg" | "elevationDeg" | "distance"): number => {
    const value = record[key];
    if (typeof value !== "number" || !Number.isFinite(value))
      throw new RangeError(`${where}.${key} must be a finite number, got ${String(value)}`);
    return value;
  };
  const azimuthDeg = number("azimuthDeg");
  const elevationDeg = number("elevationDeg");
  const distance = number("distance");
  if (Math.abs(elevationDeg) > MAX_ELEVATION_DEG)
    throw new RangeError(`${where}.elevationDeg must be within ±${MAX_ELEVATION_DEG}, got ${elevationDeg}`);
  if (!(distance > 0)) throw new RangeError(`${where}.distance must be positive, got ${distance}`);
  const offset = validateOffset(record.offsetEarthRadii, where);
  return {
    focus: record.focus,
    azimuthDeg: wrapAzimuth(azimuthDeg),
    elevationDeg,
    distance,
    ...(offset === undefined ? {} : { offsetEarthRadii: offset }),
  };
}

/** The longest slide a view may carry, Earth radii: several times the width of the observable universe, far past any scene and well inside what the camera can work with. */
const MAX_OFFSET_EARTH_RADII = 1e21;

/** An offset's entries as short text for an error; never throws, whatever was given (a BigInt, a loop, an object). */
const offsetText = (raw: unknown): string =>
  Array.isArray(raw)
    ? `[${Array.from(raw as unknown[], (item) => (typeof item === "number" ? String(item) : typeof item)).join(", ")}]`
    : raw === null
      ? "null"
      : typeof raw;

/** Checks a view's slide: exactly three finite numbers, no longer than any scene needs. All zero is a centred view, the same as leaving it out. */
function validateOffset(raw: unknown, where: string): readonly [number, number, number] | undefined {
  if (raw === undefined) return undefined;
  if (!Array.isArray(raw) || raw.length !== 3 || ![0, 1, 2].every((i) => Number.isFinite(raw[i])))
    throw new RangeError(`${where}.offsetEarthRadii must be three finite numbers [x, y, z], got ${offsetText(raw)}`);
  const [x, y, z] = raw as [number, number, number];
  if (!(Math.hypot(x, y, z) <= MAX_OFFSET_EARTH_RADII))
    throw new RangeError(
      `${where}.offsetEarthRadii must be at most ${MAX_OFFSET_EARTH_RADII} long, got ${offsetText(raw)}`,
    );
  return x === 0 && y === 0 && z === 0 ? undefined : [x, y, z];
}

/** The field of view a sky reading may carry, in degrees (a look-out camera's zoom). */
export const SKY_FOV_RANGE_DEG = { min: 5, max: 100 } as const;
/** The field of view a look-out opens at when none is given, in degrees. */
export const SKY_OPENING_FOV_DEG = 60;

/**
 * A camera standing inside `lookOut` (a body's id) and looking out: `raDeg` and `decDeg` are where it points in J2000 equatorial degrees
 * (right ascension 0 up to 360, declination within ±90), `fovDeg` the vertical field of view. Text and number checks only: no body is named here.
 */
export interface SkyView {
  readonly lookOut: string;
  readonly raDeg: number;
  readonly decDeg: number;
  readonly fovDeg: number;
}

/** Either kind of camera reading: an orbit view (has `distance`) or a sky view (has `lookOut`). */
export type CameraView = StartView | SkyView;

/** True for a sky view: the one test that tells the two kinds apart. */
export function isSkyView(view: CameraView): view is SkyView {
  return "lookOut" in view;
}

/** The unit vector (J2000 equatorial axes) toward a right ascension and declination in degrees. */
export function eqjUnitVector(raDeg: number, decDeg: number): [number, number, number] {
  const [ra, dec] = [(raDeg * Math.PI) / 180, (decDeg * Math.PI) / 180];
  return [Math.cos(dec) * Math.cos(ra), Math.cos(dec) * Math.sin(ra), Math.sin(dec)];
}

/** Checks a right ascension and declination, naming the offending field; returns the pair with the right ascension wrapped to 0 up to 360. */
export function validateSkyDirection(
  raDeg: unknown,
  decDeg: unknown,
  where: string,
): { readonly raDeg: number; readonly decDeg: number } {
  if (typeof raDeg !== "number" || !Number.isFinite(raDeg))
    throw new RangeError(`${where}.raDeg must be a finite number, got ${String(raDeg)}`);
  if (typeof decDeg !== "number" || !Number.isFinite(decDeg))
    throw new RangeError(`${where}.decDeg must be a finite number, got ${String(decDeg)}`);
  if (Math.abs(decDeg) > 90) throw new RangeError(`${where}.decDeg must be within ±90, got ${decDeg}`);
  return { raDeg: wrapAzimuth(raDeg), decDeg };
}

/** Checks a star-map position given as an object: exactly `raDeg` and `decDeg` (a half pair, an array or any other key is refused). Shared by `setCamera` and the opening `lookOut`. */
export function validateSkyPosition(raw: unknown, where: string): { readonly raDeg: number; readonly decDeg: number } {
  if (
    typeof raw !== "object" ||
    raw === null ||
    Array.isArray(raw) ||
    Object.keys(raw).some((key) => key !== "raDeg" && key !== "decDeg")
  )
    throw new RangeError(`${where} must be { raDeg, decDeg }`);
  const position = raw as Record<string, unknown>;
  return validateSkyDirection(position.raDeg, position.decDeg, where);
}

/** Checks a field of view in degrees against the range a look-out camera takes. */
export function validateSkyFov(fovDeg: unknown, where: string): number {
  if (typeof fovDeg !== "number" || !(fovDeg >= SKY_FOV_RANGE_DEG.min && fovDeg <= SKY_FOV_RANGE_DEG.max)) {
    throw new RangeError(
      `${where}.fovDeg must be a number from ${SKY_FOV_RANGE_DEG.min} to ${SKY_FOV_RANGE_DEG.max}, got ${String(fovDeg)}`,
    );
  }
  return fovDeg;
}

/** Checks a sky view's fields, naming the offending one. Returns the view with the right ascension wrapped. */
export function validateSkyView(raw: unknown, where = "sky view"): SkyView {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw))
    throw new RangeError(`${where} must be an object with lookOut, raDeg, decDeg and fovDeg`);
  const record = raw as Record<string, unknown>;
  for (const key of Object.keys(record)) {
    if (!["lookOut", "raDeg", "decDeg", "fovDeg"].includes(key))
      throw new RangeError(`${where}.${key} is not a sky view field`);
  }
  if (typeof record.lookOut !== "string" || record.lookOut === "")
    throw new RangeError(`${where}.lookOut must be a non-empty id, got ${String(record.lookOut)}`);
  const direction = validateSkyDirection(record.raDeg, record.decDeg, where);
  return { lookOut: record.lookOut, ...direction, fovDeg: validateSkyFov(record.fovDeg, where) };
}

/** Checks either kind of reading: one with `lookOut` is a sky view, anything else an orbit view. */
export function validateCameraView(raw: unknown, where = "view"): CameraView {
  const isSky = typeof raw === "object" && raw !== null && "lookOut" in raw;
  return isSky ? validateSkyView(raw, where) : validateStartView(raw, where);
}
