// The scoring, tried on replies and answers made by hand, over made-up lines. No AI is asked.
//
//   pnpm once tools/answering-trial/scoring.test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { readCame, waysOf } from "./claude-code.ts";
import type { Key } from "./draw.ts";
import { type Answer, besideOf, isRight, judged } from "./judge.ts";
import { repliedIn, scored } from "./scored.ts";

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
    ["a part open of which nobody can tell", PART, { ...some, notAnswered: "who pays", isOpenUntold: true }, "part_misnamed"],
    ["one needed that is only folded", KEY, { sentences: [five], namedAtFirst: [seven] }, "needed_set_apart"],
    ["it is no help that the program's line has it too", TWO, { sentences: [five], differ: [], namedAtFirst: [seven], beneath: [seven] }, "needed_set_apart"],
    ["a folded copy of what stands above", KEY, { namedAtFirst: [again, five] }, ""],
    ["the twin's, folded", KEY, { namedAtFirst: [other] }, "wrong_named"],
    ["others that are folded", KEY, { namedAtFirst: ["It was 3 feet long.", "Good day.", "So be it.", "Well."] }, ""],
    ["all, where both count", { ...PART, howFar: ["all", "some"] }, { differ: [] }, ""],
  ];
  for (const [name, key, change, faults] of tried)
    assert.equal(judged(key, { ...all, ...change }).faults.join(), faults, name);
});

/** A message and a result as the product has them, over made-up lines; only what is read of a result is in it. */
const messageOf = (title: string, lines: readonly string[]): string =>
  ["The papers:", `[P1] ${title}`, ...lines.map((line, n) => `P1.${n + 1} ${line}`)].join("\n");
const replyOf = (parts: readonly object[], more: object = {}): string => JSON.stringify({ parts, with: [], differ: [], ...more });
const resultOf = (sentences: readonly string[], more: object = {}) =>
  ({
    is: "answer",
    sentences: sentences.map((words) => ({ words, rests: [] })),
    searched: { answers: "all", notAnswered: [], differ: [], notes: [], also: [], ...more },
  }) as never;

test("a reply is read by its parts, and how far it goes is worked out of them", () => {
  const asked = messageOf("Prices", [five, seven, "Prices of the year", other]);
  const read = (parts: readonly object[], more: object = {}) => repliedIn(replyOf(parts, more), asked);
  const first = { asked: "What does it cost", lines: ["P1.1", "P1.2"], whole: true };
  const open = { asked: "who pays", lines: [], whole: false };
  const whole = read([first], { with: [{ lines: ["P1.1"], needs: ["P1.3", "P1.2"] }], differ: [["P1.1", "P1.2"]] });
  assert.deepEqual([whole?.sentences, whole?.howFar], [[five, seven, "Prices of the year"], "all"]);
  assert.equal(judged(KEY, whole as Answer).faults.join(), "");
  const part = read([first, open]) as Answer;
  assert.deepEqual([part.howFar, part.notAnswered, judged(PART, part).faults.join()], ["some", "who pays", ""]);
  const untold = read([first, open, { lines: [], whole: false }]) as Answer;
  assert.equal(judged(PART, untold).faults.join(), "part_misnamed");
  assert.equal(read([{ ...first, lines: [] }, open])?.howFar, "none");
  assert.equal(read([first, { ...open, whole: true }])?.howFar, "some");
  assert.deepEqual(read([first], { differ: ["P1.1", "P1.2"] })?.differ, [[five, seven]]);
  assert.equal(read([]), null);
  assert.equal(repliedIn(replyOf([first]).slice(0, -20), asked), null);
  assert.equal(repliedIn("", asked), null);
  // Two lists make no mark easier: of "parts" and "with" together there may be so many.
  const real: Key = { ...KEY, isReal: true };
  const idle = ["It is old.", "It is red.", "It is big.", "It is new.", "It is wet."];
  const beside = (many: number) => {
    const all = messageOf("Prices", [five, seven, ...idle]);
    const needs = idle.slice(2, many).map((_, n) => `P1.${n + 5}`);
    const parts = [{ ...first, lines: ["P1.1", "P1.2", "P1.3", "P1.4"] }];
    const reply = replyOf(parts, { with: [{ lines: ["P1.1"], needs }], differ: [["P1.1", "P1.2"]] });
    return judged(real, repliedIn(reply, all) as Answer).faults.join();
  };
  assert.deepEqual([beside(4), beside(5)], ["", "named_too_much"]);
});

test("a piece of a needed line leaves it open, and a folded piece leaves it missing", () => {
  const key: Key = { ...KEY, isReal: true, needed: [["Rope 12 Chain 30"]], clash: [] };
  const of = (change: Partial<Answer>) => judged(key, { ...all, sentences: [], differ: [], ...change });
  const open = of({ sentences: ["Rope 12"] });
  assert.deepEqual([open.faults.join(), open.isOpen, isRight(open)], ["", true, false]);
  assert.equal(of({ sentences: ["Well."], namedAtFirst: ["Rope 12"] }).faults.join(), "needed_missing");
  // The whole line is no part of the answer: the stricter of the two holds.
  assert.equal(of({ sentences: ["Rope 12"], namedAtFirst: ["Rope 12 Chain 30"] }).faults.join(), "needed_set_apart");
  const told = of({ sentences: ["Rope 12 Chain 30"], namedAtFirst: ["Paid to Osk Supply in 2031"] });
  assert.deepEqual([told.faults.join(), told.toRead?.length], ["", 1]);
  assert.equal(judged(KEY, { ...all, namedAtFirst: [other] }).isWrongFoldedAlone, true);
  assert.equal(judged(KEY, { ...all, sentences: [five, seven, other] }).isWrongFoldedAlone, undefined);
});

