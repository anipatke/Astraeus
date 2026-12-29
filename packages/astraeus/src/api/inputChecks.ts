// The small input checks every `src/api` module shares; each returns whether a value is fit, and the caller throws its own `SceneError`.

/** A non-empty string. */
export const isText = (value: unknown): value is string => typeof value === "string" && value !== "";
/** Whether an optional value was left out, or passes `check`. */
export const absentOr = (value: unknown, check: (value: unknown) => boolean): boolean =>
  value === undefined || check(value);
/** True or false. */
export const isFlag = (value: unknown): value is boolean => typeof value === "boolean";
/** A list (possibly empty) of non-empty strings. */
export const isTexts = (value: unknown): value is readonly string[] => Array.isArray(value) && value.every(isText);
/** A finite number. */
export const isNumber = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value);
/** A finite number above 0. */
export const isPositive = (value: unknown): boolean => isNumber(value) && value > 0;
/** Any non-null object, arrays included (not a plain-object check: see `isPlainObject`). */
export const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;
/** A list (possibly empty) of `{ label, value }` card facts: a non-empty label, and a value that is a non-empty text or a non-empty list of them. */
export const isFacts = (value: unknown): boolean =>
  Array.isArray(value) &&
  value.every(
    (fact) =>
      isText(fact?.label) &&
      (isText(fact?.value) || (Array.isArray(fact.value) && fact.value.length > 0 && isTexts(fact.value))),
  );
