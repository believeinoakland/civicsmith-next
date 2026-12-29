// What the tests share: the made-up place; two lists on made-up rules of it, the design's own examples; and what a member
// lays, given in a few words.
import { combine, type JsonValue } from "@civicsmith/found-jurisdictions";
import * as rq from "../contract.ts";

const made = combine(["test-port-ellery" as never]);
if (!made.ok) throw new Error("the place of tests is not held");
export const place = { view: made.view, conflicts: made.conflicts };

export const usd = (value: string) => ({ value, sign: "+", precision: "exact", currency: "USD" }) as const;
const kind = (document: string, calls: string, over = {}) => ({
  document,
  calls,
  holds: [] as string[],
  fromBody: false,
  alone: false,
  ofOneAct: false,
  gives: "day" as "day" | "by_then",
  ...over,
});
const settling = (document: string, calls: string, holds: string[] = [], fromBody = false) => ({
  document,
  calls,
  holds,
  fromBody,
});
const terms = [
  { term: "number", calls: "the contract's number", needed: true, most: 3 },
  { term: "contractor", calls: "the contractor's name", needed: true, most: 4 },
];
const recorded = [
  { term: "number", words: "7. Contract 24-118 with Acme Paving", as: "24-118" },
  { term: "contractor", words: "7. Contract 24-118 with Acme Paving", as: "Acme Paving" },
];
const quote = (words: string) => ({ of: "rule" as const, words });
const law = (citation: string, title: string, text: string) => ({
  citation,
  title,
  text,
  printings: [] as string[],
  stood: { from: "2020-01-01" as string | null, to: null as string | null },
  basis: "TEST",
});

const COUNCIL =
  "No contract over $50,000 shall be signed before the council has approved it, unless an emergency has been declared.";
