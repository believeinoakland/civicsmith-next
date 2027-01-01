// Two writings of the record's keeper before one question, one of which shows every day asked for and the other fewer; and the
// days that one doesn't cover.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { WordsRead } from "../contract.ts";
import { answer, contracts, laid, look, read, work } from "./support.ts";

// The act is of 10 March 2026, and the record is looked at from 10 January.
const act = { first: "2026-03-10", last: "2026-03-10" };
const ALL = "The council took no vote on it on or before 10 March 2026.";
const FEWER = "The council took no vote on it before 10 March 2026.";
type Paper = readonly [words: string, text?: WordsRead["text"]];
const vote = (papers: readonly Paper[], looks: Parameters<typeof answer>[1] = {}) => {
  const keeper = papers.map(([words, text], at) =>
    laid(`k${at}`, "letter", words, { doc: { dated: "2026-04-02" }, shows: read(words, text) }),
  );
  const [, one] = work(contracts(), [answer("vote", { keeper, ...looks })], { by: { act } }).reads;
  assert.ok(one !== undefined);
  return one;
};

// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
// canon:1c4vfe — Where two documents disagree and neither ranks first, an outcome is stated only if both lead to it
test("a certificate of fewer days is set aside beside one of every day, and one that may speak against it is not", () => {
  const meeting = "On 24 February 2026 the council took no vote on it.";
  for (const papers of [
    [[ALL], [FEWER]],
    [[FEWER], [ALL]],
    [[meeting], [ALL], [FEWER]],
  ] as const) {
    const one = vote(papers);
    assert.deepEqual([one.reads, one.why], ["no", []], papers.join());
    assert.equal(one.gave.length, papers.length - 1, "each that is set aside is told all the same");
  }
  assert.deepEqual([vote([[FEWER]]).reads, vote([[FEWER], [meeting]]).why], ["not_known", ["other_day"]]);
  for (const [against, why] of [
    [["It took no vote on 24-119, and approved 24-118."], "says_both"],
    [["The council took no vote on it in 2025-26."], "words_unknown"],
    [[FEWER, "machine"], "text_unchecked"],
  ] as const)
    assert.deepEqual([vote([[ALL], against]).reads, vote([[ALL], against]).why], ["not_known", [why]], why);
});

// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
test("the days at one end that a certificate doesn't cover are told, and no others", () => {
  const lacks = (words: string) => vote([[words]]).gave.map((one) => one.lacks);
  const day = "2026-03-10";
  assert.deepEqual(lacks(FEWER), [{ from: day, to: day, last: true }]);
  assert.deepEqual(lacks("The council took no vote on it by 1 March 2026."), [
    { from: "2026-03-02", to: day, last: true },
  ]);
  assert.deepEqual(lacks("From 1 February 2026 to 11 March 2026 the council took no vote on it."), [
    { from: "2026-01-10", to: "2026-01-31", last: false },
  ]);
  for (const words of [
    "On 24 February 2026 the council took no vote on it.",
    "From 1 February 2026 to 1 March 2026 the council took no vote on it.",
    "We are looking.",
  ])
    assert.deepEqual(lacks(words), [undefined], words);
  const looked = vote([], { looks: [look({ without: ["2026-02-24"] })] });
  assert.ok(looked.gave.every((one) => !("lacks" in one)));
});
