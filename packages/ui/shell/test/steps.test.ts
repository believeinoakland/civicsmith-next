// An act with steps before it, as a file is added by one press; and a press on which something in the page breaks.
import assert from "node:assert/strict";
import test from "node:test";
import type { Tab } from "./chromium.ts";
import { button, done, here, MADE, opened, pause, press, q, receipt, sent, shows, word } from "./desk.ts";
import { described, no, yes } from "./program.ts";

/** Offers the acts of adding a file as `intake/gathering` declares them: each can be taken back. */
const adding = (): void => {
  here.answers.set("numbers", () => yes([]));
  for (const name of ["begin_upload", "put_upload_part", "finish_upload"])
    here.offered.push(described(name, "authored", { rung: "reversible" }));
};
const partly = shows(word("screen.shell.act-partly"));
const failed = shows(word("screen.shell.failed"));

// canon:57kkxv — An upload is one capture under the digest of the whole file
test("one press files a file by acts that can be taken back, and says so where it stopped with part of them done", async () => {
  adding();
  here.answers.set("begin_upload", () => no("handle_taken"));
  here.answers.set("put_upload_part", ({ args }) => (args?.index === 1 ? "nothing" : receipt(MADE)));
  here.answers.set("finish_upload", () => no("handle_taken"));
  const tab = await opened("/app/pressing");
  const refused = shows(word("refusal.handle_taken.says"));
  await tab.until(q(button("finish_upload")));
  await tab.run(press(button("finish_upload")));
  await tab.until(refused);
  assert.equal(await tab.run(partly), false);
  assert.equal(sent("numbers").length, 1);
  assert.ok(await tab.run(shows(word("refusal.nothing-written"))));

  here.answers.set("begin_upload", () => receipt({ upload: "u1" }));
  await tab.run(press(button("finish_upload")));
  await tab.until(shows(word("screen.shell.act-unanswered")));
  assert.equal(await tab.run(partly), true);
  assert.equal(sent("finish_upload").length, 0);
  // What the page shows is asked again, since part of the act stands.
  while (sent("numbers").length < 2) await pause(20);

  here.answers.set("put_upload_part", () => receipt(MADE));
  await tab.run(press(button("finish_upload")));
  await tab.until(refused);
  assert.equal(await tab.run(partly), true);
  assert.equal(await tab.run(shows(word("refusal.nothing-written"))), false);

  here.answers.set("finish_upload", () => receipt(MADE));
  await tab.run(press(button("finish_upload")));
  await tab.until(shows("December 23, 2026"));
  assert.equal(await tab.run(partly), false);
  assert.deepEqual(sent("finish_upload").at(-1)?.args, { upload: "u1" });
  await done(tab);
});

/** Presses the button of an act that breaks, and gives what the page threw. */
const broken = async (tab: Tab, op: string): Promise<string> => {
  await tab.until(q(button(op)));
  await tab.run(press(button(op)));
  await tab.until(failed);
  while (tab.threw.length === 0) await pause(20);
  assert.equal(await tab.run(`${q(button(op))}.hasAttribute("aria-busy")`), false);
  return tab.threw.join();
};

// canon:3y9hax — Every button answers a press in four states: pressed, working, answered, refused
// canon:t6q5xx — Friction is as low as it can be, and rises with the rung
test("what weighs more than a press is no step, nor what has a rung once the act is done; the member is told it failed", async () => {
  adding();
  here.offered.push(
    described("create_project", "authored", { rung: "reasoned" }),
    described("undoable", "authored", {}),
  );
  here.answers.set("undoable", () => receipt(MADE));
  const heavy = await opened("/app/heavy");
  assert.match(await broken(heavy, "finish_upload"), /create_project is an act of its own/);
  assert.equal(sent("create_project").length + sent("finish_upload").length, 0);
  await heavy.close();

  const following = await opened("/app/following");
  assert.match(await broken(following, "undoable"), /put_upload_part is an act of its own/);
  assert.equal(sent("undoable").length, 1);
  assert.equal(sent("put_upload_part").length, 0);
  await following.close();
});
