/** The fields that hold a value: spread into an object, `...given({ a, b })` adds each of `a` and `b` only when it is not undefined (an absent option stays absent, never `undefined`). */
export function given<T extends object>(fields: T): { [K in keyof T]?: Exclude<T[K], undefined> } {
  return Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== undefined)) as {
    [K in keyof T]?: Exclude<T[K], undefined>;
  };
}
