// The interface in a real Chromium, over a program that answers as the main one does.
import assert from "node:assert/strict";
import test, { after, beforeEach } from "node:test";
import { findWord } from "@civicsmith/edge-words";
import { ownFacts } from "@civicsmith/kernel-authority";
import { signIn, signOut } from "@civicsmith/kernel-credentials";
import { chromium, type Tab } from "./chromium.ts";
import { described, no, program, type Told, yes } from "./program.ts";

const here = await program();
const browser = await chromium();
after(async () => {
  await browser.close();
  here.close();
});

const NAMES = { own: ownFacts.description.name, in: signIn.description.name, out: signOut.description.name };
const ANA = {
  member: "ana",
  active: true,
  administrator: false,
  founder: false,
  capabilities: ["contribute"],
  expertise: [],
  cover: null,
};
const receipt = (written: unknown): Told => yes({ written, by: "ana", at: "2026-12-23T18:05:00.000Z" });
let signedIn = true;

beforeEach(() => {
  signedIn = true;
  here.asked.length = 0;
  here.answers.clear();
  here.needs = () => yes([]);
  here.offered = [described("sign_in", "authored", { rung: null, ground: "own_settings" })];
  const always: Readonly<Record<string, () => Told>> = {
    [NAMES.own]: () => (signedIn ? yes(ANA) : no("class_refused")),
    [NAMES.out]: () => {
      signedIn = false;
      return receipt({ ended: 1 });
    },
    [NAMES.in]: () => {
      signedIn = true;
      return receipt({ member: "ana" });
    },
    team: () => yes({ name: "Harbor <b>Watch</b>", logo: null }),
    zone: () => yes("America/Los_Angeles"),
    open_items: () => yes(3),
    is_test: () => yes(false),
    serves: () => yes(false),
    roster: () => yes([ANA, ANA]),
    read_thing: () => yes({ title: "The <i>thing</i>", says: "<img src=x onerror=alert(1)> said" }),
    rows: () =>
      yes([
        { id: "r1", name: "Beta", amount: 10, unsure: true },
        { id: "r2", name: "Alpha", amount: 9, unsure: false },
        { id: "r3", name: "Gamma", amount: 100, unsure: false },
      ]),
  };
  for (const [op, answer] of Object.entries(always)) here.answers.set(op, answer);
});

/** Offers ops that act on a thing, and says that nothing about it stands in their way but what is given. */
function offer(ops: readonly object[], refused: Readonly<Record<string, readonly object[]>> = {}): void {
  here.offered.push(...ops);
  here.needs = ({ kind }) =>
    yes(
      (ops as readonly { readonly name: string; readonly target: string | null }[])
        .filter(({ target }) => target === kind)
        .map((op) => ({ op, refusals: refused[op.name] ?? [] })),
    );
}
const onThing = (name: string, weight: object, more: object = {}): object =>
  described(name, "authored", weight, { target: "thing", ...more });

async function opened(path: string, before = ""): Promise<Tab> {
  const tab = await browser.tab();
  if (before !== "") {
    await tab.go(`${here.address}/assets/look.css`);
    await tab.run(before);
  }
  await tab.go(here.address + path);
  await tab.until("document.querySelector('main [data-screen], main[data-screen]')");
  return tab;
}
/** Ends a test: nothing was thrown in the page that nobody caught. */
async function done(tab: Tab): Promise<void> {
  assert.deepEqual(tab.threw, []);
  await tab.close();
}

/** A word's text as the page has it. Tests name the key; the English is the list's. */
const word = (key: string): string => findWord(key)?.en ?? assert.fail(`no word ${key}`);
const q = (selector: string): string => `document.querySelector(${JSON.stringify(selector)})`;
const shows = (text: string, within = "main"): string => `${q(within)}?.innerText.includes(${JSON.stringify(text)})`;
const press = (selector: string): string => `${q(selector)}.click()`;
const type = (selector: string, text: string): string =>
  `(() => { const at = ${q(selector)}; at.focus(); at.value = ${JSON.stringify(text)}; at.dispatchEvent(new Event("input", { bubbles: true })); })()`;
const button = (op: string): string => `button[data-act="${op}"]`;
const confirms = (op: string): string => `button[data-confirms="${op}"]`;
const sent = (op: string) => here.asked.filter((one) => one.op === op && one.dryRun !== true);

// ---- the frame ----

// canon:weh7q9 — Every working screen has the same anatomy: masthead, band, rail, the work and the dock
// canon:fgyexd — Every screen opens with its path in the same place
test("a working screen has a masthead, a band, a rail and the work, and opens with its path", async () => {
  const tab = await opened("/app/rows");
  await tab.until(shows("Harbor <b>Watch</b>", ".cs-mast"));
  const order = await tab.run<string[]>(
    "[...document.querySelector('.cs-frame').children].map((one) => one.className.split(' ')[0])",
  );
  assert.deepEqual(order, ["cs-mast", "cs-band", "cs-rail", "cs-main", "cs-tabs"]);
  assert.equal(await tab.run("getComputedStyle(document.querySelector('.cs-rail')).width"), "184px");
  const path = await tab.run<string>("document.querySelector('main').firstElementChild.innerText");
  assert.deepEqual(path.split(" › "), [word("screen.shell.place-projects"), "Between", word("screen.shell.places")]);
  assert.equal(await tab.run(`${q(".cs-rail a[aria-current]")}.pathname`), "/app/rows");
  assert.equal(await tab.run(`${q(".cs-band")}.dataset.band`), "review");
  assert.ok(await tab.run(shows("Shared until Friday", ".cs-band")));
  assert.equal(await tab.run("document.title"), `${word("screen.shell.places")} · Harbor <b>Watch</b>`);
  await done(tab);
});