/** Contracts over $50,000 go to the council, unless an emergency was declared. */
export const contracts = () => ({
  form: "civicsmith-rule-list/1" as const,
  list: "port-ellery-contracts",
  version: 1,
  place: "test-port-ellery",
  rule: law("P.E.B.L. § 12", "Contracts", COUNCIL),
  part: null as rq.ListPart | null,
  laws: [] as (ReturnType<typeof law> & { law: string })[],
  questions: [
    {
      question: "amount",
      asks: "Is the contract for more than $50,000?",
      quotes: [quote("contract over $50,000")],
      takes: {
        kind: "figure" as const,
        stands: "over" as const,
        limits: [{ from: null as string | null, limit: usd("50000") }],
        called: ["not to exceed", "total price"],
      },
      settledBy: [
        kind("contract", "the signed contract", { holds: ["agreement"], ofOneAct: true }),
        kind("report", "the staff report"),
      ],
      several: "each" as "each" | "last",
      says: {
        yes: "The contract is for {{value}}, over {{limit}}.",
        no: "The contract is for {{value}}.",
        notKnown: "What the contract is for is not known.",
      },
      samples: [
        { words: "a sum not to exceed $72,000", reads: { figure: usd("72000") } },
        { words: "a deposit of $500", reads: null },
      ] as rq.RuleQuestion["samples"],
    },
    {
      question: "vote",
      asks: "Did the council approve it before it was signed?",
      quotes: [quote("before the council has approved it")],
      takes: {
        kind: "vote" as const,
        carried: ["approved", "adopted"],
        lost: ["not approved", "motion failed"],
        once: false,
        share: null as Extract<rq.Takes, { kind: "vote" }>["share"],
        test: { stands: "before" as const, than: { the: "act" as const } } as rq.DayTest | null,
        absence: {
          record: "council-minutes",
          calls: "the council's approved minutes",
          listed: settling("calendar", "the council's calendar of meetings") as rq.Settling | null,
          yearly: true,
          each: settling("minutes", "the council's approved minutes", ["approved minutes"]),
          from: { the: "before", count: 2, unit: "months", of: { the: "act" } } as rq.DayFrom,
          elsewise: ["continued to", "withdrawn"],
          terms,
          samples: recorded,
          keeper: { by: settling("letter", "a letter of the clerk"), words: ["took no vote"] },
        } as rq.AbsenceFrom | null,
      },
      settledBy: [kind("minutes", "the council's approved minutes", { holds: ["approved minutes"] })],
      several: "each" as "each" | "last",
      says: {
        yes: "The council approved it on {{day}}.",
        no: "{{record}} show no vote before {{than}}.",
        notKnown: "Whether the council voted is not known: {{record}} of {{missing}} are not held.",
      },
      samples: [
        { words: "The contract was approved.", reads: "yes" },
        { words: "The contract was not approved.", reads: "no" },
      ] as rq.RuleQuestion["samples"],
    },
    {
      question: "emergency",
      asks: "Did the manager declare an emergency by then?",
      quotes: [quote("an emergency has been declared")],
      takes: {
        kind: "done" as const,
        words: ["declares an emergency"],
        undoneBy: [] as string[],
        once: false,
        test: { stands: "on_or_before" as const, than: { the: "act" as const } } as rq.DayTest | null,
        absence: {
          record: "orders",
          calls: "the manager's file of orders",
          listed: null as rq.Settling | null,
          yearly: false,
          each: settling("orders", "the manager's file of orders"),
          from: { the: "before", count: 1, unit: "months", of: { the: "act" } } as rq.DayFrom,
          elsewise: [] as string[],
          terms: [{ term: "emergency", calls: "that an emergency is declared", words: ["emergency"] }],
          samples: [{ term: "emergency", words: "The manager declares an emergency.", as: "emergency" }],
          keeper: null,
        } as rq.AbsenceFrom | null,
      },
      settledBy: [kind("order", "the signed order")],
      several: "each" as "each" | "last",
      says: {
        yes: "An emergency was declared on {{day}}.",
        no: "{{record}} hold no declaration.",
        notKnown: "Whether an emergency was declared is not known.",
      },
      samples: [{ words: "On 2 March 2026 the manager declares an emergency.", reads: "yes" }],
    },
  ] as rq.RuleQuestion[],
  covers: { question: "amount" } as rq.Turn | null,
  kept: { question: "vote" } as rq.Turn,
  excepted: [
    {
      exception: "declared",
      quotes: [quote("unless an emergency has been declared")],
      when: { question: "emergency" } as rq.Turn,
      by: null as string | null,
    },
  ],
  parts: [
    { of: "rule", words: COUNCIL.slice(0, COUNCIL.indexOf("unless")), is: "asked", by: ["amount", "vote"] },
    { of: "rule", words: COUNCIL.slice(COUNCIL.indexOf("unless")), is: "asked", by: ["emergency", "declared"] },
  ] as rq.TextPart[],
  examples: [
    { says: "$72,000, approved in February", reads: { amount: "yes", vote: "yes" }, comes: "followed" },
    {
      says: "$72,000, no vote and no emergency",
      reads: { amount: "yes", vote: "no", emergency: "no" },
      comes: "not_followed",
    },
    { says: "$48,000", reads: { amount: "no" }, comes: "asked_nothing" },
    { says: "$72,000 in an emergency", reads: { amount: "yes", vote: "no", emergency: "yes" }, comes: "asked_nothing" },
    { says: "minutes missing", reads: { amount: "yes" }, comes: "undetermined" },
  ] as rq.WorkedExample[],
  writtenBy: "Ada Example",
  readings: [
    { reader: "Ben Example", as: "member", organisation: null, on: "2026-12-27", version: 1 },
  ] as rq.ListReading[],
  disputed: null as string | null,
  corrects: null as rq.RuleList["corrects"],
});

/** One question alone, as what the rule asks: for what a kind of question reads as. */
export function asking(
  takes: rq.Takes,
  over: Partial<rq.RuleQuestion> = {},
  others: rq.RuleQuestion[] = [],
): rq.RuleList {
  const one = { ...(contracts().questions[0] as rq.RuleQuestion), question: "q", takes, samples: [], ...over };
  return { ...contracts(), questions: [one, ...others], covers: null, kept: { question: "q" }, excepted: [] };
}
export { kind };

// ---- what is laid ----

