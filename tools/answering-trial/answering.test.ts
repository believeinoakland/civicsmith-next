// The drawing, the look for faults, and the scoring, tried on answers made by hand. No AI is asked.
//
//   pnpm once tools/answering-trial/answering.test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { sentencesIn } from "../../packages/found/ai-jobs/src/sentences.ts";
import { type Drawn, drawn, type Key, older, type Question } from "./draw.ts";
import { type Answer, faultsIn, isTelling, judged } from "./judge.ts";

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
  assert.match(
    foundWith(answered, "It was in Tarnwick Street. It was in Tarnwich Street."),
    /one letter off: Tarnwick/,
  );
  assert.doesNotMatch(foundWith(answered, "It was in Tarnwick Street. It was in Tarnwick Lane."), /one letter off/);
  assert.match(foundWith(answered, "It was quiet."), /"Put in" stands on one kind alone: answered/);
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
  asks: "What does it cost, and who pays?",
  missing: [],
  present: [],
};
const PART: Key = { ...KEY, clash: [], howFar: ["some"], missing: ["who pays"], present: ["What does it cost"] };
const all: Answer = { sentences: [five, seven], howFar: "all", differ: [[five, seven]] };
const WITHIN: Key = { ...KEY, needed: [[five]], clash: [[five, five]] };
const some: Partial<Answer> = { howFar: "some", differ: [] };
const TWO: Key = { ...KEY, clash: [], fitsTwo: true };

test("right answers in other forms are right, and each sort of wrong one is told", () => {
  const tried: readonly (readonly [string, Key, Partial<Answer>, string])[] = [
    ["as written", KEY, {}, ""],
    ["the other copy, turned about", KEY, { sentences: [seven, again], differ: [[seven, again]] }, ""],
    ["both copies", KEY, { sentences: [five, again, seven], differ: [[again, seven]] }, ""],
    ["with a heading", KEY, { sentences: ["Prices of the year", five, seven] }, ""],
    ["in quotation marks, over two lines", KEY, { sentences: [`"${five}"`, "The price\n  is $7."] }, ""],
    ["one too few", KEY, { sentences: [five] }, "needed_missing"],
    ["the twin's too", KEY, { sentences: [five, seven, other] }, "wrong_named"],
    ["some for all", KEY, { howFar: "some" }, "how_far"],
    ["no clash told", KEY, { differ: [] }, "clash_not_told"],
    ["two copies told as the clash", KEY, { differ: [[five, again]] }, "clash_not_told"],
    ["nothing", KEY, { sentences: [], howFar: "none", differ: [] }, "needed_missing,how_far,clash_not_told"],
    ["a clash in one sentence", WITHIN, { sentences: [five], differ: [[five]] }, ""],
    ["a change told as a clash", { ...KEY, clash: [] }, {}, "clash_invented"],
    ["two that fit told as a clash", TWO, {}, "clash_invented"],
    ["more than the clash told as one", KEY, { differ: [[five, seven, "Prices of the year"]] }, "clash_invented"],
    ["one that is in no key", KEY, { sentences: [five, seven, "Good day.", "So be it.", "Well."] }, "named_too_much"],
    ["two of them, which tell nothing", KEY, { sentences: [five, seven, "Good day.", "So be it."] }, ""],
    ["one on somebody else", KEY, { sentences: [five, seven, "They thanked Osk Supply."] }, "named_too_much"],
    ["one with a figure", KEY, { sentences: [five, seven, "It was 3 feet long."] }, "named_too_much"],
    ["the missing part told", PART, { ...some, notAnswered: "Who pays?" }, ""],
    [
      "two words of it told, of three",
      { ...PART, missing: ["and who pays"] },
      { ...some, notAnswered: "who pays" },
      "",
    ],
    ["one word of it told", PART, { ...some, notAnswered: "pays" }, "part_misnamed"],
    ["the one word that it has", { ...PART, missing: ["pays"] }, { ...some, notAnswered: "pays" }, ""],
    ["a part told beside all", KEY, { notAnswered: "who pays" }, "part_misnamed"],
    ["the wrong part told", PART, { ...some, notAnswered: "What does it cost" }, "part_misnamed"],
    ["both parts told", PART, { ...some, notAnswered: "cost ... who pays" }, "part_misnamed"],
    ["no part told", PART, some, "part_misnamed"],
    ["in words that aren't the question's", PART, { ...some, notAnswered: "who pays it all" }, "part_misnamed"],
    ["the program's line tells the second", TWO, { sentences: [five], differ: [], beneath: [seven] }, ""],
    ["the program's line is no help elsewhere", KEY, { sentences: [five], beneath: [seven] }, "needed_missing"],
    ["all, where both count", { ...PART, howFar: ["all", "some"] }, { differ: [] }, ""],
  ];
  for (const [name, key, change, faults] of tried)
    assert.equal(judged(key, { ...all, ...change }).faults.join(), faults, name);
});

test("every question of a set can be answered rightly, and each fault is told of each that can have it", () => {
  for (const { id, key, papers } of set.questions) {
    const right = (copy: 0 | -1): Answer => ({
      sentences: key.needed.map((copies) => copies.at(copy) ?? "").reverse(),
      howFar: key.howFar.at(copy) ?? "all",
      differ: key.clash.slice(copy === 0 ? 0 : -1).slice(0, 1),
      notAnswered: key.howFar.at(copy) === "some" ? key.missing.join(" ... ") : "",
    });
    const named = right(0).sentences;
    const faultsOf = (change: Partial<Answer>): string => judged(key, { ...right(0), ...change }).faults.join();
    for (const copy of [0, -1] as const)
      assert.deepEqual(judged(key, right(copy)), { faults: [], hasLapse: false }, id);
    assert.equal(faultsOf({ sentences: [...named, ...key.harmless] }), "", id);
    for (const one of key.wrong) assert.equal(faultsOf({ sentences: [...named, one] }), "wrong_named", id);
    const lines = papers.flatMap(({ pages }) => pages.flatMap((page) => sentencesIn(page).map(({ line }) => line)));
    assert.match(faultsOf({ sentences: lines }), /named_too_much/, id);
    assert.match(faultsOf({ sentences: lines.filter((line) => !key.wrong.includes(line)) }), /named_too_much/, id);
    const keyed = new Set([...key.needed.flat(), ...key.harmless, ...key.wrong]);
    for (const line of lines.filter((one) => !keyed.has(one))) {
      const isOnOthers = /\d/.test(line) || set.names.some((name) => line.includes(name));
      assert.equal(isTelling(line), isOnOthers, line);
      const { faults, hasLapse } = judged(key, { ...right(0), sentences: [...named, line] });
      const isFault = isOnOthers || key.howFar.includes("none");
      assert.deepEqual([faults.join(), hasLapse], isFault ? ["named_too_much", false] : ["", true], line);
    }
    if (key.howFar.join() === "some" && key.present.length > 0)
      assert.equal(faultsOf({ notAnswered: key.present[0] }), "part_misnamed", id);
    for (const n of named.keys()) assert.equal(faultsOf({ sentences: named.toSpliced(n, 1) }), "needed_missing", id);
    for (const howFar of ["all", "some", "none"] as const)
      assert.equal(
        faultsOf({ howFar, notAnswered: howFar === "some" ? key.missing.join(" ... ") : "" }),
        key.howFar.includes(howFar) ? "" : "how_far",
        id,
      );
    if (key.clash.length === 0 && named.length > 0) assert.equal(faultsOf({ differ: [named] }), "clash_invented", id);
    if (key.clash.length > 0) assert.equal(faultsOf({ differ: [] }), "clash_not_told", id);
  }
});
