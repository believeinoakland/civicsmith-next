// What would be lost as a page is left, and is asked about first: a text shown only now, and words that no act has taken;
// that a page says it is being read again; and the button rung among several of one act.
import assert from "node:assert/strict";
import test from "node:test";
import type { Tab } from "./chromium.ts";
import { button, done, here, later, MADE, opened, press, q, receipt, session, shows, type, word } from "./desk.ts";
import { described, no, type Told, yes } from "./program.ts";

const ASKED = "[role=alertdialog]";
const STAY = `${ASKED} [data-first]`;
const LEAVE = `${ASKED} [data-first] + button`;
const [ONCE, TYPED] = [word("screen.shell.leave-once"), word("screen.shell.leave-typed")];
const isAsked = (text: string): string => `${shows(text, ASKED)} === true`;
const at = (path: string): string => `location.pathname === ${JSON.stringify(path)}`;
const go = (path: string): string => `interfaceHere.go(${JSON.stringify(path)})`;
const stays = async (tab: Tab): Promise<void> => {
  await tab.run(press(STAY));
  await tab.until(`${q(ASKED)} === null`);
};
/** Opens the screen of these cases, with the acts on it offered. */
const losing = async (subject: "once" | "words", before = ""): Promise<Tab> => {
  here.answers.set("numbers", () => yes([1, 2, 3]));
  here.answers.set("undoable", () => receipt(MADE));
  here.offered.push(
    described("undoable", "authored", {}),
    described("create_entity", "authored", {}),
    described("create_project", "authored", { rung: "reasoned" }),
  );
  const tab = await opened("/app/rows", before);
  await tab.run(go(`/app/losing/${subject}`));
  await tab.until(shows("of 3"));
  return tab;
};

test("a page that shows something only now is left once each such text was taken, or on the member's word", async () => {
  const tab = await losing("once");
  await tab.run(press('main a[href="/app/rows"]'));
  await tab.until(isAsked(ONCE));
  assert.equal(await tab.run(shows(TYPED, ASKED)), false);
  assert.equal(await tab.run(at("/app/losing/once")), true);
  assert.equal(await tab.run(`document.activeElement === ${q(STAY)}`), true);
  assert.equal(await tab.run(`${q(".cs-frame")}.hasAttribute("inert")`), true);
  await tab.run(`${q(STAY)}.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }))`);
  await tab.until(`${q(ASKED)} === null`);

  // One of the two was saved: the other would still be lost.
  const saves = (nth: number): string =>
    `document.querySelectorAll("main .mk-keep")[${nth}].querySelectorAll("button")[1].click()`;
  await tab.run(saves(0));
  await tab.run(go("/app/rows"));
  await tab.until(isAsked(ONCE));
  await stays(tab);
  await tab.run(saves(1));
  await tab.run(go("/app/rows"));
  assert.equal(await tab.run(at("/app/rows")), true);

  // What was taken counts for as long as the text stands there, and no longer.
  await tab.run(go("/app/losing/once"));
  await tab.until(shows("of 3"));
  await tab.run("history.back()");
  await tab.until(isAsked(ONCE));
  assert.equal(await tab.run(at("/app/losing/once")), true);
  await tab.run(press(LEAVE));
  await tab.until(`${at("/app/rows")} && ${q(ASKED)} === null`);
  await done(tab);
});

// canon:f726xp — A used or leaked invitation link reveals nothing
test("while the question stands no secret of a pasted link is in the address, and a session that ends isn't held", async () => {
  const tab = await losing("once");
  await tab.run("location.hash = 'a-secret-of-a-link'");
  await tab.until(isAsked(ONCE));
  assert.equal(await tab.run("location.hash"), "");
  await stays(tab);
  assert.equal(await tab.run(at("/app/losing/once")), true);

  await tab.run(go("/app/rows"));
  await tab.until(isAsked(ONCE));
  session.stands = false;
  here.answers.set("numbers", () => no("credential_expired"));
  await tab.run(press(`main ${button("undoable")}`));
  await tab.until(`${at("/")} && ${q(ASKED)} === null`);
  await done(tab);
});

