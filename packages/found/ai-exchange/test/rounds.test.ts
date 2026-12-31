// The exchange on an invented matter, with replies written here: no AI is asked.

import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import {
  begin,
  countsOf,
  type Element,
  EXCHANGE_VERSION,
  formOf,
  type Job,
  type JsonValue,
  type Later,
  type Message,
  next,
  outcomeOf,
  type State,
  take,
  takenUp,
} from "../contract.ts";
import { ORDER } from "../src/codes.ts";
import { AGAIN, HOLD, OTHERS_STAND, STANDS, TOLD } from "../src/words.ts";

const SOURCES = new Map([
  ["S1.2", "The final report was delivered to the clerk on 26 February 2041."],
  ["S2.3", "On 2 January 2041 the council approved the agreement for the report."],
  ["S3.1", "As of 15 March 2041 two chapters of the report were still being written."],
]);
const sha256 = (text: string): string => createHash("sha256").update(text).digest("hex");
const pointed = (id: string) => ({
  is: "sentences" as const,
  known: (one: string) => SOURCES.has(one) && one.startsWith(id),
});
const job: Job = {
  ...{ name: "example", version: "1", digest: sha256, told: "The rules." },
  elements: ["S1", "S2", "S3"].map((id) => ({
    ...{ id, words: "", form: '{"for": a list of numbers, "against": a list of numbers}' },
    shape: { is: "parts", parts: { for: pointed(id), against: pointed(id) } },
  })),
  asks: (again) => (again?.way === "narrow" ? "Fewer sources." : "The sources."),
  cite: (one) => SOURCES.get(one) ?? null,
  mend: (_, value) => ({ value, repairs: [] }),
  check: () => new Map(),
  later: null,
};
const inWords = (...ids: string[]): Element[] =>
  ids.map((id) => ({ id, words: "", form: "some words", shape: { is: "text" } }));

/** Drives it to its end with a reply for each message. Between any two steps its state is written out, read again and taken up,
 *  and the message that waits is still the same. */
function driven(answers: (message: Message, number: number) => string, of: Job = job) {
  let state = begin(of);
  const sent: Message[] = [];
  for (let message = next(of, state); message !== null; message = next(of, state)) {
    sent.push(message);
    const back = takenUp(of, JSON.parse(JSON.stringify(state)));
    assert.ok(back !== null);
    assert.deepEqual(next(of, back), message);
    state = take(of, back, message.id, answers(message, sent.length));
  }
  const outcome = outcomeOf(of, state);
  assert.ok(outcome !== null);
  return { state, said: sent.map(({ said }) => said), outcome };
}
const codesOf = ({ outcome }: ReturnType<typeof driven>) =>
  outcome.elements.map(({ findings }) => findings.map(({ code }) => code));
/** S1 in an odd form, S2 with a sentence that there is none of and a part in another spelling, and S3 left out. */
const FIRST = '{"S1":{"for":"S1.2","against":[]},"S2":{"for":["S2.9"],"Against":["S2.3"]},"note":"done"}';

// canon:24z7dk — Only what the program can prove wrong and can't put right goes back to an AI
test("what code proves goes back in its line, with nothing else, and what stood of an answer is kept", () => {
  const { state, said, outcome } = driven(({ purpose }) =>
    purpose === "first" ? FIRST : '{"S2":{"for":[],"against":[]},"S3":{"for":[],"against":["S3.1"]},"left_open":{}}',
  );
  assert.deepEqual([outcome.ended, outcome.tries, outcome.lacking], ["met", 2, []]);
  assert.deepEqual(
    outcome.elements.map(({ value }) => value),
    [
      { for: ["S1.2"], against: [] },
      { for: [], against: ["S2.3"] },
      { for: [], against: ["S3.1"] },
    ],
  );
  const form = { field_dropped: 1, spelling: 1, one_as_list: 1 };
  assert.deepEqual(countsOf(job, state).repairs, { ...form, kept_as_it_stood: 1 });
  // The part that was kept came in the first reply, in another spelling.
  assert.deepEqual(outcome.putRight, { form, source: {} });
  const again =
    "Answer this item again, as far as the sources go. If they leave something open, say what, beside your answer and not in its place.";
  const told = [
    "The sources.\n",
    '"S2"',
    'Your answer: {"for":[],"against":["S2.3"]}',
    'This of it stands, and is kept: {"against":["S2.3"]}',
    "You named the sentence 'S2.9', and this item has none of that number.",
    "Change only that, and leave the rest as it is.",
    "If your answer is right as it stands, give it again and say which sentence shows it.",
    `${again}\n`,
    '"S3"',
    "You gave no answer to this item.",
    "Give only that, and leave the rest as it is.",
    `${again}\n`,
    "Your answers to all other items stand, and are kept.\n",
  ].join("\n");
  assert.equal(said[1]?.slice(0, told.length), told);
  assert.ok(!said[1]?.includes('"S1"'));
});

