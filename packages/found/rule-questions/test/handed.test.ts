// A writing of the record's keeper that the office handed to a member: when it counts, what is told of it, and that nothing
// else counts by being handed over.
import assert from "node:assert/strict";
import { test } from "node:test";
import * as rq from "../contract.ts";
import { answer, by, contracts, doc, kind, laid, work } from "./support.ts";

const NONE = "The council took no vote on contract 24-118.";
const FROM = "the Town Clerk's office";
const handed = (agreed: boolean) => ({ handed: { from: FROM, on: "2026-04-03", agreed } });

/** The list, where the clerk's letter counts only as had from the clerk. */
function fromClerk(): rq.RuleList {
  const list = contracts();
  const [amount, vote, emergency] = list.questions as [rq.RuleQuestion, rq.RuleQuestion, rq.RuleQuestion];
  const takes = vote.takes as Extract<rq.Takes, { kind: "vote" }>;
  const absence = takes.absence as rq.AbsenceFrom;
  const keeper = absence.keeper as NonNullable<rq.AbsenceFrom["keeper"]>;
  const own = { ...absence, keeper: { ...keeper, by: { ...keeper.by, fromBody: true } } };
  return { ...list, questions: [amount, { ...vote, takes: { ...takes, absence: own } }, emergency] };
}

// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
test("a keeper's writing that was handed over counts once a second member agrees, and says who gave it and when", () => {
  const letter = (had: rq.DocumentLaid["had"]) => laid("k", "letter", NONE, { doc: { dated: "2026-04-02", had } });
  const read = (had: rq.DocumentLaid["had"]) => {
    const one = work(fromClerk(), [answer("vote", { keeper: [letter(had)] })]).reads[1];
    return [one?.reads, one?.why, one?.handed, one?.brought];
  };
  const before = (had: rq.DocumentLaid["had"]) => {
    const tried = rq.readLaid(fromClerk(), "vote", letter(had), by);
    return tried.ok ? "read" : tried.why;
  };
  assert.deepEqual(read("otherwise"), ["not_known", ["handing_unsaid"], [], []]);
  assert.deepEqual(read(handed(false)), ["not_known", ["handing_unagreed"], [], []]);
  assert.deepEqual(read(handed(true)), [
    "no",
    [],
    [{ calls: "a letter of the clerk", from: FROM, on: "2026-04-03" }],
    [],
  ]);
  assert.deepEqual(read("from_body"), ["no", [], [], []]);
  assert.deepEqual(
    [before("otherwise"), before(handed(false)), before(handed(true))],
    ["handing_unsaid", "handing_unagreed", "read"],
  );
});

// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
test("what shows that something was done doesn't count by being handed over", () => {
  const list = contracts();
  const [amount, vote, emergency] = list.questions as [rq.RuleQuestion, rq.RuleQuestion, rq.RuleQuestion];
  const settledBy = [kind("minutes", "the council's approved minutes", { fromBody: true })];
  const only: rq.RuleList = { ...list, questions: [amount, { ...vote, settledBy }, emergency] };
  const minutes = laid("m", "minutes", "The contract was approved on 24 February 2026.");
  const given = { ...minutes, of: doc("minutes", { had: handed(true) }) };
  const [, one] = work(only, [answer("vote", { laid: [given] })]).reads;
  assert.deepEqual([one?.reads, one?.why], ["not_known", ["not_from_body"]]);
});
