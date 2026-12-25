/**
 * Keeps the last answer worked out for each `key` object until one of `inputs` changes (compared by identity), so a frame that asks the same question gets the same
 * object back and allocates nothing. The inputs must never be edited in place.
 */
export function keepLast<T>(): (key: object, inputs: readonly unknown[], make: () => T) => T {
  const answers = new WeakMap<object, { readonly inputs: readonly unknown[]; readonly value: T }>();
  return (key, inputs, make) => {
    let kept = answers.get(key);
    if (kept === undefined || inputs.some((input, i) => input !== kept!.inputs[i]))
      answers.set(key, (kept = { inputs, value: make() }));
    return kept.value;
  };
}