// canon:nxra50 — An exchange with an AI has four stages: a good first try, sending back, another AI, and the member last
test("one that never gets better is asked in three ways, none twice, and is handed over with its codes", () => {
  const { state, said, outcome } = driven(() => FIRST);
  assert.deepEqual([outcome.ended, outcome.lacking], ["no_better", ["S2", "S3"]]);
  assert.deepEqual(
    state.rounds.map(({ way, better }) => [way, better.length]),
    [
      [null, 3],
      ["told", 0],
      ["narrow", 0],
      ["afresh", 0],
    ],
  );
  assert.equal(new Set(said).size, 4);
  assert.deepEqual(state.chosen, { S1: 0, S2: 0, S3: 0 });
  // What was put right in versions that don't stand isn't counted for the answer, and is in what is kept of the run.
  assert.deepEqual(outcome.putRight.form, { field_dropped: 1, one_as_list: 1, spelling: 1 });
  // canon:hrs4jx — Of a member's exchange with an AI only counts, codes, tokens and times are kept, and no words
  assert.deepEqual(countsOf(job, state), {
    ...{ made: "1/example@1", ended: "no_better", tries: 4, codes: { source_unknown: 1, left_out: 1 } },
    repairs: { field_dropped: 13, one_as_list: 1, spelling: 4 },
  });
  // Where the sources can't be made fewer, the narrow way would say again what was said.
  const wide = driven(() => FIRST, { ...job, asks: () => "The sources." });
  assert.equal(wide.outcome.ended, "nothing_new_to_ask");
  assert.deepEqual(
    wide.state.rounds.map(({ way }) => way),
    [null, "told", "afresh"],
  );
});

test("there are six tries at most, and the question after the end is one of them", () => {
  let isAsked = false;
  const later: Later = {
    ...{ purpose: "result", told: "Few rules." },
    asks: () => {
      isAsked = true;
      return { said: "Once more.", elements: inWords("E1") };
    },
    takes: () => [],
  };
  const slow: Job = { ...job, elements: inWords("E1", "E2", "E3", "E4", "E5", "E6", "E7"), later };
  const { outcome, said } = driven((_, number) => `{"E${number}":"done"}`, slow);
  assert.deepEqual([outcome.ended, outcome.lacking, said.length, isAsked], ["most_tries", ["E7"], 6, false]);
});

// canon:tb9xc4 — Each part of an AI's answer gets codes, and neither points nor a state
test("what the AI leaves open stands beside the written answer, and never in its place", () => {
  const both = driven(({ purpose }) =>
    purpose === "first" ? FIRST : '{"S2":"not settled","S3":"not settled","left_open":{"S2":"whose report it is"}}',
  );
  assert.deepEqual([both.outcome.ended, both.outcome.tries], ["not_settled", 2]);
  const [, second, third] = both.outcome.elements;
  assert.deepEqual([second?.value, second?.open], [{ for: [], against: ["S2.3"] }, "whose report it is"]);
  assert.deepEqual(codesOf(both)[1], ["source_unknown", "not_settled"]);
  assert.deepEqual([third?.value, third?.open], [null, "not settled"]);
  // Beside a good answer it is no flaw.
  const good = driven(({ purpose }) =>
    purpose === "first"
      ? '{"S1":{"for":["S1.2"],"against":[]},"S2":{"for":[],"against":[]}}'
      : '{"S3":{"for":[],"against":["S3.1"]},"left_open":{"S3":"on what day it was completed"}}',
  );
  assert.equal(good.outcome.ended, "met");
  assert.equal(good.outcome.elements[2]?.open, "on what day it was completed");
  assert.deepEqual(good.state.rounds.at(-1)?.codes.S3, ["no_check", "not_settled"]);
});

