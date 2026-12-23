// The shapes this package's arguments have, read from outside. A reader checks only what each argument is; what it holds
// is judged by the act itself.
import type { ArgumentsMalformed } from "@civicsmith/kernel-authority";
import type { Outcome } from "@civicsmith/kernel-grammar";
import { accept, refuse } from "./outcome.ts";
import { isObject, isText } from "./values.ts";

export type Check = (value: unknown) => boolean;
type Fields = Readonly<Record<string, Check>>;

export const text: Check = isText;
export const number: Check = (value) => typeof value === "number" && Number.isFinite(value);
/** A whole number from the least given. */
export const whole =
  (least: number): Check =>
  (value) =>
    Number.isSafeInteger(value) && Number(value) >= least;
export const flag: Check = (value) => typeof value === "boolean";
export const bytes: Check = (value) => value instanceof Uint8Array;
export const word =
  (...words: readonly string[]): Check =>
  (value) =>
    typeof value === "string" && words.includes(value);
export const orNull =
  (check: Check): Check =>
  (value) =>
    value === null || check(value);
export const list =
  (check: Check, least = 0, most = 20_000): Check =>
  (value) =>
    Array.isArray(value) && value.length >= least && value.length <= most && value.every(check);
export const either =
  (...checks: readonly Check[]): Check =>
  (value) =>
    checks.some((check) => check(value));
/** An object holding exactly the fields named. */
export const record =
  (fields: Fields): Check =>
  (value) =>
    isObject(value) &&
    Object.keys(value).every((key) => Object.hasOwn(fields, key)) &&
    Object.entries(fields).every(([key, check]) => Object.hasOwn(value, key) && check(value[key]));

export const at = record({ imported: text, edition: whole(1) });
export const into = either(word("beside", "apart"), record({ into: text }));
export const bringingFor = either(
  record({ for: word("edition"), into, again: flag }),
  record({ for: word("missing"), at }),
);
export const findings = either(word("all"), list(text, 1));
export const stated = record({ gaps: list(text, 1), says: text });
const letter = word("A", "B", "C", "D");
export const effect = either(
  record({ did: word("lowered"), axis: word("capture", "connection", "testimony"), to: letter }),
  record({ did: word("excluded", "inference_refused") }),
);
export const statement = record({ of: word("case", "reader"), statement: text });
export const place = either(
  record({ at: word("edition", "publisher_says") }),
  record({ at: word("acceptance"), acceptance: text }),
  record({ at: word("flag"), flag: text }),
  record({ at: word("applied"), application: text }),
  record({ at: word("docket_entry"), entry: whole(1) }),
);
export const ground = either(
  record({ ground: word("unlawful_to_hold", "confidential") }),
  record({ ground: word("court_order"), order: text }),
  record({ ground: word("lawful_demand"), demandKind: text, demand: text }),
);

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