test("words that the member wrote are asked about until an act has taken them, and what is searched by never", async () => {
  const tab = await losing("words");
  await tab.run(type("#field-sought", "leases"));
  await tab.run(go("/app/rows"));
  assert.equal(await tab.run(at("/app/rows")), true);

  await tab.run(go("/app/losing/words"));
  await tab.until(q("#field-note"));
  await tab.run(type("#field-note", "Mine"));
  await tab.run(go("/app/rows"));
  await tab.until(isAsked(TYPED));
  assert.equal(await tab.run(shows(ONCE, ASKED)), false);
  await stays(tab);
  assert.equal(await tab.run(`${q("#field-note")}.value`), "Mine");

  here.answers.set("create_entity", () => no("handle_taken"));
  await tab.run(press(button("create_entity")));
  await tab.until(shows(word("refusal.handle_taken.says")));
  await tab.run(go("/app/rows"));
  await tab.until(isAsked(TYPED));
  await stays(tab);

  // The question goes as soon as an act that was under way has taken them.
  let release = (): void => {};
  const answer = new Promise<Told>((resolve) => {
    release = () => resolve(receipt(MADE));
  });
  here.answers.set("create_entity", () => answer);
  await tab.run(press(button("create_entity")));
  await tab.run(go("/app/rows"));
  await tab.until(isAsked(TYPED));
  release();
  await tab.until(shows("December 23, 2026"));
  await tab.until(`${q(ASKED)} === null`);
  await tab.run(go("/app/rows"));
  assert.equal(await tab.run(at("/app/rows")), true);
  await done(tab);
});

test("a lock is not held by the question, and what was typed is asked about after it, wherever the browser went meanwhile", async () => {
  const tab = await losing("words", "localStorage.setItem('civicsmith:kind', '\"own\"')");
  await tab.run(type("#field-note", "Mine"));
  await tab.run(go("/app/rows"));
  await tab.until(isAsked(TYPED));
  await tab.run(later(31));
  await tab.until(q("[data-locked]"));
  assert.equal(await tab.run(`${q(ASKED)} === null`), true);
  await tab.run("history.back()");
  await tab.until(at("/app/rows"));
  await tab.run(type("#locked-password", "right"));
  await tab.run(press("[data-locked] button[type=submit]"));
  await tab.until(q("#field-note"));
  await tab.run(press('main a[href="/app/rows"]'));
  await tab.until(isAsked(TYPED));
  await tab.run(press(LEAVE));
  await tab.until(`${q("#field-note")} === null`);
  await done(tab);
});

test("what is missing goes as it is given, and an act that asks no reason here has no mark", async () => {
  const tab = await losing("words");
  const missing = shows(word("screen.shell.reason-needed"));
  await tab.until(q(button("create_entity")));
  await tab.run(press(button("create_entity")));
  await tab.until(missing);
  await tab.run(type("#field-note", "A pier"));
  await tab.until(`!(${missing})`);
  assert.equal(
    await tab.run(`${q(button("create_project"))} !== null && ${q(`${button("create_project")} .w`)} === null`),
    true,
  );
  await done(tab);
});

test("a page that takes long to read again says so, and what of it could not be; one button of several is rung", async () => {
  const tab = await losing("words");
  const says = (key: string): string => shows(word(key), ".mk-reread");
  let release = (): void => {};
  here.answers.set("numbers", () => new Promise((resolve) => (release = () => resolve(yes([1])))));
  await tab.run(press('main [data-key="one"]'));
  await tab.until(says("screen.shell.reread-done"));
  release();
  await tab.until(`${q(".mk-reread")}.textContent === ""`);
  await tab.until(shows("of 1"));
  here.answers.set("numbers", () => "nothing");
  await tab.until(`!${q('main [data-key="one"]')}.hasAttribute("data-done")`);
  await tab.run(press('main [data-key="one"]'));
  await tab.until(says("screen.shell.reread-part"));
  assert.equal(await tab.run(shows("of 1")), true);

  const isRung = (name: string): string => `${q(`main [data-key="${name}"]`)}.classList.contains("cs-target")`;
  assert.equal(await tab.run("guideDesk.ring([{ op: 'undoable', key: 'two' }])"), true);
  assert.deepEqual(await tab.run(`[${isRung("one")}, ${isRung("two")}]`), [false, true]);
  assert.equal(await tab.run("guideDesk.ring([{ op: 'release_documents' }, { op: 'undoable', key: 'one' }])"), true);
  assert.deepEqual(await tab.run(`[${isRung("one")}, ${isRung("two")}]`), [true, false]);
  await done(tab);
});
