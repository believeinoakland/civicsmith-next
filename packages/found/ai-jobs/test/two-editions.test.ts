// What changed between two editions of a text, on an invented matter, with replies written here: no AI is asked.

import assert from "node:assert/strict";
import { test } from "node:test";
import { begin, type Message, next, outcomeOf, take } from "@civicsmith/found-ai-exchange";
import { type Document, twoEditions } from "../contract.ts";
import { sharedBy, whatDiffers, wordsApart } from "../src/compare.ts";
import { HANDED, pinOf } from "./pin.ts";

const edition = (id: string, title: string, sentences: readonly string[]): Document => ({
  ...{ id, title },
  text: sentences.join(" "),
});
const OLD = edition("old", "Rules\n[P2] of the hall", [
  "The hall has two doors.",
  "The fee is $5 a day.",
  "It is paid at the desk.",
  "Nobody may smoke.",
  "Dogs\nstay outside.",
  "The keys hang by the door.",
]);
const NEW = edition("new", "Rules, once more", [
  "The hall has two doors.",
  "The fee is $7 a day.",
  "Nobody may smoke.",
  "The keys hang by the door.",
  "It is paid at the desk.",
  "F7: the lamps are new.",
]);
const quote = ({ id, text }: Document, words: string) => ({ document: id, from: text.indexOf(words), text: words });

function made(first: Document, second: Document) {
  const job = twoEditions(HANDED, { first, second });
  assert.ok(job.ok);
  return job;
}
/** Drives a job to its end, each message answered in turn, and the last answer given again as often as it is asked for. */
function driven(first: Document, second: Document, ...replies: readonly unknown[]) {
  const { job, resultOf } = made(first, second);
  let state = begin(job);
  const sent: Message[] = [];
  for (let message = next(job, state); message !== null; message = next(job, state)) {
    sent.push(message);
    state = take(job, state, message.id, JSON.stringify(replies[Math.min(sent.length, replies.length) - 1]));
  }
  const outcome = outcomeOf(job, state);
  assert.ok(outcome !== null);
  return { sent, outcome, result: resultOf(outcome) };
}
const done = (label: string, as: string | null = null, was: string | null = null, now: string | null = null) => ({
  ...{ label, as, was, now },
});
const RIGHT = {
  ...{ E1: done("same", "F1"), E2: done("changed", "F2", "$5", "$7"), E3: done("moved", "F5") },
  ...{ E4: done("same", "F3"), E5: done("gone"), E6: done("same", "F4"), F2: "E2", F6: "new" },
};

const QUESTION = `P1 and P2 are the first and the second edition of one text. Each has one sentence a line, with a mark before it: E and a number in the first, F and a number in the second. The numbers of the second are its own, and tell nothing of the first. Say for its readers what was done to each sentence. Give one label to every sentence of the first edition. same: the second has it word for word, among the same sentences. moved: the second has it word for word, but at another place in the text. A sentence isn't moved because one beside it was put in, taken out or moved away. reworded: the second says it in other words or in another order, and a reader learns exactly the same from both; so does an amount or a length of time that is written another way and is the same. changed: the second says something else in its place, by a value or by a word, however small the change. gone: nothing in the second stands for it. Of the second edition, say new of each sentence that stands for none of the first. For a sentence that is changed, "was" and "now" are the words that differ and nothing else: no word beside them that stands in both editions, but a day, an amount or a number always whole.`;

// canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
test("the first message, to the letter, and the version that its words have", () => {
  const { job } = made(OLD, NEW);
  const first = next(job, begin(job));
  assert.equal(first?.told, "The rules.");
  assert.equal(
    first?.said,
    `${QUESTION}

[P1] Rules [P2] of the hall
E1. The hall has two doors.
E2. The fee is $5 a day.
E3. It is paid at the desk.
E4. Nobody may smoke.
E5. Dogs stay outside.
E6. The keys hang by the door.

[P2] Rules, once more
F1. The hall has two doors.
F2. The fee is $7 a day.
F3. Nobody may smoke.
F4. The keys hang by the door.
F5. It is paid at the desk.
F6. F7: the lamps are new.

Compared by the program. These stand word for word in both: E1 as F1, E3 as F5, E4 as F3, E6 as F4.
These don't stand word for word in the other edition: E2, E5, F2, F6.

${QUESTION}

Answer with one JSON object and nothing else, with exactly these fields:
- "E1", "E2", "E3", "E4", "E5", "E6": {"label": "same", "moved", "reworded", "changed" or "gone", "as": the mark of the sentence of the second edition that stands for it, or null, "was" and "now": as said above where the label is "changed", or null}
- "F2", "F6": "new", or the mark of the sentence of the first edition that it stands for`,
  );
  assert.deepEqual(
    [job.version, pinOf(job, new Map())],
    ["1", "70de6d1d932aba37296d63c1c4b76b34f7daf6c31ac03fd67172d713203294be"],
  );
});

// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
test("the program's own label holds for what stands in both, and the words that differ are cut out of the two sentences", () => {
  const { sent, outcome, result } = driven(OLD, NEW, {
    ...RIGHT,
    ...{ E1: done("moved", "F3"), E2: done("changed", "F2", "E2. the FEE is $5 a day", "$7 a day") },
    ...{ E3: done("same"), E5: done("gone", null, "Dogs stay outside."), E6: done("same") },
  });
  assert.deepEqual([sent.length, outcome.ended], [1, "met"]);
  assert.deepEqual(outcome.putRight, {
    form: { mark_taken_off: 1, spelling: 1, idle_part_dropped: 1 },
    source: { label_from_source: 2, filled_from_source: 1, words_that_differ: 1 },
  });
  const plain = { differ: null, faults: [], open: null };
  assert.deepEqual(result, {
    unread: [],
    first: [
      {
        ...plain,
        quote: quote(OLD, "The hall has two doors."),
        label: "same",
        as: quote(NEW, "The hall has two doors."),
      },
      {
        ...{
          ...plain,
          quote: quote(OLD, "The fee is $5 a day."),
          label: "changed",
          as: quote(NEW, "The fee is $7 a day."),
        },
        differ: [{ was: "$5", now: "$7" }],
      },
      {
        ...plain,
        quote: quote(OLD, "It is paid at the desk."),
        label: "moved",
        as: quote(NEW, "It is paid at the desk."),
      },
      { ...plain, quote: quote(OLD, "Nobody may smoke."), label: "same", as: quote(NEW, "Nobody may smoke.") },
      { ...plain, quote: quote(OLD, "Dogs\nstay outside."), label: "gone", as: null },
      {
        ...{ ...plain, quote: quote(OLD, "The keys hang by the door."), label: "same" },
        as: quote(NEW, "The keys hang by the door."),
      },
    ],
    second: [
      ["The hall has two doors.", "The hall has two doors."],
      ["The fee is $7 a day.", "The fee is $5 a day."],
      ["Nobody may smoke.", "Nobody may smoke."],
      ["The keys hang by the door.", "The keys hang by the door."],
      ["It is paid at the desk.", "It is paid at the desk."],
      ["F7: the lamps are new.", null],
    ].map(([words = "", of]) => ({
      ...{ quote: quote(NEW, words ?? ""), label: typeof of === "string" ? null : "new" },
      ...{ of: typeof of === "string" ? quote(OLD, of) : null, faults: [], open: null },
    })),
  });
});

