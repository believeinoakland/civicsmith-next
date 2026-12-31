// Replies that say another thing than an odd form of them would be read as. Each is written here; no AI is asked.

import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { begin, type Job, type JsonValue, next, outcomeOf, type Shape, take } from "../contract.ts";
import { readReply } from "../src/reading.ts";

const pointed = (id: string): Shape => ({
  is: "sentences",
  known: (at) => [`${id}.1`, `${id}.2`].includes(at),
  of: id,
});
const sides = (id: string) => ({
  id,
  shape: { is: "parts", parts: { for: pointed(id), against: pointed(id) } } as const,
});
const label = (id: string) => ({ id, shape: { is: "choice", of: ["aligns", "diverges", "open"] } as const });
const account = (id: string) => ({
  id,
  shape: { is: "choice", of: ["accounts", "nothing"], also: { yes: "accounts", no: "nothing" } } as const,
});
type Items = Parameters<typeof readReply>[1];
const valuesOf = (reply: string, items: Items): readonly JsonValue[] =>
  [...readReply(reply, items, false).items.values()].map(({ value }) => value);

// canon:bgsqf1 — An AI's reply is taken in any form whose meaning is plain, and nothing in it is guessed
test("an answer is none where the reply takes it back, or says it of something else", () => {
  const none: readonly (readonly [string, Items])[] = [
    // The remark takes it back, in whatever language.
    ['{"P2":"accounts: no"}', [account("P2")]],
    ['{"R1":"aligns - nein, gar nicht"}', [label("R1")]],
    // The field's name, or that of the field around it, says of what it is the answer.
    ['[{"id":"R1","not":"aligns"}]', [label("R1")]],
    ['[{"id":"P2","nothing":true}]', [account("P2")]],
    ['{"nothing":{"P2":"yes"}}', [account("P2")]],
    ['{"against":{"P1":"none"}}', [sides("P1"), sides("P2")]],
    // A sentence's number is no element's.
    ['{"P1.1":"nothing"}', [account("P11")]],
    // Another answer stands beside it.
    ['{"R1":"open","R1 corrected":"aligns"}', [label("R1")]],
    ['{"P1":{"for":["P1.1"],"against":[],"corrected":{"against":["P1.1"]}}}', [sides("P1")]],
    // Another one can't be read.
    ['{"R1":"open"}\nCorrected:\n{"R1":aligns, "why":"S1"}', [label("R1")]],
    ['{"R1":"open"}\nCorrected:\n{"R1":"aligns"', [label("R1")]],
  ];
  for (const [reply, items] of none)
    assert.deepEqual(
      valuesOf(reply, items),
      items.map(() => null),
      reply,
    );
});
test("a side that stands under a name that nobody asked for isn't taken as empty", () => {
  const { items } = readReply('{"P1":{"for":["P1.1"],"not_for":["P1.2"]}}', [sides("P1")], false);
  const { value, findings } = items.get("P1") ?? {};
  assert.deepEqual([value, findings], [{ for: ["P1.1"], against: [] }, [{ code: "left_out", parts: ["against"] }]]);
});
test("a remark in words, or beside an answer, leaves it as it is", () => {
  const plain: readonly (readonly [string, Items, JsonValue])[] = [
    ['{"R1":"open: no paper tells of it"}', [label("R1")], "open"],
    ['{"R1":"aligns (S1.2)","R1_note":"open to doubt"}', [label("R1")], "aligns"],
    ['[{"id":"R1","label":"aligns"}]', [label("R1")], "aligns"],
    [
      '{"P1":{"for":["P1.1"],"against":[],"why":{"for":"it says so"},"note":"P1.1"}}',
      [sides("P1")],
      { for: ["P1.1"], against: [] },
    ],
  ];
  for (const [reply, items, value] of plain) assert.deepEqual(valuesOf(reply, items), [value], reply);
});

// canon:24z7dk — Only what the program can prove wrong and can't put right goes back to an AI
test("an answer that is given twice, or left open, isn't held to by a sentence named beside it", () => {
  const job: Job = {
    ...{ name: "example", version: "1", told: "The rules." },
    digest: (text) => createHash("sha256").update(text).digest("hex"),
    elements: [{ ...label("R1"), words: "", form: "a label" }],
    asks: () => "The sources.",
    cite: (at) => (at === "S1" ? "It was so." : null),
    mend: (_, value) => ({ value, repairs: [] }),
    check: () => new Map([["R1", [{ code: "contradicts_itself", other: "R1" }]]]),
    later: null,
  };
  for (const again of ['{"R1":"open","r1":"diverges","kept":{"R1":"S1"}}', '{"R1":"not settled","kept":{"R1":"S1"}}']) {
    let state = begin(job);
    for (let message = next(job, state); message !== null; message = next(job, state))
      state = take(job, state, message.id, message.purpose === "first" ? '{"R1":"aligns"}' : again);
    assert.deepEqual([state.held, outcomeOf(job, state)?.lacking], [[], ["R1"]], again);
  }
});
