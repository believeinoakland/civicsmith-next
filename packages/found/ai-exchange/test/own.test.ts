// What a job settles of an answer itself: a shape of its own, a field that was left out, a fault that is told once, and a first
// message with its own form. The replies are written here: no AI is asked.

import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { begin, type Finding, formOf, type Job, type JsonValue, next, outcomeOf, take } from "../contract.ts";

const choice = (...of: string[]) => ({ is: "choice" as const, of });
/** An invented recipe. "A" in "of" is a fault, told once by words that name what was taken. */
const jobOf = (fault: Partial<Finding> = {}): Job => ({
  ...{ name: "own", version: "1", told: "The rules." },
  digest: (text) => createHash("sha256").update(text).digest("hex"),
  elements: [
    {
      ...{ id: "any", words: "", form: "a list" },
      shape: {
        is: "own",
        read: (given) => {
          if (given === null) return { value: [], repairs: ["empty_read"], findings: [] };
          if (typeof given === "string") return { value: [given], repairs: ["one_as_list"], findings: [] };
          if (Array.isArray(given)) return { value: given, repairs: [], findings: [] };
          return { value: null, repairs: [], findings: [{ code: "not_offered" }] };
        },
      },
    },
    { id: "take", words: "", form: "count or last", shape: choice("count", "last") },
    { id: "of", words: "", form: "a column", shape: choice("A", "B", "none") },
    { id: "most", words: "", form: "a number", shape: choice("1", "none") },
  ],
  hasForm: true,
  asks: (again) => (again === null ? "The question, and how to answer." : "The question."),
  cite: () => null,
  leftOut: (id, given) => {
    if (id === "any") return [];
    if (id === "of") return given.get("take") === "count" ? "none" : null;
    return id === "most" && given.get("of") === "none" ? "none" : null;
  },
  mend: (_, value) => ({ value, repairs: [] }),
  check: (values) => {
    const says = `Nearly every cell of A differs, and you take ${values.get("take") ?? "nothing"}.`;
    const found: Finding = { code: "contradicts_itself", says, isOnce: true, ...fault };
    return new Map(values.get("of") === "A" ? [["of", [found]]] : []);
  },
  later: null,
});
/** What came of these replies, one after the other, and every message that went out or waits. */
function after(job: Job, ...replies: JsonValue[]) {
  let state = begin(job);
  const said = [next(job, state)?.said];
  for (const reply of replies) {
    state = take(job, state, next(job, state)?.id ?? "", JSON.stringify(reply));
    said.push(next(job, state)?.said);
  }
  const outcome = outcomeOf(job, state);
  assert.ok(outcome !== null);
  const of = (id: string) => {
    const one = outcome.elements.find((each) => each.id === id);
    return [one?.value, one?.findings.map(({ code }) => code)];
  };
  return { outcome, said, of };
}

// canon:bgsqf1 — An AI's reply is taken in any form whose meaning is plain, and nothing in it is guessed
test("an answer of the job's own shape is read by the job, whatever a reply holds, but none nested too deep", () => {
  let deep: JsonValue = "x";
  for (let level = 0; level < 40; level++) deep = [deep];
  const cases: readonly (readonly [JsonValue, JsonValue, readonly string[]])[] = [
    [["x"], ["x"], ["no_check"]],
    ["x", ["x"], ["no_check", "read_as_meant"]],
    [null, [], ["no_check", "read_as_meant"]],
    [{ toString: 1 }, null, ["not_offered"]],
    [deep, null, ["left_out"]],
  ];
  for (const [given, value, codes] of cases)
    assert.deepEqual(after(jobOf(), { any: given, take: "last", of: "B", most: "1" }).of("any"), [value, codes]);
});

// canon:24z7dk — Only what the program can prove wrong and can't put right goes back to an AI
test("a field left out that can only be one thing is that, and one that can be two goes back, as all do where nothing came", () => {
  const { outcome } = after(jobOf(), { any: ["x"], take: "count" });
  assert.deepEqual([outcome.ended, outcome.tries, outcome.putRight.form], ["met", 1, { empty_read: 2 }]);
  assert.deepEqual(
    outcome.elements.map(({ value }) => value),
    [["x"], "count", "none", "none"],
  );
  assert.deepEqual(after(jobOf(), { take: "last" }).outcome.lacking, ["of", "most"]);
  assert.deepEqual(after(jobOf(), {}).outcome.lacking, ["any", "take", "of", "most"]);
});

// canon:24z7dk — Only what the program can prove wrong and can't put right goes back to an AI
test("a fault that is told once isn't told again for the same answer, which then stands, or stays a flaw where it is firm", () => {
  const given = { any: [], take: "last", of: "A", most: "1" };
  const stands = after(jobOf(), given, { of: "A" });
  assert.equal(stands.said[0], "The question, and how to answer.");
  const asked = jobOf().elements.filter(({ id }) => id === "of");
  assert.ok(stands.said[1]?.startsWith('The question.\n\n"of"\nYour answer: "A"\nNearly every cell of A differs, and'));
  assert.ok(stands.said[1]?.endsWith(`\n\n${formOf(asked, "told")}`));
  assert.deepEqual([stands.outcome.ended, stands.outcome.tries, stands.outcome.lacking], ["met", 2, []]);
  assert.deepEqual(stands.of("of"), ["A", ["held", "no_check"]]);
  const firm = after(jobOf({ isFirm: true }), given, { of: "A" });
  assert.deepEqual([firm.outcome.ended, firm.outcome.tries, firm.outcome.lacking], ["held", 2, ["of"]]);
  assert.deepEqual(firm.of("of"), ["A", ["contradicts_itself", "held_against_proof"]]);
  // With another answer beside it the words are others, and weren't told yet.
  const other = after(jobOf(), { any: [], of: "A", most: "1" }, { take: "last", of: "A" }, { of: "A" });
  assert.ok(other.said[1]?.includes("and you take nothing."));
  assert.ok(other.said[2]?.includes("and you take last."));
  assert.deepEqual([other.outcome.ended, other.outcome.tries], ["met", 3]);
});
