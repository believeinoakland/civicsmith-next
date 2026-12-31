// Who is here, and what becomes of their page while they are away, over a program that does not always answer.
import assert from "node:assert/strict";
import test from "node:test";
import { handedAddress } from "../contract.ts";
import {
  ANA,
  browser,
  button,
  done,
  here,
  later,
  NAMES,
  opened,
  pause,
  press,
  q,
  receipt,
  sent,
  session,
  shows,
  TIP,
  type,
  word,
} from "./desk.ts";
import { described, no, yes } from "./program.ts";

const front = "document.querySelector('main')?.dataset.screen === 'front'";
const own = "localStorage.setItem('civicsmith:kind', '\"own\"')";
const hurried = "sessionStorage.setItem('hurried', '1')";
const lastActive = (minutesAgo: number): string =>
  `localStorage.setItem('civicsmith:active', String(Date.now() - ${minutesAgo * 60_000}))`;
const signIn = `${type("#field-handle", "ana")}; ${type("#field-password", "a long password")}`;

// canon:cagrsg — Your team's page
test("a member signs in on a device nobody has used for long, and the device is theirs or shared as they say", async () => {
  session.stands = false;
  const tab = await opened("/app/thing/one", lastActive(60));
  await tab.run(signIn);
  await tab.run(press(button("sign_in")));
  await tab.until("document.querySelector('main').dataset.screen === 'thing'");
  assert.equal(sent(NAMES.out).length, 0);
  assert.equal(await tab.run("localStorage.getItem('civicsmith:kind')"), '"own"');
  await done(tab);

  session.stands = false;
  const shared = await opened("/", own);
  await shared.run(signIn);
  await shared.run(`document.querySelectorAll(${JSON.stringify(button("sign_in"))})[1].click()`);
  await shared.until("document.querySelector('main').dataset.screen === 'home'");
  await shared.run(later(16));
  await shared.until(front);
  await done(shared);
});

test("a session that can't be ended is not asked to end without rest, and nothing of the member's is shown meanwhile", async () => {
  here.answers.set(NAMES.out, () => no("failed"));
  const tab = await browser.tab();
  await tab.go(`${here.address}/assets/look.css`);
  await tab.run(lastActive(20));
  await tab.go(`${here.address}/app/thing/one`);
  await tab.until(shows(word("screen.shell.failed")));
  await pause(300);
  assert.equal(sent(NAMES.out).length, 1);
  assert.equal(here.asked.filter(({ op }) => op === "read_thing").length, 0);
  await done(tab);
});

// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("a program that can't say who is asking is not taken to say that nobody is: the page says why, and asks again", async () => {
  for (const code of ["being_put_back", "not_started", "failed"] as const) {
    here.answers.set(NAMES.own, () => no(code));
    const tab = await browser.tab();
    await tab.go(`${here.address}/assets/look.css`);
    await tab.run(hurried);
    await tab.go(`${here.address}/app/thing/one`);
    await tab.until(shows(word(`screen.shell.${code.replaceAll("_", "-")}`)));
    assert.equal(await tab.run("location.pathname"), "/app/thing/one");
    here.answers.set(NAMES.own, () => yes(ANA));
    await tab.until("document.querySelector('main').dataset.screen === 'thing'");
    await done(tab);
  }
});

// canon:cagrsg — Your team's page
test("what is unanswered or still on its way as the page locks takes nothing from it", async () => {
  here.answers.set("read_thing", () => "nothing");
  const tab = await opened("/app/thing/one", `${own}; ${hurried}`);
  await tab.until(shows(word("screen.shell.no-answer")));
  await tab.run(type("main textarea", "Half a sentence"));
  here.answers.set("read_thing", () => no("credential_expired"));
  await tab.run(later(31));
  await tab.until(q("[data-locked]"));
  await pause(300);
  assert.ok(await tab.run(q("[data-locked]")));
  here.answers.set("read_thing", () => yes({ title: "One", says: "said" }));
  await tab.run(type("#locked-password", "right"));
  await tab.run(press("[data-locked] button[type=submit]"));
  await tab.until(q("main textarea"));
  assert.equal(await tab.run(`${q("main textarea")}.value`), "Half a sentence");
  await done(tab);
});

