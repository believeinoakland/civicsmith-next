import assert from "node:assert/strict";
import { test } from "node:test";
import { AI_PARTS } from "@civicsmith/found-ai-gate";
import { workersSuite } from "@civicsmith/workers-test";
import { BOUNDS, EXCHANGE_BOUNDS, exchangeTold, nextStep, RULES } from "../contract.ts";

workersSuite(new URL("./workers/exchange.cases.ts", import.meta.url));

// canon:8yk35n — Control flow is code; judgment is inside a step
test("an exchange is one step, asked again where its reply was sent back, and proposes nothing, whatever the part", () => {
  const did = { did: "compose", pass: 1 } as const;
  for (const part of AI_PARTS) {
    assert.deepEqual(nextStep(part, { did: null, pass: 1 }, null, "exchange"), { step: "compose", pass: 1 });
    assert.deepEqual(nextStep(part, did, "sent_back", "exchange"), { step: "compose", pass: 1 });
    assert.deepEqual(nextStep(part, did, "done", "exchange"), { end: "finished" });
    for (const came of ["nothing_new", "unreadable", "cut_off", null] as const)
      assert.deepEqual(nextStep(part, did, came, "exchange"), { end: "unreadable" }, `${part} ${came}`);
    // A step of the part's own table, from a program of another build.
    assert.deepEqual(nextStep(part, { did: "send", pass: 1 }, "done", "exchange"), { end: "unreadable" });
  }
});

// canon:mhtmea — The rules the AI follows are approved by Bob in plain language, and its instructions only quote them
test("the AI of an exchange is told the rules that hold everywhere, whole, and no other word", () => {
  const names: readonly string[] = ["who_you_are", "only_what_is_shown", "as_written", "material"];
  const quoted = RULES.filter(({ rule }) => names.includes(rule)).map(({ words }) => `- ${words}`);
  assert.equal(quoted.length, 4);
  assert.equal(exchangeTold(), `The rules:\n${quoted.join("\n")}`);
});

// canon:weerrh — A run is bounded, and its bounds are recorded as allowed and consumed
test("an exchange has a figure for every bound, and none for the open web or for proposals", () => {
  const { usual, most } = EXCHANGE_BOUNDS;
  assert.deepEqual(Object.keys(most).sort(), [...BOUNDS].sort());
  for (const bound of BOUNDS) assert.ok(usual[bound] <= most[bound], bound);
  assert.deepEqual([most.web, most.captures, most.proposals], [0, 0, 0]);
  assert.deepEqual([usual.looks, usual.pages, usual.calls], [100, 150, 20]);
});
