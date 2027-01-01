// How far a keeper's writing reaches that says something wasn't done before a day, by it, through it or until it.
import assert from "node:assert/strict";
import { test } from "node:test";
import { answer, contracts, laid, work } from "./support.ts";

/** How the question of the vote reads by the clerk's letter of 2 April 2026, where the act was on one day. */
function read(words: string, act: string) {
  const letter = laid("k", "letter", words, { doc: { dated: SIGNED } });
  const by = { act: { first: act, last: act } };
  const one = work(contracts(), [answer("vote", { keeper: [letter] })], { by }).reads[1];
  return one?.reads === "no" ? "no" : one?.why.join();
}
const [DAY_BEFORE, SIGNED, MARCH] = ["2026-04-01", "2026-04-02", "2026-03-10"];
const WITH = ["by", "as of", "on or before", "through", "up through", "up to and including", "until and including"];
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
