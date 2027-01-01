// The shapes case-drafts' arguments have, read from outside. A reader checks only what each argument is; what it holds
// is judged by the act itself.
import { isCalendarDate } from "@civicsmith/found-civil-time";
import type { ArgumentsMalformed } from "@civicsmith/kernel-authority";
import { type Outcome, parseSha256 } from "@civicsmith/kernel-grammar";
import { parseDraftMark } from "@civicsmith/kernel-work";
import type { Drafting, DraftPart } from "../contract.ts";
import { PARTS, SENTENCE_PARTS } from "./parts.ts";
import { isObject, isText } from "./values.ts";

export type Check = (value: unknown) => boolean;
type Fields = Readonly<Record<string, Check>>;

export const text: Check = isText;
export const number: Check = (value) => typeof value === "number" && !Number.isNaN(value);
export const whole: Check = (value) => Number.isSafeInteger(value) && Number(value) >= 0;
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

export const mark: Check = (value) => parseDraftMark(value).ok;
const digest: Check = (value) => parseSha256(value).ok;
export const role = word("relied_on", "supporting");
export const part = word(...PARTS);
const statement = record({ set: text, statement: text });

export const cite = either(
  record({ to: word("finding"), question: text }),
  record({ to: word("leg"), question: text, leg: text }),
  record({ to: word("material"), document: text, capture: orNull(digest) }),
  record({ to: word("calculation"), calculation: text }),
  record({ to: word("timeline"), occurrence: text }),
  record({ to: word("action"), action: text }),
  record({ to: word("determination"), determination: text }),
  record({ to: word("outcome"), carried: text }),
  record({ to: word("level"), level: word("meaning", "content", "documents", "internet") }),
  record({ to: word("look"), look: text }),
  record({ to: word("exclusion"), key: text }),
  record({ to: word("lens"), statement }),
  record({ to: word("contradiction"), contradiction: text }),
  record({ to: word("previous_edition") }),
);
const cites = list(either(cite, record({ keep: record({ in: whole, cite: whole }) })));
const as = word("fact", "opinion", "question", "own_reason", "commentary", "narrative");
const sentences = list(record({ text, cites, as, framedBy: orNull(statement) }));
const proposed = list(record({ text, cites: list(cite), as, framedBy: orNull(statement) }));

const optionally =
  (name: string, check: Check, of: Check): Check =>
  (value) => {
    if (!isObject(value) || !Object.hasOwn(value, name)) return of(value);
    const { [name]: its, ...rest } = value;
    return check(its) && of(rest);
  };
/** What may show a statement on a rule's open words. */
const showing = either(
  record({ to: word("finding"), question: text }),
  record({ to: word("leg"), question: text, leg: text }),
  record({ to: word("material"), document: text, capture: orNull(digest) }),
  record({ to: word("calculation"), calculation: text }),
  record({ to: word("timeline"), occurrence: text }),
);
const open = record({
  words: list(text),
  says: list(
    record({
      is: word("can_be_read", "did", "office_reads", "written_by", "gained", "bore"),
      says: text,
      cites: list(either(showing, record({ keep: record({ in: whole, cite: whole }) }))),
    }),
  ),
  unsettledOn: orNull((value) => typeof value === "string" && isCalendarDate(value)),
});

const WORDS: Readonly<Record<Exclude<DraftPart, (typeof SENTENCE_PARTS)[number]>, Check>> = {
  title: text,
  area: text,
  addressed: record({ to: text, for: text }),
  findings: list(either(record({ role, question: text }), record({ role, key: text }))),
  rules: list(
    optionally(
      "open",
      orNull(open),
      either(record({ determination: text, norm: text, portion: orNull(text) }), record({ key: text })),
    ),
  ),
  timeline_out: list(either(record({ event: text }), record({ key: text }))),
  left_out: record({ sentences, exclusions: list(record({ key: orNull(text), what: text, why: text })) }),
  disclosures: list(
    either(
      record({ says: text, of: either(record({ contradiction: text }), record({ calculation: text })) }),
      record({ says: text, key: text }),
    ),
  ),
  people: list(
    record({
      key: orNull(text),
      name: text,
      told: either(record({ is: word("by_name") }), record({ is: word("by_title", "by_both"), title: text })),
      basis: word("act", "position", "tie", "interest", "consent", "already_public", "private_party"),
      beside: orNull(text),
      cites,
    }),
  ),
  person_facts: list(
    record({
      key: orNull(text),
      fact: text,
      why: text,
      cites,
    }),
  ),
  related_work: list(record({ team: text, title: text, address: text })),
  comments: list(text),
  offices: list(text),
};
const written = (name: DraftPart, words: Check): Check =>
  record({ part: word(name), words: orNull(words), over: text, began: orNull(mark) });
/** A part to be written, its words in the form of that part. */
export const partWrite = either(
  ...SENTENCE_PARTS.map((name) => written(name, sentences)),
  ...Object.entries(WORDS).map(([name, words]) => written(name as DraftPart, words)),
);

export const stands = either(
  record({ as: word("new_case") }),
  record({ as: word("next_edition", "published"), case: text, edition: whole }),
);

export const framing = word("in_time", "by_question", "by_rule");
const ofDraft = { project: text, draft: text };
const drafting = either(
  record({ ...ofDraft, is: word("account"), framing, sentences: proposed }),
  record({ ...ofDraft, is: word("what_changed"), sentences: proposed }),
  record({
    ...ofDraft,
    is: word("flags"),
    over: text,
    flags: list(record({ sentence: whole, why: text })),
  }),
);
export const isDrafting = (value: unknown): value is Drafting => drafting(value);

export type Parser<A> = (input: unknown) => Outcome<A, ArgumentsMalformed>;
/** A parser for arguments of the given fields: an object holding each and nothing else. */
export function parser<A>(fields: Fields): Parser<A> {
  const isShaped = record(fields);
  return (input) => (isShaped(input) ? { ok: true, value: input as A } : { ok: false, code: "arguments_malformed" });
}
/** A parser for arguments that hold a project beside an envelope of `kernel/work`'s, which its own parser reads. */
export const beside =
  <A, E extends object>(fields: Fields, envelope: Parser<E>): Parser<A> =>
  (input) => {
    if (!isObject(input)) return { ok: false, code: "arguments_malformed" };
    const [mine, theirs]: [Record<string, unknown>, Record<string, unknown>] = [{}, {}];
    for (const [key, value] of Object.entries(input)) (Object.hasOwn(fields, key) ? mine : theirs)[key] = value;
    const read = envelope(theirs);
    if (!read.ok) return read;
    return record(fields)(mine)
      ? { ok: true, value: { ...mine, ...read.value } as unknown as A }
      : { ok: false, code: "arguments_malformed" };
  };
