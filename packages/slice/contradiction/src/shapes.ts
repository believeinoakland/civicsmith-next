// The shapes this package's arguments have, read from outside. A reader checks only what each argument is; what it holds is
// judged by the act itself.
import type { ArgumentsMalformed } from "@civicsmith/kernel-authority";
import type { Outcome } from "@civicsmith/kernel-grammar";
import { parseDraftMark } from "@civicsmith/kernel-work";
import { accept, refuse } from "./outcome.ts";
import { ALL_RESPECTS, FACTS } from "./respects.ts";
import { PAIRING_KEYS } from "./sides.ts";
import { isObject, isText } from "./values.ts";

export type Check = (value: unknown) => boolean;
/** The most things given to show one respect. */
const EVIDENCE_MOST = 50;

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
/** An argument that may be left out, which is then not said. */
export const leftOut =
  (check: Check): Check =>
  (value) =>
    value === undefined || check(value);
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
/** Any JSON value, whose form its own reader judges. */
export const json: Check = (value) => value !== undefined;

const piece = record({ document: text, address: text });
export const side = either(
  record({ claim: record({ question: text, version: text }) }),
  record({ conclusion: record({ question: text, project: text }) }),
  record({ passage: piece }),
  record({ rule: record({ norm: text, portion: text }) }),
  record({ amount: text }),
);
export const key = word(...PAIRING_KEYS);
export const pair = record({ key, a: side, b: side });
export const about = either(
  ...["question", "document", "norm", "amount", "entity", "project"].map((name) => record({ [name]: text })),
  record({ passage: piece }),
);
export const respect = word(...ALL_RESPECTS);
export const evidence = either(
  record({ passage: record({ document: text, place: json }) }),
  record({ question: text }),
  record({ fact: word(...FACTS) }),
);
export const evidences = list(evidence, 0, EVIDENCE_MOST);
/** Something said beside each side, or nothing. */
export const said = record({ a: orNull(text), b: orNull(text) });
export const name = word("a", "b");
const differs = {
  kind: word("differ"),
  respects: list(record({ respect, accepted: orNull(text), shownBy: list(text, 0, EVIDENCE_MOST) }), 0, 20),
  said,
  wrongSubject: list(name, 0, 2),
};
export const turnedOut = either(
  record(differs),
  record({ kind: word("two_opinions"), said }),
  record({ kind: word("corrected"), wrong: name, reason: text, error: word("misquoted", "misread", "superseded") }),
  record({ kind: word("reversal", "irreconcilable") }),
  record({ kind: word("obligation_against_act"), obligation: name }),
  record({
    kind: word("conflict_of_norms"),
    reconciledBy: orNull(word("higher", "later", "specific", "harmonized")),
  }),
);
export const drafted: Check = (value) => parseDraftMark(value).ok;
export const subject = either(record({ entity: text }), record({ document: text }));
export const falsifier = either(record({ stated: text }), record({ none: (value) => value === true }));
export const expunged = either(
  record({ act: text }),
  record({ recommendation: text }),
  record({ raised: (value) => value === true }),
  record({ asked: record({ project: text }) }),
  record({ response: record({ project: text, at: text }) }),
);
export const judgment = record({
  pair,
  label: word("world", "record", "precision", "unrelated", "undetermined"),
  quoted: record({ a: text, b: text }),
  reason: text,
});
export const recommendation = record({
  candidate: text,
  respects: list(record({ respect: text, reason: text }), 0, 20),
});
export const ground = either(
  record({ ground: word("unlawful_to_hold", "confidential") }),
  record({ ground: word("court_order"), order: text }),
  record({ ground: word("lawful_demand"), demandKind: text, demand: text }),
);
/** A parser for arguments of the given fields: an object holding each and nothing else. A field left out that may be
 *  `null` reads `null`, but for one whose own reader judges it; one that may be left out (`leftOut`) stays so. */
export function parser<A>(fields: Fields): (input: unknown) => Outcome<A, ArgumentsMalformed> {
  return (input) => {
    if (!isObject(input) || Object.keys(input).some((key) => !Object.hasOwn(fields, key)))
      return refuse("arguments_malformed");
    const out: Record<string, unknown> = {};
    for (const [key, check] of Object.entries(fields)) {
      const given = input[key] === undefined && check !== json && check(null) ? null : input[key];
      if (!check(given)) return refuse("arguments_malformed");
      if (given !== undefined) out[key] = given;
    }
    return accept(out as A);
  };
}
