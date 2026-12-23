// The shapes steps' arguments have, read from outside. A reader checks only what each argument is; what it holds is
// judged by the act itself.
import type { ArgumentsMalformed } from "@civicsmith/kernel-authority";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { StepProposal } from "../contract.ts";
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
/** Any JSON value, whose form its own reader judges. */
export const json: Check = (value) => value !== undefined;

export const place = either(
  record({ on: word("questions"), questions: list(text, 1) }),
  record({ on: word("project"), project: text }),
  record({ on: word("team") }),
);
export const product = either(
  record({ record: text }),
  record({ piece: record({ document: text, address: text }) }),
  record({ lead: text }),
);
export const awaited = either(
  record({ on: word("step"), step: text }),
  record({ on: word("document"), what: text, address: orNull(text) }),
  record({ on: word("action"), action: text }),
  record({ on: word("day"), day: text }),
);
export const which = either(
  record({ of: word("question"), question: text }),
  record({ of: word("project"), project: text }),
  record({ of: word("team") }),
);
export const ground = either(
  record({ ground: word("unlawful_to_hold", "confidential") }),
  record({ ground: word("court_order"), order: text }),
  record({ ground: word("lawful_demand"), demandKind: text, demand: text }),
);
const proposal = either(
  record({ propose: word("step"), work: text, place, why: text }),
  record({ propose: word("refer"), step: text, question: text, why: text }),
);
export const parseProposal = (value: unknown): value is StepProposal => proposal(value);

/** A parser for arguments of the given fields: an object holding each and nothing else. A field left out that may be
 *  `null` reads `null`, but for one whose own reader judges it. */
export function parser<A>(fields: Fields): (input: unknown) => Outcome<A, ArgumentsMalformed> {
  return (input) => {
    if (!isObject(input) || Object.keys(input).some((key) => !Object.hasOwn(fields, key)))
      return refuse("arguments_malformed");
    const out: Record<string, unknown> = {};
    for (const [key, check] of Object.entries(fields)) {
      const given = input[key] === undefined && check !== json && check(null) ? null : input[key];
      if (given === undefined || !check(given)) return refuse("arguments_malformed");
      out[key] = given;
    }
    return accept(out as A);
  };
}