test("a lock brings back what was open and the file that was chosen, and leaves no explanation behind", async () => {
  const tab = await opened("/app/thing/one", own);
  await tab.until(q("input[type=file]"));
  await tab.run(
    `(() => { const all = new DataTransfer(); all.items.add(new File(["x"], "notes.txt")); const at = ${q("input[type=file]")}; at.files = all.files; at.dispatchEvent(new Event("change", { bubbles: true })); })()`,
  );
  await tab.run(press(".cs-gap b"));
  await tab.until(TIP);
  await tab.run(later(31));
  await tab.until(q("[data-locked]"));
  assert.equal(await tab.run("document.querySelector('.cs-tip').textContent"), "");
  await tab.run(type("#locked-password", "right"));
  await tab.run(press("[data-locked] button[type=submit]"));
  await tab.until(q("input[type=file]"));
  assert.equal(await tab.run(`${q("input[type=file]")}.files[0]?.name`), "notes.txt");

  await tab.run("interfaceHere.go('/app/pressing')");
  await tab.until(q("details.cs-part"));
  await tab.run(`${q("details.cs-part summary")}.click()`);
  await tab.until(`${q("details.cs-part")}.open`);
  await tab.run("new Promise(requestAnimationFrame)");
  await tab.run(later(31));
  await tab.until(q("[data-locked]"));
  await tab.run(type("#locked-password", "right"));
  await tab.run(press("[data-locked] button[type=submit]"));
  await tab.until(q("details.cs-part"));
  assert.equal(await tab.run(`${q("details.cs-part")}.open`), true);
  assert.equal(await tab.run(`${q("details.mk-details")}.open`), false);
  await done(tab);
});

test("a member's own device stays locked for a page opened anew, asks the password alone, and forgets after 12 hours", async () => {
  // The page was closed before it could lock: the session still stands.
  const tab = await browser.tab();
  await tab.go(`${here.address}/assets/look.css`);
  await tab.run(`${own}; ${lastActive(60)}`);
  await tab.go(`${here.address}/app/thing/one`);
  await tab.until(q("[data-locked]"));
  assert.equal(sent(NAMES.out).length, 1);
  assert.equal(here.asked.filter(({ op }) => op === "read_thing").length, 0);
  assert.ok(await tab.run(shows(word("screen.shell.locked-again"), "[data-locked]")));
  // Loaded again while it is locked, with the session over.
  await tab.go(`${here.address}/app/thing/one`);
  await tab.until(q("[data-locked]"));
  await tab.run(type("#locked-password", "right"));
  await tab.run(press("[data-locked] button[type=submit]"));
  await tab.until("document.querySelector('main')?.dataset.screen === 'thing'");
  assert.deepEqual(sent(NAMES.in).at(-1)?.args, { handle: "ana", password: "right", computer: "own" });
  assert.equal(await tab.run("location.pathname"), "/app/thing/one");

  await tab.run(later(31));
  await tab.until(q("[data-locked]"));
  await tab.run(`sessionStorage.setItem('ahead', String(window.ahead + ${12 * 60 * 60_000}))`);
  await tab.go(`${here.address}/app/thing/one`);
  await tab.until(front);
  assert.equal(await tab.run("JSON.stringify({ ...localStorage }).includes('ana')"), false);
  await done(tab);
});

