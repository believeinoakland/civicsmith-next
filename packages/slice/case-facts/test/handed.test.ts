// What Civicsmith says of an outcome that rests on a paper which an office handed to the team.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { AbsenceFrom, DocumentLaid, RuleList, Takes } from "@civicsmith/found-rule-questions";
import { stateRule } from "../contract.ts";
import { ACT, answer, contracts, given, LARGE, laid, listing, rule } from "./rules-support.ts";

/** The list, whose record's keeper may write that no vote was taken, as had from that office alone. */
const list: RuleList = {
  ...contracts,
  questions: contracts.questions.map((one) => {
    if (one.question !== "vote") return one;
    const takes = one.takes as Extract<Takes, { kind: "vote" }>;
    const by = { document: "certificate", calls: "the clerk's certificate", holds: [], fromBody: true };
    const absence = { ...(takes.absence as AbsenceFrom), keeper: { by, words: ["took no vote"] } };
    return { ...one, takes: { ...takes, absence } };
  }),
};
const certificate = (had: DocumentLaid["had"]) => {
  const one = laid("k", "certificate", "certificate", "The council took no vote on the contract.");
  return answer("vote", { keeper: [{ ...one, of: { ...one.of, dated: "2026-04-02", had } }] });
};
const handed = (agreed: boolean) => ({ handed: { from: "the “Town” Clerk's office", on: "2026-03-03", agreed } });

// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
test("an outcome that rests on a paper handed over says so at the question's own sentence, and by whom and when", () => {
  const states = (comes: "not_followed" | "undetermined", had: DocumentLaid["had"]) =>
    stateRule(rule, given(comes, [LARGE, certificate(had)], { list }), ACT, listing()) ?? assert.fail("none is stated");
  const counts = states("not_followed", handed(true));
  const sentence =
    "This rests on a paper that the team says it was given, and that Civicsmith didn't fetch from the office itself: the clerk's certificate, given by “the 'Town' Clerk's office” on 3 March 2026. One member says so, and another has looked at the paper and agrees.";
  assert.ok(counts.says.includes(sentence), counts.says);
  assert.ok(counts.says.indexOf(sentence) < counts.says.indexOf("The rule was not followed."));
  assert.ok(!states("not_followed", "from_body").says.includes("the team says it was given"));
  // A word that nobody agreed to is none, and no case tells it.
  const waits = states("undetermined", handed(false));
  assert.ok(!JSON.stringify(waits).includes("Town"));
});
