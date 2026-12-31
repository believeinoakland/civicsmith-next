// The exchange on an invented matter, with replies written here: no AI, no network. The matter is that of the design's
// example (`docs/engineering/slices/port/owed/ai-exchange-design.md` §8).
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  begin,
  beginTwice,
  changedBetween,
  dayLimitIn,
  daysIn,
  figuresNotIn,
  inOtherOrder,
  type Kind,
  type Later,
  type Limits,
  leadOf,
  nearestTo,
  next,
  otherwiseAt,
  otherwiseOf,
  outcomeOf,
  outcomeOfTwice,
  rangeOf,
  readingsIn,
  type Shape,
  type State,
  sentencesOf,
  sharedBy,
  stagesOf,
  sumRowsOf,
  type Twice,
  type TwiceKind,
  tableOf,
  take,
  takeTwice,
  totalsIn,
  twoReadings,
  whatDiffers,
} from "../contract.ts";
import { type JsonValue, readReply } from "../src/read.ts";

const SOURCES = new Map([
  ["S1.2", "The final report was delivered to the clerk on 26 February 2041."],
  ["S2.3", "On 2 January 2041 the council approved the agreement for the report."],
  ["S3.1", "As of 15 March 2041 two chapters of the report were still being written."],
]);
const papers = ["S1", "S2", "S3"];
const pointed = (id: string) => ({
  is: "sentences" as const,
  known: (one: string) => SOURCES.has(one) && one.startsWith(id),
});
const kind: Kind = {
  name: "example",
  told: "The rules.",
  elements: papers.map((id) => ({
    ...{ id, words: "", form: '{"for": a list of numbers, "against": a list of numbers}' },
    shape: { is: "parts", parts: { for: pointed(id), against: pointed(id) } },
  })),
  asks: (_, way) => (way === "narrow" ? "Fewer sources." : "The sources."),
  cite: (one) => SOURCES.get(one) ?? null,
  check: () => new Map(),
};
const LIMITS: Limits = { tries: 6, idle: 3 };
/** Drives it with a reply for each message, by what it is for. */
function driven(
  answers: (message: { purpose: string; try: number }) => string,
  of: Kind = kind,
): { state: State; said: string[] } {
  let state = begin();
  const said: string[] = [];
  while (state.ended === null) {
    const now = next(of, state);
    said.push(...now.ask.map((one) => one.said));
    // Its state is plain data, and can be put away between two messages.
    state = take(
      of,
      JSON.parse(JSON.stringify(now.state)),
      new Map(now.ask.map((one) => [one.id, answers(one)])),
      LIMITS,
    );
  }
  return { state, said };
}
/** S1 in odd forms, S2 with a sentence that there is none of, and S3 left out. */
const FIRST = '{"S1":{"for":"S1.2","Against":[]},"S2":{"for":["S2.9"],"against":["S2.3"]},"note":"done"}';

