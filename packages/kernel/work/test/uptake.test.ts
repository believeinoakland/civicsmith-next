// Judging how a proposal is taken up.
import assert from "node:assert/strict";
import { test } from "node:test";
import { judgeUptake, type Uptake } from "../contract.ts";
import { type Candidate, kindOf, pkg, refusedWith, value } from "./support.ts";

const UPTAKES: readonly Uptake<Candidate>[] = [
  { uptake: "as_proposed" },
  { uptake: "edited", content: { text: "edited" } },
  { uptake: "own_words", content: { text: "mine" } },
];

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
test("for a kind that does not vouch, every uptake passes as given", () => {
  const kind = kindOf(pkg("finds"), "find_records", false);
  for (const taken of UPTAKES) assert.deepEqual(value(judgeUptake(kind, taken)), taken, taken.uptake);
});

// canon:eg4sh8 — Where accepting would make a member vouch for a legal or authored statement, the member writes it in their own words
test("for a kind that vouches, only the member's own words pass; as proposed and edited are refused", () => {
  const kind = kindOf(pkg("cases"), "draft_statement", true);
  refusedWith(judgeUptake(kind, { uptake: "as_proposed" }), "own_words_required");
  refusedWith(judgeUptake(kind, { uptake: "edited", content: { text: "edited" } }), "own_words_required");
  const own: Uptake<Candidate> = { uptake: "own_words", content: { text: "mine" } };
  assert.deepEqual(value(judgeUptake(kind, own)), own);
});

// canon:eg4sh8 — Where accepting would make a member vouch for a legal or authored statement, the member writes it in their own words
test("an edited or own-words uptake without its content is a defect, whether or not the kind vouches", () => {
  for (const vouches of [true, false]) {
    const kind = kindOf(pkg("cases"), "draft_statement", vouches);
    // @ts-expect-error: own words carry their content.
    assert.throws(() => judgeUptake(kind, { uptake: "own_words" }), TypeError);
    // @ts-expect-error: an edit carries its content.
    assert.throws(() => judgeUptake(kind, { uptake: "edited", content: undefined }), TypeError);
  }
});
