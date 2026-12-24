// Acts, fields, tables, explanations and frames as things change around them: what a member has begun, been told or
// reached for stays theirs.
import assert from "node:assert/strict";
import test from "node:test";
import type { Tab } from "./chromium.ts";
import {
  browser,
  button,
  confirms,
  done,
  here,
  key,
  MADE,
  middle,
  offer,
  onThing,
  opened,
  pause,
  phone,
  press,
  q,
  receipt,
  sent,
  shows,
  TIP,
  type,
  word,
} from "./desk.ts";
import { described, no, type Told, yes } from "./program.ts";

const focusedAct = "document.activeElement.dataset.act";
const escape = (within: string): string =>
  `${q(within)}.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }))`;
const free = (name: string, weight: object = {}, more: object = {}): object =>
  described(name, "authored", weight, more);
const PRESSING = (): void => {
  here.answers.set("numbers", () => yes([1, 2, 3]));
  here.offered.push(
    free("create_project", { rung: "reasoned" }),
    free("sign_out_everywhere", { rung: "terminal" }),
    free("set_aside_documents", { rung: "reasoned" }),
    free("undoable"),
    free("finish_upload", { rung: null, ground: "observation" }),
    free("begin_upload", { rung: null, ground: "observation" }),
    free("put_upload_part", { rung: null, ground: "observation" }),
  );
};
/** Answers one question when it is told to. */
function held(): { readonly answer: (told: Told) => void; readonly asked: Promise<Told> } {
  let answer: (told: Told) => void = () => {};
  const asked = new Promise<Told>((resolve) => (answer = resolve));
  return { answer: (told) => answer(told), asked };
}

// ---- acts ----

// canon:ne7r9a — The receipt says what was written, by whom and when; a preview writes nothing
test("the receipt of an act that can't be taken again is seen, its button done with", async () => {
  const ending = onThing("sign_out_everywhere", { rung: "terminal" });
  let refusals: readonly object[] | null = [];
  here.offered.push(ending, onThing("undoable", {}));
  here.needs = () =>
    yes([
      ...(refusals === null ? [] : [{ op: ending, refusals }]),
      { op: onThing("undoable", {}), refusals: refusals?.length === 0 ? [] : [{ code: "handle_taken" }] },
    ]);
  const does = (): Told => {
    refusals = [{ code: "handle_taken" }];
    return receipt(MADE);
  };
  here.answers.set("sign_out_everywhere", does);
  const tab = await opened("/app/thing/one");
  const at = button("sign_out_everywhere");
  await tab.until(q(at));
  await tab.run(press(at));
  await tab.until(q("[role=dialog]"));
  await tab.run(press(confirms("sign_out_everywhere")));
  await tab.until(shows("December 23, 2026"));
  await tab.until(shows(word("refusal.handle_taken.says")));
  assert.equal(await tab.run(`${q(at)}.disabled`), true);
  assert.ok(await tab.run(shows("December 23, 2026")));
  await done(tab);

  // One that can be undone says for a moment that it is done, and its receipt stays beside the refusal after that; so
  // does that of one the object no longer lists.
  for (const after of [[{ code: "handle_taken" }], null]) {
    refusals = [];
    here.answers.set("undoable", () => {
      refusals = after;
      if (after === null) here.needs = () => yes([]);
      return receipt(MADE);
    });
    const other = await opened("/app/thing/one");
    await other.until(q(button("undoable")));
    await other.run(press(button("undoable")));
    await other.until(`!${q(button("undoable"))}`);
    assert.ok(await other.run(shows("December 23, 2026")));
    assert.equal(await other.run(shows(word("refusal.handle_taken.says"))), after !== null);
    await done(other);
  }
});