// canon:2bsz3c — No answer names material the member may not see, and the bell counts the member's open items
test("the number of open items stands in the masthead, and is never drawn at zero", async () => {
  const tab = await opened("/app");
  await tab.until(q(".cs-mast [data-kind=todo]"));
  assert.ok(await tab.run(shows("3", ".cs-mast [data-kind=todo]")));
  assert.equal(await tab.run(`${q(".cs-rail .count")}.innerText`), "3");
  here.answers.set("open_items", () => yes(0));
  await tab.go(`${here.address}/app`);
  await tab.until(shows("Harbor", ".cs-mast"));
  assert.equal(await tab.run(q(".cs-mast [data-kind=todo]")), null);
  await done(tab);
});

// canon:brkp55 — The rail's width is each member's own
test("the rail is as wide as the member draws it, by pointer or by key, and becomes icons when narrow", async () => {
  const tab = await opened("/app");
  const wide = "Math.round(document.querySelector('.cs-rail').getBoundingClientRect().width)";
  const key = (name: string): string =>
    `${q(".cs-rail .cs-grip")}.dispatchEvent(new KeyboardEvent("keydown", { key: ${JSON.stringify(name)}, bubbles: true }))`;
  await tab.run(key("ArrowRight"));
  await tab.until(`${wide} === 200`);
  for (let at = 200; at >= 120; at -= 16) {
    await tab.run(key("ArrowLeft"));
    await tab.until(`${wide} === ${at - 16}`);
  }
  assert.ok(await tab.run("document.querySelector('.cs-shell').classList.contains('rail-icons')"));
  await tab.go(`${here.address}/app`);
  await tab.until(`${wide} === 104`);
  await tab.run(`${q(".cs-rail .cs-grip")}.dispatchEvent(new MouseEvent("dblclick", { bubbles: true }))`);
  await tab.until(`${wide} === 184`);
  await done(tab);
});

// canon:78xxc3 — Where no account reaches a member, the assistant is absent, and settings say "not connected"
// canon:5em39g — The assistant is docked beside the screen it serves, and some of the work always stays visible
test("the assistant is absent where no account serves the member, and docks beside the work where one does", async () => {
  const label = word("screen.shell.assistant");
  const absent = await opened("/app");
  await absent.until(shows("Harbor", ".cs-mast"));
  assert.equal(await absent.run(`document.body.innerText.includes(${JSON.stringify(label)})`), false);
  await done(absent);

  here.answers.set("serves", () => yes(true));
  const tab = await opened("/app");
  const opens = `[...document.querySelectorAll(".cs-mast button")].find((one) => one.innerText.includes(${JSON.stringify(label)}))`;
  await tab.until(opens);
  await tab.run(`${opens}.click()`);
  await tab.until(shows("Panel assistant", ".cs-dock"));
  const [work, dock] = await tab.run<[number, number]>(
    "['.cs-main', '.cs-dock'].map((one) => document.querySelector(one).getBoundingClientRect()).map((at) => at.left)",
  );
  assert.ok(work < dock);
  const act = (key: string): string =>
    `[...document.querySelectorAll(".cs-dock header button")].find((one) => one.innerText.includes(${JSON.stringify(word(key))})).click()`;
  await tab.run(act("screen.shell.dock-side"));
  await tab.until(
    "document.querySelector('.cs-dock').getBoundingClientRect().left < document.querySelector('.cs-main').getBoundingClientRect().left",
  );
  await tab.run(act("screen.shell.dock-wider"));
  await tab.until("document.querySelector('.cs-dock').getBoundingClientRect().width > 400");
  assert.ok((await tab.run<number>("document.querySelector('.cs-main').getBoundingClientRect().width")) > 300);
  await done(tab);
});

test("an address that opens nothing says so, and leads on", async () => {
  const tab = await browser.tab();
  await tab.go(`${here.address}/app/nowhere/at/all`);
  await tab.until(shows(word("screen.shell.nowhere")));
  assert.ok(await tab.run(q("main a[href='/']")));
  await done(tab);
});

// canon:0wgzgq — The frames differ at a glance by ground, masthead and band
test("a test Civicsmith says that it is one, above the frame", async () => {
  here.answers.set("is_test", () => yes(true));
  const tab = await opened("/app");
  await tab.until(q("[data-band=test]"));
  assert.ok(
    await tab.run(
      "document.querySelector('[data-band=test]').getBoundingClientRect().bottom <= document.querySelector('.cs-mast').getBoundingClientRect().top",
    ),
  );
  await done(tab);
});

// ---- what is drawn ----

test("what people wrote is shown as they wrote it, and never read as the page's own", async () => {
  const tab = await opened("/app/thing/one");
  await tab.until(shows("<img src=x onerror=alert(1)> said"));
  assert.equal(await tab.run("document.querySelectorAll('main img, main i:not([aria-hidden])').length"), 0);
  assert.match(
    await tab.run<string>("getComputedStyle(document.querySelector('main .rec')).fontFamily"),
    /Civicsmith Serif/,
  );
  await done(tab);
});