test("a locked page says that the session was ended only once it was, and leaving it lets nobody in", async () => {
  here.answers.set(NAMES.out, () => no("failed"));
  const tab = await opened("/app/thing/one", own);
  await tab.until(shows("onerror"));
  await tab.run(later(31));
  await tab.until(shows(word("screen.shell.locked-standing"), "[data-locked]"));
  const ended = word("screen.shell.locked-says");
  assert.equal(await tab.run(shows(ended, "[data-locked]")), false);
  const leave = `[...document.querySelectorAll("[data-locked] button")].find((one) => one.innerText === ${JSON.stringify(word("screen.shell.not-me").replace("{member}", "ana"))}).click()`;
  await tab.run(leave);
  await tab.until(shows(word("screen.shell.failed")));
  assert.equal(await tab.run("document.body.innerText.includes('onerror')"), false);
  await done(tab);

  here.answers.set(NAMES.out, () => {
    session.stands = false;
    return yes({ ended: 1 });
  });
  const other = await opened("/app/thing/one", own);
  await other.run(later(31));
  await other.until(shows(ended, "[data-locked]"));
  await done(other);
});

test("a browser that refuses storage opens an address, signs in and signs out all the same", async () => {
  session.stands = false;
  const tab = await opened("/app/thing/one", "localStorage.setItem('refuse', '1')");
  await tab.run(signIn);
  await tab.run(press(button("sign_in")));
  await tab.until("location.pathname === '/app/thing/one'");
  await tab.until("document.querySelector('main').dataset.screen === 'thing'");
  await tab.run(press(".mk-avatar"));
  await tab.until(q(".mk-menu"));
  await tab.run("[...document.querySelectorAll('.mk-menu > button')].at(-1).click()");
  await tab.until(front);
  await done(tab);
});

// canon:f726xp — A used or leaked invitation link reveals nothing
test("the secret of a link reaches its screen alone, and is gone from the browser's address", async () => {
  const secret = "one/time secret";
  assert.equal(handedAddress("invitation", secret), "/join#one%2Ftime%20secret");
  session.stands = false;
  const tab = await opened(`/handed#${encodeURIComponent(secret)}`);
  await tab.until(shows(`secret: ${secret}`));
  assert.equal(await tab.run("location.href"), `${here.address}/handed`);
  await tab.run("window.interfaceHere.go('/')");
  await tab.until(front);
  await tab.run("history.back()");
  await tab.until(shows("no secret"));
  await done(tab);
});

// canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
test("what the program that keeps keys sends the browser back with reaches one screen, once, and is kept nowhere", async () => {
  const back = "place=civicsmith-1&given=true";
  const came = `came: ${back}`;
  here.keys.back = back;
  const tab = await opened("/app/brought");
  await tab.until(shows("nothing came"));
  await tab.run(type("form[method=post] input[type=password]", "the-key"));
  await tab.run(press("form[method=post] button"));
  await tab.until(shows(came));
  assert.deepEqual(here.keys.got, ["ticket=t1&token=the-key"]);
  assert.equal(await tab.run("location.href"), `${here.address}/app/brought`);
  assert.equal(await tab.run("JSON.stringify([{ ...localStorage }, { ...sessionStorage }]).includes('given')"), false);
  assert.doesNotMatch(JSON.stringify(here.asked), /the-key|civicsmith-1/);
  // Reached again, it was already given.
  await tab.go(`${here.address}/app/brought`);
  await tab.until(shows("nothing came"));

  // Anything but what that program writes leads home, as an address without it does.
  for (const other of ["from=elsewhere", "place=civicsmith-1", `${back}&receipt=one`, "given=true"]) {
    await tab.go(`${here.address}/?${other}`);
    await tab.until("document.querySelector('main')?.dataset.screen === 'home'");
  }

  // Where nobody is signed in it waits for whoever signs in.
  session.stands = false;
  await tab.go(`${here.address}/?${back}`);
  await tab.until(front);
  assert.equal(await tab.run("location.href"), `${here.address}/`);
  await tab.run(`${signIn}; ${press(button("sign_in"))}`);
  await tab.until(shows(came));
  await done(tab);
});

