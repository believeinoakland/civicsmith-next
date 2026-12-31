// A matter that fits one message is one job, and more points of a rule than that are asked about in parts. The replies are
// written here: no AI is asked.

import assert from "node:assert/strict";
import { test } from "node:test";
import { begin, next, outcomeOf, take, takenUp } from "@civicsmith/found-ai-exchange";
import { type Document, forAndAgainst, ruleBesideRecord } from "../contract.ts";
import { drive } from "./driven.ts";
import { HANDED } from "./pin.ts";

// 76 characters with their titles.
const RULE: Document = { id: "r", title: "Rule", text: "The board shall answer each letter." };
const RECORD: Document = { id: "m", title: "Minutes", text: "The board answered the letter." };
const [ASKS, SHOWS] = [RULE, RECORD].map(({ id, text }) => ({ document: id, from: 0, text }));
type Point = { readonly id: string; readonly words: string };
const points = (many: number, wordsOf = (n: number) => `Letter ${n}.`): readonly Point[] =>
  Array.from({ length: many }, (_, n) => ({ id: `p${n + 1}`, words: wordsOf(n + 1) }));
const beside = (some: readonly Point[]) =>
  ruleBesideRecord(HANDED, { rule: [RULE], record: [RECORD], points: some, countDays: () => null, holidays: null });
function made(some: readonly Point[]) {
  const all = beside(some);
  assert.ok(all.ok);
  return all;
}
type Row = {
  readonly label: string;
  readonly rule: readonly string[];
  readonly record: readonly string[];
  readonly count: string;
};
const AGREES: Row = { label: "aligns", rule: ["P1.1"], record: ["P2.1"], count: "none" };
const OPEN: Row = { label: "open", rule: [], record: [], count: "none" };
/** The same answer to the eight points of a part, but for its first. */
const answers = (each: Row, first = each) =>
  Object.fromEntries(Array.from({ length: 8 }, (_, n) => [`R${n + 1}`, n === 0 ? first : each]));

// canon:0cznyk — `found/ai-jobs`: the jobs asked of an AI through the exchange, each with its layout, form and checks
test("what fits one message is one job, more is cut, and with nothing to ask there is none", () => {
  const sizes = (some: readonly Point[]) => made(some).jobs.map(({ elements }) => elements.length);
  assert.deepEqual([sizes([]), sizes(points(1)), sizes(points(20)), sizes(points(21))], [[], [1], [20], [8, 8, 5]]);
  assert.deepEqual(sizes(points(21, () => " ")), []);
  // Two that don't fit beside each other, though they are few.
  assert.deepEqual(sizes(points(2, () => "x".repeat(60_000))), [1, 1]);
  const last = made(points(21)).jobs[2]?.asks(null) ?? "";
  assert.ok(last.startsWith("Each of R1 to R5 names one thing on which a rule lays something down."));
  assert.ok(last.includes("\n\n[R1] Letter 17.\n") && last.includes("\n[R5] Letter 21.\n\n"));

  const refused = { ok: false, code: "job_too_large" };
  assert.deepEqual(beside(points(321)), { ...refused, what: "parts", most: 40, many: 41 });
  const tooLong = beside(points(1, () => "x".repeat(120_000)));
  assert.deepEqual(tooLong, { ...refused, what: "text", most: 120_000, many: 120_076 });

  const papers = points(40).map(({ id }) => ({ id, title: "", text: "It rains." }));
  const evidence = forAndAgainst(HANDED, { claim: "It rains", meaning: null, papers });
  assert.ok(evidence.ok);
  assert.equal(evidence.jobs.length, 1);
  // Known before anybody is asked: which papers go together, and that no answer came.
  const { groups, papers: found } = evidence.resultOf([], []);
  assert.deepEqual(groups, [papers.map(({ id }) => id)]);
  assert.deepEqual(
    [found[39]?.label, found[39]?.faults],
    [null, [{ code: "not_reached", ways: null, other: null, quotes: [] }]],
  );
});

test("a part without an answer leaves its own points without a label, and no others", () => {
  // The second part is never asked, and to the third nothing usable comes.
  const some = made(points(21));
  const { first, result } = drive(some, (_, { place }) =>
    place === 0 ? answers(AGREES) : place === 1 ? undefined : "",
  );
  assert.equal(some.more(first), null);
  assert.deepEqual(
    result.points.map(({ label, faults }) => [label, ...faults.map(({ code }) => code)]),
    [
      ...Array.from({ length: 8 }, () => ["aligns"]),
      ...Array.from({ length: 8 }, () => [null, "not_reached"]),
      ...Array.from({ length: 5 }, () => [null, "left_out"]),
    ],
  );
  assert.deepEqual([result.points[7]?.rule, result.points[7]?.record, result.unread], [[ASKS], [SHOWS], []]);
  // Where no answer came at all, nothing shows that a document was read.
  assert.deepEqual(some.resultOf([], []).unread, ["r", "m"]);
});

// canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
test("an open point has the rule's sentence, from either asking, or it is said that none came", () => {
  // Of the first of each part, what is said of it at first, and once more by itself.
  const ofFirst = [
    [OPEN, OPEN],
    [{ ...OPEN, rule: ["P1.1"] }, OPEN],
    [OPEN, { ...OPEN, record: ["P1.1", "P2.1"] }],
  ];
  const { sent, result } = drive(made(points(24)), (_, { place, turn }) => {
    const said = ofFirst[place]?.[turn - 1];
    return turn === 1 ? answers(AGREES, said) : { R1: said };
  });
  assert.deepEqual(
    sent.map(({ place, purpose }) => [place, purpose]),
    [0, 1, 2].flatMap((place) => [
      [place, "first"],
      [place, "open_again"],
    ]),
  );
  const open = { label: "open", record: [], count: null, open: null };
  assert.deepEqual(
    result.points.filter(({ label }) => label === "open"),
    [
      { ...open, point: "p1", rule: [], faults: [{ code: "not_shown", ways: null, other: "rule", quotes: [] }] },
      { ...open, point: "p9", rule: [ASKS], faults: [] },
      { ...open, point: "p17", rule: [ASKS], faults: [] },
    ],
  );
});

test("parts of the same words keep their own answers, and a change lets go of its part alone", () => {
  const alike = drive(made(points(24, (n) => `Letter ${n % 8}.`)), (_, { place }) =>
    [answers(AGREES), answers({ ...AGREES, label: "diverges" }), undefined].at(place),
  );
  assert.deepEqual([alike.sent.length, new Set(alike.sent.map(({ id }) => id)).size], [3, 1]);
  const labels = alike.result.points.map(({ label }) => label);
  assert.deepEqual([labels[0], labels[8], labels[16]], ["aligns", "diverges", null]);

  const { jobs, more } = made(points(24));
  const states = jobs.map((job) => {
    const state = begin(job);
    return JSON.parse(JSON.stringify(take(job, state, next(job, state)?.id ?? "", JSON.stringify(answers(AGREES)))));
  });
  assert.deepEqual(more(jobs.map((job, n) => outcomeOf(job, states[n]))), []);
  const changed = made(points(24, (n) => (n === 10 ? "A letter lost." : `Letter ${n}.`))).jobs;
  assert.deepEqual(
    changed.map((job, n) => takenUp(job, states[n]) !== null),
    [true, false, true],
  );
});
