// The shapes review-copies' arguments have, read from outside. A reader checks only what each argument is; what it holds
// is judged by the act itself.
import type { ArgumentsMalformed } from "@civicsmith/kernel-authority";
import type { Outcome } from "@civicsmith/kernel-grammar";
import { PARTS } from "./parts.ts";
import { isObject, isText } from "./values.ts";

type Check = (value: unknown) => boolean;
type Fields = Readonly<Record<string, Check>>;

export const text: Check = isText;
export const number: Check = (value) => typeof value === "number" && !Number.isNaN(value);
export const word =
  (...words: readonly string[]): Check =>
  (value) =>
    typeof value === "string" && words.includes(value);
export const orNull =
  (check: Check): Check =>
  (value) =>
    value === null || check(value);
export const list =
  (check: Check): Check =>
  (value) =>
    Array.isArray(value) && value.every(check);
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

export const part = word(...PARTS);

export const sent = either(
  record({ is: word("comment"), on: orNull(part), text }),
  record({ is: word("acknowledgment"), statement: text, words: text }),
);

export const place = either(
  record({ at: word("comment"), comment: text }),
  record({ at: word("acknowledgment"), by: either(record({ member: text }), record({ grant: text })), when: text }),
  record({ at: word("recipient"), grant: text }),
  record({ at: word("proposal"), proposal: text }),
  record({ at: word("proposals_of_gone") }),
  record({ at: word("part"), part }),
  record({ at: word("kept_version"), version: text }),
);
/** A ground of one of the four forms, each with its own fields alone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export const ground = either(
  record({ ground: word("unlawful_to_hold", "confidential") }),
  record({ ground: word("court_order"), order: text }),
  record({ ground: word("lawful_demand"), demandKind: text, demand: text }),
);

export type Parser<A> = (input: unknown) => Outcome<A, ArgumentsMalformed>;
/** A parser for arguments of the given fields: an object holding each and nothing else. */
export function parser<A>(fields: Fields): Parser<A> {
  const isShaped = record(fields);
  return (input) => (isShaped(input) ? { ok: true, value: input as A } : { ok: false, code: "arguments_malformed" });
}