// canon:y353p0 — Alive means live: what changes shows promptly, unless the update would disrupt the member
test("while what the acts need is asked again they stay where they are, with the focus and what is open", async () => {
  offer([onThing("undoable", {}), onThing("create_project", { rung: "reasoned" })]);
  here.answers.set("undoable", () => receipt(MADE));
  const tab = await opened("/app/thing/one");
  await tab.until(q(button("undoable")));
  await tab.run(press(button("create_project")));
  await tab.until(q(".cs-reason textarea"));
  await tab.run(type(".cs-reason textarea", "Because"));
  const usual = here.needs;
  const waits = held();
  here.needs = () => waits.asked;
  await tab.run(`window.before = ${q(button("undoable"))}; before.focus(); before.click()`);
  await tab.until(q(`${button("undoable")}[data-done]`));
  await tab.until(`!${q(button("undoable"))}.hasAttribute("data-done")`);
  assert.equal(await tab.run(`before === ${q(button("undoable"))} && document.activeElement === before`), true);
  assert.equal(await tab.run(`${q(".cs-reason textarea")}.value`), "Because");
  waits.answer(await usual({ kind: "thing", id: "one" }));
  await done(tab);
});

// canon:3y9hax — Every button answers a press in four states: pressed, working, answered, refused
test("an act left while it is under way goes on working, can't be sent twice, and tells what came of it", async () => {
  offer([onThing("sign_out_everywhere", { rung: "terminal" })]);
  const waits = held();
  here.answers.set("sign_out_everywhere", () => waits.asked);
  const tab = await opened("/app/thing/one");
  const at = button("sign_out_everywhere");
  await tab.until(q(at));
  await tab.run(press(at));
  await tab.until(q("[role=dialog]"));
  await tab.run(press(confirms("sign_out_everywhere")));
  await tab.until(q(`${at}[aria-busy=true]`));
  await tab.run(escape("[role=dialog]"));
  await tab.until(`!${q("[role=dialog]")}`);
  assert.equal(await tab.run(`${q(at)}.getAttribute("aria-busy")`), "true");
  await tab.run(press(at));
  assert.equal(await tab.run(q("[role=dialog]")), null);
  waits.answer(no("handle_taken"));
  await tab.until(shows(word("refusal.handle_taken.says"), ".mk-slot"));
  assert.equal(sent("sign_out_everywhere").length, 1);
  await done(tab);
});

// canon:05dwjr — A row's name opens a panel beneath it: where it came from, what is undetermined, and every act on that row
test("one act in each of two rows is two acts, and two that nothing tells apart are a defect", async () => {
  PRESSING();
  here.answers.set("set_aside_documents", () => receipt(MADE));
  const tab = await opened("/app/pressing");
  const all = `document.querySelectorAll('${button("set_aside_documents")}')`;
  await tab.until(`${all}.length === 2`);
  await tab.run(`${all}[0].click()`);
  await tab.until("document.querySelectorAll('.cs-reason textarea').length === 1");
  await tab.run(type(".cs-reason textarea", "For the first"));
  await tab.run(`${all}[1].click()`);
  await tab.until("document.querySelectorAll('.cs-reason textarea').length === 2");
  assert.deepEqual(await tab.run("[...document.querySelectorAll('.cs-reason textarea')].map((one) => one.value)"), [
    "For the first",
    "",
  ]);
  assert.equal(
    await tab.run("new Set([...document.querySelectorAll('[id]')].map((one) => one.id)).size"),
    await tab.run("document.querySelectorAll('[id]').length"),
  );
  await tab.run(press(confirms("set_aside_documents")));
  await tab.until("document.querySelectorAll('.cs-reason textarea').length === 1");
  assert.deepEqual(sent("set_aside_documents")[0]?.args, { row: "a", reason: "For the first" });
  await done(tab);

  const throwing = await opened("/app");
  assert.match(await thrown(throwing, "/app/alike"), /two acts of undoable stand alike/);
  await throwing.close();
});
const thrown = (tab: Tab, address: string): Promise<string> =>
  tab.run(
    `(() => { try { interfaceHere.go(${JSON.stringify(address)}); return ""; } catch (error) { return error.message; } })()`,
  );

// canon:skfwwy — A wizard never says or submits anything for a member; the member alone presses an act's button
test("an op that writes is never asked by a screen as it is drawn", async () => {
  here.offered.push(free("create_project", { rung: "reasoned" }));
  const tab = await opened("/app");
  assert.match(await thrown(tab, "/app/writing"), /create_project writes to the record/);
  await pause(100);
  assert.equal(here.asked.filter(({ op }) => op === "create_project").length, 0);
  await tab.close();
});