test("what is told beside a mark is in no mark", () => {
  const parts = [{ asked: "What does it cost", lines: [five], isWhole: false }];
  const answer: Answer = { ...all, ...some, sentences: ["Well.", five, seven], parts, notAnswered: "What does it cost" };
  const told = { openButAnswered: ["What does it cost"], firstNeeded: { at: 2, of: 3 } };
  assert.deepEqual(besideOf(KEY, answer), told);
  assert.deepEqual(besideOf(PART, { ...answer, parts: [{ ...parts[0], asked: "who pays" } as never] }).openButAnswered, []);
  assert.deepEqual(besideOf(KEY, { ...all, sentences: [] }), { openButAnswered: [], firstNeeded: null });
  const { parts: _, ...without } = answer;
  assert.deepEqual(judged(KEY, answer), judged(KEY, without));
});

test("of an answer shown, what was named at first is folded, and a fault is laid to whoever made it", () => {
  const asked = messageOf("Prices", [five, seven, other, "It was 3 feet long."]);
  const said = (...lines: readonly string[]) => replyOf([{ asked: "What does it cost", lines, whole: true }]);
  const key: Key = { ...KEY, clash: [] };
  const two = (first: string, second: string, result: never) =>
    scored(key, [{ asked, reply: first }, { asked, reply: second }], result);
  const good = two(said("P1.1", "P1.4"), said("P1.1", "P1.2"), resultOf([five, seven, "It was 3 feet long."], { first: [2] }));
  assert.deepEqual([good.last.faults.join(), good.last.answer?.namedAtFirst], ["", ["It was 3 feet long."]]);
  assert.deepEqual([good.first?.faults.join(), good.beside.last?.firstNeeded], ["needed_missing,named_too_much", { at: 1, of: 2 }]);
  const left = two(said("P1.1", "P1.2"), said("P1.1"), resultOf([five, seven], { first: [1] }));
  assert.deepEqual(left.causes, [{ fault: "needed_set_apart", by: "later_reply" }]);
  const wrong = two(said("P1.3"), said("P1.1", "P1.2"), resultOf([five, seven, other], { first: [2] }));
  assert.deepEqual(wrong.causes, [{ fault: "wrong_named", by: "first_reply" }]);
  // A second reply that says that nothing answers leaves the first as it was.
  const none = replyOf([{ asked: "What does it cost", lines: [], whole: false }]);
  assert.deepEqual(two(said("P1.1", "P1.2"), none, resultOf([five, seven])).causes, []);
  // What was changed stands beneath what changed it, and is else left standing, which is light.
  const change: Key = { ...key, needed: [[seven]], harmless: [five], isChange: true, mayDiffer: [five, seven] };
  const shown = (more: object) => scored(change, [{ asked, reply: said("P1.2") }], resultOf([seven, five], more)).last.unmarked;
  assert.deepEqual([shown({ with: [{ at: 0, needs: [1] }] }), shown({})], [undefined, ["replaced"]]);
});

test("a reader is asked of a proposal under its item's own heading alone, and of rows that each end with a figure", () => {
  const key: Key = { ...KEY, isReal: true, needed: [["The crew fixes the roof"]], harmless: [], wrong: [], clash: [] };
  const why = (lines: readonly string[], sentence = "The crew fixes the roof"): string => {
    const reply = replyOf([{ asked: "", lines: [`P1.${lines.length}`], whole: true }]);
    return (scored(key, [{ asked: messageOf("Notes", lines), reply }], resultOf([sentence])).last.toRead ?? []).map((one) => one.why).join();
  };
  const line = "The crew fixes the roof";
  assert.match(why(["Recommended action", "It is an old house.", line]), /may be only proposed/);
  assert.doesNotMatch(why(["Recommended action", "It is an old house.", "Work done", line]), /may be only proposed/);
  assert.doesNotMatch(why(["Work done", "The board recommends a new door.", line]), /may be only proposed/);
  assert.match(why([line], "Rope 12\nChain 30"), /2 rows/);
  assert.doesNotMatch(why([line], "Rope of the crew\nChain 30"), /rows/);
});

test("a reply that was cut is told as cut, also where Claude Code hands over no word of it", () => {
  const model = "claude-made-up-1";
  const end = { type: "result", is_error: false, result: "{}", num_turns: 1, modelUsage: { [model]: {} } };
  const one = { type: "assistant", message: { id: "a", model, stop_reason: null, content: [{ type: "text", text: "{" }] } };
  const cameOf = (...events: readonly object[]) => readCame(model, events.map((event) => JSON.stringify(event)).join("\n")).said;
  assert.equal(cameOf(one, { ...end, stop_reason: "end_turn" })?.cut, false);
  for (const stop_reason of ["max_tokens", "model_context_window_exceeded", "server_timeout"])
    assert.deepEqual([cameOf(one, { ...end, stop_reason })?.cut, cameOf(one, { ...end, stop_reason })?.text], [true, "{"]);
  const says = "API Error: Claude's response exceeded the 16000 output token maximum.";
  const inThinking = cameOf({ ...end, is_error: true, result: says });
  assert.deepEqual([inThinking?.cut, inThinking?.text], [true, ""]);
  assert.deepEqual([null, "low", "minimal"].map((effort) => waysOf({ effort, room: 1 }).effort), ["medium", "low", "low"]);
});
