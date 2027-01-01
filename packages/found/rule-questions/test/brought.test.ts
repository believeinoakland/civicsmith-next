// What was laid and doesn't tell surely, by what the list calls it; and what a writing of the record's keeper reads as
// before it is laid.
import assert from "node:assert/strict";
import { test } from "node:test";
import * as rq from "../contract.ts";
import { answer, by, contracts, doc, laid, work } from "./support.ts";

// canon:8ghvb1 — Undetermined is a first-class answer
test("a question not known names the kinds of document that were brought, but none not shown to be of its kind", () => {
  const brought = (one: rq.Laid) => work(contracts(), [answer("amount", { laid: [one] })]).reads[0]?.brought;
  const contract = (words: string, over: Partial<rq.DocumentLaid> = {}) => laid("a", "contract", words, { doc: over });
  assert.deepEqual(brought(contract("the parties agree")), ["the signed contract"]);
  assert.deepEqual(brought(contract("Total price: about $49,000")), ["the signed contract"]);
  assert.deepEqual(brought(contract("the parties agree", { marks: [] })), []);
  assert.deepEqual(brought(contract("the parties agree", { copy: null })), []);
  assert.deepEqual(brought(contract("Total price: $72,000")), [], "it is known");
});

// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
test("a writing of the record's keeper reads before it is laid as it will once it is", () => {
  const letter = (words: string, over: Partial<rq.DocumentLaid> = {}) =>
    rq.readLaid(
      contracts(),
      "vote",
      { ...laid("k", "letter", words), of: doc("letter", { dated: "2026-04-02", ...over }) },
      by,
    );
  const none = "The council took no vote on contract 24-118.";
  assert.deepEqual(letter(none), { ok: true, value: { words: "took no vote" }, day: "2026-04-02" });
  assert.deepEqual(letter("We are looking."), { ok: false, why: "says_nothing" });
  assert.deepEqual(letter(none, { copy: null }), { ok: false, why: "no_copy" });
});