// canon:26aehp — The system publishes what each act needs; where a refusal turns on unseen state, the act has a dry run
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("a dry run says that it is asked, that it could not be, and what is missing first; and is asked again as more is given", async () => {
  PRESSING();
  here.offered = here.offered.map((one) =>
    (one as { name: string }).name === "create_project" ? { ...one, dryRun: true } : one,
  );
  const first = held();
  here.answers.set("create_project", ({ dryRun }) => (dryRun === true ? first.asked : receipt(MADE)));
  const tab = await opened("/app/pressing", "sessionStorage.setItem('hurried', '1')");
  await tab.until(q(button("create_project")));
  await tab.run(press(button("create_project")));
  await tab.until(shows(word("screen.shell.pick"), ".cs-reason"));
  assert.equal(here.asked.filter(({ dryRun }) => dryRun).length, 0);
  await tab.run(type("#field-words", "Some words"));
  await tab.until(shows(word("screen.shell.foreseeing"), ".cs-reason"));
  first.answer(no("failed"));
  await tab.until(shows(word("screen.shell.unforeseen"), ".cs-reason"));
  assert.ok(await tab.run(shows(word("screen.shell.failed"), ".cs-reason")));
  here.answers.set("create_project", ({ args }) =>
    yes(args?.words === "Other words" ? [] : [{ code: "handle_taken" }]),
  );
  await tab.until(shows(word("refusal.handle_taken.says"), ".cs-reason"));
  await tab.run(type("#field-words", "Other words"));
  await tab.until(`!(${shows(word("refusal.handle_taken.says"), ".cs-reason")})`);
  await tab.until(`!(${shows(word("screen.shell.foreseeing"), ".cs-reason")})`);
  assert.equal(await tab.run(shows(word("screen.shell.unforeseen"), ".cs-reason")), false);
  await done(tab);
});

test("where what the acts on a thing need can't be read, that is said once, and it is asked again", async () => {
  offer([onThing("undoable", {}), onThing("create_project", { rung: "reasoned" })]);
  const usual = here.needs;
  here.needs = () => no("failed");
  const tab = await opened("/app/thing/one", "sessionStorage.setItem('hurried', '1')");
  await tab.until(shows(word("screen.shell.acts-unread")));
  assert.equal(await tab.run("document.querySelectorAll('main .cs-state[data-state=failed]').length"), 1);
  here.needs = usual;
  await tab.until(q(button("undoable")));
  assert.equal(await tab.run(shows(word("screen.shell.acts-unread"))), false);
  await done(tab);

  here.needs = () => no("not_a_contributor");
  const absent = await opened("/app/thing/one");
  await absent.until(shows("onerror"));
  assert.equal(await absent.run("document.querySelectorAll('main .cs-state').length"), 0);
  await done(absent);
});

// canon:4vtfh4 — A capability not held is absent from the interface and refused by the operation
test("an act refused because it is somebody else's is absent, whichever package says so", async () => {
  for (const code of ["not_joined_participant", "not_a_contributor", "not_yours", "not_its_author", "not_the_author"]) {
    here.offered.length = 1;
    offer([onThing("undoable", {}), onThing("create_project", { rung: "reasoned" })], { create_project: [{ code }] });
    const tab = await opened("/app/thing/one");
    await tab.until(q(button("undoable")));
    assert.equal(await tab.run("document.querySelectorAll('main [data-gap=refused]').length"), 0, code);
    await done(tab);
  }
});

