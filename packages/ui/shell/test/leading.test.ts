// Where a guide leads its member while the act it looks for isn't on the page, and a button that opens it is.
import assert from "node:assert/strict";
import test from "node:test";
import { button, done, offer, onThing, opened, press, q } from "./desk.ts";

const OPENS = "main button[data-leads~=undoable]";
const ACT = `main ${button("undoable")}`;
const isThere = (selector: string): string => `${q(selector)} !== null`;

// canon:00kyqw — The wizard's guide rings the real control, and a labeled draft has a dashed edge
test("a guide rings what opens an act while the act isn't there, then the act, and what opens it again once that is closed", async () => {
  offer([onThing("undoable", {})]);
  const tab = await opened("/app/leading");
  await tab.until(q(OPENS));
  await tab.until("window.guideDesk !== undefined");
  assert.equal(await tab.run("guideDesk.ring([{ op: 'capture_address' }])"), false);
  assert.equal(await tab.run(isThere(`${OPENS}.cs-target`)), false);

  assert.equal(await tab.run("guideDesk.ring([{ op: 'undoable' }])"), true);
  assert.equal(await tab.run(isThere(`${OPENS}.cs-target`)), true);
  assert.equal(await tab.run(`document.activeElement === ${q(OPENS)}`), false);
  assert.equal(await tab.run("guideDesk.ring([{ op: 'undoable' }], true)"), true);
  assert.equal(await tab.run(`document.activeElement === ${q(OPENS)}`), true);

  await tab.run(press(OPENS));
  await tab.until(q(`${ACT}.cs-target`));
  assert.equal(await tab.run(isThere("main button[aria-pressed].cs-target")), false);

  await tab.run(press("main button[aria-pressed=true]"));
  await tab.until(q(`${OPENS}.cs-target`));
  await done(tab);
});
