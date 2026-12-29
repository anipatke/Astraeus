// What a call refuses with, as text a test can compare.
import { SceneError } from "../../src/api/errors";

/** Runs `call` and reads its error with `read`; `none` when it does not throw. */
const refusal = <T>(call: () => unknown, read: (error: SceneError) => string, none: T): string | T => {
  try {
    call();
  } catch (error) {
    return error instanceof SceneError ? read(error) : String(error);
  }
  return none;
};

/** The error's code, or "no error". */
export const codeOf = (call: () => unknown): string => refusal(call, ({ code }) => code, "no error");
/** The error's code and message, or "no error". */
export const refusalOf = (call: () => unknown): string =>
  refusal(call, ({ code, message }) => `${code}: ${message}`, "no error");
/** The error's code; undefined when the call goes through. */
export const codeIfRefused = (call: () => unknown): string | undefined => refusal(call, ({ code }) => code, undefined);
