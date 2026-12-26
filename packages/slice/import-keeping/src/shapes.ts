// The shapes this package's arguments have, read from outside. A reader checks only what each argument is; what it holds
// is judged by the op itself.
import type { ArgumentsMalformed } from "@civicsmith/kernel-authority";
import type { Outcome } from "@civicsmith/kernel-grammar";
import { accept, refuse } from "./outcome.ts";

type Check = (value: unknown) => boolean;
type Fields = Readonly<Record<string, Check>>;

const isObject = (value: unknown): value is { readonly [key: string]: unknown } =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Text that can be held and read back as sent: half of a surrogate pair has no UTF-8 form. */
export const text: Check = (value) => typeof value === "string" && !/\p{Cs}/u.test(value);
export const number: Check = (value) => typeof value === "number" && Number.isFinite(value);
const edition: Check = (value) => Number.isSafeInteger(value) && Number(value) >= 1;
export const word =
  (...words: readonly string[]): Check =>
  (value) =>
    typeof value === "string" && words.includes(value);
export const orNull =
  (check: Check): Check =>
  (value) =>
    value === null || check(value);
/** An object holding exactly the fields named. */
const record =
  (fields: Fields): Check =>
  (value) =>
    isObject(value) &&
    Object.keys(value).every((key) => Object.hasOwn(fields, key)) &&
    Object.entries(fields).every(([key, check]) => Object.hasOwn(value, key) && check(value[key]));
export const at = record({ imported: text, edition });

/** A parser for arguments of the given fields: an object holding each and nothing else. A field left out that may be
 *  `null` reads `null`. */
export function parser<A>(fields: Fields): (input: unknown) => Outcome<A, ArgumentsMalformed> {
  return (input) => {
    if (!isObject(input) || Object.keys(input).some((key) => !Object.hasOwn(fields, key)))
      return refuse("arguments_malformed");
    const out: Record<string, unknown> = {};
    for (const [key, check] of Object.entries(fields)) {
      const given = input[key] === undefined && check(null) ? null : input[key];
      if (given === undefined || !check(given)) return refuse("arguments_malformed");
      out[key] = given;
    }
    return accept(out as A);
  };
}