/** Two answers that have to be the same, or have to differ. */
const pair = (isSame: boolean): Job => ({
  ...job,
  elements: inWords("A", "B"),
  check: (values) =>
    new Map(
      (values.get("A") === values.get("B")) === isSame
        ? []
        : [
            ["A", [{ code: "contradicts_itself", other: "B" }]],
            ["B", [{ code: "contradicts_itself", other: "A" }]],
          ],
    ),
});
test("two answers that clash are chosen together, so that the change of both isn't lost", () => {
  const { outcome } = driven(
    ({ purpose }) => (purpose === "first" ? '{"A":"one","B":"two"}' : '{"A":"three","B":"three"}'),
    pair(true),
  );
  assert.equal(outcome.ended, "met");
  assert.deepEqual(
    outcome.elements.map(({ value }) => value),
    ["three", "three"],
  );
});
// canon:24z7dk — Only what the program can prove wrong and can't put right goes back to an AI
test("an answer that the AI holds to isn't sent back for the same fault: what code can't refute passes, the rest is marked", () => {
  const clashing = pair(false);
  const held: Job = {
    ...clashing,
    elements: inWords("A", "B", "C"),
    check: (values) =>
      new Map([
        ...clashing.check(values),
        ...(values.get("C") === "7 May"
          ? [["C", [{ code: "figure_not_read", words: "7 May", at: ["S1.2"], says: "You wrote '7 May'." }]] as const]
          : []),
      ]),
  };
  const answer = '"A":"yes","B":"yes","C":"7 May"';
  const run = driven(
    ({ purpose }) => (purpose === "first" ? `{${answer}}` : `{${answer},"kept":{"A":"S2.3","C":"S1.2"}}`),
    held,
  );
  assert.equal(run.said.length, 2);
  assert.ok(run.said[1]?.includes('You gave "yes" here, and "yes" for "B". The two don\'t go together.'));
  assert.ok(run.said[1]?.includes(`You wrote '7 May'. S1.2 reads: '${SOURCES.get("S1.2")}'`));
  assert.deepEqual([run.outcome.ended, run.outcome.lacking], ["held", ["C"]]);
  assert.deepEqual(codesOf(run), [
    ["held", "no_check"],
    ["held", "no_check"],
    ["figure_not_read", "held_against_proof"],
  ]);
  assert.ok(!JSON.stringify(run.outcome).includes("You wrote"));
  // Of two that clash, a sentence for one is enough.
  const [yes, first] = ['"A":"yes","B":"yes"', '{"A":"yes","B":"yes"}'];
  const byOne = driven(
    ({ purpose }) => (purpose === "first" ? first : `{${yes},"kept":{"A":"S2.3","B":"my reading"}}`),
    clashing,
  );
  assert.deepEqual([byOne.outcome.ended, byOne.outcome.tries], ["met", 2]);
  // Another answer, though none that can be used, doesn't hold to the former one.
  const other = driven(
    ({ purpose }) => (purpose === "first" ? first : '{"A":{"no":1},"B":"yes","kept":{"A":"S2.3"}}'),
    clashing,
  );
  assert.deepEqual([other.outcome.ended, other.outcome.lacking], ["no_better", ["A", "B"]]);
});

test("what the source settles is put right, and counted apart from the form", () => {
  const { outcome } = driven(() => '{"A":"money"}', {
    ...job,
    elements: inWords("A"),
    mend: (_, value) =>
      value === "money" ? { value: "date", repairs: ["label_from_source"] } : { value, repairs: [] },
  });
  assert.equal(outcome.elements[0]?.value, "date");
  assert.deepEqual(outcome.putRight, { form: {}, source: { label_from_source: 1 } });
});

