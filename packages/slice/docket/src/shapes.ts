// The shapes the docket's arguments have, read from outside. A reader checks only what each argument is; what it holds is
// judged by the act itself.
import type { ArgumentsMalformed } from "@civicsmith/kernel-authority";
import { type Outcome, parseSha256 } from "@civicsmith/kernel-grammar";
import { parseDraftMark, parseWorkProposalId } from "@civicsmith/kernel-work";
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

const digest: Check = (value) => parseSha256(value).ok;
const bytes: Check = (value) => value instanceof Uint8Array;
const ordinal: Check = (value) => Number.isSafeInteger(value) && Number(value) >= 1;
const drafted: Check = (value) => parseDraftMark(value).ok;
export const proposal: Check = (value) => parseWorkProposalId(value).ok;

// ---- what is sent ----

export const handed = either(record({ file: bytes, name: orNull(text), mediaType: orNull(text) }), record({ text }));
export const claims = word("subject", "holder", "other");

// ---- what a filing states ----

const subject = record({ who: word("subject"), name: text });
const holder = record({ who: word("holder"), name: text, grant: ordinal });
const other = record({ who: word("other"), name: text });
export const from = either(subject, holder, other);
const where = either(record({ on: word("record_only", "public") }), record({ on: word("both"), note: text }));
const base = { case: text, edition: number, reason: text };
const outside = (whom: Check) => ({
  ...base,
  from: whom,
  received: text,
  origin: orNull(text),
  contests: flag,
  namesPrivatePerson: flag,
  where,
});
const homeDetails = word("none", "own_agreed", "own_unasked", "not_to_show");
const said = { says: text, drafted, origin: orNull(text) };
export const states = either(
  record({ kind: word("response"), inPlaceOf: orNull(text), homeDetails, ...outside(from) }),
  record({ kind: word("statement"), homeDetails, ...outside(either(subject, holder)) }),
  record({ kind: word("reaction"), summary: orNull(record({ words: text, drafted })), ...outside(other) }),
  record({ ...base, kind: word("outcome"), outcome: word("success", "harm_addressed", "cure"), on: text, ...said }),
  record({ ...base, kind: word("disclosure"), ...said }),
  record({ ...base, kind: word("court_order"), received: text, origin: orNull(text) }),
);
/** The classes of evidence and the letters a member may put on received material, `intake/capture`'s own. */
const evidence = word("recording", "witness_account", "document");
const letter = word("B", "C", "D");
const weighing = record({
  classification: word("fact", "analysis", "judgment"),
  criticality: word("crucial", "supporting"),
});
export const rests = orNull(
  either(record({ document: text }), record({ item: text, stated: record({ evidence, letter, weighing }) })),
);
export const suggestion = record({
  case: text,
  edition: number,
  document: text,
  kind: word("response", "statement", "reaction"),
  from,
  why: text,
  summary: orNull(text),
});
export const pressure = word("legal", "retaliation", "discrediting", "other");
export const declinedFor = word("redacted", "nothing_to_disclose", "expunged", "not_listed");

// ---- what an owner asks ----

const editions = either(ordinal, record({ through: ordinal }));
const reason = text;
export const listing = either(
  record({ place: word("filing"), filing: text }),
  record({ place: word("receipt"), filing: text, reason }),
  record({ place: word("new_edition"), case: text, newer: number }),
  record({
    place: word("disclosure"),
    case: text,
    edition: number,
    says: text,
    drafted,
    document: orNull(record({ document: text, origin: orNull(text) })),
    answers: orNull(either(record({ finding: text, candidate: orNull(text) }), record({ late: text }))),
  }),
  record({ place: word("standing_granted"), case: text, edition: number, holder: text, reason }),
  record({ place: word("standing_withdrawn"), case: text, grant: ordinal, reason }),
  record({ place: word("take_back"), case: text, entry: ordinal, reason }),
);
export const withdrawal = record({ place: word("withdrawal"), case: text, editions, reason });
const part = either(
  record({ part: word("edition") }),
  record({ part: word("material"), material: digest }),
  record({ part: word("file"), edition: ordinal, path: text }),
  record({ part: word("field"), edition: ordinal, at: text }),
  record({ part: word("entry"), entry: ordinal }),
);
/** The most parts one order names: the entry's own length bounds them sooner. */
const PARTS_MOST = 1000;
export const order = record({
  place: word("court_order"),
  case: text,
  editions,
  document: text,
  origin: orNull(text),
  carries: flag,
  order: either(
    record({ effect: word("remove", "redact", "seal", "delete"), parts: list(part, 1, PARTS_MOST) }),
    record({ effect: word("unseal"), order: ordinal, parts: orNull(list(part, 1, PARTS_MOST)) }),
  ),
  says: text,
  drafted,
  filing: orNull(text),
});
const byOrder = record({ is: word("court_order"), order: record({ case: text, entry: ordinal }) });
const deletionFields = { place: word("deletion"), case: text, reason };
export const deletion = either(
  record({
    ...deletionFields,
    what: either(record({ material: digest, from: editions }), record({ copyOf: ordinal })),
    ground: either(byOrder, record({ is: word("unlawful_to_hold") })),
  }),
  // canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
  record({ ...deletionFields, what: record({ edition: ordinal }), ground: byOrder }),
);
export const asked = either(listing, withdrawal, order, deletion);
export const signed = (what: Check) => ({ asked: what, text, signature: text });

// ---- what is expunged ----

export const place = either(
  record({ at: word("filing", "pressure"), filing: text }),
  record({ at: word("suggestion"), suggestion: text }),
  record({ at: word("claim"), item: text }),
);
export const ground = either(
  record({ ground: word("unlawful_to_hold", "confidential") }),
  record({ ground: word("court_order"), order: text }),
  record({ ground: word("lawful_demand"), demandKind: text, demand: text }),
);

type Parser<A> = (input: unknown) => Outcome<A, ArgumentsMalformed>;
/** A parser of arguments that are one of several shapes. */
export const parserOf =
  <A>(check: Check): Parser<A> =>
  (input) =>
    check(input) ? accept(input as A) : refuse("arguments_malformed");
/** A parser for arguments of the given fields: an object holding each and nothing else. A field left out that may be
 *  `null` reads `null`, but for a machine draft's mark, which must be said. */
export function parser<A>(fields: Fields): Parser<A> {
  return (input) => {
    if (!isObject(input) || Object.keys(input).some((key) => !Object.hasOwn(fields, key)))
      return refuse("arguments_malformed");
    const out: Record<string, unknown> = {};
    for (const [key, check] of Object.entries(fields)) {
      const given = input[key] === undefined && check !== drafted && check(null) ? null : input[key];
      if (given === undefined || !check(given)) return refuse("arguments_malformed");
      out[key] = given;
    }
    return accept(out as A);
  };
}
