// How far a keeper's writing reaches that says something wasn't done before a day, by it, through it or until it.
import assert from "node:assert/strict";
import { test } from "node:test";
import { answer, contracts, laid, work } from "./support.ts";

/** How the question of the vote reads by the clerk's letter, of 2 April 2026 unless told otherwise, where the act was on one
 *  day. The record is looked at from two months before that. */
function read(words: string, act: string, dated = SIGNED) {
  const letter = laid("k", "letter", words, { doc: { dated } });
  const by = { act: { first: act, last: act } };
  const one = work(contracts(), [answer("vote", { keeper: [letter] })], { by }).reads[1];
  return one?.reads === "no" ? "no" : one?.why.join();
}
const [DAY_BEFORE, SIGNED, MARCH] = ["2026-04-01", "2026-04-02", "2026-03-10"];
const WITH = [
  "by",
  "as of",
  "on or before",
  "through",
  "through and including",
  "on or prior to",
  "up to and including",
  "until and including",
];
const WITHOUT = ["before", "prior to", "until", "till", "to", "up to", "up until"];

// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
test("a day that a keeper's writing is bounded by counts as taken in only where its word says so", () => {
  for (const word of [...WITH, ...WITHOUT]) {
    const none = (day: string) => `The council took no vote on it ${word} ${day}.`;
    const ofDay = WITH.includes(word) ? "no" : "other_day";
    // The day of signing, a later one and an earlier one, each against an act of the days about it.
    assert.deepEqual(
      [read(none("2 April 2026"), DAY_BEFORE), read(none("2 April 2026"), SIGNED)],
      ["no", ofDay],
      `${word}, the day of signing`,
    );
    assert.deepEqual(
      [read(none("1 May 2026"), SIGNED), read(none("1 May 2026"), "2026-04-03")],
      ["no", "other_day"],
      `${word}, a later day`,
    );
    assert.deepEqual(
      [
        read(none("10 March 2026"), "2026-03-09"),
        read(none("10 March 2026"), MARCH),
        read(none("10 March 2026"), "2026-03-11"),
      ],
      ["no", ofDay, "other_day"],
      `${word}, an earlier day`,
    );
  }
});

// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
test("the words that bound a day are known beside a day alone", () => {
  assert.equal(read("Before Thursday, 2 April 2026, the council took no vote on it.", DAY_BEFORE), "no");
  for (const words of [
    "The council took no vote on it before the contract.",
    "The council took no vote on it as of the meeting.",
    "The council took no vote on it until it was approved.",
  ])
    assert.notEqual(read(words, MARCH), "no", words);
});

// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
test("a day that an hour follows, a year and the writing's own day are taken for no more than they say", () => {
  for (const words of ["by 2 April 2026 at 9 a.m.", "as of 2 April 2026, 9:00 a.m."])
    assert.deepEqual(
      [
        read(`The council took no vote on it ${words}`, DAY_BEFORE),
        read(`The council took no vote on it ${words}`, SIGNED),
      ],
      ["no", "other_day"],
      words,
    );
  assert.equal(read("The council took no vote on it in 2025-26.", MARCH), "words_unknown");
  assert.equal(read("As of the date of this letter, the council took no vote on it.", MARCH), "no");
});

// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
test("a span that a keeper's writing names counts only where it holds every day looked at", () => {
  const none = (span: string) => `${span} the council took no vote on it.`;
  // The days looked at run from 10 January to 10 March 2026.
  const cases: readonly (readonly [words: string, reads: string])[] = [
    [none("From 1 May 2017 to 11 March 2026"), "no"],
    [none("From Monday, 1 May 2017, up to and including Tuesday, 10 March 2026,"), "no"],
    [none("Between 1 May 2017 and 11 March 2026"), "no"],
    ["The council took no vote on it between 9 January 2026 and 11 March 2026.", "no"],
    // Its end, by the word that leads to it.
    [none("From 1 May 2017 through 10 March 2026"), "no"],
    [none("From 1 May 2017 through 10 March 2026 at 9 a.m."), "other_day"],
    [none("From 1 May 2017 to 10 March 2026"), "other_day"],
    [none("From 1 May 2017 to 10 March 2026, inclusive,"), "no"],
    [none("Between 1 May 2017 and 10 March 2026"), "other_day"],
    // Its beginning.
    [none("From 10 January 2026 to 11 March 2026"), "no"],
    [none("From 11 January 2026 to 11 March 2026"), "other_day"],
    [none("Between 10 January 2026 and 11 March 2026"), "other_day"],
    [none("Between 10 January 2026 and 10 March 2026 (inclusive)"), "no"],
    // Two together.
    [none("From 1 January 2026 to 1 February 2026 and from 31 January 2026 to 11 March 2026"), "no"],
    [none("From 1 January 2026 to 1 February 2026 and from 2 February 2026 to 11 March 2026"), "other_day"],
    // A day besides, a span the wrong way round, and one of something else.
    [none("From 1 May 2017 to 11 March 2026, by 1 April 2026,"), "day_unsettled"],
    [none("From 11 March 2026 to 1 May 2017"), "other_day"],
    ["The council took no vote on it. The contract was from 1 May 2017 to 11 March 2026.", "day_unsettled"],
  ];
  for (const [words, reads] of cases) assert.equal(read(words, MARCH), reads, words);
  // Nor does it reach past the day that the writing bears.
  assert.equal(read(none("From 1 May 2017 to 1 September 2026"), "2026-04-03"), "other_day");
  assert.equal(read(none("From 1 May 2017 to 1 September 2026"), "2026-08-31", "2026-09-01"), "no");
});

// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
test("where the first day looked at isn't known a span tells nothing, and a bound alone does", () => {
  const made = contracts();
  const questions = made.questions.map((q) =>
    q.takes.kind === "vote" && q.takes.absence
      ? {
          ...q,
          takes: {
            ...q.takes,
            absence: { ...q.takes.absence, from: { the: "question" as const, question: "emergency" } },
          },
        }
      : q,
  );
  const list = { ...made, questions };
  const why = (words: string) => {
    const letter = laid("k", "letter", words, { doc: { dated: SIGNED } });
    return work(list, [answer("vote", { keeper: [letter] })]).reads.find((r) => r.question === "vote");
  };
  const span = why("From 1 May 2017 to 1 April 2026 the council took no vote on it.");
  assert.deepEqual([span?.reads, span?.gave.map((g) => g.why)], ["not_known", ["against_unknown"]]);
  assert.equal(why("By 1 April 2026 the council took no vote on it.")?.reads, "no");
});

// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
test("what clerks write of days reads as far as it says, and gives a true reason where it doesn't", () => {
  // The days looked at run from 10 January to 10 March 2026; the letter bears 2 April 2026.
  const cases: readonly (readonly [words: string, reads: string])[] = [
    // To the letter's own day.
    ["Since 1 May 2017 the council took no vote on it.", "no"],
    ["Since 9 January 2026 the council took no vote on it.", "no"],
    ["Since 10 January 2026 the council took no vote on it.", "other_day"],
    ["From 10 January 2026 to date the council took no vote on it.", "no"],
    ["From 1 May 2017 through the date of this letter, the council took no vote on it.", "no"],
    ["The council took no vote on it from 11 January 2026 to the present.", "other_day"],
    ["As of this date, 2 April 2026, the council took no vote on it.", "no"],
    // A period, called so, and a span whose end a dash or another word leads to.
    ["For the period from 1 May 2017 to 11 March 2026, the council took no vote on it.", "no"],
    ["During the period 1 May 2017 through 9 March 2026 the council took no vote on it.", "other_day"],
    ["The council took no vote on it from 1 May 2017 – 11 March 2026.", "no"],
    ["Between 1 May 2017 through 10 March 2026 the council took no vote on it.", "no"],
    // Digits, the day first, as the place writes them.
    ["The council took no vote on it at any time prior to 11/3/2026.", "no"],
    ["The council took no vote on it at any time prior to 10/3/2026.", "other_day"],
    ["The council took no vote on it by 11/3/26.", "day_unsettled"],
    // Hours.
    ["By 5 p.m. on 11 March 2026 the council took no vote on it.", "no"],
    ["By 5 p.m. on 10 March 2026 the council took no vote on it.", "other_day"],
    ["The council took no vote on it through 10 March 2026 - 9 a.m.", "other_day"],
    ["At 9 a.m. the council took no vote on it.", "other_day"],
    // Two bounds, and one beside a span, parted by what is said.
    ["As of 2 April 2026, the council took no vote on it prior to 11 March 2026.", "no"],
    ["As of 2 April 2026, the council took no vote on it prior to 10 March 2026.", "other_day"],
    ["As of 2 April 2026, the council took no vote on it from 1 May 2017 to 11 March 2026.", "no"],
    // The letter's own day, set apart or not.
    ["2 April 2026\nThe council took no vote on it.", "no"],
    ["2 April 2026 the council took no vote on it.", "other_day"],
    ["The council took no vote on it 2 April 2026.", "other_day"],
    // Years, and another thing's name.
    ["The council took no vote on it (2025-26).", "words_unknown"],
    ["The council took no vote on it, 2017-2019.", "words_unknown"],
    ["The council took no vote on contract 2025-26.", "no"],
    ["The council took no vote on it by the 11 March 2026 resolution.", "other_day"],
    // Two acts, each in a part of the days.
    [
      "From 1 May 2017 to 1 February 2026 the council took no vote on 24-118, and from 1 January 2026 to 11 March 2026 the council took no vote on 24-119.",
      "day_unsettled",
    ],
    [
      "From 1 May 2017 to 1 February 2026 the council took no vote on 24-118. From 1 January 2026 to 11 March 2026 the council took no vote on 24-119.",
      "day_unsettled",
    ],
    [
      "From 1 May 2017 to 1 February 2026 the council took no vote on it. From 1 January 2026 to 11 March 2026 the council took no vote on it.",
      "no",
    ],
  ];
  for (const [words, reads] of cases) assert.equal(read(words, MARCH), reads, words);
});

// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
test("the days that letters in the United States name in short are read, and the first of a span is of the year of its last", () => {
  const none = (words: string) => `The council took no vote on it ${words}.`;
  // The days looked at run from 10 January to 10 March 2026; the letter bears 2 April 2026.
  const cases: readonly (readonly [words: string, reads: string])[] = [
    [none("between January 1 and March 11, 2026"), "no"],
    [none("between January 1 and March 10, 2026"), "other_day"],
    [none("between January 10 and March 11, 2026"), "other_day"],
    [none("from Jan. 1 through Mar. 10, 2026"), "no"],
    [none("from 1 January to 11 March 2026"), "no"],
    // It would come after the last.
    [none("between November 1 and March 11, 2026"), "day_unsettled"],
    [none("since January 1"), "day_unsettled"],
    [none("by Mar. 10, 2026"), "no"],
    [none("by Mar 10, 2026"), "no"],
    [none("by Mar. 9, 2026"), "other_day"],
    ["As of Apr. 2, 2026, the council took no vote on it.", "no"],
    [none("on Mar. 10, 2026"), "other_day"],
    [none("by Mar. 10"), "day_unsettled"],
  ];
  for (const [words, reads] of cases) assert.equal(read(words, MARCH), reads, words);
});

// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
test("a word of time that no settled form uses up keeps a keeper's writing from counting", () => {
  const cases: readonly (readonly [words: string, reads: string])[] = [
    // Beside a bound that would do alone.
    ["On Tuesday the council took no vote on it by 11 March 2026.", "other_day"],
    ["By 1 April 2026 the council took no vote on it before 11 March 2026.", "day_unsettled"],
    ["The council took no vote on it by 11 March 2026. The contract was by 1 April 2026.", "day_unsettled"],
    ["The council took no vote on it from 1 May 2017 and 11 March 2026.", "day_unsettled"],
    // Numbers that may be months, days or years.
    ["The council took no vote on it on 03-10.", "words_unknown"],
    ["The council took no vote on it in 01-2026.", "words_unknown"],
    ["The council took no vote on it in 2026.", "words_unknown"],
    ["The council took no vote on the contract year 2026.", "words_unknown"],
    ["The council took no vote on the contract FY 2026.", "words_unknown"],
    ["The council took no vote on it in March 2026.", "day_unsettled"],
    ["The council took no vote on 24-118.", "no"],
  ];
  for (const [words, reads] of cases) assert.equal(read(words, MARCH), reads, words);
});

// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
test("a day that only a line's end parts from its sentence isn't the letter's own, and a vote told of beside is not passed over", () => {
  // The letter bears 2 April 2026.
  const cases: readonly (readonly [words: string, reads: string])[] = [
    ["The council took no vote on it on\n2 April 2026.", "other_day"],
    ["2 April 2026,\nthe council took no vote on it.", "other_day"],
    ["The council took no vote on it.\nApril 2, 2026", "no"],
    ["The council took no vote on it. The council had a vote on the contract.", "words_unknown"],
    ["The council took no vote on the contract and had the vote on the agreement.", "words_unknown"],
    // The month written first, where the day goes first: 11 March, and not 3 November, a day to come.
    ["The council took no vote on it by 3/11/2026.", "day_unsettled"],
  ];
  for (const [words, reads] of cases) assert.equal(read(words, MARCH), reads, words);
});