// canon:d6accz — Names of people, offices and documents carry a dotted underline and open a card
test("a name leads to the screen that opens its kind, its id kept whole, and one that nothing opens leads nowhere", async () => {
  const tab = await opened("/app");
  await tab.until(q("main a.cs-ref"));
  assert.equal(await tab.run("document.querySelectorAll('main .cs-card').length"), 1);
  await tab.run(press("main a.cs-ref"));
  await tab.until("location.pathname === '/app/thing/a%20b%2Fc'");
  await tab.until("document.querySelector('main').dataset.screen === 'thing'");
  assert.deepEqual(here.asked.find(({ op }) => op === "read_thing")?.args, { id: "a b/c" });
  await tab.run("history.back()");
  await tab.until("document.querySelector('main').dataset.screen === 'home'");
  await done(tab);
});

// canon:2g6e7b — The ordinary states share one vocabulary on every screen
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("what could not be read says so and why, and never that there is nothing", async () => {
  here.answers.set("rows", () => no("not_an_administrator"));
  const refused = await opened("/app/rows");
  await refused.until(shows(word("screen.shell.could-not-read")));
  assert.ok(await refused.run(shows(word("refusal.not_an_administrator.says"))));
  assert.equal(await refused.run(shows(word("screen.shell.nothing-here"))), false);
  await done(refused);

  here.answers.set("rows", () => yes([]));
  const none = await opened("/app/rows");
  await none.until(shows(word("screen.shell.nothing-here")));
  await done(none);
});

test("what was not answered is asked again by itself, and what was shown stands meanwhile", async () => {
  let answering = false;
  here.answers.set("rows", () => (answering ? yes([{ id: "r1", name: "Beta", amount: 1, unsure: false }]) : "nothing"));
  const tab = await opened("/app/rows", "sessionStorage.setItem('hurried', '1')");
  await tab.until(shows(word("screen.shell.no-answer")));
  answering = true;
  await tab.until(shows("Beta"));
  await done(tab);

  let reads = 0;
  here.answers.set("read_thing", () => {
    reads += 1;
    return reads === 1 ? yes({ title: "First", says: "said" }) : "nothing";
  });
  const kept = await opened("/app/thing/one", "sessionStorage.setItem('hurried', '1')");
  await kept.until(shows("First"));
  await kept.run("document.activeElement.blur()");
  await kept.until("true");
  while (reads < 3) await new Promise((resolve) => setTimeout(resolve, 20));
  assert.ok(await kept.run(shows("First")));
  await done(kept);
});

test("a program that is putting a copy back is said to be, in its own words", async () => {
  here.answers.set("rows", () => no("being_put_back"));
  const tab = await opened("/app/rows");
  await tab.until(shows(word("screen.shell.being-put-back")));
  await done(tab);
});

// ---- acts ----

const MADE = { name: "made" };

// canon:ey2qg5 — An act the member may not perform is absent, never grayed, and no act is drawn before the member is known
test("an act not offered, or not the member's to take, is not drawn; one the thing would refuse says why instead", async () => {
  offer(
    [
      onThing("undoable", {}),
      onThing("create_project", { rung: "reasoned" }),
      onThing("sign_out_everywhere", { rung: "terminal" }),
    ],
    { create_project: [{ code: "capability_missing" }], sign_out_everywhere: [{ code: "handle_taken" }] },
  );
  const tab = await opened("/app/thing/one");
  await tab.until(q(button("undoable")));
  assert.equal(await tab.run(q(button("create_project"))), null);
  assert.equal(await tab.run(q(button("sign_out_everywhere"))), null);
  assert.equal(await tab.run(q(button("release_documents"))), null);
  assert.ok(await tab.run(shows(word("refusal.handle_taken.says"))));
  assert.equal(await tab.run("document.querySelectorAll('main button[disabled]').length"), 0);
  await done(tab);
});

// canon:t6q5xx — Friction is as low as it can be, and rises with the rung
// canon:3y9hax — Every button answers a press in four states: pressed, working, answered, refused
// canon:ne7r9a — The receipt says what was written, by whom and when; a preview writes nothing
test("an act that can be undone runs on one press, a second press meanwhile does nothing, and its receipt is shown", async () => {
  offer([onThing("undoable", {})]);
  let answer: (told: Told) => void = () => {};
  here.answers.set("undoable", () => new Promise((resolve) => (answer = resolve)));
  const tab = await opened("/app/thing/one");
  await tab.until(q(button("undoable")));
  assert.equal(await tab.run(q(`${button("undoable")} .w`)), null);
  await tab.run(press(button("undoable")));
  await tab.until(q(`${button("undoable")}[aria-busy=true]`));
  await tab.run(press(button("undoable")));
  const reads = here.asked.filter(({ op }) => op === "read_thing").length;
  answer(receipt(MADE));
  await tab.until(q(`${button("undoable")}[data-done]`));
  assert.deepEqual(
    sent("undoable").map(({ args }) => args),
    [{ id: "one" }],
  );
  assert.ok(await tab.run(shows("ana")));
  assert.ok(await tab.run(shows("December 23, 2026")));
  assert.ok(await tab.run(shows("10:05")));
  await tab.until(`!${q(button("undoable"))}.hasAttribute("data-done")`);
  assert.equal(here.asked.filter(({ op }) => op === "read_thing").length, reads + 1);
  await done(tab);
});