test("an answer that the texts or another answer refute goes back, and its fault has the sentences themselves", () => {
  const [E1, E2] = [quote(OLD, "The hall has two doors."), quote(OLD, "The fee is $5 a day.")];
  const [F1, F2] = [quote(NEW, "The hall has two doors."), quote(NEW, "The fee is $7 a day.")];
  const clash = { code: "contradicts_itself", ways: null };
  const cases = [
    [
      done("same", "F2"),
      {
        label: null,
        as: F2,
        differ: [{ was: "$5", now: "$7" }],
        faults: [{ code: "unclear", ways: ["reworded", "changed"], other: null, quotes: [E2, F2] }],
      },
    ],
    [done("gone"), { label: "gone", as: null, faults: [{ ...clash, other: "new", quotes: [F2, E2] }] }],
    [
      done("reworded", "F1"),
      {
        ...{ label: "reworded", as: F1, differ: [{ was: "fee is $5 a day", now: "hall has two doors" }] },
        faults: [
          { ...clash, other: "old", quotes: [F1, E1] },
          { ...clash, other: "new", quotes: [F2, E2] },
        ],
      },
    ],
  ] as const;
  for (const [given, expected] of cases) {
    const { sent, result } = driven(OLD, NEW, { ...RIGHT, E2: given });
    assert.ok(sent.length > 1 && sent[1]?.said.includes('"E2"\nYour answer: '));
    assert.deepEqual(result.first[1], { quote: E2, differ: null, open: null, ...expected });
  }
});

test("a sentence that stands more than once is said to, and no two take one place", () => {
  const [first, second] = [
    edition("a", "", ["Shut the door.", "The fee is $5.", "Shut the door."]),
    edition("b", "", ["Shut the door.", "The fee is $7."]),
  ];
  const one = driven(
    ...([first, second] as const),
    { E1: done("same", "F1"), E2: done("changed", "F2"), E3: done("same"), F2: "E2" },
    { E1: done("same", "F1"), E3: done("gone") },
  );
  const facts = `Compared by the program. These don't stand word for word in the other edition: E2, F2.
These stand word for word in the other edition, and more than once in one of the two: E1, E3, F1.`;
  assert.ok(one.sent[0]?.said.includes(`\n\n${facts}\n\n`));
  assert.ok(one.sent[1]?.said.includes("F1 reads: 'Shut the door.'"));
  assert.deepEqual([one.sent.length, one.outcome.ended], [2, "met"]);
  assert.deepEqual(
    one.result.first.map(({ label, differ }) => [label, differ]),
    [
      ["same", null],
      ["changed", [{ was: "$5", now: "$7" }]],
      ["gone", null],
    ],
  );

  // The other way round: what stands there twice, and once before, can't be gone, and the second of the two is new.
  const both = edition("c", "", ["Shut the door.", "The fee is $7.", "Shut the door."]);
  const right = driven(second, both, { E1: done("same", "F1"), E2: done("same", "F2") });
  assert.deepEqual(
    right.result.second.map(({ label, of }) => [label, of?.text]),
    [
      [null, "Shut the door."],
      [null, "The fee is $7."],
      ["new", undefined],
    ],
  );
  const wrong = driven(second, both, { E1: done("gone"), E2: done("same", "F2") });
  assert.deepEqual([wrong.sent.length, wrong.outcome.ended], [4, "no_better"]);
  // Shown again with only what stands about it, both its places among that.
  assert.ok(wrong.sent[2]?.said.includes("\nF1. Shut the door.\nF3. Shut the door.\n"));
  assert.deepEqual(
    [wrong.result.first[0]?.label, wrong.result.first[0]?.faults.map(({ code, quotes }) => [code, quotes.length])],
    [null, [["unclear", 3]]],
  );
  assert.deepEqual(
    wrong.result.second.map(({ label, of }) => [label, of?.text]),
    [
      [null, undefined],
      [null, "The fee is $7."],
      [null, undefined],
    ],
  );
});

test("no word of a reply is in the result but as the AI's own", () => {
  const [first, second] = [
    edition("a", "", ["Two halls opened in the spring."]),
    edition("b", "", ["Three halls closed in the spring."]),
  ];
  const reply = {
    E1: { ...done("changed", "F1", "zebra 1", "zebra 2"), "zebra 3": "zebra 4" },
    ...{ F1: "E1", "zebra 5": { x: "zebra 6" }, left_open: { E1: "zebra open" }, kept: { "zebra 7": "zebra 8" } },
  };
  const { result } = driven(first, second, reply);
  const own: unknown[] = [];
  const rest = JSON.stringify(result, (name, value) => {
    if (name === "byAi") own.push(value);
    return name === "byAi" ? undefined : value;
  });
  assert.ok(!rest.includes("zebra"), rest);
  assert.deepEqual(own, ["zebra open"]);
  const [only] = result.first;
  assert.deepEqual(
    [only?.label, only?.differ, only?.faults.map(({ code }) => code)],
    [
      "changed",
      [
        { was: "Two", now: "Three" },
        { was: "opened", now: "closed" },
      ],
      ["figure_not_read", "figure_not_read", "not_settled"],
    ],
  );
});

