// Which button the guide rings where a step's act has several, or another way to it, and which of them makes it done.
import assert from "node:assert/strict";
import test from "node:test";
import { walking } from "./desk.ts";

/** A walk at a step, on its page; what was rung; and whether the step is done. */
function at(wizard: string, step: number, screen: string, subject: string | null = null) {
  const { walker, signsIn, opens, presses, take } = walking();
  signsIn();
  opens(screen, subject);
  walker.start(wizard);
  take();
  walker.to(step);
  return {
    rung: take().filter((one) => one.startsWith("rung")),
    presses,
    isDone: () => walker.now.walk?.done.has(step) === true,
  };
}

// canon:00kyqw — The wizard's guide rings the real control, and a labeled draft has a dashed edge
// canon:k8va12 — The wizard checks that each step is done before it moves on
test("a step is done by the button that it is about, and not by another of the same act or one that only leads to it", () => {
  const added = at("get-record", 1, "add");
  assert.deepEqual(added.rung, ["rung capture_address, finish_upload"]);
  added.presses("finish_upload");
  assert.equal(added.isDone(), true);

  const plan = at("start-send", 0, "plan", "PLAN-2026-one");
  assert.deepEqual(plan.rung, ["rung decide_options chosen"]);
  plan.presses("decide_options", true, "declined");
  assert.equal(plan.isDone(), false);
  plan.presses("decide_options", true, "chosen");
  assert.equal(plan.isDone(), true);

  const proceeding = at("proceeding", 1, "proceeding");
  assert.deepEqual(proceeding.rung, ["rung register_proceeding, create_entity proceeding"]);
  proceeding.presses("create_entity", true, "proceeding");
  assert.equal(proceeding.isDone(), false);
  proceeding.presses("register_proceeding");
  assert.equal(proceeding.isDone(), true);
});