// canon:57kkxv — An upload is one capture under the digest of the whole file
test("one press sends an act's steps and then the act, stops where a step is refused, and takes no act for a step", async () => {
  PRESSING();
  here.answers.set("begin_upload", () => receipt({ upload: "u1" }));
  here.answers.set("put_upload_part", ({ args }) => (args?.index === 1 ? no("handle_taken") : receipt(MADE)));
  here.answers.set("finish_upload", () => receipt(MADE));
  const tab = await opened("/app/pressing");
  await tab.until(q(button("finish_upload")));
  await tab.run(press(button("finish_upload")));
  await tab.until(shows(word("refusal.handle_taken.says")));
  assert.equal(await tab.run(shows(word("refusal.nothing-written"))), false);
  assert.equal(sent("finish_upload").length, 0);
  here.answers.set("put_upload_part", () => receipt(MADE));
  here.asked.length = 0;
  await tab.run(press(button("finish_upload")));
  await tab.until(shows("December 23, 2026"));
  assert.deepEqual(
    here.asked.filter(({ op }) => op?.includes("upload")).map(({ op, args, bytes }) => [op, args, bytes]),
    [
      ["begin_upload", {}, undefined],
      ["put_upload_part", { upload: "u1", index: 0 }, "part 0"],
      ["put_upload_part", { upload: "u1", index: 1 }, "part 1"],
      ["finish_upload", { upload: "u1" }, undefined],
    ],
  );
  await tab.run("interfaceHere.go('/app/heavy')");
  await tab.until("document.querySelector('main').dataset.screen === 'heavy'");
  await tab.run(press(button("finish_upload")));
  while (tab.threw.length === 0) await pause(20);
  assert.match(tab.threw.join(), /create_project is an act of its own/);
  assert.equal(sent("create_project").length, 0);
  assert.equal(await tab.run(`${q(button("finish_upload"))}.hasAttribute("aria-busy")`), false);
  await tab.close();
});

// canon:n7xh77 — Every member screen, and the published case as page, print and file, meets WCAG 2.2 at level AA
test("the focus goes into what opens, each time, and back to what opened it when that closes", async () => {
  PRESSING();
  here.answers.set("sign_out_everywhere", () => receipt(MADE));
  const tab = await opened("/app/pressing");
  await tab.until(q(button("sign_out_everywhere")));
  await tab.run(press(button("sign_out_everywhere")));
  await tab.until("document.activeElement.getAttribute('role') === 'dialog'");
  await tab.run(`${q(button("create_project"))}.focus()`);
  await tab.run(press(button("create_project")));
  await tab.until("document.activeElement.tagName === 'TEXTAREA'");
  await tab.run(escape(".cs-reason textarea"));
  await tab.until(`${focusedAct} === 'create_project'`);
  const second = `document.querySelectorAll('${button("set_aside_documents")}')[1]`;
  await tab.run(`${second}.focus(); ${second}.click()`);
  await tab.until("document.activeElement.tagName === 'TEXTAREA'");
  await tab.run(`${q(confirms("sign_out_everywhere"))}.focus(); document.activeElement.click()`);
  await tab.until("document.activeElement.dataset.state === 'done'");
  await tab.run(`${q(".mk-avatar")}.focus(); document.activeElement.click()`);
  await tab.until(q(".mk-menu"));
  await tab.run(`${q(".mk-menu a")}.focus()`);
  await key(tab, "Escape");
  await tab.until("document.activeElement.classList.contains('mk-avatar')");
  await done(tab);
});

// ---- what is asked and given ----

test("what a screen makes of an answer turns on its memory, and a choice that is no act takes effect at once", async () => {
  PRESSING();
  const tab = await opened("/app/pressing");
  await tab.until(shows("Numbers 1,2,3"));
  await tab.run("document.querySelectorAll('.cs-choice input')[1].click()");
  await tab.until(shows("Numbers 3"));
  assert.equal(await tab.run("document.querySelectorAll('.cs-choice input')[1].checked"), true);
  assert.equal(here.asked.filter(({ op }) => op === "numbers").length, 1);
  await done(tab);
});