test("a reasoned act asks for the reason in place, empty, and is not sent without one", async () => {
  offer([onThing("create_project", { rung: "reasoned" })]);
  here.answers.set("create_project", () => receipt(MADE));
  const tab = await opened("/app/thing/one");
  await tab.until(q(button("create_project")));
  assert.equal(await tab.run(`${q(`${button("create_project")} .w`)}.innerText.trim()`), word("weight.reasoned.name"));
  await tab.run(press(button("create_project")));
  await tab.until(q(".cs-reason textarea"));
  assert.equal(await tab.run(`${q(".cs-reason textarea")}.value`), "");
  assert.ok(await tab.run(`document.activeElement === ${q(".cs-reason textarea")}`));
  assert.equal(await tab.run(q("[role=dialog]")), null);
  await tab.run(press(confirms("create_project")));
  await tab.until(shows(word("screen.shell.reason-needed")));
  assert.equal(sent("create_project").length, 0);
  await tab.run(type(".cs-reason textarea", "Because the minutes say so"));
  await tab.run(press(confirms("create_project")));
  await tab.until(`!${q(".cs-reason textarea")}`);
  assert.deepEqual(sent("create_project")[0]?.args, { id: "one", reason: "Because the minutes say so" });
  await done(tab);
});

test("an act that ends something opens the dialog that says so, leaves on Escape, and is not ready again once done", async () => {
  offer([onThing("sign_out_everywhere", { rung: "terminal" })]);
  here.answers.set("sign_out_everywhere", () => receipt(MADE));
  const tab = await opened("/app/thing/one");
  const at = button("sign_out_everywhere");
  await tab.until(q(at));
  await tab.run(press(at));
  await tab.until(q("[role=dialog]"));
  assert.ok(await tab.run(shows(word("act.sign_out_everywhere.does"), "[role=dialog]")));
  assert.ok(await tab.run(shows(word("weight.terminal.means"), "[role=dialog]")));
  await tab.run(`${q("[role=dialog]")}.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }))`);
  await tab.until(`!${q("[role=dialog]")}`);
  assert.equal(sent("sign_out_everywhere").length, 0);
  await tab.run(press(at));
  await tab.until(q("[role=dialog]"));
  await tab.run(press(confirms("sign_out_everywhere")));
  await tab.until(`${q(at)}?.disabled`);
  assert.equal(sent("sign_out_everywhere").length, 1);
  await done(tab);
});

// canon:1952m5 — An act whose effect cannot be taken back outside the record opens the full dialog, whatever its rung
// canon:jzwjqt — An act that can never be undone shows the Irreversible weight, and opens the full dialog where it is not a publication
test("an act felt outside, or never undone, opens the dialog whatever its rung, and shows its weight honestly", async () => {
  offer([
    onThing("capture_address", { rung: null, ground: "observation", effectOutside: true }),
    onThing("undoable", { rung: "reversible", neverUndone: true }),
  ]);
  const tab = await opened("/app/thing/one");
  await tab.until(q(button("capture_address")));
  assert.equal(await tab.run(q(`${button("capture_address")} .w`)), null);
  assert.equal(await tab.run(`${q(`${button("undoable")} .w`)}.innerText.trim()`), word("weight.irreversible.name"));
  await tab.run(press(button("undoable")));
  await tab.until(shows(word("weight.irreversible.means"), "[role=dialog]"));
  await tab.run(press(button("undoable")));
  await tab.until(`!${q("[role=dialog]")}`);
  await tab.run(press(button("capture_address")));
  await tab.until(shows(word("mark.outward.means"), "[role=dialog]"));
  await done(tab);
});

// canon:26aehp — The system publishes what each act needs; where a refusal turns on unseen state, the act has a dry run
test("an act with a dry run says what it would refuse before it is sent", async () => {
  offer([onThing("create_project", { rung: "reasoned" }, { dryRun: true })]);
  here.answers.set("create_project", ({ dryRun }) =>
    dryRun === true ? yes([{ code: "reason_missing" }, { code: "handle_taken" }]) : receipt(MADE),
  );
  const tab = await opened("/app/thing/one");
  await tab.until(q(button("create_project")));
  await tab.run(press(button("create_project")));
  await tab.until(shows(word("refusal.handle_taken.says"), ".cs-reason"));
  assert.equal(sent("create_project").length, 0);
  assert.equal(await tab.run("document.querySelectorAll('.cs-reason .cs-gap').length"), 1);
  await done(tab);
});

// canon:bva8mf — A refusal is shown in the system's own words, naming the offending items, and nothing is written
// canon:bectt8 — A refusal reads as the standard sentence for its condition, then the act's own recommendation of what to do next or instead
test("a refused act says so beside it, with what to do next and that nothing was changed, and is ready again", async () => {
  offer([onThing("undoable", {})]);
  here.answers.set("undoable", () => no("handle_taken"));
  const tab = await opened("/app/thing/one");
  await tab.until(q(button("undoable")));
  await tab.run(press(button("undoable")));
  await tab.until(q(".mk-slot [data-gap=refused]"));
  for (const key of ["refusal.handle_taken.says", "refusal.handle_taken.next", "refusal.nothing-written"])
    assert.ok(await tab.run(shows(word(key), ".mk-slot")), key);
  assert.equal(await tab.run(`${q(button("undoable"))}.hasAttribute("aria-busy")`), false);
  here.answers.set("undoable", () => "nothing");
  await tab.run(press(button("undoable")));
  await tab.until(shows(word("screen.shell.act-unanswered"), ".mk-slot"));
  assert.equal(await tab.run(shows(word("refusal.nothing-written"), ".mk-slot")), false);
  await done(tab);
});

