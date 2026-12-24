// The shapes this package's arguments have, read from outside. A reader checks only what each argument is; what it holds
// is judged by the act itself.
import type { ArgumentsMalformed } from "@civicsmith/kernel-authority";
import type { Outcome } from "@civicsmith/kernel-grammar";
import { isObject, isText } from "./values.ts";

export type Check = (value: unknown) => boolean;
type Fields = Readonly<Record<string, Check>>;

export const text: Check = isText;
export const number: Check = (value) => typeof value === "number" && !Number.isNaN(value);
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

export const contribution = either(
  record({ observation: text }),
  record({ attested: text }),
  word("publishing", "everything_else"),
);
export const mine = either(record({ ask: text }), record({ project: text, draft: text, for: contribution }));
export const opens = word("closed", "team", "public");
export const knows = either(record({ words: text }), record({ notSafeToSay: (value) => value === true }));
/** A place to be covered: whether it is one in the document is `slice/content`'s to say. */
export const toCover = record({ what: word("home_address", "phone_number"), place: isObject });
export const acknowledging = either(
  record({ conflict: text, finding: text }),
  record({ selfAttested: text, reason: text }),
  record({ ownMatter: (value) => value === true }),
);
export const place = either(
  record({ at: word("credit"), draft: text, for: contribution }),
  record({ at: word("acknowledgment"), draft: text, document: text }),
  record({ at: word("how_they_know"), draft: text, material: text }),
  record({ at: word("left_visible"), draft: text, document: text }),
  record({ at: word("hold_ended"), preparation: text }),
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