// canon:g0dss1 — In descriptive own-words fields a labeled draft may be offered, and is the member's only when kept or edited
// canon:00kyqw — The wizard's guide rings the real control, and a labeled draft has a dashed edge
test("a draft that comes after the member began to write leaves their words theirs; else the field says whose it is", async () => {
  PRESSING();
  here.answers.set("create_project", () => receipt(MADE));
  const begins = async (): Promise<Tab> => {
    const tab = await opened("/app/pressing");
    await tab.until(q("#field-words"));
    return tab;
  };
  const drafted = "document.querySelectorAll('.cs-choice input')[1].click()";
  const described = (id: string): string =>
    `(${q(id)}.getAttribute("aria-describedby") ?? "").split(" ").map((one) => document.getElementById(one)?.innerText).join(" | ")`;
  const mine = await begins();
  await mine.run(type("#field-words", "My own words"));
  await mine.run(drafted);
  await mine.until(shows("Numbers 3"));
  assert.equal(await mine.run(q(".cs-draft")), null);
  await mine.run(press(button("create_project")));
  await mine.until(q(".cs-reason textarea"));
  await mine.run(type(".cs-reason textarea", "Because"));
  await mine.run(press(confirms("create_project")));
  await mine.until(shows("December 23, 2026"));
  assert.deepEqual(sent("create_project")[0]?.args, { words: "My own words", reason: "Because" });
  await done(mine);

  const theirs = await begins();
  await theirs.run(drafted);
  await theirs.until(q(".cs-draft"));
  assert.equal(await theirs.run(`${q("#field-words")}.value`), "Drafted words");
  assert.equal(
    await theirs.run(described("#field-words")),
    `${word("screen.shell.reason-help")} | Drafted by the assistant`,
  );
  assert.equal(await theirs.run(described("fieldset")), word("screen.shell.sorts"));
  await theirs.run(`${q("#field-words ~ button")}.focus(); document.activeElement.click()`);
  await theirs.until("document.activeElement.id === 'field-words'");
  // Withdrawn before it is kept, a draft leaves nothing behind that would pass for the member's.
  await done(theirs);
  const gone = await begins();
  await gone.run(drafted);
  await gone.until(q(".cs-draft"));
  await gone.run("document.querySelectorAll('.cs-choice input')[0].click()");
  await gone.until(`!${q(".cs-draft")}`);
  assert.equal(await gone.run(`${q("#field-words")}.value`), "");
  await done(gone);
});

// ---- tables ----

// canon:05dwjr — A row's name opens a panel beneath it: where it came from, what is undetermined, and every act on that row
// canon:7nyfjr — A heading that names a thing explains that thing first; one element carries one explanation
test("a row named by a thing opens its panel, where the thing's link is; an undetermined cell opens it at that item", async () => {
  const tab = await opened("/app/grid");
  await tab.until(q("tr.mk-r"));
  assert.equal(await tab.run("document.querySelectorAll('button a, a button, button button').length"), 0);
  await tab.run(`${q("tr[data-row=r2] .mk-open")}.focus()`);
  await key(tab, "Shift");
  await tab.run("document.activeElement.blur()");
  await tab.run(`${q("tr[data-row=r2] .mk-open")}.focus()`);
  await tab.until(shows("Card of Alpha", ".cs-tip"));
  assert.ok(await tab.run(shows(word("screen.shell.opens-row"), ".cs-tip")));
  await tab.run(press("tr[data-row=r2] .mk-open"));
  await tab.until(shows("Panel of r2", "tr.mk-detail"));
  assert.equal(await tab.run(`${q("tr.mk-detail a.cs-ref")}.pathname`), "/app/thing/r2");
  assert.equal(await tab.run("location.pathname"), "/app/grid");
  await tab.run(press("tr[data-row=r1] .mk-gapbtn"));
  await tab.until("document.activeElement.classList.contains('mk-gapblock')");
  assert.match(await tab.run("document.activeElement.innerText"), /no letter was found/);
  assert.equal(await tab.run("document.querySelectorAll('.mk-gapbtn').length"), 1);
  await done(tab);
});

test("the filter for what is undetermined can be turned off when nothing is any more", async () => {
  let unsure = true;
  here.answers.set("rows", () =>
    yes([
      { id: "r1", name: "Beta", amount: 1, unsure },
      { id: "r2", name: "Alpha", amount: 2, unsure: false },
    ]),
  );
  offer([free("undoable", {}, { target: null })]);
  here.answers.set("undoable", () => {
    unsure = false;
    return receipt(MADE);
  });
  const tab = await opened("/app/rows");
  await tab.until(q(".mk-tablebar button"));
  await tab.run(press(".mk-tablebar button"));
  await tab.until("document.querySelectorAll('tr.mk-r').length === 1");
  await tab.run(press("tr[data-row=r1] .mk-open"));
  await tab.until(q(button("undoable")));
  await tab.run(press(button("undoable")));
  await tab.until("document.querySelectorAll('tr.mk-r').length === 0");
  assert.ok(await tab.run(shows(word("screen.shell.nothing-here"))));
  await tab.run(press(".mk-tablebar button"));
  await tab.until("document.querySelectorAll('tr.mk-r').length === 2");
  await done(tab);
});