test("a password is asked where the act takes one, sent once, and forgotten when refused", async () => {
  offer([onThing("issue_reset_link", { rung: null, ground: "who_may_act" })]);
  here.answers.set("issue_reset_link", () => no("password_unconfirmed"));
  const tab = await opened("/app/thing/one");
  await tab.until(q(button("issue_reset_link")));
  await tab.run(press(button("issue_reset_link")));
  await tab.until(q("[role=dialog] input[type=password]"));
  await tab.run(press(confirms("issue_reset_link")));
  await tab.until(shows(word("screen.shell.password-needed"), "[role=dialog]"));
  await tab.run(type("[role=dialog] input[type=password]", "a long password"));
  await tab.run(press(confirms("issue_reset_link")));
  await tab.until(shows(word("refusal.password_unconfirmed.says"), "[role=dialog]"));
  assert.deepEqual(
    sent("issue_reset_link").map(({ args }) => args),
    [{ id: "one", password: "a long password" }],
  );
  assert.equal(await tab.run(`${q("[role=dialog] input[type=password]")}.value`), "");
  await done(tab);
});

// canon:g0dss1 — In descriptive own-words fields a labeled draft may be offered, and is the member's only when kept or edited
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
test("a draft counts as nothing until the member keeps it, and nothing is chosen beforehand", async () => {
  offer([onThing("capture_address", {})]);
  here.answers.set("capture_address", () => receipt(MADE));
  const tab = await opened("/app/thing/one");
  await tab.until(q(button("capture_address")));
  assert.equal(await tab.run("document.querySelectorAll('main input:checked').length"), 0);
  assert.ok(await tab.run(q("textarea.cs-draft")));
  await tab.run("document.querySelectorAll('.cs-choice input')[1].click()");
  await tab.run(press(button("capture_address")));
  await tab.until(shows(word("screen.shell.reason-needed"), ".mk-slot"));
  assert.equal(sent("capture_address").length, 0);
  const keep = `[...document.querySelectorAll(".cs-field button")].find((one) => one.innerText === ${JSON.stringify(word("screen.shell.keep-draft"))})`;
  await tab.run(`${keep}.click()`);
  await tab.until(`!${q("textarea.cs-draft")}`);
  await tab.run(press(button("capture_address")));
  await tab.until(q(`${button("capture_address")}[data-done]`));
  assert.deepEqual(sent("capture_address")[0]?.args, { id: "one", words: "Drafted words" });
  await done(tab);
});

test("a file goes with the act as its bytes, after the arguments", async () => {
  here.offered.push(described("put_upload_part", "authored", { rung: null, ground: "observation" }));
  here.answers.set("put_upload_part", () => receipt(MADE));
  const tab = await opened("/app/thing/one");
  await tab.until(q(button("put_upload_part")));
  await tab.run(
    `(() => { const all = new DataTransfer(); all.items.add(new File(["line one\\nline two"], "notes.txt")); const at = ${q("input[type=file]")}; at.files = all.files; at.dispatchEvent(new Event("change", { bubbles: true })); })()`,
  );
  await tab.run(press(button("put_upload_part")));
  await tab.until(q(`${button("put_upload_part")}[data-done]`));
  const [asked] = sent("put_upload_part");
  assert.deepEqual(
    [asked?.args, asked?.bytesAt, asked?.bytes],
    [{ name: "notes.txt" }, ["part", "bytes"], "line one\nline two"],
  );
  await done(tab);
});

test("a draw while the member is typing takes neither their words nor their place", async () => {
  const tab = await opened("/app/thing/one");
  await tab.until(q("main textarea"));
  await tab.run(type("main textarea", "Half a sen"));
  await tab.run(
    `${q("main textarea")}.setSelectionRange(4, 4); dispatchEvent(new Event("resize")); new Promise(requestAnimationFrame)`,
  );
  assert.deepEqual(
    await tab.run(
      `[document.activeElement.value, document.activeElement.selectionStart, document.activeElement.tagName]`,
    ),
    ["Half a sen", 4, "TEXTAREA"],
  );
  await done(tab);
});

test("a reason a screen asks for and drops is a defect, and nothing is sent", async () => {
  here.offered.push(described("create_project", "authored", { rung: "reasoned" }));
  const tab = await opened("/app/dropping");
  await tab.until(q(button("create_project")));
  await tab.run(press(button("create_project")));
  await tab.until(q(".cs-reason textarea"));
  await tab.run(type(".cs-reason textarea", "Mine"));
  await tab.run(press(confirms("create_project")));
  while (tab.threw.length === 0) await new Promise((resolve) => setTimeout(resolve, 20));
  assert.match(tab.threw.join(), /asked for a reason and dropped it/);
  assert.equal(sent("create_project").length, 0);
  await tab.close();
});

test("two screens that stand in each other's way are a defect as the interface starts", async () => {
  const tab = await opened("/app");
  for (const what of ["id", "address", "place", "kind"])
    assert.match(await tab.run<string>(`startWith("${what}")`), new RegExp(`two screens have the ${what}`));
  await done(tab);
});

// ---- tables ----

