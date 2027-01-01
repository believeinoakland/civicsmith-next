// The English phrases of a verdict, where the plain form is stretched: an adverb before "lying", and a verdict that
// follows what else is said of whoever the clause speaks of.
import assert from "node:assert/strict";
import test from "node:test";
import { enPhrases } from "../src/languages/en-phrases.ts";

const verdict = (sentence: string): boolean =>
  enPhrases.verdict_phrases.some(
    ({ pattern }) => pattern !== undefined && new RegExp(pattern.re, pattern.flags).test(sentence),
  );

// canon:v3j2jh — A statement that assigns a truth value wholesale to a source is refused
// canon:6pjqx3 — Strong scrutiny language without a verdict passes
test("somebody said to be always lying, or never to be believed after something else, is called a liar all the same", () => {
  for (const s of [
    "The Harbour Master is always lying.",
    "The Harbour Master is always lying and is never to be believed.",
    "The Harbour Master is elected and is never to be believed.",
    "The Harbour Master is simply lying about the pier.",
    "The office answers late and isn't credible.",
    "The mayor is paid by the port and is a known liar.",
    "The clerk drinks, and never tells the truth.",
    "The agency reports are late and are not credible.",
    "The office told us nothing and is a liar.",
    "The mayor denied it and is lying.",
  ])
    assert.ok(verdict(s), s);
  for (const s of [
    "The Harbour Master is elected and is never late.",
    "The boat is always lying in the harbour.",
    "The site is wet and is lying about three miles north of the port.",
    "The burden is heavy and always lies with the agency.",
    "The estimate is old and is not credible without a second record.",
    "A report that rests on one source and is not credible needs a second one.",
    "The witness may be tired and is not credible on dates.",
    "The clerk reads each figure and is not to be believed unless it is recorded.",
    "The mayor is well known and is not a liar.",
    "If the office is late and is never to be believed, say why.",
    "The clerk says the office is late and is a liar.",
    "The Tribune reports the mayor is elected and is not credible.",
    "The record shows the office is late and is not credible.",
    "The clerk believes the office is late and is a liar.",
  ])
    assert.ok(!verdict(s), s);
});