test("on a phone what sorts stands in sight, and nothing out of sight takes the focus", async () => {
  const tab = await browser.tab();
  await phone(tab);
  await tab.go(`${here.address}/app/rows`);
  await tab.until(q(".mk-sortrow button"));
  assert.equal(await tab.run("document.querySelectorAll('thead button, thead [tabindex]').length"), 0);
  await tab.run(press(".mk-sortrow button"));
  await tab.until("document.querySelector('tr.mk-r .mk-rowname').innerText === 'Alpha'");
  assert.equal(await tab.run(`${q(".mk-sortrow button")}.getAttribute("aria-pressed")`), "true");
  // A card with nothing to pick gives its name the whole width, and an undetermined cell wraps within it.
  await tab.run("interfaceHere.go('/app/grid')");
  await tab.until(q(".mk-gapbtn"));
  assert.ok((await tab.run<number>(`${q(".mk-gapbtn")}.getBoundingClientRect().right`)) <= 390);
  assert.ok((await tab.run<number>(`${q("tr.mk-r .mk-rowname")}.getBoundingClientRect().width`)) > 300);
  await done(tab);
});

// ---- explanations ----

// canon:zngj89 — Anything explained on hover is also reachable by keyboard and by touch
test("the keyboard's explanation stays though reaching it scrolls the page", async () => {
  PRESSING();
  const tab = await opened("/app/pressing");
  const last = `document.querySelectorAll('${button("undoable")}')[1]`;
  await tab.until(last);
  assert.ok(await tab.run(`${last}.getBoundingClientRect().top > innerHeight`));
  await tab.run("document.querySelector('details.mk-details summary').focus({ preventScroll: true })");
  await key(tab, "Tab", 9);
  await tab.until(`document.activeElement === ${last}`);
  await tab.until(TIP);
  await pause(400);
  assert.ok(await tab.run(TIP));
  assert.ok(await tab.run(`${last}.getBoundingClientRect().bottom <= innerHeight`));
  await done(tab);
});

test("a finger held on a control explains it and presses nothing; a tap presses it", async () => {
  offer([onThing("undoable", {})]);
  here.answers.set("undoable", () => receipt(MADE));
  const tab = await browser.tab();
  await phone(tab);
  await tab.send("Emulation.setTouchEmulationEnabled", { enabled: true });
  await tab.go(`${here.address}/app/thing/one`);
  await tab.until(q(button("undoable")));
  await tab.run(`${q(button("undoable"))}.scrollIntoView({ block: "center" }); new Promise(requestAnimationFrame)`);
  const [x, y] = await middle(tab, button("undoable"));
  const touch = (type: string, touchPoints: readonly object[]): Promise<unknown> =>
    tab.send("Input.dispatchTouchEvent", { type, touchPoints });
  await touch("touchStart", [{ x, y }]);
  await tab.until(TIP);
  assert.ok(await tab.run(shows(word("screen.shell.keep-draft"), ".cs-tip")));
  await touch("touchEnd", []);
  await pause(200);
  assert.equal(sent("undoable").length, 0);
  assert.ok(await tab.run(TIP));
  await touch("touchStart", [{ x, y }]);
  await touch("touchEnd", []);
  await tab.until(q(`${button("undoable")}[data-done]`));
  assert.equal(sent("undoable").length, 1);
  await done(tab);
});

// ---- the frames ----

// canon:wr2gex — Civicsmith never claims more protection than there is: what is not public is called "not public"
// canon:gyreax — What is not public is explained one hover away, and Civicsmith holds as little as it can
test("each band explains who can see what stands under it, and none says of another what is true of its own", async () => {
  const means = {
    "/app": "screen.shell.not-public-means",
    "/app/rows": "screen.shell.band-review-means",
    "/app/team": "screen.shell.band-imported-means",
  };
  const tab = await opened("/app");
  for (const [address, key] of Object.entries(means)) {
    await tab.run(`interfaceHere.go('${address}')`);
    await tab.until(q(".cs-band [tabindex]"));
    await tab.run(press(".cs-band [tabindex]"));
    await tab.until(shows(word(key), ".cs-tip"));
    for (const other of Object.values(means))
      assert.equal(await tab.run(shows(word(other), ".cs-tip")), other === key, `${address} ${other}`);
  }
  await done(tab);
});