test("nobody is asked where the words settle all or an edition has none, and too much is refused", () => {
  const twice = ["Shut the door.", "The fee is $5.", "Shut the door."];
  const cases = [
    [twice, twice, ["same", "same", "same"], [null, null, null], []],
    // Nobody read an edition without words, so that nothing is said to be gone or new.
    [[], twice.slice(1), [], [null, null], ["a"]],
    [twice, [], [null, null, null], [], ["b"]],
    [twice.slice(1), [...twice.slice(1), "It rains."], ["same", "same"], [null, null, "new"], []],
    [[...twice.slice(1), "It rains."], twice.slice(1), ["same", "same", "gone"], [null, null], []],
  ] as const;
  for (const [first, second, ofFirst, ofSecond, unread] of cases) {
    const { sent, outcome, result } = driven(edition("a", "", first), edition("b", "", second));
    assert.deepEqual([sent, outcome.ended], [[], "met"]);
    assert.deepEqual(
      [result.first.map(({ label }) => label), result.second.map(({ label }) => label), result.unread],
      [ofFirst, ofSecond, unread],
    );
  }
  const long = edition(
    "c",
    "",
    Array.from({ length: 121 }, () => "It rains."),
  );
  assert.deepEqual(twoEditions(HANDED, { first: OLD, second: long }), {
    ...{ ok: false, code: "job_too_large", what: "sentences", most: 120 },
  });
});

test("which sentences were moved, and which words differ between two", () => {
  const marked = (letter: string, lines: string) =>
    lines.split("").map((line, n) => ({ at: `${letter}${n + 1}`, line }));
  assert.deepEqual(
    [...sharedBy(marked("E", "abcde"), marked("F", "adbxce")).labels],
    [
      ["E1", "same"],
      ["E2", "same"],
      ["E3", "same"],
      ["E4", "moved"],
      ["E5", "same"],
    ],
  );
  // Of two that changed places nobody can say which was moved.
  const changed = sharedBy(marked("E", "ab"), marked("F", "ba"));
  assert.deepEqual([changed.pairs.size, changed.labels.size], [2, 0]);

  const [several, other] = ["Two halls opened in the spring.", "Three halls closed in the spring."];
  const [cats, mice] = ["Ten cats ate ten mice.", "Six cats ate nine mice."];
  for (const [first, second, given, found] of [
    ["The hall cost €1,234 in all.", "The hall cost €1,324 in all.", ["1,234", "1,324"], ["€1,234", "€1,324"]],
    ["It lasts another month.", "It lasts half a month.", ["another", "half"], ["another", "half a"]],
    ["It ends May 9, 2027.", "It ends May 9, 2028.", [null, null], ["May 9, 2027", "May 9, 2028"]],
    [several, other, ["opened", "closed"], ["opened", "closed"]],
    [several, other, ["Two halls opened", "Three"], ["Two halls opened", "Three halls closed"]],
    [several, other, [null, null], [null, null]],
    // Of a word that was only put in, there is nothing to set against it.
    ["It may pay.", "It may not pay.", [null, null], [null, null]],
    ["It may pay.", "It may not pay.", ["may pay", "may not pay"], ["pay", "not pay"]],
    [cats, mice, ["ten mice", null], ["ten", "nine"]],
  ] as const) {
    assert.deepEqual(whatDiffers(first, second, given), found);
    // What was put right once comes out the same.
    assert.deepEqual(whatDiffers(first, second, found), found);
  }
});

