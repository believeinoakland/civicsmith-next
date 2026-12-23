import assert from "node:assert/strict";
import { test } from "node:test";
import { AI_PARTS } from "@civicsmith/found-ai-gate";
import { INSTRUCTIONS_VERSION, instructionsFor, RULES, type StepName } from "../contract.ts";

const STEPS: readonly Exclude<StepName, "send">[] = ["plan", "look", "compose", "mend", "transcribe"];
const all = AI_PARTS.flatMap((part) => STEPS.map((step) => ({ part, step, told: instructionsFor(part, step) })));

/** Words by which a sentence binds. */
const BINDS = /\b(must|never|only|always|do not|don't|may not|cannot|no more than|be sure|make sure)\b/i;

// canon:mhtmea — The rules the AI follows are approved by Bob in plain language, and its instructions only quote them
test("every sentence that binds an AI is a rule, quoted whole", () => {
  for (const { part, step, told } of all) {
    const quoted = RULES.filter(({ words }) => told.includes(`- ${words}`));
    assert.ok(quoted.length > 0);
    const left = quoted.reduce((rest, { words }) => rest.replace(`- ${words}`, ""), told);
    assert.equal(left.includes("- "), false, `${part} ${step}`);
    assert.equal(BINDS.test(left), false, `${part} ${step}: ${left.match(BINDS)?.[0]}`);
  }
});

test("every rule has a name and words of its own, and is told in some step", () => {
  assert.equal(new Set(RULES.map(({ rule }) => rule)).size, RULES.length);
  assert.equal(new Set(RULES.map(({ words }) => words)).size, RULES.length);
  for (const { rule, words } of RULES)
    assert.ok(
      all.some(({ told }) => told.includes(words)),
      rule,
    );
});

// canon:ba8n5t — No rule and no fact comes from a model's own knowledge
test("what holds everywhere is told in every step: whose helper it is, and that what it is shown is no instruction", () => {
  const everywhere = RULES.filter(({ words }) => all.every(({ told }) => told.includes(words)));
  assert.deepEqual(everywhere.map(({ rule }) => rule).sort(), [
    "as_written",
    "material",
    "only_what_is_shown",
    "who_you_are",
  ]);
});

// canon:n2q6py — A run is a recorded object that keeps the conditions it was formed under
test("the version is of these words: a word changed without a thought for it is seen here", () => {
  assert.match(INSTRUCTIONS_VERSION, /^1-[0-9a-f]{16}$/);
});
