// Declared in `core/` so its records can take a moment; the public `TimeInput` is this type.

/**
 * A moment: a Date, Unix milliseconds, or ISO text that means one instant for every reader. Text is `YYYY-MM-DD` (midnight UTC) or `YYYY-MM-DDTHH:MM[:SS[.fraction]]` followed by `Z` or a `±HH:MM` offset; date-time text without a zone, any other form ("Aug 12 2026") and a day that does not exist are refused, never read in the reader's local zone.
 */
export type TimeInput = string | number | Date;

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;
const ZONED_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/;
const ZONELESS_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/;

/** True for date-time text with no `Z` or offset: it would mean a different instant in each reader's zone. */
export function isZonelessDateTime(text: string): boolean {
  return ZONELESS_DATE_TIME.test(text);
}

/** Whether the text starts with a day the calendar has: `Date.parse` rolls "2026-02-30" over to 2 March instead of refusing it (I-226). */
function namesRealDay(text: string): boolean {
  const day = text.slice(0, 10);
  const ms = Date.parse(day);
  return !Number.isNaN(ms) && new Date(ms).toISOString().startsWith(day);
}

/** The moment as Unix milliseconds, or NaN when it is not one (text outside the forms `TimeInput` lists, or a day that does not exist, is NaN). The one conversion every moment input goes through; each caller reports a bad moment in its own words. */
export function timeInputMs(time: TimeInput): number {
  if (time instanceof Date) return time.getTime();
  if (typeof time === "number") return time;
  if (typeof time !== "string") return Number.NaN;
  const known = DATE_ONLY.test(time) || ZONED_DATE_TIME.test(time);
  return known && namesRealDay(time) ? Date.parse(time) : Number.NaN;
}