// canon:05dwjr — A row's name opens a panel beneath it: where it came from, what is undetermined, and every act on that row
// canon:q1egev — The hold strip: how many, until when, and what changed since they were picked
// canon:c9w4tj — A refused item never silently drops out, and nothing in a set half-runs without saying so
test("a table sorts, opens a row beneath its name, filters what is undetermined, and holds the rows picked", async () => {
  offer([
    described("undoable", "authored", {}, { target: null }),
    described("set_aside_documents", "authored", { rung: "reasoned" }, { applies: "item_by_item" }),
  ]);
  here.answers.set("set_aside_documents", () =>
    receipt([
      { item: "r1", outcome: { ok: true, value: true } },
      { item: "r3", outcome: { ok: false, code: "handle_taken" } },
    ]),
  );
  const tab = await opened("/app/rows");
  await tab.until(q("tr.mk-r"));
  const names = "[...document.querySelectorAll('tr.mk-r .mk-rowname')].map((one) => one.innerText)";
  assert.deepEqual(await tab.run(names), ["Beta", "Alpha", "Gamma"]);
  await tab.run("document.querySelectorAll('.mk-sort')[1].click()");
  await tab.until(`JSON.stringify(${names}) === '["Alpha","Beta","Gamma"]'`);
  await tab.run("document.querySelectorAll('.mk-sort')[1].click()");
  await tab.until(`JSON.stringify(${names}) === '["Gamma","Beta","Alpha"]'`);
  await tab.run(press("tr[data-row=r1] .mk-open"));
  await tab.until(shows("Panel of r1", "tr[data-row=r1] + tr.mk-detail"));
  assert.ok(await tab.run(q(`tr[data-row=r1] + tr.mk-detail ${button("undoable")}`)));
  await tab.run(press(".mk-tablebar button"));
  await tab.until(`JSON.stringify(${names}) === '["Beta"]'`);
  await tab.run(press(".mk-tablebar button"));
  await tab.until(`${names}.length === 3`);

  assert.equal(await tab.run(q(".cs-hold")), null);
  await tab.run(press("tr[data-row=r1] .mk-pick"));
  await tab.run(press("tr[data-row=r3] .mk-pick"));
  await tab.until(shows("2 picked", ".cs-hold"));
  await tab.run(press(button("set_aside_documents")));
  await tab.until(q(".cs-hold textarea"));
  await tab.run(type(".cs-hold textarea", "Out of scope"));
  await tab.run(press(confirms("set_aside_documents")));
  await tab.until(shows("Named r3", ".cs-hold"));
  assert.deepEqual(sent("set_aside_documents")[0]?.args, { ids: ["r1", "r3"], reason: "Out of scope" });
  assert.ok(await tab.run(shows(word("refusal.handle_taken.says"), ".cs-hold")));
  assert.equal(await tab.run(shows("Named r1", ".cs-hold")), false);
  await done(tab);
});

// ---- explanations ----

const pointer = async (tab: Tab, selector: string): Promise<void> => {
  const [x, y] = await tab.run<[number, number]>(
    `(() => { const at = ${q(selector)}.getBoundingClientRect(); return [at.left + at.width / 2, at.top + at.height / 2]; })()`,
  );
  await tab.send("Input.dispatchMouseEvent", { type: "mouseMoved", x, y });
};
const TIP = "!document.querySelector('.cs-tip').hidden";

// canon:az6zqv — One explanation is open at a time, after half a second's rest, and it stays while the pointer is on it
// canon:4kcqa8 — A mark's explanation opens beside it on hover, focus or tap, never over what it explains
test("a mark explains itself after a rest, beside it, and closes on Escape; focus opens it at once", async () => {
  const tab = await opened("/app/thing/one");
  await tab.until(q(".cs-gap b"));
  await pointer(tab, ".cs-gap b");
  assert.equal(await tab.run(TIP), false);
  await tab.until(TIP);
  assert.ok(await tab.run(shows(word("mark.gap.undetermined.means"), ".cs-tip")));
  assert.ok(
    await tab.run(
      "(() => { const [a, b] = ['.cs-gap b', '.cs-tip'].map((one) => document.querySelector(one).getBoundingClientRect()); return b.top >= a.bottom || b.bottom <= a.top; })()",
    ),
  );
  await tab.send("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape" });
  await tab.until(`!(${TIP})`);
  // The next thing the keyboard reaches is the name within the reason, which keeps a card of its own.
  await tab.run(`${q(".cs-gap b")}.focus()`);
  await tab.send("Input.dispatchKeyEvent", { type: "keyDown", key: "Tab", code: "Tab", windowsVirtualKeyCode: 9 });
  await tab.until(shows("Card", ".cs-tip"));
  await done(tab);
});

// canon:7nyfjr — A heading that names a thing explains that thing first; one element carries one explanation
test("nothing that explains itself stands inside something else that does", async () => {
  offer([onThing("undoable", {}), onThing("create_project", { rung: "reasoned" })]);
  const tab = await opened("/app/thing/one");
  await tab.until(q(button("undoable")));
  assert.equal(
    await tab.run(
      'document.querySelectorAll(\'[tabindex="0"] [tabindex="0"], a [tabindex="0"], button [tabindex="0"]\').length',
    ),
    0,
  );
  await done(tab);
});

