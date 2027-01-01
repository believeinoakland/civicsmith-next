// An act on a set of which every item was refused: nothing was recorded, so nothing says that it was.
import assert from "node:assert/strict";
import test from "node:test";
import { button, confirms, done, here, opened, press, q, receipt, shows, type, word } from "./desk.ts";
import { described } from "./program.ts";

// canon:ne7r9a — The receipt says what was written, by whom and when; a preview writes nothing
test("an act of which no item was done draws no receipt and keeps the reason typed, and one of which an item was done draws it", async () => {
  here.offered = [
    ...here.offered,
    described("set_aside_documents", "authored", { rung: "reasoned" }, { applies: "item_by_item" }),
  ];
  const refused = { ok: false, code: "handle_taken" };
  const tab = await opened("/app/rows");
  await tab.until(q("tr.mk-r"));
  await tab.run(press("tr[data-row=r1] .mk-pick"));
  await tab.run(press("tr[data-row=r3] .mk-pick"));
  await tab.until(q(`.cs-hold ${button("set_aside_documents")}`));
  await tab.run(press(button("set_aside_documents")));
  await tab.until(q(".cs-hold textarea"));
  await tab.run(type(".cs-hold textarea", "Out of scope"));
  here.answers.set("set_aside_documents", () =>
    receipt([
      { item: "r1", outcome: refused },
      { item: "r3", outcome: refused },
    ]),
  );
  await tab.run(press(confirms("set_aside_documents")));
  await tab.until(shows("Named r3", ".cs-hold"));
  assert.ok(await tab.run(shows(word("refusal.handle_taken.says"), ".cs-hold")));
  assert.equal(await tab.run(q('.cs-hold [data-state="done"]')), null);
  assert.equal(await tab.run(`${q(".cs-hold textarea")}.value`), "Out of scope");

  here.answers.set("set_aside_documents", () =>
    receipt([
      { item: "r1", outcome: { ok: true, value: true } },
      { item: "r3", outcome: refused },
    ]),
  );
  await tab.run(press(confirms("set_aside_documents")));
  await tab.until(`${q('.cs-hold [data-state="done"]')} !== null`);
  assert.ok(await tab.run(shows("Named r3", ".cs-hold")));
  await done(tab);
});