test("what code proves goes back in its line, with nothing else, and what stood of an answer is kept", () => {
  const { state, said } = driven(({ purpose }) =>
    purpose === "first" ? FIRST : '{"S2":{"for":[],"against":[]},"S3":{"for":[],"against":["S3.1"]},"left_open":{}}',
  );
  const outcome = outcomeOf(kind, state);
  assert.equal(outcome?.ended, "met");
  assert.deepEqual(
    outcome?.elements.map(({ value }) => value),
    [
      { for: ["S1.2"], against: [] },
      { for: [], against: ["S2.3"] },
      { for: [], against: ["S3.1"] },
    ],
  );
  assert.deepEqual(outcome?.repairs, { field_dropped: 1, spelling: 1, one_as_list: 1, kept_as_it_stood: 1 });
  assert.equal(said.length, 2);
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
test("one that never gets better is asked in three ways, none twice, and is handed over with its codes", () => {
  const { state, said } = driven(() => FIRST);
  const outcome = outcomeOf(kind, state);
  assert.equal(outcome?.ended, "no_better");
  assert.deepEqual(outcome?.lacking, ["S2", "S3"]);
  assert.deepEqual(
    state.versions.S2?.map(({ way }) => way),
    ["first", "told", "narrow", "afresh"],
  );
  assert.equal(new Set(said).size, said.length);
  assert.equal(outcome?.elements[1]?.chosen, 0);
});
test("what the AI leaves open stands beside the written answer, and never in its place", () => {
  // S2's answer has a fault worse than none being there; S3 has no answer to begin with.
  const { state } = driven(({ purpose }) =>
    purpose === "first" ? FIRST : '{"S2":"not settled","S3":"not settled","left_open":{"S2":"whose report it is"}}',
  );
  const outcome = outcomeOf(kind, state);
  assert.equal(outcome?.ended, "not_settled");
  assert.equal(outcome?.tries, 2);
  const [, second, third] = outcome?.elements ?? [];
  assert.deepEqual(
    [second?.value, second?.open, second?.findings.map(({ code }) => code)],
    [{ for: [], against: ["S2.3"] }, "whose report it is", ["source_unknown", "not_settled"]],
  );
  assert.deepEqual([third?.value, third?.open], [null, "not settled"]);
});
test("a good answer with something left open meets the grade, and both are handed over", () => {
  const { state } = driven(({ purpose }) =>
    purpose === "first"
      ? '{"S1":{"for":["S1.2"],"against":[]},"S2":{"for":[],"against":[]}}'
      : '{"S3":{"for":[],"against":["S3.1"]},"left_open":{"S3":"on what day it was completed"}}',
  );
  const third = outcomeOf(kind, state)?.elements[2];
  assert.equal(state.ended, "met");
  assert.deepEqual(third?.value, { for: [], against: ["S3.1"] });
  assert.equal(third?.open, "on what day it was completed");
  assert.deepEqual(state.rounds.at(-1)?.chosen.S3?.codes, ["no_check", "not_settled"]);
});
/** Two answers that clash wherever they are the same, and a figure that no source has. */
const clashing: Kind = {
  ...kind,
  elements: ["A", "B", "C"].map((id) => ({ id, words: "", form: "some words", shape: { is: "text" } })),
  check: (values) =>
    new Map([
      ...(values.get("A") === values.get("B")
        ? ([
            ["A", [{ code: "contradicts_itself", other: "B" }]],
            ["B", [{ code: "contradicts_itself", other: "A" }]],
          ] as const)
        : []),
      ...(values.get("C") === "7 May"
        ? ([["C", [{ code: "figure_not_read", words: "7 May", at: ["S1.2"], says: "You wrote '7 May'." }]]] as const)
        : []),
    ]),
};
test("an answer that the AI holds to isn't sent back for the same fault: what code can't refute passes, the rest is marked", () => {
  const answer = '"A":"yes","B":"yes","C":"7 May"';
  const { state, said } = driven(
    ({ purpose }) => (purpose === "first" ? `{${answer}}` : `{${answer},"kept":{"A":"S2.3","C":"S1.2"}}`),
    clashing,
  );
  assert.equal(said.length, 2);
  assert.ok(said[1]?.includes('You gave "yes" here, and "yes" for "B". The two don\'t go together.'));
  assert.ok(said[1]?.includes(`You wrote '7 May'. S1.2 reads: '${SOURCES.get("S1.2")}'`));
  assert.equal(state.ended, "held");
  const outcome = outcomeOf(clashing, state);
  assert.deepEqual(outcome?.lacking, ["C"]);
  assert.deepEqual(
    outcome?.elements.map(({ findings }) => findings.map(({ code }) => code)),
    [
      ["held", "no_check"],
      ["held", "no_check"],
      ["figure_not_read", "held_against_proof"],
    ],
  );
});
const labelOf = (value: unknown): string => {
  const sides = value as { for: readonly string[]; against: readonly string[] };
  return `${sides.for.length > 0}/${sides.against.length > 0}`;
};
/** The same papers, asked of twice. The order in which they stand is told. */
const twiceOf = (order: readonly string[]): TwiceKind => ({
  ...kind,
  asks: () => `The papers ${order.join(", ")}.`,
  twice: {
    inOrder: (seed) => twiceOf(inOtherOrder(papers, seed)),
    labelOf,
    sayOf: (value) => JSON.stringify(value),
    asksThird: (readings) => [...readings].map(([id, both]) => `${id}\n${twoReadings(...both)}`).join("\n\n"),
  },
});
/** Drives it with a reply for each message, by its id. */
function twice(replies: { readonly [id: string]: string }): { state: Twice; said: ReadonlyMap<string, string> } {
  const of = twiceOf(papers);
  const said = new Map<string, string>();
  let state = beginTwice(of, "a seed");
  while (!state.ended) {
    for (const one of state.waits) said.set(one.id, one.said);
    state = takeTwice(of, JSON.parse(JSON.stringify(state)), new Map(Object.entries(replies)), LIMITS);
  }
  return { state, said };
}
const ONE = '{"S1":{"for":["S1.2"],"against":[]},"S2":{"for":[],"against":["S2.3"]},"S3":{"for":[],"against":[]}}';
const OTHER = '{"S1":{"for":["S1.2"],"against":[]},"S2":{"for":[],"against":[]},"S3":{"for":[],"against":[]}}';
test("asked twice, and both agree: two calls that don't know of each other, a fault sent back before the comparing", () => {
  const { state, said } = twice({
    "first/try-1": ONE,
    "second/try-1": '{"S1":{"for":["S1.2"],"against":[]},"S2":{"for":[],"against":["S2.3"]}}',
    "second/try-2": '{"S3":{"for":[],"against":[]}}',
  });
  assert.deepEqual([...said.keys()], ["first/try-1", "second/try-1", "second/try-2"]);
  assert.ok(!said.get("second/try-1")?.startsWith("The papers S1, S2, S3."));
  const outcome = outcomeOfTwice(twiceOf(papers), state);
  assert.deepEqual([outcome?.ended, outcome?.tries, outcome?.lacking], ["met", 3, []]);
});
test("asked twice, and they differ: a third settles it that comes to one of the two", () => {
  const { state, said } = twice({
    ...{ "first/try-1": OTHER, "second/try-1": ONE },
    third: '{"S2":{"for":[],"against":["S2.3"]}}',
  });
  const third = said.get("third") ?? "";
  assert.ok(
    third.startsWith(
      `S2\nTwo readings of this passage were given: '{"for":[],"against":[]}' and '{"for":[],"against":["S2.3"]}'. Either may be right, or neither. Read the passage whole and answer for yourself, giving the sentences that show it.`,
    ),
  );
  assert.ok(!third.includes('"S1"'));
  const outcome = outcomeOfTwice(twiceOf(papers), state);
  const [, second] = outcome?.elements ?? [];
  assert.deepEqual([outcome?.ended, second?.chosen, second?.value], ["met", "third", { for: [], against: ["S2.3"] }]);
  const stages = stagesOf(twiceOf(papers), state);
  assert.deepEqual(
    [stages?.one.calls.length, stages?.two.calls.length, stages?.three.calls.length, stages?.two.open],
    [1, 2, 3, ["S2"]],
  );
  assert.deepEqual([stages?.one.values.get("S2"), stages?.three.open], [{ for: [], against: [] }, []]);
});
test("asked twice, and the third says something else or leaves it open: all are handed over beside the first", () => {
  for (const third of ['{"S2":{"for":["S2.3"],"against":[]}}', '{"S2":"not settled","left_open":{"S2":"whose"}}']) {
    const { state, said } = twice({ "first/try-1": ONE, "second/try-1": OTHER, third });
    assert.equal(said.size, 3);
    const outcome = outcomeOfTwice(twiceOf(papers), state);
    const second = outcome?.elements[1];
    assert.deepEqual([outcome?.ended, outcome?.lacking], ["readings_differ", ["S2"]]);
    assert.deepEqual([second?.chosen, second?.value], ["first", { for: [], against: ["S2.3"] }]);
    assert.equal(second?.findings[0]?.code, "readings_differ");
    assert.equal(Object.keys(second?.readings ?? {}).length, 3);
  }
});
test("two readings and a word not offered are not guessed at", () => {
  const shape: Shape = { is: "choice", of: ["aligns", "diverges"] };
  const { items } = readReply(
    '{"R1":"aligns or diverges","R2":"perhaps","R3":"Aligns."}',
    ["R1", "R2", "R3"].map((id) => ({ id, shape })),
    false,
  );
  assert.deepEqual(items.get("R1")?.findings, [{ code: "unclear", ways: ["aligns", "diverges"] }]);
  assert.deepEqual(items.get("R2")?.findings, [{ code: "not_offered", words: "perhaps" }]);
  assert.equal(items.get("R3")?.value, "aligns");
});
test("a reply that is no answer costs a try and no answer", () => {
  const { state } = driven(({ try: n }) =>
    n === 1
      ? "I would rather not."
      : '{"S1":{"for":[],"against":[]},"S2":{"for":[],"against":[]},"S3":{"for":[],"against":[]}}',
  );
  assert.equal(state.ended, "met");
  assert.equal(state.try, 2);
});
test("a text's sentences: items, a list's lead, a stop that ends none, a sentence that runs on in its items", () => {
  const page =
    "A. Drivers must hold a license under Ord. No. 12. The limit is 5 minutes.\nThe limit does not apply to:\n1. Idling when queuing;\n2. Idling in the U.S. Mail yard.\nB. The body tells of it only after\ni. it is signed and\nii. it is read.";
  const found = sentencesOf("V1", page);
  assert.deepEqual(
    found.map(({ text }) => text.replace(/\n/g, " ")),
    [
      "A. Drivers must hold a license under Ord. No. 12.",
      "The limit is 5 minutes.",
      "The limit does not apply to:",
      "1. Idling when queuing;",
      "2. Idling in the U.S. Mail yard.",
      "B. The body tells of it only after i. it is signed and ii. it is read.",
    ],
  );
  assert.equal(leadOf(found, "V1.5")?.at, "V1.3");
  assert.ok(found.every(({ text }) => page.includes(text)));
});
test("days and limits, as they are written", () => {
  assert.deepEqual(
    daysIn("On Monday 2 June 2025, by June 4, 2025 or 6/5/2025, not 31 June 2025").map(({ day }) => day),
    ["2025-06-02", "2025-06-04", "2025-06-05"],
  );
  assert.deepEqual(dayLimitIn("They must be sent within three days of issuance."), {
    days: 3,
    kind: "calendar",
    isMost: true,
    isDuty: true,
  });
  assert.deepEqual(dayLimitIn("Notice is given at least thirty (30) business days before."), {
    days: 30,
    kind: "business",
    isMost: false,
    isDuty: false,
  });
  assert.deepEqual(dayLimitIn("It is sent no later than six (6) business days prior to the hearing."), {
    days: 6,
    kind: "business",
    isMost: false,
    isDuty: false,
  });
  // The time of a condition isn't the duty's own.
  assert.equal(dayLimitIn("A rider who asks within seven days after the ride shall be given a pass.")?.isDuty, false);
  assert.equal(dayLimitIn("The fee shall be waived where it is paid within seven days.")?.isDuty, false);
  assert.equal(dayLimitIn("Within 5 days, or 10 days where asked."), null);
  assert.deepEqual(figuresNotIn("It moved from 9 August 2045 to 1,200.", ["on 9 August 2045 for 1200", "17"]), []);
  assert.deepEqual(figuresNotIn("It moved to 8 August 2045.", ["9 August 2045"]), ["8 August 2045"]);
});
test("two editions: what stands in both, what was moved, and what differs", () => {
  const edition = (mark: string, texts: readonly string[]) => texts.map((text, n) => ({ at: `${mark}${n + 1}`, text }));
  const { pairs, kept, moved } = sharedBy(
    edition("E", ["a", "b", "c", "d", "e"]),
    edition("F", ["a", "d", "b", "x", "c", "e"]),
  );
  assert.deepEqual(
    [[...pairs.keys()], [...kept], [...moved]],
    [["a", "b", "c", "d", "e"].map((_, n) => `E${n + 1}`), ["E1", "E2", "E3", "E5"], ["E4"]],
  );
  // Of two that changed places nobody can say which was moved.
  const both = sharedBy(edition("E", ["a", "b"]), edition("F", ["b", "a"]));
  assert.deepEqual([both.kept.size, both.moved.size], [0, 0]);
  assert.deepEqual(
    whatDiffers(
      "until May 9, 2027",
      "until May 9, 2028",
      "It goes on until May 9, 2027.",
      "It goes on until May 9, 2028.",
    ),
    ["May 9, 2027", "May 9, 2028"],
  );
  assert.deepEqual(
    whatDiffers(
      "gave it another year",
      "gave it half a year",
      "The Board gave it another year.",
      "The Board gave it half a year.",
    ),
    ["another", "half a"],
  );
});
test("what was changed between two sentences is found by code, and the words given only choose among several places", () => {
  const [first, second] = ["The hall cost €1,234 in all.", "The hall cost €1,324 in all."];
  assert.deepEqual(changedBetween(first, second, "1,234", "1,324"), ["€1,234", "€1,324"]);
  assert.deepEqual(changedBetween("It lasts another month.", "It lasts half a month.", "another", "half"), [
    "another",
    "half a",
  ]);
  assert.deepEqual(changedBetween("It ends May 9, 2027.", "It ends May 9, 2028.", null, null), [
    "May 9, 2027",
    "May 9, 2028",
  ]);
  const several = ["Two halls opened in the spring.", "Three halls closed in the spring."] as const;
  assert.deepEqual(changedBetween(...several, "opened", "closed"), ["opened", "closed"]);
  assert.deepEqual(changedBetween(...several, "Two halls opened", "Three"), ["Two halls opened", "Three halls closed"]);
  assert.equal(changedBetween(...several, null, null), null);
  // Of a word that was only put in, there is nothing to set against it.
  assert.equal(changedBetween("It may pay.", "It may not pay.", null, null), null);
});
test("a sentence's number without its paper is read as that paper's, where the item has one", () => {
  const known = (at: string): boolean => ["S1.1", "S1.2"].includes(at);
  const read = (given: string, of?: string) =>
    readReply(
      given,
      [{ id: "S1", shape: { is: "sentences", known, ...(of === undefined ? {} : { of }) } }],
      false,
    ).items.get("S1");
  assert.deepEqual(
    [read('{"S1":[2,"1"]}', "S1")?.value, read('{"S1":[2,"1"]}', "S1")?.repairs],
    [
      ["S1.2", "S1.1"],
      ["paper_put_before", "paper_put_before"],
    ],
  );
  assert.equal(read('{"S1":[3]}', "S1")?.findings[0]?.code, "source_unknown");
  assert.equal(read('{"S1":[2]}')?.findings[0]?.code, "source_unknown");
});
test("a fact that everybody knows stands beside its answer, makes no fault, and is asked for only where the rules allow it", () => {
  const isIn = (of: Kind): boolean => next(of, begin()).ask[0]?.said.includes('"known"') === true;
  const open: TwiceKind = { ...twiceOf(papers), hasFacts: true };
  const openToo: TwiceKind = {
    ...open,
    twice: { ...open.twice, inOrder: (seed) => ({ ...twiceOf(inOtherOrder(papers, seed)), hasFacts: true }) },
  };
  assert.deepEqual([isIn(twiceOf(papers)), isIn(open)], [false, true]);
  let state = beginTwice(openToo, "a seed");
  const FACT = "The hall is in the town";
  state = takeTwice(
    openToo,
    state,
    new Map([
      ["first/try-1", `${ONE.slice(0, -1)},"known":{"S1":"${FACT}"}}`],
      ["second/try-1", OTHER],
    ]),
    LIMITS,
  );
  assert.ok(!state.waits[0]?.said.includes(FACT) && state.waits[0]?.said.includes('"known"'));
  state = takeTwice(
    openToo,
    state,
    new Map([["third", '{"S2":{"for":[],"against":["S2.3"],"known":"Another"}}']]),
    LIMITS,
  );
  const outcome = outcomeOfTwice(openToo, state);
  assert.deepEqual(
    [outcome?.ended, outcome?.lacking, outcome?.repairs, outcome?.elements.map(({ fact }) => fact)],
    ["met", [], {}, [FACT, "Another", null]],
  );
});
test("a table: what its cells are, and which are sums", () => {
  const table = tableOf(
    "row | A: Day | B: Sum\nr1 | L-1 | 10\nr2 | L-2 | 1,200\nr3 | (empty) | 1,210\nr4 | L-3 | 5\nr5 | L-4 | 6\nr6 | (empty) | 11\nr7 | (empty) | 1,221",
  );
  assert.deepEqual(
    table.columns.map(({ letter, kind: of, filled }) => [letter, of, filled]),
    [
      ["A", "codes", 4],
      ["B", "numbers", 7],
    ],
  );
  assert.deepEqual(
    totalsIn(table).map(({ row, of }) => [row, of]),
    [
      ["r3", ["r1", "r2"]],
      ["r6", ["r4", "r5"]],
      ["r7", ["r3", "r6"]],
    ],
  );
});
test("after the end one more question is asked, and its answers are taken one by one or together, never a faulty one", () => {
  const isEmpty = (value: JsonValue | undefined) => JSON.stringify(value) === '{"for":[],"against":[]}';
  const step = (takes: Later["takes"]): Later => ({
    purpose: "open_again",
    asks(values) {
      const own = kind.elements.filter(({ id }) => isEmpty(values.get(id)));
      return own.length === 0 ? null : { told: "The rules.", said: `Once more: ${own.length}`, elements: own };
    },
    takes,
  });
  const first = '{"S1":{"for":["S1.2"],"against":[]},"S2":{"for":[],"against":[]},"S3":{"for":[],"against":[]}}';
  const later = '{"S2":{"for":["S2.9"],"against":[]},"S3":{"for":[],"against":["S3.1"]}}';
  const stood = (takes: Later["takes"], again = later) => {
    const { state, said } = driven(({ purpose }) => (purpose === "first" ? first : again), {
      ...kind,
      later: [step(takes)],
    });
    const { ended, rounds } = state;
    return { said, ended, rounds, values: outcomeOf(kind, state)?.elements.map(({ value }) => JSON.stringify(value)) };
  };
  const [one, none, three] = [
    '{"for":["S1.2"],"against":[]}',
    '{"for":[],"against":[]}',
    '{"for":[],"against":["S3.1"]}',
  ];
  // S2 names a sentence that there is none of: by itself it is refused, and S3 is taken.
  const each = stood((_, given) => [...given.keys()].map((id) => [id]));
  assert.deepEqual([each.said[1], each.ended], ["Once more: 2", "met"]);
  assert.deepEqual(each.values, [one, none, three]);
  assert.deepEqual(
    each.rounds.map(({ purpose, better }) => [purpose, better]),
    [
      ["first", ["S1", "S2", "S3"]],
      ["open_again", ["S3"]],
    ],
  );
  // Together, none of the two is.
  assert.deepEqual(stood((_, given) => [[...given.keys()]]).values, [one, none, none]);
  // A reply without words leaves everything as it stood, and is no fault.
  assert.deepEqual(stood((_, given) => [...given.keys()].map((id) => [id]), "").values, [one, none, none]);
});
test("readings of a claim: what can't be used is dropped, and a paper that falls otherwise stands beside its answer", () => {
  const claim = "The council pays for work only after it is done.";
  const given = [
    { word: "Pays", plainest: "hands the money over.", other: "is billed" },
    { word: "pays", plainest: "a", other: "b" },
    { word: "money", plainest: "a", other: "b" },
    { word: "done", plainest: "Finished", other: "finished." },
    { word: "work", plainest: "labour" },
  ];
  const { readings, dropped } = readingsIn(JSON.stringify({ readings: given }), claim);
  assert.deepEqual([readings, dropped], [[{ word: "Pays", plainest: "hands the money over", other: "is billed" }], 4]);
  assert.deepEqual(readingsIn("None.", claim), { readings: [], dropped: 0 });
  const side: Shape = { is: "choice", of: ["supports", "against"], orNone: true, isBeside: true };
  const shape: Shape = { is: "parts", parts: { for: pointed("S1"), [otherwiseAt(0)]: side } };
  const reply =
    '{"S1":{"for":["S1.2"],"otherwise_1":"against"},"S2":{"for":[],"otherwise_1":"perhaps"},"S3":{"for":[]}}';
  const { items } = readReply(
    reply,
    papers.map((id) => ({ id, shape })),
    false,
  );
  assert.ok([...items.values()].every(({ findings }) => findings.length === 0));
  const values = [...items].map(([id, { value }]) => [id, value] as const);
  assert.deepEqual(otherwiseOf(readings, values)[0]?.otherwise, [{ id: "S1", side: "against" }]);
});
test("the sentences nearest to some words, and what the numbers of a column run from and to", () => {
  const sentences = [
    { at: "V1.1", text: "The clerk posts the agenda of each meeting." },
    { at: "V1.2", text: "The clerk keeps the seal." },
    { at: "V1.3", text: "A late fee is charged after five days." },
  ];
  assert.deepEqual(
    nearestTo(
      sentences,
      [
        { text: "Charging the late fees", weight: 1 },
        { text: "the clerk", weight: 0.5 },
      ],
      2,
    ),
    ["V1.3", "V1.1"],
  );
  const lines = [
    "a | x | 1,200 | 3",
    "b | y | 40 | 9",
    "c | (empty) | 1,240 | 12",
    "d | z | 7 | 2",
    "e | w | 5 | 1",
    "f | (empty) | 12 | 3",
    "g | (empty) | 1,252 | 15",
  ];
  const table = tableOf(["Id | A: Name | B: Paid | C: Hours", ...lines].join("\n"));
  const rows = sumRowsOf(table, totalsIn(table));
  assert.deepEqual([...rows].sort(), ["c", "f", "g"]);
  assert.deepEqual(rangeOf(table, "B", ["a", "b", "d", "e"]), ["5", "1,200"]);
  assert.equal(rangeOf(table, "A", ["a", "b"]), null);
});