// canon:75ds8y — On a longer pause, guidance waits a second and a half instead of hiding
test("on a longer pause guidance waits longer and marks do not, and the choice is kept", async () => {
  const tab = await opened("/app/thing/one");
  await tab.until(q(".cs-gap b"));
  await tab.run(press(".mk-lvlbtn"));
  await tab.until(shows(word("screen.shell.pace-longer"), ".cs-mast"));
  await pointer(tab, ".cs-gap b");
  await tab.until(TIP);
  await tab.run("window.from = performance.now()");
  await pointer(tab, ".cs-rail a");
  await tab.until(shows(word("screen.shell.place-home-holds"), ".cs-tip"));
  assert.ok((await tab.run<number>("performance.now() - window.from")) >= 1_400);
  await tab.go(`${here.address}/app`);
  await tab.until(shows(word("screen.shell.pace-longer"), ".cs-mast"));
  await done(tab);
});

// canon:0ggwx5 — An explanation that frames a screen folds to one line
test("what frames a screen stands open the first time and is closed the next", async () => {
  const tab = await opened("/app");
  await tab.until(`${q("main details")}?.open`);
  await tab.go(`${here.address}/app`);
  await tab.until(q("main details"));
  assert.equal(await tab.run(`${q("main details")}.open`), false);
  await done(tab);
});

// ---- who is here ----

// canon:p6kewz — You are who you signed in as: no screen asks who you are, and no one acts as anyone else
test("with nobody signed in an address leads to the first page, and back once somebody is", async () => {
  signedIn = false;
  const tab = await opened("/app/thing/one");
  assert.equal(await tab.run("location.pathname"), "/");
  assert.equal(await tab.run(q(".cs-rail")), null);
  await tab.run(type("#field-handle", "ana"));
  await tab.run(type("#field-password", "a long password"));
  await tab.run(press(button("sign_in")));
  await tab.until("location.pathname === '/app/thing/one'");
  await tab.until("document.querySelector('main').dataset.screen === 'thing'");
  assert.deepEqual(sent("sign_in")[0]?.args, { handle: "ana", password: "a long password" });
  assert.equal(
    await tab.run("JSON.stringify([{ ...localStorage }, { ...sessionStorage }]).includes('password')"),
    false,
  );
  await done(tab);
});

test("a session that ends leaves nothing of the member's in the page", async () => {
  const tab = await opened("/app/thing/one");
  await tab.until(shows("onerror"));
  signedIn = false;
  here.answers.set("read_thing", () => no("credential_expired"));
  await tab.run("interfaceHere.go('/app/thing/two')");
  await tab.until("location.pathname === '/'");
  await tab.until("document.querySelector('main').dataset.screen === 'front'");
  assert.equal(await tab.run("document.body.innerText.includes('onerror')"), false);
  await done(tab);
});

const LOOK = "document.dispatchEvent(new Event('visibilitychange'))";
const later = (minutes: number): string => `window.ahead += ${minutes * 60_000}; ${LOOK}`;

// canon:cagrsg — Your team's page
test("on a member's own device the page is locked after 30 minutes away and the session ended; the password brings it back as it was", async () => {
  const tab = await opened("/app/thing/one", "localStorage.setItem('civicsmith:kind', '\"own\"')");
  await tab.until(q("main textarea"));
  await tab.run(type("main textarea", "Half a sentence"));
  await tab.run(later(29));
  assert.equal(await tab.run(q(".mk-scrim")), null);
  await tab.run(later(2));
  await tab.until(q(".mk-scrim"));
  assert.equal(
    await tab.run("document.body.innerHTML.includes('Half a sentence') || document.body.innerText.includes('onerror')"),
    false,
  );
  await tab.until("true");
  assert.equal(sent(NAMES.out).length, 1);
  here.answers.set(NAMES.in, () => no("sign_in_refused"));
  await tab.run(type("#locked-password", "wrong"));
  await tab.run(press(".mk-scrim button[type=submit]"));
  await tab.until(shows(word("refusal.sign_in_refused.says"), ".mk-scrim"));
  here.answers.set(NAMES.in, () => {
    signedIn = true;
    return receipt({ member: "ana" });
  });
  await tab.run(type("#locked-password", "right"));
  await tab.run(press(".mk-scrim button[type=submit]"));
  await tab.until(q("main textarea"));
  assert.equal(await tab.run(`${q("main textarea")}.value`), "Half a sentence");
  assert.deepEqual(sent(NAMES.in).at(-1)?.args, { handle: "ana", password: "right" });
  await tab.run(later(31));
  await tab.until(q(".mk-scrim"));
  await tab.run(later(12 * 60));
  await tab.until("document.querySelector('main')?.dataset.screen === 'front'");
  await done(tab);
});

test("on a shared device the session ends after 15 minutes away, and a page opened again after that finds nobody", async () => {
  const tab = await opened("/app/thing/one");
  await tab.run(later(16));
  await tab.until("document.querySelector('main')?.dataset.screen === 'front'");
  assert.equal(sent(NAMES.out).length, 1);
  await done(tab);

  signedIn = true;
  here.asked.length = 0;
  const again = await opened("/app/thing/one");
  await again.until(shows("onerror"));
  await again.run("sessionStorage.setItem('ahead', String(20 * 60000))");
  await again.go(`${here.address}/app/thing/one`);
  await again.until("document.querySelector('main')?.dataset.screen === 'front'");
  assert.equal(sent(NAMES.out).length, 1);
  await done(again);
});