// canon:fgyexd — Every screen opens with its path in the same place
test("the path leads back to a screen's place, and never to the screen itself", async () => {
  PRESSING();
  const tab = await opened("/app");
  const path = "[...document.querySelectorAll('.mk-crumbs a, .mk-crumbs b')].map((one) => one.innerText)";
  assert.deepEqual(await tab.run(path), [word("screen.shell.place-home")]);
  await tab.run("interfaceHere.go('/app/pressing')");
  await tab.until(shows("Numbers"));
  assert.deepEqual(await tab.run(path), [word("screen.shell.place-projects"), word("screen.shell.path")]);
  await done(tab);
});

// canon:nasjdn — A team may add its own logo; it is optional, and the team's name is always in words too
// canon:vd97x0 — Civicsmith is software, never an organization, a firm or a person, and is credited quietly
// canon:qpkqkt — Published pages and the pages for people without an account use their own frames
test("a published page has the team's name and logo at its head and the credit at its foot, and no band or rail; a set-up has neither", async () => {
  here.answers.set("team", () => yes({ name: "Harbor Watch", logo: "/assets/icons.svg" }));
  here.pages.set("/c/one", yes({ title: "The published case" }));
  const tab = await opened("/c/one");
  await tab.until(shows("The published case"));
  await tab.until(q(".cs-pubhead img.logo"));
  assert.ok((await tab.run<number>(`${q(".cs-pubhead img.logo")}.getBoundingClientRect().height`)) <= 24);
  assert.ok(await tab.run(shows("Harbor Watch", ".cs-pubhead")));
  assert.equal(await tab.run("document.querySelectorAll('.cs-band, .cs-rail').length"), 0);
  await tab.run(press(".cs-pubfoot a.cs-credit"));
  await tab.until(shows("What this is"));
  await tab.run("interfaceHere.go('/claim')");
  await tab.until(shows("Setting up"));
  assert.ok(await tab.run(shows(word("screen.shell.civicsmith"), ".mk-setuphead")));
  assert.equal(await tab.run("document.querySelectorAll('.cs-band, .cs-rail, .cs-pubfoot').length"), 0);
  await done(tab);
});

// canon:svzte0 — On a phone, the rail becomes five tabs and the dock a sheet
test("the frame leads to the member's account, the team's page and the fifth tab, whatever their screens are named", async () => {
  PRESSING();
  const tab = await browser.tab();
  await phone(tab);
  await tab.go(`${here.address}/app/pressing`);
  await tab.until(shows("Drawn narrow"));
  assert.equal(await tab.run(shows("Drawn wide")), false);
  // An act the screen says needs a larger one says where to finish, though it could be undone.
  assert.ok(await tab.run(shows(word("screen.shell.larger-screen"))));
  assert.equal(await tab.run("[...document.querySelectorAll('.cs-tabs a')].at(-1).pathname"), "/app/rest");
  assert.equal(await tab.run(`${q(".cs-mast a.mk-grp")}.pathname`), "/app/team");
  await tab.run(press(".mk-avatar"));
  await tab.until(q(".mk-menu a"));
  assert.equal(await tab.run(`${q(".mk-menu a")}.pathname`), "/app/own");
  await done(tab);
});

// canon:5em39g — The assistant is docked beside the screen it serves, and some of the work always stays visible
test("a panel of the dock is told which screen it stands beside, and what that is about", async () => {
  here.answers.set("serves", () => yes(true));
  const tab = await opened("/app/thing/one");
  await tab.until("document.querySelectorAll('.cs-mast button').length === 3");
  await tab.run("document.querySelectorAll('.cs-mast button')[1].click()");
  await tab.until(shows("Panel assistant beside thing one", ".cs-dock"));
  await tab.run("interfaceHere.go('/app')");
  await tab.until(shows("Panel assistant beside home null", ".cs-dock"));
  await done(tab);
});

