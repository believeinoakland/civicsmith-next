// A made-up rule of the made-up place, its list of questions, and what a team lays before them.
import assert from "node:assert/strict";
import { combine } from "@civicsmith/found-jurisdictions";
import type {
  AnswerGiven,
  Asked,
  DocumentLaid,
  Laid,
  RecordLooked,
  RuleList,
  WordsRead,
} from "@civicsmith/found-rule-questions";
import { canonicalJson, type Id, type JsonValue, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { RuleGiven, RuleNamed } from "../contract.ts";
import { digest } from "./support.ts";

const made = combine(["test-port-ellery" as never]);
assert.ok(made.ok);
export const place = { view: made.view, conflicts: made.conflicts };

const TEXT = "No contract over $50,000 shall be signed before the council has approved it.";
const minutes = { document: "minutes", calls: "the council's approved minutes", holds: [], fromBody: false };
const says = (yes: string, no: string, notKnown: string) => ({ yes, no, notKnown });
/** Contracts over $50,000 go to the council. */
export const contracts: RuleList = {
  form: "civicsmith-rule-list/1",
  list: "port-ellery-contracts",
  version: 1,
  place: "test-port-ellery",
  rule: {
    citation: "P.E.B.L. § 12",
    title: "Contracts",
    text: TEXT,
    printings: [],
    stood: { from: "2020-01-01", to: null },
    basis: "TEST",
  },
  part: null,
  laws: [],
  questions: [
    {
      question: "amount",
      asks: "Is the contract for more than $50,000?",
      quotes: [{ of: "rule", words: "contract over $50,000" }],
      takes: {
        kind: "figure",
        stands: "over",
        limits: [{ from: null, limit: { value: "50000", sign: "+", precision: "exact", currency: "USD" } }],
        called: ["not to exceed"],
      },
      settledBy: [
        {
          document: "contract",
          calls: "the signed contract",
          holds: [],
          fromBody: false,
          alone: true,
          ofOneAct: true,
          gives: "day",
        },
      ],
      several: "each",
      says: says(
        "The contract is for {{value}}, over {{limit}}.",
        "The contract is for {{value}}.",
        "What the contract is for is not known.",
      ),
      samples: [],
    },
    {
      question: "vote",
      asks: "Did the council approve it before it was signed?",
      quotes: [{ of: "rule", words: "before the council has approved it" }],
      takes: {
        kind: "vote",
        carried: ["approved"],
        lost: ["not approved"],
        once: false,
        share: null,
        test: { stands: "before", than: { the: "act" } },
        absence: {
          record: "council-minutes",
          calls: "the council's approved minutes",
          listed: { document: "calendar", calls: "the council's calendar", holds: [], fromBody: false },
          yearly: false,
          samples: [],
          each: minutes,
          from: { the: "before", count: 2, unit: "months", of: { the: "act" } },
          elsewise: ["continued to"],
          terms: [
            { term: "number", calls: "the contract's number", needed: true, most: 3 },
            { term: "party", calls: "the other party's name", needed: true, most: 3 },
          ],
          keeper: null,
        },
      },
      settledBy: [{ ...minutes, alone: true, ofOneAct: false, gives: "day" }],
      several: "each",
      says: says(
        "The council approved it on {{day}}.",
        "{{record}} show no vote before {{than}}.",
        "Whether the council voted is not known: {{record}} of {{missing}} are not held.",
      ),
      samples: [],
    },
  ],
  covers: { question: "amount" },
  kept: { question: "vote" },
  excepted: [],
  parts: [],
  examples: [],
  writtenBy: "Ada Example",
  readings: [],
  disputed: null,
  corrects: null,
};
/** The same rule, but that a contract is brought before the council "promptly". */
export const promptly: RuleList = {
  ...contracts,
  questions: [
    ...contracts.questions,
    {
      question: "prompt",
      asks: "Was that prompt?",
      quotes: [],
      takes: { kind: "judgment", beside: ["vote"], span: null },
      settledBy: [],
      several: "each",
      says: says("", "", "The rule says “promptly”, and no text gives that a measure."),
      samples: [],
    },
  ],
  kept: { question: "prompt" },
};

export const read = (document: string, words: string): WordsRead => ({
  passage: { document, extent: { kind: "document", ref: "all" } as never },
  words,
  text: "own",
});
const doc = (document: string, as: string, dated: string | null = null): DocumentLaid => ({
  document,
  as,
  marks: [],
  copy: "B",
  had: "otherwise",
  dated,
});
export const laid = (id: string, document: string, as: string, words: string, over: Partial<Laid> = {}): Laid => ({
  laid: id,
  of: doc(document, as),
  shows: read(document, words),
  day: null,
  votes: null,
  elsewhere: [],
  through: as === "contract" ? "whole" : null,
  sums: /\$\d/.test(words)
    ? {
        each: (words.match(/\$[\d,]+/g) ?? []).map((sum) => ({ read: read(document, sum), said: null })),
        through: "whole",
      }
    : null,
  ...over,
});
export const MEETINGS = ["2026-01-13", "2026-02-10", "2026-02-24"];
export const look = (id: string, held: readonly string[] = MEETINGS): RecordLooked => ({
  looked: id,
  listed: [
    {
      of: doc("calendar", "calendar", "2026-04-01"),
      through: "whole",
      days: MEETINGS.map((day) => ({ day, read: read("calendar", day) })),
      year: null,
      begins: "2026-01-01",
      reaches: "2026-03-31",
    },
  ],
  held: held.map((day) => ({ day, of: doc(`minutes ${day}`, "minutes"), through: "whole", named: [] })),
  terms: [
    { term: "number", read: read("contract", "24-118") },
    { term: "party", read: read("contract", "Dray and Sons") },
  ],
});
export const answer = (question: string, over: Partial<AnswerGiven> = {}): AnswerGiven => ({
  question,
  laid: [],
  looks: [],
  keeper: [],
  unread: [],
  removed: false,
  ...over,
});
export const price = (words: string) => answer("amount", { laid: [laid("a", "contract", "contract", words)] });
export const LARGE = price("a sum not to exceed $72,000");

export const rule: RuleNamed = {
  norm: "LAW-2026-0001-contracts" as Id<string>,
  title: "Contracts",
  citedAs: "P.E.B.L. § 12",
  portion: null,
  words: TEXT,
  heldIn: [],
  inForce: { answer: "in_force", because: "its own text" },
  binding: { answer: "binds", body: "Port Ellery", because: "it is the city's own law" },
};
export const given = (
  comes: RuleGiven["comes"],
  answers: readonly AnswerGiven[],
  {
    stands,
    list = contracts,
    ...more
  }: Partial<Omit<RuleGiven, "asked" | "list">> & Partial<Pick<Asked, "stands" | "list">> = {},
): RuleGiven => {
  return {
    asked: {
      list,
      stands: stands ?? { inForce: { reads: "yes" }, binds: { reads: "yes" }, overriding: [], laws: {} },
      answers,
      by: { place, corrected: [], level: "city", act: { first: "2026-03-03", last: "2026-03-03" } },
    },
    comes,
    list: digest(canonicalJson(list as unknown as JsonValue)),
    place: { profile: "test-port-ellery", sha256: digest("the place") },
    actShownBy: [read("contract", "3 March 2026")],
    dated: [],
    leftOut: [],
    ...more,
  };
};
export const ACT = { what: "the signing of contract 24-118", office: "the city manager" };
/** Every document stands in the case, but those named. */
export const listing =
  (...without: readonly string[]) =>
  (document: string): Sha256Hex | null =>
    without.includes(document) ? null : digest(document);
