// The shapes determinations' arguments have, read from outside. A reader checks only what each argument is; what it holds is
// judged by the act itself.
import type { ArgumentsMalformed } from "@civicsmith/kernel-authority";
import type { Outcome } from "@civicsmith/kernel-grammar";
import { parseDraftMark } from "@civicsmith/kernel-work";
import type { ComparisonProposal } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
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
  (check: Check, least = 0): Check =>
  (value) =>
    Array.isArray(value) && value.length >= least && value.length <= 1000 && value.every(check);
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
export const wording = record({ words: text, drafted });
const whole: Check = (value) => Number.isSafeInteger(value);

const piece = record({ document: text, address: text });
export const evidence = list(either(record({ piece }), record({ question: text })));
const row = record({
  requires: piece,
  did: orNull(either(record({ piece }), record({ calculation: text }))),
  reading: word("aligns", "diverges", "open"),
  note: orNull(wording),
});
const named = { norm: text, portion: orNull(text) };
export const act = record({ event: text, office: text, shownBy: list(piece) });
export const findings = list(
  either(
    record({ from: word("published"), case: text, edition: whole, finding: text }),
    record({ from: word("held"), preparation: text, finding: text }),
    record({ from: word("accepted"), imported: text, edition: whole, finding: text }),
  ),
);
export const outcome = word("compliant", "noncompliant", "unclear");
export const norms = list(
  record({
    ...named,
    outcome,
    rows: list(row),
    questions: list(either(record({ question: text }), record({ ask: wording, acknowledged: list(text) }))),
  }),
);
export const cause = orNull(record({ says: wording, shownBy: evidence }));
export const normsNamed = list(record(named));

const comparison = record({
  project: text,
  event: text,
  office: text,
  norms: list(record({ ...named, rows: list(row) })),
  unanswered: list(text),
});
export const parseComparison = (value: unknown): value is ComparisonProposal => comparison(value);

const figureFrom = either(record({ calculation: text }), record({ fact: text }));
const wordsOf = word("class", "fund", "program", "service");
export const consequence = record({
  ...named,
  affected: either(
    record({ is: wordsOf, says: wording, entity: orNull(text) }),
    record({ is: word("body"), entity: text }),
    record({ is: word("person"), entity: text, namedIn: piece }),
  ),
  measure: either(
    record({ in: word("money"), currency: text }),
    record({ in: word("time"), unit: word("hours", "days", "business days", "months", "years") }),
    record({ in: word("people") }),
    record({ in: word("benefits", "services", "count"), each: wording }),
  ),
  extent: either(
    record({ state: word("computed"), from: figureFrom }),
    record({ state: word("assessed"), least: text, most: text, how: wording, restsOn: evidence }),
    record({ state: word("undetermined"), why: wording }),
  ),
  period: record({ from: orNull(text), to: orNull(text) }),
  followsBy: orNull(text),
});
export const putRight = orNull(word("remedied", "mitigated", "compensated", "acknowledged", "cannot_be_undone"));
export const matter = either(record({ determination: text }), record({ event: text }), record({ question: text }));
export const figures = list(record({ label: wording, from: figureFrom }));
export const replaces = orNull(record({ success: text, why: wording }));
export const outcomeCarried = either(record({ success: text }), record({ addressed: text }), record({ cure: text }));
export const removed = list(either(record({ act: text }), record({ comparison: text })), 1);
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
