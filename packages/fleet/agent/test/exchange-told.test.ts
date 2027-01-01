import assert from "node:assert/strict";
import { test } from "node:test";
import { AI_PARTS } from "@civicsmith/found-ai-gate";
import { JOBS_OFFERED, type JobName } from "@civicsmith/found-ai-jobs";
import { exchangeTold, instructionsFor, RULES, THROUGH_OFFERED } from "../contract.ts";
import { TOLD } from "../src/version.ts";

const JOBS: readonly JobName[] = [
  ...(["for_and_against", "rule_beside_record", "another_account", "two_editions", "table_recipe"] as const),
];
/** Words by which a sentence binds, as in `instructions.test.ts`. */
const BINDS =
  /\b(must|never|only|always|do not|don't|may not|cannot|no more than|be sure|make sure|nothing (else|before)|ends the|(answer|give|write) (with|it|the|in)\b)/i;
const all = AI_PARTS.flatMap((part) =>
  JOBS.flatMap((job) => Object.values(exchangeTold(part, job)).map((told) => ({ at: `${part} ${job}`, told }))),
);
/** The rules told, by their names, in the order they are told in. */
const rulesIn = (told: string): readonly string[] =>
  told
    .split("\n")
    .filter((line) => line.startsWith("- "))
    .map((line) => RULES.find(({ words }) => line === `- ${words}`)?.rule ?? assert.fail(line));

// canon:mhtmea — The rules the AI follows are approved by Bob in plain language, and its instructions only quote them
test("every sentence that binds an AI in a job is a rule, quoted whole and once, and all that is told is of the version", () => {
  for (const { at, told } of all) {
    const rules = rulesIn(told);
    assert.equal(new Set(rules).size, rules.length, at);
    const others = told.split("\n").filter((line) => !line.startsWith("- "));
    for (const line of others) assert.equal(BINDS.test(line), false, `${at}: ${line}`);
    for (const line of told.split(/\n+/))
      assert.ok(TOLD.includes(JSON.stringify(line.replace(/^- /, "")).slice(1, -1)), line);
  }
});

test("a job is told the rules that it was tried with, in their order, and a question on what came out the four it needs", () => {
  assert.deepEqual(rulesIn(exchangeTold("investigate", "another_account").work), [
    ...["who_you_are", "only_what_is_shown", "as_written", "material", "their_question", "people", "no_scores"],
    ...["both_sides", "quotes", "members_decide", "causes", "no_weighing"],
  ]);
  for (const [part, job] of [
    ["case_account", "two_editions"],
    ["check", "rule_beside_record"],
    ["extract", "table_recipe"],
  ] as const)
    assert.equal(exchangeTold(part, job).work, instructionsFor(part, "compose"));
  assert.deepEqual(rulesIn(exchangeTold("extract", "table_recipe").short), [
    ...["who_you_are", "only_what_is_shown", "material", "their_question"],
  ]);
});

// canon:3axwg0 — No team is offered a job through the exchange until the final rules are approved and the job is tested under them
test("a test of an AI asks the jobs that a team is offered and no other, each under the rules of members' runs", () => {
  assert.equal(THROUGH_OFFERED.jobs, JOBS_OFFERED);
  assert.deepEqual(THROUGH_OFFERED.handed("case_account", "two_editions"), {
    rules: exchangeTold("case_account", "two_editions"),
  });
});