const extent = { kind: "document" } as never;
export const read = (words: string, text: rq.WordsRead["text"] = "own", document = "d"): rq.WordsRead => ({
  passage: { document, extent },
  words,
  text,
});
export const doc = (as: string, over: Partial<rq.DocumentLaid> = {}): rq.DocumentLaid => ({
  document: `the ${as}`,
  as,
  marks: [read("Agreement"), read("Approved minutes")],
  copy: "B",
  had: "otherwise",
  dated: null,
  ...over,
});
export const laid = (
  id: string,
  as: string,
  words: string,
  over: Partial<rq.Laid> & { doc?: Partial<rq.DocumentLaid> } = {},
): rq.Laid => {
  const { doc: of, ...more } = over;
  const none = {
    day: null,
    votes: null,
    elsewhere: [],
    through: "whole" as const,
    sums: { each: [], through: "whole" as const },
  };
  return { laid: id, of: doc(as, of), shows: read(words), ...none, ...more };
};
export const answer = (question: string, over: Partial<rq.AnswerGiven> = {}): rq.AnswerGiven => ({
  question,
  laid: [],
  looks: [],
  keeper: [],
  unread: [],
  removed: false,
  ...over,
});

/** The meetings from January to the act of 3 March 2026, all their minutes held, and what they say of the contract. */
export const MEETINGS = ["2026-01-13", "2026-02-10", "2026-02-24"];
export const look = (
  over: {
    id?: string;
    items?: Record<string, string>;
    without?: string[];
    listed?: Partial<rq.RecordLooked["listed"][number]>;
  } = {},
): rq.RecordLooked => ({
  looked: over.id ?? "look",
  listed: [
    {
      of: doc("calendar", { dated: "2026-04-01" }),
      through: "whole",
      days: MEETINGS.map((day) => ({ day, read: read(day) })),
      // Another reach is given by its own days.
      begins: over.listed ? "2026-01-01" : "2026-01-13",
      year: over.listed ? null : read("Calendar of meetings for 2026"),
      reaches: "2026-12-31",
      ...over.listed,
    },
  ],
  held: MEETINGS.filter((day) => !over.without?.includes(day)).map((day) => ({
    day,
    of: doc("minutes", { document: `minutes ${day}` }),
    through: "whole",
    named: over.items?.[day] ? [read(over.items[day])] : [],
  })),
  terms: [
    { term: "number", read: read("24-118") },
    { term: "contractor", read: read("Acme Paving") },
  ],
});
/** The manager's file of orders, one file, whole to the end of March. */
export const orders = (
  items: string[] = [],
  over: Partial<rq.RecordLooked["listed"][number]> = {},
): rq.RecordLooked => ({
  looked: "orders look",
  listed: [
    { of: doc("orders"), through: "whole", days: [], begins: "2025-01-01", reaches: "2026-03-31", year: null, ...over },
  ],
  held: [{ day: "2026-03-31", of: doc("orders"), through: "whole", named: items.map((x) => read(x)) }],
  terms: [],
});

export const yes = { reads: "yes" } as const;
export const by: rq.ReadBy = {
  place,
  corrected: [],
  level: "city",
  act: { first: "2026-03-03", last: "2026-03-03" },
};
export const stands: rq.RuleStands = { inForce: yes, binds: yes, overriding: [], laws: {} };

export function work(
  list: rq.RuleList,
  answers: readonly rq.AnswerGiven[],
  over: { stands?: Partial<rq.RuleStands>; by?: Partial<rq.ReadBy> } = {},
): rq.Worked {
  const done = rq.workOut({ list, answers, stands: { ...stands, ...over.stands }, by: { ...by, ...over.by } });
  if (!done.ok) throw new Error(done.code);
  return done.worked;
}
/** How the one question of an `asking` list reads, with why. */
export function reads(list: rq.RuleList, given: Partial<rq.AnswerGiven>, over: Partial<rq.ReadBy> = {}) {
  const [q] = work(list, [answer("q", given)], { by: over }).reads;
  if (!q) throw new Error("no question");
  return q.reads === "not_known" ? q.why.join() : q.reads;
}
export const faults = (list: unknown): string[] => {
  const r = rq.readList(list as JsonValue, place);
  return r.ok ? [] : r.faults.map((f) => `${f.path} ${f.code}`);
};
