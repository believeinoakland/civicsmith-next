// Whether what goes tells who a source is: asked at a removal for good before anything is sent, and sent with the act.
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
import { no } from "./program.ts";

const PASSWORD = "[role=dialog] input[type=password]";

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
test("a removal is sent only once the member said whether it tells who a source is, and the answer stays as it is refused", async () => {
  here.answers.set("delete_note", () => (sent("delete_note").length === 1 ? no("password_wrong") : receipt(MADE)));
  offer([onThing("delete_note", { rung: "terminal" }, { asksPassword: "always" })]);
  const tab = await opened("/app/thing/one");
  await tab.until(q(button("delete_note")));
  await tab.run(press(button("delete_note")));
  await tab.until(shows(word("screen.shell.tells"), "[role=dialog]"));
  const chosen = "[...document.querySelectorAll('[data-tells] input:checked')].map((one) => one.value).join()";
  assert.equal(await tab.run(chosen), "");
  await tab.run(type(PASSWORD, "a long password"));
  await tab.run(press(confirms("delete_note")));
  await tab.until(shows(word("screen.shell.tells-needed"), "[role=dialog]"));
  assert.equal(sent("delete_note").length, 0);

  await tab.run(press("[data-tells] input[value=no]"));
  await tab.run(press(confirms("delete_note")));
  await tab.until(shows(word("refusal.password_wrong.says"), "[role=dialog]"));
  assert.equal(await tab.run(chosen), "no");
  await tab.run(type(PASSWORD, "a longer password"));
  await tab.run(press(confirms("delete_note")));
  await tab.until(q(`${button("delete_note")}[data-done]`));
  assert.deepEqual(
    sent("delete_note").map(({ tellsSource }) => tellsSource),
    ["no", "no"],
  );
  await done(tab);
});