test("after the end one more question is asked, and its answers are taken one by one or together, never a faulty one", () => {
  const isEmpty = (value: JsonValue | undefined) => JSON.stringify(value) === '{"for":[],"against":[]}';
  const first = '{"S1":{"for":["S1.2"],"against":[]},"S2":{"for":[],"against":[]},"S3":{"for":[],"against":[]}}';
  const later = '{"S2":{"for":["S2.9"],"against":[]},"S3":{"for":[],"against":["S3.1"]}}';
  const stood = (takes: Later["takes"], again = later) => {
    const { state, said, outcome } = driven(({ purpose }) => (purpose === "first" ? first : again), {
      ...job,
      later: {
        ...{ purpose: "open_again", told: "The rules.", takes },
        asks(values) {
          const elements = job.elements.filter(({ id }) => isEmpty(values.get(id)));
          return elements.length === 0 ? null : { said: `Once more: ${elements.length}`, elements };
        },
      },
    });
    const rounds = state.rounds.map(({ purpose, better }) => [purpose, better]);
    return { said, rounds, ended: outcome.ended, values: outcome.elements.map(({ value }) => JSON.stringify(value)) };
  };
  const [one, none, three] = [
    '{"for":["S1.2"],"against":[]}',
    '{"for":[],"against":[]}',
    '{"for":[],"against":["S3.1"]}',
  ];
  // S2 names a sentence that there is none of: by itself it is refused, and S3 is taken.
  const each = stood((_, given) => [...given.keys()].map((id) => [id]));
  assert.deepEqual([each.said[1], each.said.length, each.ended], ["Once more: 2", 2, "met"]);
  assert.deepEqual(each.values, [one, none, three]);
  assert.deepEqual(each.rounds, [
    ["first", ["S1", "S2", "S3"]],
    ["open_again", ["S3"]],
  ]);
  // Together, none of the two is.
  assert.deepEqual(stood((_, given) => [[...given.keys()]]).values, [one, none, none]);
  // A reply without words leaves everything as it stood, though more is asked to be taken than it answered.
  assert.deepEqual(stood(() => [["S1", "S2"]], "").values, [one, none, none]);
});

test("a state goes on only with the job that made it, and only with the reply to what waits", () => {
  const started = begin(job);
  assert.equal(outcomeOf(job, started), null);
  const first = next(job, started) as Message;
  assert.match(first.id, /^try-1-[0-9a-f]{64}$/);
  const told: State = take(job, started, first.id, FIRST);
  const [soFar, second] = [outcomeOf(job, told), next(job, told) as Message];
  assert.deepEqual([soFar?.ended, soFar?.tries, soFar?.lacking], [null, 1, ["S2", "S3"]]);
  // A reply that comes twice, or to the exchange as it was before a document changed.
  assert.equal(take(job, told, first.id, FIRST), told);
  const changed: Job = { ...job, asks: () => "The sources, one of them another." };
  const anew = begin(changed);
  assert.equal(take(changed, anew, first.id, FIRST), anew);
  const narrow = take(job, told, second.id, FIRST);
  const stored: JsonValue = JSON.parse(JSON.stringify(narrow));
  assert.deepEqual(takenUp(job, stored), narrow);
  const later: Later = { purpose: "result", told: "Few rules.", asks: () => null, takes: () => [] };
  for (const other of [
    changed,
    { ...job, version: "2" },
    { ...job, name: "another" },
    { ...job, told: "Other rules." },
    { ...job, later },
    // The first message is the same, and the one that waits isn't.
    { ...job, asks: () => "The sources." },
  ])
    assert.equal(takenUp(other, stored), null);
  assert.equal(takenUp(job, null), null);
});
test("of a job with nothing to ask, nobody is asked", () => {
  const settled: Job = { ...job, elements: [] };
  const state = begin(settled);
  assert.equal(next(settled, state), null);
  const { ended, tries, elements } = outcomeOf(settled, state) ?? {};
  assert.deepEqual([ended, tries, elements], ["met", 0, []]);
});

// canon:tb9xc4 — Each part of an AI's answer gets codes, and neither points nor a state
test("the codes, their order and the words told are those of this version: a change of one needs a new version, and a new pin", () => {
  const words = [ORDER, TOLD, STANDS, OTHERS_STAND, HOLD, AGAIN];
  const forms = (["first", "told", "narrow", "afresh"] as const).map((way) => formOf(inWords("A", "B"), way));
  assert.deepEqual(
    [EXCHANGE_VERSION, sha256(JSON.stringify([words, forms]))],
    ["1", "2039a8709052011f7ab07385cde652e35d599ac13c0e848b44aa772ed0fca8b7"],
  );
});
