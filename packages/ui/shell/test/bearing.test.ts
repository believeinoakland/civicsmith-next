// Whether what a member removes bears on a dispute they were told of: asked of them alone, and then the act is sent again.
import assert from "node:assert/strict";
import test from "node:test";
import {
  button,
  confirms,
  done,
  here,
  MADE,
  offer,
  onThing,
  opened,
  press,
  q,
  receipt,
  sent,
  shows,
  type,
  word,
} from "./desk.ts";
import { no, yes } from "./program.ts";

const HELD = { hold: "LHOLD-1", dispute: "The lease of the pier.", by: "bo", since: "2026-12-20T10:00:00.000Z" };
const removing = async () => {
  offer([onThing("undoable", {}, { asksPassword: "always" })]);
  const tab = await opened("/app/thing/one");
  await tab.until(q(button("undoable")));
  await tab.run(press(button("undoable")));
  await tab.until(q("[role=dialog] input[type=password]"));
  await tab.run(type("[role=dialog] input[type=password]", "a long password"));
  await tab.run(press(confirms("undoable")));
  return tab;
};

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
test("a member who was told of a dispute answers in the same form, and the act is then sent again", async () => {
  here.answers.set("asked_to_keep", () => yes({ holds: [HELD] }));
  here.answers.set("say_it_bears", () => receipt({ said: true }));
  // The act names a part alone, and its refusal what the hold was asked over.
  const refused = no("hold_unknown", { items: ["PLAN-1"] });
  here.answers.set("undoable", () => (sent("say_it_bears").length === 0 ? refused : receipt(MADE)));
  const tab = await removing();
  await tab.until(shows(HELD.dispute, "[role=dialog]"));
  assert.equal(await tab.run(shows(word("refusal.hold_unknown.says"))), false);
  assert.equal(await tab.run("document.querySelectorAll('[data-bears] input:checked').length"), 0);
  await tab.run(press(confirms("undoable")));
  await tab.until(shows(word("screen.shell.bears-needed"), "[role=dialog]"));
  assert.equal(sent("say_it_bears").length, 0);
  await tab.run("document.querySelectorAll('[data-bears] input')[1].click()");
  await tab.run(press(confirms("undoable")));
  await tab.until(q(`${button("undoable")}[data-done]`));
  assert.deepEqual(
    sent("say_it_bears").map(({ args }) => args),
    [{ of: ["one", "PLAN-1"], holds: [{ hold: "LHOLD-1", bears: false }] }],
  );
  assert.deepEqual(
    sent("undoable").map(({ password }) => password),
    ["a long password", "a long password"],
  );
  await done(tab);
});

// canon:yw3b6b — A hidden project answers as an id that names nothing
test("whoever was told of none is shown the refusal, and asked nothing", async () => {
  here.answers.set("asked_to_keep", () => yes({ holds: [] }));
  here.answers.set("undoable", () => no("hold_unknown"));
  const tab = await removing();
  await tab.until(shows(word("refusal.hold_unknown.says")));
  assert.equal(await tab.run("document.querySelector('[data-bears]') === null"), true);
  await done(tab);
});
