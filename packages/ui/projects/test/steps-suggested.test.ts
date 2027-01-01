// The steps suggested for a project, on its page: who reads them, who decides, and what is never said of them.
import assert from "node:assert/strict";
import test from "node:test";
import type { Reading } from "@civicsmith/ui-shell";
import { project } from "../src/project.ts";
import { AT, drawn, yes } from "./drawn.ts";

const PROJECT = "PROJ-1";
const ID = `proposal-${"a".repeat(32)}`;
const standing = (position: string) =>
  yes({ project: PROJECT, name: "The sewer fund", position, administrator: false, sight: "hidden", active: true });
const proposed = (proposal: object, machine = true) => ({
  ...{ id: ID, request: null, by: "bo", machine, at: AT },
  proposal: { why: "The log tells who was sent.", ...proposal },
});
const OWN = proposed({ propose: "step", work: "Ask for the repair log", place: { on: "project", project: PROJECT } });
const shown = (stepsProposed: Reading<never>, position = "joined", more: object = {}, memory: object = {}) =>
  drawn(project, { subject: PROJECT, memory, readings: { standing: standing(position), stepsProposed, ...more } });
const deciding = (acts: readonly unknown[]) => acts.map(String).filter((op) => /^(accept|decline)_step$/.test(op));

// canon:w4erjg — The member accepts or rejects each suggestion
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
test("a step suggested for a project stands on its page with its words, who asked and both acts, for those in it alone", () => {
  const { acts, keys, text, says } = shown(yes([OWN]));
  assert.ok(["Ask for the repair log", "The log tells who was sent.", "bo"].every((one) => text.includes(one)));
  assert.ok(says("screen.project.steps-suggested") && says("screen.project.step-asked-by"));
  assert.ok(keys.includes("screen.question.step-by-machine"));
  assert.deepEqual(deciding(acts), ["accept_step", "accept_step", "decline_step"]);
  assert.deepEqual(deciding(shown(yes([OWN]), "uninvited").acts), []);
  const byMember = shown(yes([{ ...OWN, machine: false }]));
  assert.ok(!byMember.says("screen.question.step-by-machine") && byMember.says("screen.question.suggested-by"));
});

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
test("one for a question leads to that question's page, where it is decided", () => {
  const place = { on: "questions", questions: ["INQ-1"] };
  for (const one of [
    proposed({ propose: "step", work: "Read the minutes", place }),
    proposed({ propose: "refer", step: "STEP-1", question: "INQ-1" }),
  ]) {
    const { acts, says, text } = shown(yes([one]));
    assert.ok(says("screen.project.step-on-question") && text.includes("/app/question/INQ-1/PROJ-1"));
    assert.deepEqual(deciding(acts), []);
  }
});

// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
// canon:ddebj4 — Before a step is created, an existing one doing the same work is looked for and referred to instead
test("with none nothing is said, what couldn't be read is said, and steps like one stand before it is taken up", () => {
  assert.ok(!shown(yes([])).says("screen.project.steps-suggested"));
  const unread: Reading<never> = { is: "unreached" } as Reading<never>;
  assert.ok(shown(unread).says("screen.project.steps-suggested-unread"));
  const like = { step: "STEP-2", work: { words: "Get the repair log", gone: null }, state: "planned" };
  const alike = { key: ID, work: "Ask for the repair log" };
  const stepsAlike = yes({ steps: [{ step: like, same: false }], more: false });
  const { says, text } = shown(yes([OWN]), "joined", { stepsAlike }, { alike });
  assert.ok(says("screen.project.steps-alike") && says("screen.question.steps-apart"));
  assert.ok(text.includes("Get the repair log"));
  assert.ok(!shown(yes([OWN])).says("screen.project.steps-alike"));
});