test("Enter presses the act of a form, whose session begins at the address it names, whatever its last step came to", async () => {
  session.stands = false;
  const tab = await opened("/handed");
  here.answers.set("roster", () => no("failed"));
  await tab.run(type("#field-word", "a long password"));
  const enter = (more: string) =>
    tab.run(
      `${q("#field-word")}.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, ${more} }))`,
    );
  // The Enter that ends a word being composed is the writing's own: pressed by it, the act would be sent a second time.
  await enter("isComposing: true");
  await enter("keyCode: 229");
  await enter("");
  await tab.until("document.querySelector('main').dataset.screen === 'thing'");
  assert.equal(sent("roster").length, 1);
  assert.equal(sent("sign_in").length, 1);
  assert.equal(await tab.run("localStorage.getItem('civicsmith:kind')"), '"own"');
  await done(tab);
});

test("whoever signs out by an act of a screen is signed out as from the menu: nothing is locked, and the next to sign in begins at their home", async () => {
  here.offered.push(described("sign_out", "authored", { rung: null, ground: "own_settings" }));
  const tab = await opened("/app/leaving", own);
  await tab.until(q(button("sign_out")));
  await tab.run(press(button("sign_out")));
  await tab.until(front);
  assert.equal(await tab.run("location.pathname"), "/");
  assert.equal(sent(NAMES.out).length, 1);
  await tab.run(signIn);
  await tab.run(press(button("sign_in")));
  await tab.until("document.querySelector('main').dataset.screen === 'home'");
  await done(tab);
});

// canon:4vtfh4 — A capability not held is absent from the interface and refused by the operation
test("whoever steps down is shown nothing of an administrator's from then on, with no page opened again", async () => {
  here.answers.set(NAMES.own, () => yes({ ...ANA, administrator: true }));
  here.answers.set("create_entity", () => {
    here.answers.set(NAMES.own, () => yes(ANA));
    return receipt({ name: "made" });
  });
  here.offered.push(described("create_entity", "authored", { rung: null, ground: "observation" }));
  const tab = await opened("/app/leaving");
  await tab.until(shows("The team's"));
  await tab.run(press(button("create_entity")));
  await tab.until(`!(${shows("The team's")})`);
  assert.equal(await tab.run("document.querySelector('main').dataset.screen"), "leaving");
  await done(tab);
});

test("somebody not signed in is brought no more than their page needs, and the whole interface before a member sees any of it", async () => {
  session.stands = false;
  const tab = await opened("/", "sessionStorage.setItem('part', '0')");
  const refused = "hold_in_place";
  here.answers.set(NAMES.in, () => no(refused));
  const signsIn = `${signIn}; ${press(button("sign_in"))}`;
  await tab.run(signsIn);
  // A refusal that nobody on this page was expected to meet is said in its own words all the same.
  await tab.until(shows(word(`refusal.${refused}.says`)));
  assert.equal(await tab.run("window.brought"), undefined);
  here.answers.set(NAMES.in, () => {
    session.stands = true;
    return receipt({ member: "ana" });
  });
  await tab.run(signsIn);
  await tab.until("document.querySelector('main').dataset.screen === 'home'");
  assert.equal(await tab.run("window.brought"), true);
  assert.equal(await tab.run("window.toldGuide.includes('home')"), true);
  await done(tab);
});

test("a rest that can't be had is said to be unread, and the page is loaded anew where it still can't", async () => {
  const tab = await browser.tab();
  await tab.go(`${here.address}/assets/look.css`);
  await tab.run(`${hurried}; sessionStorage.setItem('part', '2')`);
  await tab.go(`${here.address}/app/thing/one`);
  await tab.until(shows(word("screen.shell.could-not-read")));
  // The second time leaves none to miss, and the page that is loaded then is whole.
  await tab.until("document.querySelector('main')?.dataset.screen === 'thing'");
  assert.equal(await tab.run("sessionStorage.getItem('part')"), "0");
  assert.equal(await tab.run("performance.getEntriesByType('navigation')[0].type"), "reload");
  await done(tab);
});

// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
test("a refusal whose words can't be had is said by its code, with what was typed kept, and whoever then signs in comes to where they were going", async () => {
  session.stands = false;
  const code = "hold_in_place";
  const byCode = word("refusal.unworded.says").replace("{code}", code);
  const tab = await opened("/app/thing/one", `${hurried}; sessionStorage.setItem('part', '0')`);
  assert.equal(await tab.run("location.pathname"), "/");
  // Opened again there, so that it begins in part; the rest then can't be had the first time it is asked for.
  await tab.run("sessionStorage.setItem('part', '1')");
  await tab.go(`${here.address}/`);
  await tab.until(front);
  await tab.run("window.isSamePage = true");
  here.isRestGone = true;
  here.answers.set(NAMES.in, () => no(code));
  const signsIn = `${signIn}; ${press(button("sign_in"))}`;
  await tab.run(signsIn);
  await tab.until(shows(byCode));
  // Long enough for the words to be asked for again, more than once.
  await pause(300);
  assert.equal(await tab.run(shows(byCode)), true);
  assert.equal(await tab.run(`${q("#field-handle")}.value`), "ana");
  here.isRestGone = false;
  here.answers.set(NAMES.in, () => {
    session.stands = true;
    return receipt({ member: "ana" });
  });
  await tab.run(signsIn);
  await tab.until("document.querySelector('main')?.dataset.screen === 'thing'");
  assert.equal(await tab.run("window.isSamePage"), true);
  await done(tab);

  // The same on a page that is locked, which nothing but its password opens.
  session.stands = false;
  here.isRestGone = true;
  here.answers.set(NAMES.in, () => no(code));
  const locked = await browser.tab();
  await locked.go(`${here.address}/assets/look.css`);
  await locked.run(
    `${own}; sessionStorage.setItem('part', '0'); localStorage.setItem('civicsmith:lockedFor', '"ana"'); localStorage.setItem('civicsmith:lockedSince', String(Date.now()))`,
  );
  await locked.go(`${here.address}/`);
  await locked.until(q("[data-locked]"));
  await locked.run(type("#locked-password", "wrong"));
  await locked.run(press("[data-locked] button[type=submit]"));
  await locked.until(shows(byCode, "[data-locked]"));
  await done(locked);
});

// canon:7z23py — Transcripts are internal notes, never in the record
test("what a screen keeps is filled in between two tabs and lost by neither, and each hears of the other's writing alone", async () => {
  const tab = await opened("/app/keeping", own);
  await tab.until("window.kept");
  await tab.run("window.other = window.open('/app/keeping'); 1");
  const [here, other] = ["window", "window.other"];
  await tab.until(`${other}.kept`);
  const adds = (at: string, what: string) => `${at}.kept.keep("k", (stood) => [...(stood ?? []), "${what}"])`;
  // Begun at once in both, so that each would have read before the other wrote.
  await tab.run(`Promise.all([${adds(here, "a")}, ${adds(other, "b")}, ${adds(here, "c")}, ${adds(other, "d")}])`);
  assert.deepEqual((await tab.run<string[][]>(`${other}.kept.all()`)).flat().toSorted(), ["a", "b", "c", "d"]);
  await tab.until(`${here}.heard === 2 && ${other}.heard === 2`);
  // What is given back as it stood is no write, and what is taken away is told.
  assert.equal(await tab.run(`${here}.kept.keep("k", (stood) => stood).then((stands) => stands.length)`), 4);
  await tab.run(`${here}.kept.drop("k")`);
  await tab.until(`${other}.heard === 3`);
  assert.deepEqual(await tab.run(`${here}.kept.all()`), []);
  assert.equal(await tab.run(`${here}.heard`), 2);
  await done(tab);
});
