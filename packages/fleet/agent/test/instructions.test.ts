import assert from "node:assert/strict";
import { test } from "node:test";
import { AI_PARTS, GATE_VERSION } from "@civicsmith/found-ai-gate";
import { ADAPTERS, INSTRUCTIONS_VERSION, instructionsFor, RULES, type StepName } from "../contract.ts";
import { SAID } from "../src/instructions.ts";
import { TOLD } from "../src/version.ts";

const STEPS: readonly Exclude<StepName, "send">[] = ["plan", "look", "compose", "mend", "transcribe"];
const all = AI_PARTS.flatMap((part) => STEPS.map((step) => ({ part, step, told: instructionsFor(part, step) })));

/** Words by which a sentence binds. */
const BINDS =
  /\b(must|never|only|always|do not|don't|may not|cannot|no more than|be sure|make sure|nothing (else|before)|ends the|(answer|give|write) (with|it|the|in)\b)/i;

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

// canon:mhtmea — The rules the AI follows are approved by Bob in plain language, and its instructions only quote them
test("what the worker and the adapters say to an AI besides binds it to nothing but a rule, quoted whole", () => {
  for (const [name, said] of Object.entries(SAID)) {
    const left = RULES.reduce<string>((rest, { words }) => rest.replaceAll(words, ""), said);
    assert.equal(BINDS.test(left), false, `${name}: ${left.match(BINDS)?.[0]}`);
  }
});

test("every rule has a name and words of its own, and is told in some step", () => {
  assert.equal(new Set(RULES.map(({ rule }) => rule)).size, RULES.length);
  assert.equal(new Set(RULES.map(({ words }) => words)).size, RULES.length);
  for (const { rule, words } of RULES)
    assert.ok(
      all.some(({ told }) => told.includes(words)) || Object.values(SAID).some((said) => said.includes(words)),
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

// canon:mhtmea — The rules the AI follows are approved by Bob in plain language, and its instructions only quote them
test("the rules on broken rules, causes and weight are told while an AI looks too, and those on a member's own words only when it writes", () => {
  const wordsOf = (...names: readonly string[]) =>
    RULES.filter(({ rule }) => names.includes(rule)).map(({ words }) => words);
  const both = wordsOf("members_decide", "causes", "no_weighing");
  const writing = wordsOf("no_reasons", "opinions");
  assert.deepEqual([both.length, writing.length], [3, 2]);
  for (const { part, step, told } of all) {
    const isWriting = step === "compose" || step === "mend";
    for (const words of both) assert.equal(told.includes(words), isWriting || step === "look", `${part} ${step}`);
    for (const words of writing) assert.equal(told.includes(words), isWriting, `${part} ${step}`);
  }
});

// canon:n2q6py — A run is a recorded object that keeps the conditions it was formed under
test("the version is of these words: a word changed without a thought for it is seen here", () => {
  // An AI is tested with these words. Once a change of them is meant, `GATE_VERSION` of `found/ai-gate` is given their new
  // version, which stands nowhere else: so no result made with other words joins those made with these.
  assert.equal(GATE_VERSION.slice(GATE_VERSION.indexOf(".") + 1), INSTRUCTIONS_VERSION);
});

test("the version is of every word that is told, and of the form each adapter tells a tool in", () => {
  const isIn = (words: string) => TOLD.includes(JSON.stringify(words).slice(1, -1));
  for (const { told } of all) for (const part of told.split(/\n+/)) assert.ok(isIn(part.replace(/^- /, "")), part);
  for (const said of Object.values(SAID)) assert.ok(isIn(said), said);
  const tool = { name: "name", purpose: "purpose", takes: {}, whole: true };
  for (const { name, write } of ADAPTERS) {
    const out = write({
      ...{ model: "m", settings: {}, told: "", tools: [tool], answer: null, endUser: null },
      ...{ turns: [], mostWritten: 1, mostSearches: 0 },
    });
    const form = out.by === "program" ? out.ask.instructions : JSON.stringify(JSON.parse(out.body).tools);
    // Each form stands in it as a text of JSON.
    assert.ok(TOLD.includes(JSON.stringify(out.by === "program" ? JSON.stringify(form) : form).slice(1, -1)), name);
  }
});
