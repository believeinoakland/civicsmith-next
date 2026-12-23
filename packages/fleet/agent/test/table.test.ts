import assert from "node:assert/strict";
import { test } from "node:test";
import { AI_PARTS, type AiPart } from "@civicsmith/found-ai-gate";
import { BOUNDS, type Next, nextStep, PART_BOUNDS, type StepCame, type StepName } from "../contract.ts";

const CAME: readonly StepCame[] = ["done", "nothing_new", "sent_back", "unreadable", "cut_off"];
const LOOPING: readonly AiPart[] = ["check", "investigate", "extract", "explore"];

type Went = { readonly steps: readonly string[]; readonly end: Extract<Next, { readonly end: string }>["end"] };

/** Walks a part's table, each step coming out as `came` says. */
function walk(part: AiPart, came: (step: StepName, pass: number) => StepCame): Went {
  const steps: string[] = [];
  let next = nextStep(part, { did: null, pass: 1 }, null);
  while ("step" in next) {
    const { step, pass } = next;
    steps.push(`${step}${pass}`);
    assert.ok(steps.length < 200, `${part} does not end`);
    next = nextStep(part, { did: step, pass }, came(step, pass));
  }
  return { steps, end: next.end };
}

// canon:8yk35n — Control flow is code; judgment is inside a step
test("every part ends, whatever its steps come out as, and within the passes it may be allowed", () => {
  for (const part of AI_PARTS)
    for (const each of CAME) {
      const { steps } = walk(part, () => each);
      const passes = steps.map((step) => Number(step.replace(/\D/g, "")));
      assert.ok(Math.max(...passes) <= PART_BOUNDS[part].most.passes, part);
    }
});

test("a part goes once through its steps, and only those that look further go through them again", () => {
  assert.deepEqual(
    walk("ask", () => "done"),
    { steps: ["plan1", "look1", "compose1", "send1"], end: "finished" },
  );
  assert.deepEqual(
    walk("transcribe", () => "done"),
    { steps: ["transcribe1"], end: "finished" },
  );
  for (const part of AI_PARTS) {
    const { steps, end } = walk(part, () => "done");
    assert.equal(end, "finished");
    assert.equal(
      steps.at(-1)?.endsWith(String(LOOPING.includes(part) ? PART_BOUNDS[part].most.passes : 1)),
      true,
      part,
    );
  }
});

// canon:86ma6q — A run checks its own work before proposing, with the system's own checks
test("what the check sent back is mended once and no more, and nothing is sent that was not composed", () => {
  for (const part of AI_PARTS.filter((one) => one !== "transcribe")) {
    const { steps } = walk(part, (step) => (step === "compose" || step === "mend" ? "sent_back" : "done"));
    const kinds = steps.map((step) => step.replace(/\d/g, ""));
    kinds.forEach((step, at) => {
      if (step === "mend") assert.equal(kinds[at - 1], "compose");
      if (step === "send") assert.equal(kinds[at - 1], "mend");
    });
  }
});

test("another pass that adds nothing ends the run, and a first look that finds nothing is still answered", () => {
  const nothing = walk("investigate", (step, pass) => (step === "look" && pass === 2 ? "nothing_new" : "done"));
  assert.deepEqual([nothing.steps.at(-1), nothing.end], ["look2", "nothing_new"]);
  const first = walk("ask", (step) => (step === "look" ? "nothing_new" : "done"));
  assert.ok(first.steps.includes("compose1"));
});

test("a look cut off goes on with what it found, and an answer nobody could read ends the run", () => {
  assert.ok(walk("ask", (step) => (step === "look" ? "cut_off" : "done")).steps.includes("compose1"));
  assert.deepEqual(walk("draft", (step) => (step === "compose" ? "unreadable" : "done")).end, "unreadable");
  // A step this part does not have, from a program of another build.
  assert.deepEqual(nextStep("transcribe", { did: "send", pass: 1 }, "done"), { end: "unreadable" });
});

// canon:weerrh — A run is bounded, and its bounds are recorded as allowed and consumed
test("every part has a figure for every bound, and is never usually allowed more than its most", () => {
  assert.equal(new Set(BOUNDS).size, 11);
  for (const part of AI_PARTS) {
    const { usual, most } = PART_BOUNDS[part];
    assert.deepEqual(Object.keys(usual).sort(), [...BOUNDS].sort());
    for (const bound of BOUNDS) assert.ok(usual[bound] >= 0 && usual[bound] <= most[bound], `${part} ${bound}`);
    assert.ok(usual.calls > 0 && usual.minutes > 0 && usual.passes > 0);
  }
});
