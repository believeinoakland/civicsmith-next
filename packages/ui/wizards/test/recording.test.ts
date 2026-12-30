// What a recording holds of what a member does: pages and acts by their names, and nothing else that the guide is told.
import assert from "node:assert/strict";
import test from "node:test";
import { walking } from "./desk.ts";

// canon:37g14z — A member authors a script by recording a walk-through or by asking the assistant
test("a recording lists the pages opened and the acts answered there, never what they were about, until it is kept or dropped", () => {
  const { walker, signsIn, opens, presses, take } = walking();
  const steps = () => walker.now.recording?.steps.map(({ screen, act }) => [screen, act]);
  const ends = signsIn();
  opens("find");
  walker.record("find");
  opens("document", "INFO-2026-one", "page-one");
  opens("document", "INFO-2026-two");
  presses("open_question", false);
  presses("open_question");
  opens("question", "INQ-2026-one");
  // What is pressed in the guide itself is no step of the journey.
  presses("finish_wizard");
  assert.deepEqual(steps(), [
    ["find", null],
    ["document", "open_question"],
    ["question", null],
  ]);
  assert.doesNotMatch(JSON.stringify(walker.now.recording), /INFO|INQ|page-one/);

  // A second one doesn't take its place, and a step can be taken out.
  walker.record(null, { script: "WIZ-one", name: "Another" });
  assert.equal(walker.now.recording?.onto, null);
  walker.takeOut(walker.now.recording?.steps[0]?.n ?? -1);
  assert.deepEqual(steps(), [
    ["document", "open_question"],
    ["question", null],
  ]);

  // A walk meanwhile stands before it, and the dock stays open once that ends.
  walker.start("ties");
  take();
  walker.leave();
  assert.deepEqual([walker.now.walk, take()], [null, []]);
  assert.notEqual(walker.now.recording, null);
  walker.drop();
  assert.deepEqual([walker.now.recording, take()], [null, ["hidden"]]);

  // Whoever signs in next finds nothing of it.
  walker.record("find");
  ends();
  assert.equal(walker.now.recording, null);
});
