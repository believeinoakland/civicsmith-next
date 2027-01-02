// The settings of an AI whose answer was cut in its thinking, with its effort a degree lower.
import assert from "node:assert/strict";
import { test } from "node:test";
import { withLessEffort } from "../contract.ts";

// canon:nxra50 — An exchange with an AI has four stages: a good first try, sending back, another AI, and the member last
test("the effort that settings state is lowered in the words of each form, and nothing else of them changes", () => {
  for (const [settings, less] of [
    [
      { output_config: { effort: "max" }, stream: false },
      { output_config: { effort: "medium" }, stream: false },
    ],
    [{ reasoning: { effort: "high", summary: "auto" } }, { reasoning: { effort: "medium", summary: "auto" } }],
    [{ reasoning_effort: "medium" }, { reasoning_effort: "low" }],
    [{ reasoning_effort: "low" }, null],
    [{ reasoning: { summary: "auto" } }, null],
    [null, null],
  ] as const)
    assert.deepEqual(withLessEffort(settings), less, JSON.stringify(settings));
});
