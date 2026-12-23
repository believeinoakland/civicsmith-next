// The shapes inquiry's arguments have, read from outside. A reader checks only what each argument is; what it holds is
// judged by the act itself.
import type { ArgumentsMalformed } from "@civicsmith/kernel-authority";
import type { Outcome } from "@civicsmith/kernel-grammar";
import { type DraftMark, parseDraftMark } from "@civicsmith/kernel-work";
import { isObject, isText } from "./values.ts";

export type Check = (value: unknown) => boolean;
type Fields = Readonly<Record<string, Check>>;

export const text: Check = isText;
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
  (check: Check, most = 1000): Check =>
  (value) =>
    Array.isArray(value) && value.length <= most && value.every(check);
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
/** Any JSON value, whose form its own reader judges. */
export const json: Check = (value) => value !== undefined;

const LETTERS = ["A", "B", "C", "D"];
export const letter = word(...LETTERS);
export const drafted: Check = (value) => parseDraftMark(value).ok;
export const role = word("supports", "cuts_against");
export const stated = record({ capture: orNull(letter), connection: orNull(letter) });
export const subject = either(record({ entity: text }), record({ document: text }));
export const rests = either(record({ document: text, place: json }), record({ target: isObject }));
export const legIn = either(
  record({ in: word("live") }),
  record({ in: word("version"), version: text, name: text, description: text }),
);
export const ground = record({
  label: text,
  legs: list(text),
  statement: orNull(text),
  drafted: orNull(drafted),
});
export const falsifier = either(record({ stated: text }), record({ none: (value) => value === true }));

export const parseProposal: Check = record({
  question: text,
  derivedFrom: orNull(text),
  name: text,
  description: text,
  claim: orNull(text),
  legs: list(record({ rests, role, note: orNull(text), limited: flag })),
});

type Parser<A> = (input: unknown) => Outcome<A, ArgumentsMalformed>;
/** A parser for arguments of the given fields: an object holding each and nothing else. A field left out that may be
 *  `null` reads `null`, but for a machine's draft mark, whose absence is never read as there being none. */
export function parser<A>(fields: Fields): Parser<A> {
  return (input) => {
    if (!isObject(input) || Object.keys(input).some((key) => !Object.hasOwn(fields, key)))
      return { ok: false, code: "arguments_malformed" };
    const out: Record<string, unknown> = {};
    for (const [key, check] of Object.entries(fields)) {
      const isLeftOut = input[key] === undefined && key !== "drafted" && check(null) && check !== json;
      const given = isLeftOut ? null : input[key];
      if (given === undefined || !check(given)) return { ok: false, code: "arguments_malformed" };
      out[key] = given;
    }
    return { ok: true, value: out as A };
  };
}
export type { DraftMark };
