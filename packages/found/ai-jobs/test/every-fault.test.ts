// Where an answer has two faults of one kind, both are told, and none hides the other.

import assert from "node:assert/strict";
import { test } from "node:test";
import { anotherAccount, ruleBesideRecord } from "../contract.ts";
import { onlyJob } from "./driven.ts";
import { HANDED } from "./pin.ts";

const paper = (id: string, text: string) => ({ id, title: id, text });

// canon:24z7dk — Only what the program can prove wrong and can't put right goes back to an AI
test("two papers that don't go with the answer, and two days that nothing named tells of", () => {
  const account = anotherAccount(HANDED, {
    ...{ claim: "The roof leaks", rests: ["a"] },
    read: [paper("a", "The floor is wet."), paper("b", "It rained in."), paper("c", "A pipe broke.")],
  });
  const answer = { outcome: "answered", text: "A window stood open.", at: ["P2.1", "P3.1"] };
  const found = onlyJob(account).check(
    new Map<string, string | typeof answer>([
      ["P2", "nothing"],
      ["P3", "nothing"],
      ["answer", answer],
    ]),
  );
  assert.deepEqual(
    found.get("answer")?.map(({ code, other }) => [code, other]),
    [
      ["contradicts_itself", "P2"],
      ["contradicts_itself", "P3"],
    ],
  );

  const rule = ruleBesideRecord(HANDED, {
    rule: [paper("r", "Every filing shall be heard soon.")],
    record: [paper("d", "It was filed on 3 March 2042. It was heard on 9 March 2042. All agreed.")],
    points: [{ id: "p", words: "Whether it was heard soon" }],
    ...{ countDays: () => 6, holidays: null },
  });
  const row = { label: "aligns", rule: ["P1.1"], record: ["P2.3"], count: "D1" };
  assert.deepEqual(
    onlyJob(rule)
      .check(new Map([["R1", row]]))
      .get("R1")
      ?.map(({ says }) => says),
    ["You gave the count D1, and no sentence of the record that you named has the day 2042-03-03 or 2042-03-09."],
  );
});