// canon:xydv97 — Each member chooses their language; a missing translation falls back to English word by word, never blank
// canon:4v1g1z — Sounds are each member's own choice and are off to start
test("a screen shows what the member likes and changes it, the language at once and back", async () => {
  const tab = await opened("/app/own");
  await tab.until(shows("Likes device promptly false en"));
  await tab.run("document.querySelectorAll('.cs-choice input')[1].click()");
  await tab.until(shows("Cola", ".cs-rail"));
  assert.equal(await tab.run("document.documentElement.lang"), "xx");
  await tab.run("document.querySelectorAll('.cs-choice input')[0].click()");
  await tab.until(shows(word("screen.shell.place-queue"), ".cs-rail"));
  assert.equal(await tab.run("document.documentElement.lang"), "en");
  await tab.run("document.querySelectorAll('.cs-choice input')[2].click()");
  await tab.until(shows("Likes dark longer true en"));
  assert.equal(await tab.run("document.documentElement.dataset.theme"), "dark");
  await done(tab);
});

// canon:xydv97 — Each member chooses their language; a missing translation falls back to English word by word, never blank
test("what a member likes comes with them to another's device, a change is sent alone, and nothing of it stays there", async () => {
  here.answers.set("own_settings", () => yes({ language: "xx", pace: "longer", theme: "dark", sounds: true }));
  const tab = await opened("/app/own");
  await tab.until(shows("Likes dark longer true xx"));
  await tab.until(shows("Cola", ".cs-rail"));
  await tab.run("document.querySelectorAll('.cs-choice input')[0].click()");
  await tab.until(shows("Likes dark longer true en"));
  await tab.until("document.documentElement.lang === 'en'");
  assert.deepEqual(
    sent("set_own_settings").map(({ args }) => args),
    [{ language: "en" }],
  );
  assert.equal(
    await tab.run("['theme', 'language'].some((one) => localStorage.getItem('civicsmith:' + one) !== null)"),
    false,
  );
  await done(tab);
});

// canon:6214yv — Two levels of explanation: marks and names always, and guidance
test("after a month the home asks once whether to go on explaining as it does", async () => {
  const month = 31 * 24 * 60 * 60_000;
  const tab = await opened("/app", `localStorage.setItem('civicsmith:firstSeen', String(Date.now() - ${month}))`);
  await tab.until(shows(word("screen.shell.pace-ask")));
  await tab.run("document.querySelectorAll('main > .cs-reason button')[1].click()");
  await tab.until(`!(${shows(word("screen.shell.pace-ask"))})`);
  await tab.go(`${here.address}/app`);
  await tab.until(shows(word("screen.shell.pace-now-longer"), ".cs-mast"));
  assert.equal(await tab.run(shows(word("screen.shell.pace-ask"))), false);
  await done(tab);
});

test("what an answer names is asked for each by itself, and one that is refused leaves the others as they are", async () => {
  here.answers.set("numbers", () => yes([1, 2]));
  here.answers.set("named", ({ args }) => ((args as { id: number }).id === 1 ? yes({ name: "Ana" }) : no("hidden")));
  const tab = await opened("/app/reading");
  await tab.until(shows("1 Ana,2 refused"));
  assert.equal(sent("named").length, 2);
  await done(tab);
});

// canon:zngj89 — Anything explained on hover is also reachable by keyboard and by touch
test("a passage is chosen by a click, by the words selected in it and by the keyboard, and let go of again", async () => {
  here.answers.set("numbers", () => yes([]));
  const tab = await opened("/app/reading");
  const second = "document.querySelectorAll('.mk-pagetext > p')[1]";
  await tab.until(shows("The second passage."));
  await tab.run(`${second}.click()`);
  await tab.until(shows("Chosen b: null"));
  await tab.run(
    `getSelection().setBaseAndExtent(${second}.firstChild.firstChild, 4, ${second}.firstChild.firstChild, 10)`,
  );
  await tab.run(`${second}.click()`);
  await tab.until(shows("Chosen b: second"));
  await tab.run("getSelection().removeAllRanges()");
  await tab.run(`${second}.click()`);
  await tab.until(`!(${shows("Chosen b")})`);
  await tab.run(`${second}.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))`);
  await tab.until(shows("Chosen b: null"));
  await done(tab);
});