test("whatever an AI says of two sentences, every word that differs is shown, and no more is asked for it", () => {
  const cases = [
    // One place of two is named, or a word that was only put in: all are shown.
    [
      ["The owner shall pay $5.", "The owner may pay $7."],
      done("changed", "F1", "$5", "$7"),
      [
        ["shall", "may"],
        ["$5", "$7"],
      ],
    ],
    [["It may close.", "It may not close."], done("changed", "F1", null, "not"), [["", "not"]]],
    [["The owner shall pay.", "The owner may pay."], done("reworded", "F1"), [["shall", "may"]]],
  ] as const;
  for (const [[old, now], given, places] of cases) {
    const { sent, result } = driven(edition("a", "", [old]), edition("b", "", [now]), { E1: given, F1: "E1" });
    assert.equal(sent.length, 1);
    assert.deepEqual(
      [result.first[0]?.label, result.first[0]?.differ, result.first[0]?.faults],
      [given.label, places.map(([was, now]) => ({ was, now })), []],
    );
  }

  for (const [first, second, ...places] of [
    ["It stood at -5 in May.", "It stood at 5 in may.", ["-5", "5"], ["May", "may"]],
    ["It rose 10%, or \u00a55.", "It rose 10 %; or $5.", ["10%,", "10 %;"], ["\u00a55", "$5"]],
    ["Pay (once).", "Pay ( once ) ."],
  ] as const)
    assert.deepEqual(
      wordsApart(first, second, false),
      places.map(([was, now]) => ({ was, now })),
    );
  // What a piece of a longer sentence lacks at its end may stand in the next.
  assert.equal(wordsApart("one two three", "zero one two", true), null);
  assert.deepEqual(wordsApart("one two three", "one six three", true), [{ was: "two", now: "six" }]);
});

test("labels that the two texts together refute go back", () => {
  const [a, b] = ["Pay the fee.", "Sign the book."];
  // Two that changed places can't both be where they were.
  const crossed = driven(edition("a", "", [a, b]), edition("b", "", [b, a]), {
    ...{ E1: done("same", "F2"), E2: done("same", "F1") },
  });
  assert.ok(crossed.sent.length > 1);
  assert.deepEqual(
    crossed.result.first.map(({ faults }) => faults.map(({ code }) => code)),
    [["contradicts_itself"], ["contradicts_itself"]],
  );

  // Of two copies with one left, not both are gone, and the one that is left isn't new.
  const both = driven(edition("a", "", [a, b, a]), edition("b", "", [b, a]), {
    ...{ E1: done("gone"), E2: done("same", "F1"), E3: done("gone") },
  });
  assert.ok(both.sent.length > 1);
  assert.deepEqual(
    [both.result.first.map(({ label }) => label), both.result.second.map(({ label }) => label)],
    [
      [null, "same", null],
      [null, null],
    ],
  );
  // A copy on the other side of a sentence that wasn't moved was moved itself.
  const across = driven(edition("a", "", [a, b, a]), edition("b", "", [b, a]), {
    ...{ E1: done("same", "F2"), E2: done("same", "F1"), E3: done("gone") },
  });
  assert.deepEqual([across.sent.length, across.result.first.map(({ label }) => label)], [1, ["moved", "same", "gone"]]);
});

test("several sentences moved, gone and new are as ordinary as none", () => {
  const [ants, bees, cats, dogs, eels] = ["Ants run.", "Bees fly.", "Cats nap.", "Dogs bark.", "Eels swim."];
  const { sent, result } = driven(
    edition("a", "", [ants, bees, cats, dogs, eels, "Goats climb.", "Hens peck."]),
    edition("b", "", [cats, dogs, eels, ants, bees, "Owls hoot.", "Pigs dig."]),
    {
      ...{ E1: done("moved", "F4"), E2: done("moved", "F5"), E3: done("same", "F1"), E4: done("same", "F2") },
      ...{ E5: done("same", "F3"), E6: done("gone"), E7: done("gone"), F6: "new", F7: "new" },
    },
  );
  assert.equal(sent.length, 1);
  assert.deepEqual(
    [result.first.map(({ label }) => label), result.second.map(({ label }) => label)],
    [
      ["moved", "moved", "same", "same", "same", "gone", "gone"],
      [null, null, null, null, null, "new", "new"],
    ],
  );
});