test("what another tab says of the session holds here: locked with it, and brought back only for the same member", async () => {
  const told = (said: string): string =>
    `dispatchEvent(new StorageEvent("storage", { key: "civicsmith:said", newValue: JSON.stringify({ said: "${said}" }) }))`;
  const tab = await opened("/app/thing/one");
  await tab.until(shows("onerror"));
  await tab.run(told("away"));
  await tab.until(q(".mk-scrim"));
  assert.equal(sent(NAMES.out).length, 0);
  await tab.run(told("back"));
  await tab.until(shows("onerror"));
  await tab.run(told("away"));
  await tab.until(q(".mk-scrim"));
  here.answers.set(NAMES.own, () => yes({ ...ANA, member: "ben" }));
  here.answers.set("read_thing", () => yes({ title: "Ben's", says: "seen by ben" }));
  await tab.run(told("back"));
  await tab.until(q("main"));
  assert.equal(await tab.run("document.body.innerText.includes('onerror')"), false);
  await done(tab);
});

// canon:y353p0 — Alive means live: what changes shows promptly, unless the update would disrupt the member
test("what a screen keeps fresh is read again by itself, but not while the member is typing", async () => {
  let title = "First";
  here.answers.set("read_thing", () => yes({ title, says: "said" }));
  const tab = await opened("/app/thing/one", "sessionStorage.setItem('hurried', '1')");
  await tab.until(shows("First"));
  title = "Second";
  await tab.until(shows("Second"));
  const begun =
    "(() => { const usual = window.fetch; window.begun = 0; window.fetch = (...all) => { window.begun += 1; return usual(...all); }; })()";
  await tab.run(`${type("main textarea", "Half")}; ${begun}; new Promise((resolve) => setTimeout(resolve, 400))`);
  assert.equal(await tab.run("window.begun"), 0);
  await done(tab);
});

// ---- on a phone ----

// canon:svzte0 — On a phone, the rail becomes five tabs and the dock a sheet
// canon:3hdj5a — On a phone a member reads everything and does everyday acts; signing, publishing and sending are done on a larger screen
test("on a phone the rail is tabs, everyday acts work, and signing says where to finish", async () => {
  offer([onThing("undoable", {}), onThing("release_documents", { rung: "attested" })]);
  const tab = await browser.tab();
  await tab.send("Emulation.setDeviceMetricsOverride", { width: 390, height: 800, deviceScaleFactor: 2, mobile: true });
  await tab.go(`${here.address}/app/thing/one`);
  await tab.until(q(button("undoable")));
  assert.equal(await tab.run(`getComputedStyle(${q(".cs-rail")}).display`), "none");
  assert.equal(await tab.run(`getComputedStyle(${q(".cs-tabs")}).display`), "grid");
  assert.equal(await tab.run(q(button("release_documents"))), null);
  assert.ok(await tab.run(shows(word("screen.shell.larger-screen"))));
  assert.ok((await tab.run<number>("document.documentElement.scrollWidth")) <= 390);
  await tab.run("interfaceHere.go('/app/rows')");
  await tab.until(q("tr.mk-r"));
  assert.ok((await tab.run<string>(`${q("tr.mk-r td[data-label]")}.dataset.label`)).length > 0);
  await done(tab);
});

// ---- a wizard's guide ----

// canon:00kyqw — The wizard's guide rings the real control, and a labeled draft has a dashed edge
test("a guide is told which screen is drawn and which act was pressed, and rings the real button", async () => {
  offer([onThing("undoable", {})]);
  here.answers.set("undoable", () => receipt(MADE));
  const tab = await opened("/app/thing/one");
  await tab.until(q(button("undoable")));
  await tab.run("guideDesk.show(true); guideDesk.ring('undoable')");
  await tab.until(shows("Panel guide", ".cs-dock"));
  await tab.until(q(`${button("undoable")}.cs-target`));
  assert.equal(await tab.run(`document.activeElement === ${q(button("undoable"))}`), false);
  await tab.run("guideDesk.ring('undoable', true)");
  assert.ok(await tab.run(`document.activeElement === ${q(button("undoable"))}`));
  await tab.run(press(button("undoable")));
  await tab.until(q(`${button("undoable")}[data-done]:not(.cs-target)`));
  await tab.run("interfaceHere.go('/app')");
  await tab.until("window.toldGuide.length === 2");
  assert.deepEqual(await tab.run("window.toldGuide"), ["undoable true", "home"]);
  await done(tab);
});

// ---- the member's own choices ----

// canon:va8h7j — Member screens follow the device's light or dark setting, with a choice in settings; the public case follows the reader's
test("light or dark is the device's until the member chooses, and the choice is kept", async () => {
  const tab = await opened("/app");
  assert.equal(await tab.run("document.documentElement.dataset.theme ?? null"), null);
  await tab.run(press(".mk-avatar"));
  await tab.until(q(".mk-menu"));
  await tab.run(
    `[...document.querySelectorAll(".mk-menu [role=radio]")].find((one) => one.innerText === ${JSON.stringify(word("screen.shell.theme-dark"))}).click()`,
  );
  assert.equal(await tab.run("document.documentElement.dataset.theme"), "dark");
  await tab.go(`${here.address}/app`);
  assert.equal(await tab.run("document.documentElement.dataset.theme"), "dark");
  await done(tab);
});

// canon:xydv97 — Each member chooses their language; a missing translation falls back to English word by word, never blank
test("a language's words are said where it has them, and English where it has not", async () => {
  const tab = await opened("/app", "localStorage.setItem('civicsmith:language', '\"xx\"')");
  await tab.until(shows("Cola", ".cs-rail"));
  assert.ok(await tab.run(shows(word("screen.shell.place-find"), ".cs-rail")));
  assert.equal(await tab.run("document.documentElement.lang"), "xx");
  await done(tab);
});
