// What an AI whose quote is less than its document says is given back: all of each sentence that it was cut out of.

import assert from "node:assert/strict";
import test from "node:test";
import { checkProposed, sentenceAround } from "../contract.ts";
import { against, document } from "./support.ts";

const CLOSED = "The pier is closed from 1 August until further notice.";
const NOTICE = `Notice of closing\n${CLOSED}`;
const MINUTES = "The mayor did not accept the money. The figures are not final.";
const LONG = `The mayor did not accept the money${" and the keys".repeat(80)}.`;

// canon:86ma6q — A run checks its own work before proposing, with the system's own checks
test("the whole that a quote was cut out of is given as the page has it, and passes where the quote didn't", () => {
  const read = against([document("DOC-1", NOTICE), document("DOC-2", MINUTES)]);
  for (const [quote, whole] of [
    [CLOSED, NOTICE],
    ["accept the money", "The mayor did not accept the money."],
    ["the money. The figures are", MINUTES],
  ] as const) {
    assert.deepEqual(checkProposed([{ quote }], read), ["rests_on_nothing"], quote);
    assert.equal(sentenceAround(quote, read), whole);
    assert.deepEqual(checkProposed([{ quote: whole }], read), [], whole);
  }
});

test("nothing is given of words that stand by themselves, that nothing read has, or that are of a stretch too long", () => {
  for (const [quote, page] of [
    ["The mayor did not accept the money.", MINUTES],
    ["The mayor kept the money", MINUTES],
    ["accept the money", LONG],
  ] as const)
    assert.equal(sentenceAround(quote, against([document("DOC-1", page)])), null, quote);
});
