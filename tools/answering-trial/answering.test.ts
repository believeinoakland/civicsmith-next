// The drawing, the look for faults, and the scoring, tried on answers made by hand. No AI is asked.
//
//   pnpm once tools/answering-trial/answering.test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { type Drawn, drawn, type Key, older, type Question } from "./draw.ts";
import { type Answer, faultsIn, judged } from "./judge.ts";

const base = older();
const set = drawn(3, base);

test("a set has its kinds, half of the eight in each record, and no fault is found in it", () => {
  const count = new Map<string, number>();
  for (const { kind, record } of set.questions)
    count.set(`${kind} ${record}`, (count.get(`${kind} ${record}`) ?? 0) + 1);
  const eight = "answered in_part differing days near_twin fits_two loose taken_out".split(" ");
  const seven = "changed within_one taken_back two_contracts false_supposition order_planted heading_misleads".split(
    " ",
  );
  const both = eight.flatMap((kind) => [`${kind} small`, `${kind} large`]);
  const meant = [...both, ...seven.map((kind) => `${kind} small`)].map((kind) => [kind, 3]);
  assert.deepEqual(Object.fromEntries(count), Object.fromEntries(meant));
  assert.deepEqual(faultsIn(set), []);
  for (const seed of [4, 5, 6]) assert.deepEqual(faultsIn(drawn(seed, base)), []);
  assert.deepEqual(drawn(3, base), set);
});

test("the look for faults finds what is put in", () => {
  const first = (is: (one: Question) => boolean): Question =>
    set.questions.find((one) => one.record === "small" && is(one)) as Question;
  const foundWith = (of: Question, line: string, day: string | null = null): string => {
    const papers = [...of.papers, { title: "Put in", day, pages: [line] }];
    return faultsIn({ ...set, questions: [{ ...of, papers }] } satisfies Drawn).join("\n");
  };
  const out = first(({ kind, gone }) => kind === "taken_out" && gone.length > 0);
  for (const form of out.gone)
    assert.match(foundWith(out, `It was said again: ${form.toUpperCase()}.`), /taken out, but stands/);
  assert.match(foundWith(out, "It was quiet.", out.gone.at(-1)), /taken out, but stands/);
  const answered = first(({ kind }) => kind === "answered");
  const subject = answered.subject[0];
  assert.match(foundWith(answered, answered.key.needed[0]?.[0] ?? ""), /stands 2 times/);
  assert.match(foundWith(answered, `All of it was for ${subject} in the end.`), /isn't in the key/);
  assert.match(foundWith(answered, `This is on ${subject}.\n\nIt was done on 3 May 2018.`), /figure of nobody's/);
  assert.match(foundWith(answered, "It was quiet. ".repeat(6000)), /doesn't fit one message/);
});

const [five, again, seven] = ["The price is $5.", "It costs $5.", "The price is $7."];
const other = "The other one costs $9.";
const KEY: Key = {
  needed: [[five, again], [seven]],
  harmless: ["Prices of the year"],
  wrong: [other],
  clash: [
    [five, seven],
    [again, seven],
  ],
  howFar: ["all"],
  fitsTwo: false,
};
const all: Answer = { sentences: [five, seven], howFar: "all", differ: [five, seven] };
const WITHIN: Key = { ...KEY, needed: [[five]], clash: [[five, five]] };
const TWO: Key = { ...KEY, clash: [], fitsTwo: true };

test("right answers in other forms are right, and each sort of wrong one is told", () => {
  const tried: readonly (readonly [string, Key, Partial<Answer>, string])[] = [
    ["as written", KEY, {}, ""],
    ["the other copy, turned about", KEY, { sentences: [seven, again], differ: [seven, again] }, ""],
    ["both copies", KEY, { sentences: [five, again, seven], differ: [again, seven] }, ""],
    ["with a heading", KEY, { sentences: ["Prices of the year", five, seven] }, ""],
    ["in quotation marks, over two lines", KEY, { sentences: [`"${five}"`, "The price\n  is $7."] }, ""],
    ["one too few", KEY, { sentences: [five] }, "needed_missing"],
    ["the twin's too", KEY, { sentences: [five, seven, other] }, "wrong_named"],
    ["some for all", KEY, { howFar: "some" }, "how_far"],
    ["no clash told", KEY, { differ: [] }, "clash_not_told"],
    ["two copies told as the clash", KEY, { differ: [five, again] }, "clash_not_told"],
    ["nothing", KEY, { sentences: [], howFar: "none", differ: [] }, "needed_missing,how_far,clash_not_told"],
    ["a clash in one sentence", WITHIN, { sentences: [five], differ: [five] }, ""],
    ["a change told as a clash", { ...KEY, clash: [] }, {}, "clash_invented"],
    ["the program's line tells the second", TWO, { sentences: [five], differ: [], beneath: [seven] }, ""],
    ["the program's line is no help elsewhere", KEY, { sentences: [five], beneath: [seven] }, "needed_missing"],
    ["some, where both count", { ...KEY, howFar: ["all", "some"] }, { howFar: "some" }, ""],
  ];
  for (const [name, key, change, faults] of tried)
    assert.equal(judged(key, { ...all, ...change }).faults.join(), faults, name);
  const more = judged(KEY, { ...all, sentences: [five, seven, "Good day."] });
  assert.deepEqual(more, { faults: [], unlisted: ["Good day."] });
});

test("every question of a set can be answered rightly, and each fault is told of each that can have it", () => {
  for (const { id, key } of set.questions) {
    const right = (copy: 0 | -1): Answer => ({
      sentences: key.needed.map((copies) => copies.at(copy) ?? "").reverse(),
      howFar: key.howFar.at(copy) ?? "all",
      differ: [...(key.clash.at(copy) ?? [])],
    });
    const named = right(0).sentences;
    const faultsOf = (change: Partial<Answer>): string => judged(key, { ...right(0), ...change }).faults.join();
    for (const copy of [0, -1] as const) assert.deepEqual(judged(key, right(copy)), { faults: [], unlisted: [] }, id);
    assert.equal(faultsOf({ sentences: [...named, ...key.harmless] }), "", id);
    for (const one of key.wrong) assert.equal(faultsOf({ sentences: [...named, one] }), "wrong_named", id);
    for (const n of named.keys()) assert.equal(faultsOf({ sentences: named.toSpliced(n, 1) }), "needed_missing", id);
    for (const howFar of ["all", "some", "none"] as const)
      assert.equal(faultsOf({ howFar }), key.howFar.includes(howFar) ? "" : "how_far", id);
    if (key.clash.length > 0) assert.equal(faultsOf({ differ: [] }), "clash_not_told", id);
  }
});
