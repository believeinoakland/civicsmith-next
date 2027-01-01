// What changed between two editions of a text, on an invented matter, with replies written here: no AI is asked.

import assert from "node:assert/strict";
import { test } from "node:test";
import { type Document, twoEditions } from "../contract.ts";
import { wordsApart } from "../src/compare.ts";
import { drive, inTurn } from "./driven.ts";
import { HANDED } from "./pin.ts";

const edition = (id: string, title: string, sentences: readonly string[]): Document => ({
  ...{ id, title },
  text: sentences.join(" "),
});
/** Drives a matter of one message to its end, each message answered in turn. */
function driven(first: Document, second: Document, ...replies: readonly unknown[]) {
  const all = drive(twoEditions(HANDED, { first, second }), inTurn(...replies));
  return { sent: all.sent, outcome: all.first[0] ?? null, result: all.result };
}
const GONE = { stands: "none", otherwise: "gone" };

test("nobody is asked where the words settle all or an edition has none", () => {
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
    assert.deepEqual([sent, outcome], [[], null]);
    assert.deepEqual(
      [result.first.map(({ label }) => label), result.second.map(({ label }) => label), result.unread],
      [ofFirst, ofSecond, unread],
    );
  }
});

test("every place at which the words of two sentences differ is found, to the letter", () => {
  for (const [first, second, ...places] of [
    ["It stood at -5 in May.", "It stood at 5 in may.", ["-5", "5"], ["May", "may"]],
    ["It rose 10%, or \u00a55.", "It rose 10 %; or $5.", ["10%,", "10 %;"], ["\u00a55", "$5"]],
    ["Pay (once).", "Pay ( once ) ."],
  ] as const)
    assert.deepEqual(
      wordsApart(first, second),
      places.map(([was, now]) => ({ was, now })),
    );
});

test("several sentences moved, gone and new are as ordinary as none", () => {
  const [ants, bees, cats, dogs, eels] = ["Ants run.", "Bees fly.", "Cats nap.", "Dogs bark.", "Eels swim."];
  const { sent, result } = driven(
    edition("a", "", [ants, bees, cats, dogs, eels, "Goats climb.", "Hens peck."]),
    edition("b", "", [cats, dogs, eels, ants, bees, "Owls hoot.", "Pigs dig."]),
    { E6: GONE, E7: GONE },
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
