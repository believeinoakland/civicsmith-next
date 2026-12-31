// What an outcome tells of the question after the end.

import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { begin, type Element, type Job, next, outcomeOf, take } from "../contract.ts";

const asked = (id: string): Element => ({
  ...{ id, words: "", form: '"yes" or "no"', shape: { is: "choice", of: ["yes", "no"] } },
});
const job: Job = {
  ...{ name: "made_up", version: "1", told: "The rules.", elements: [asked("A")] },
  digest: (text) => createHash("sha256").update(text).digest("hex"),
  asks: () => "Is it so?",
  cite: () => null,
  mend: (_, value) => ({ value, repairs: [] }),
  check: () => new Map(),
  later: {
    ...{ purpose: "result", told: "The rules." },
    asks: () => ({ said: "Does it fit?", elements: [asked("fits"), asked("A")] }),
    takes: (_, given) => (given.get("fits") === "no" && given.has("A") ? [["A"]] : []),
  },
};

// canon:nxra50 — An exchange with an AI has four stages: a good first try, sending back, another AI, and the member last
test("an outcome tells what was answered beside the job's own elements, and what that changed", () => {
  const first = begin(job);
  const waits = take(job, first, next(job, first)?.id ?? "", '{"A":"yes"}');
  assert.equal(outcomeOf(job, waits)?.later, null);
  const later = (reply: string) => outcomeOf(job, take(job, waits, next(job, waits)?.id ?? "", reply))?.later;
  assert.deepEqual(later('{"fits":"no","A":"no"}'), { beside: { fits: "no" }, better: ["A"] });
  assert.deepEqual(later('{"fits":"yes","A":"no"}'), { beside: { fits: "yes" }, better: [] });
  assert.deepEqual(later(""), { beside: {}, better: [] });
});
