// The shapes this package's arguments have, read from outside. A reader checks only what each argument is; what it holds
// is judged by the act itself.
import type { ArgumentsMalformed } from "@civicsmith/kernel-authority";
import type { Outcome } from "@civicsmith/kernel-grammar";
import { parseDraftMark } from "@civicsmith/kernel-work";
import { accept, refuse } from "./outcome.ts";
import { isObject } from "./values.ts";

export type Check = (value: unknown) => boolean;
type Fields = Readonly<Record<string, Check>>;

export const text: Check = (value) => typeof value === "string";
export const number: Check = (value) => typeof value === "number" && Number.isFinite(value);
export const flag: Check = (value) => typeof value === "boolean";
export const word =
  (...words: readonly string[]): Check =>
  (value) =>
    typeof value === "string" && words.includes(value);
export const orNull =
  (check: Check): Check =>
  (value) =>
    value === null || check(value);
export const list =
  (check: Check, least = 0, most = 1000): Check =>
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

const drafted: Check = (value) => parseDraftMark(value).ok;
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
export const wording = record({ words: text, drafted });
const piece = record({ document: text, address: text });
export const matter = either(record({ record: text }), record({ piece }));
export const weighed = either(record({ leg: text }), matter);
export const joins = orNull(record({ from: matter, to: matter }));
export const kind = word("cause", "identity", "relation", "flow", "other");
export const subject = either(record({ entity: text }), record({ document: text }));
export const ground = either(
  record({ ground: word("unlawful_to_hold", "confidential") }),
  record({ ground: word("court_order"), order: text }),
  record({ ground: word("lawful_demand"), demandKind: text, demand: text }),
);
export const proposal = record({
  question: text,
  project: orNull(text),
  kind,
  statement: text,
  joins,
  about: list(matter),
  how: text,
  from: list(record({ matter, contributes: text })),
});
export const taken = record({ kind, statement: text, joins, about: list(matter) });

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
