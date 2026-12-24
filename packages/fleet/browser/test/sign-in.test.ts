import assert from "node:assert/strict";
import { after, beforeEach, test } from "node:test";
import { Cdp, type Fields } from "../container/cdp.mts";
import {
  browserLimits,
  browserNotices,
  type OwnerName,
  type Place,
  type Presenting,
  type SignInTicket,
  type SiteName,
  type Visit,
} from "../contract.ts";
import {
  begun,
  documentAt,
  fieldOf,
  MemberPage,
  OWNER,
  openingOf,
  overseen,
  PLACE,
  PRESENTING,
  pageAt,
  SITE,
  secretOf,
  signedIn,
  visited,
} from "./hands.ts";
import { rig, sleep, until } from "./rig.ts";
import { type Answers, headerIn, internet, page, WRITTEN } from "./site.ts";

const net = await internet();
const { browser, close, held, tick, evict, kill, clock, running, stopping, faults } = rig(net);
after(async () => {
  await close();
  net.close();
});

const AT = `https://${SITE}`;
const form = (wrong = ""): string => `<!DOCTYPE html><title>Sign in</title><h1>City records</h1>
  <p>Sign in to go on.</p><img src="/seal.png" alt="The city's seal"><img src="/line.png">
  ${wrong === "" ? "" : `<p role="alert">${wrong}</p>`}
  <form method="post" action="/login"><label>Email <input type="email" name="email"></label>
  <label>Password <input type="password" name="password"></label>
  <label><input type="checkbox" name="stay"> Stay signed in</label><button>Continue</button></form>
  <a href="/help">Can't sign in?</a>`;

/** A site with a sign-in form on its page, which knows a member again by a cookie, and keeps more in its pages. */
const city: Answers = (_, response, got) => {
  const known = /\bsession=(\w+)/.exec(headerIn(got, "cookie") ?? "")?.[1];
  if (/\.(?:png|ico)$/.test(got.path)) return void response.writeHead(404).end();
  if (got.method === "POST") {
    if (!/password=correct\+horse/.test(got.body)) return page(response, form("That password is wrong."));
    response.writeHead(302, {
      location: "/home",
      "set-cookie": ["session=known1; Max-Age=9999; HttpOnly", "wide=1; Domain=records.test; Max-Age=9999"],
    });
    return void response.end();
  }
  if (got.path === "/login") return page(response, form());
  if (known === undefined) return void response.writeHead(302, { location: `/login?next=${got.path}` }).end();
  if (got.path === "/home")
    return page(
      response,
      `<!DOCTYPE html><title>Home</title><h1>Welcome</h1><script>localStorage.setItem("seen", "yes")</script>`,
    );
  if (got.path === "/turn") {
    response.writeHead(200, { "content-type": "text/plain", "set-cookie": `session=${known}x; Max-Age=9999` });
    return void response.end(known);
  }
  page(
    response,
    `<!DOCTYPE html><title>Minutes</title><p>${known}</p><pre></pre><script>document.querySelector("pre").textContent = localStorage.getItem("seen")</script>`,
  );
};

let owners = 0;
beforeEach(async () => {
  await browser.forgetMember(OWNER);
  net.sites.clear();
  net.sites.set(SITE, city);
  net.got.length = 0;
  clock.ahead = 0;
  faults.put = () => false;
});

const signedInAt = async (more: Partial<Visit> = {}, address = `${AT}/minutes`): Promise<string> =>
  visited(browser, documentAt(address, { as: await openingOf(browser), ...more }));

// ---- signing in on the source's page ----

// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
// canon:bm1s5j — The system's own capture works signed in, on a site with a sign-in form on its page included
test("a member signs in on the source's own page, and the source knows them at the next visit without asking", async () => {
  const oversight = overseen();
  const result = await signedIn(browser, { oversight });
  assert.ok(result.ok);
  const { since, used, ...remembered } = result.remembered;
  assert.deepEqual(remembered, { ...PLACE, way: "page", asksAgain: false, saved: false, presents: PRESENTING });
  assert.ok(since === used && Date.parse(since) > Date.now() - 60_000);
  // The first page alone is told whole; all else could hold a key of the sign-in's.
  assert.deepEqual(oversight.asked[0], {
    address: `${AT}/login`,
    given: "whole",
    for: "document",
    by: "asked",
    kind: "document",
  });
  for (const { address, given } of oversight.asked.slice(1)) assert.deepEqual([address, given], [`${AT}/`, "origin"]);
  assert.ok(oversight.asked.some(({ by, for: what }) => by === "member" && what === "document"));
  net.got.length = 0;
  const html = await visited(browser, pageAt(`${AT}/minutes`, { as: await openingOf(browser) }));
  assert.match(html, /<p>known1<\/p><pre>yes<\/pre>/);
  assert.ok(net.got.every(({ path }) => path !== "/login"));
});

test("what is kept is sealed: nothing the site set, the member typed or their secret is in the storage or passed in the open", async () => {
  const { member } = await begun(browser);
  const shown = await member.page();
  member.act({ act: "fill", field: fieldOf(shown, "name"), text: "ann@example.org" });
  member.act({ act: "fill", field: fieldOf(shown, "password"), text: "correct horse" });
  member.act({ act: "press", field: fieldOf(shown, "button", "Continue") });
  await member.page(({ title }) => title === "Home");
  member.act({ act: "done", savePassword: true });
  assert.ok((await member.over()).ok);
  const opening = await openingOf(browser);
  const secret = await secretOf("old password");
  const kept = [...held(OWNER)].map(
    ([name, value]) =>
      name + Buffer.from(value instanceof Uint8Array ? value : JSON.stringify(value)).toString("latin1"),
  );
  const open = [...kept, ...member.passed.map((bytes) => Buffer.from(bytes).toString("latin1"))].join("\n");
  for (const word of [
    "correct horse",
    "ann@example.org",
    "known1",
    "session",
    "Welcome",
    secret.split(".")[1],
    opening.split(".")[2],
  ])
    assert.ok(!open.includes(word ?? ""), `${word} is nowhere in the open`);
  assert.ok(open.includes(SITE));
});

// canon:n7xh77 — Every member screen, and the published case as page, print and file, meets WCAG 2.2 at level AA
test("all a page asks and says is given as text in its order, with what is wrong as an alert, beside its picture", async () => {
  const { member } = await begun(browser);
  const first = await member.page();
  assert.deepEqual([first.address, first.title], [`${AT}/login`, "Sign in"]);
  assert.deepEqual(first.says.slice(0, 4), [
    { is: "heading", text: "City records", afterFields: 0 },
    { is: "text", text: "Sign in to go on.", afterFields: 0 },
    { is: "picture", text: "The city's seal", afterFields: 0 },
    { is: "picture", text: "", afterFields: 0 },
  ]);
  const told = first.fields.map(({ kind, label, filled, saved, error, choices }) => ({
    kind,
    label,
    filled,
    saved,
    error,
    choices,
  }));
  const blank = { filled: false, saved: false, error: null, choices: [] };
  assert.deepEqual(told, [
    { ...blank, kind: "name", label: "Email" },
    { ...blank, kind: "password", label: "Password" },
    { ...blank, kind: "tick", label: "Stay signed in" },
    { ...blank, kind: "button", label: "Continue" },
    { ...blank, kind: "button", label: "Can't sign in?" },
  ]);
  const { jpeg, width, height } = first.picture;
  assert.deepEqual([jpeg[0], jpeg[1], width, height], [0xff, 0xd8, 390, 700]);
  member.act({ act: "fill", field: fieldOf(first, "name"), text: "ann@example.org" });
  member.act({ act: "tick", field: fieldOf(first, "tick"), on: true });
  member.act({ act: "tick", field: fieldOf(first, "tick"), on: true });
  member.act({ act: "fill", field: fieldOf(first, "password"), text: "not it" });
  const filled = await member.page(({ fields }) => fields.slice(0, 3).every((field) => field.filled));
  assert.ok(!JSON.stringify(filled.fields).includes("not it"));
  member.act({ act: "press", field: fieldOf(filled, "button", "Continue") });
  const refused = await member.page(({ says }) => says.some(({ is }) => is === "alert"));
  assert.deepEqual(refused.says.find(({ is }) => is === "alert")?.text, "That password is wrong.");
  assert.match(net.got.find(({ method }) => method === "POST")?.body ?? "", /stay=on/);
  member.act({ act: "leave" });
  assert.deepEqual(await member.over(), { ok: false, code: "left" });
  assert.deepEqual(await browser.remembered(OWNER), { ok: true, places: [] });
});

test("a page in frames, with choices, a code and a word of its own that appears, is read and worked as one", async () => {
  net.sites.set(SITE, (_, response, { path }) => {
    if (path === "/part")
      page(
        response,
        `<label>Code <input inputmode="numeric" maxlength="6" aria-describedby="e" aria-invalid="true"></label><p id="e">Six digits</p>`,
      );
    else
      page(
        response,
        `<title>Two steps</title><p>Before</p><iframe src="/part" title="A code"></iframe>
        <iframe src="https://login.other.test/frame" title="Other"></iframe><p>After</p>
        <label>Send by <select><option>Text</option><option>Call</option></select></label>
        <button onclick="document.querySelector('output').textContent = 'We sent you a code by ' + document.querySelector('select').value">Send</button><output></output>`,
      );
  });
  net.sites.set("login.other.test", (_, response) =>
    page(
      response,
      `<label>User <input name="user"></label><button onclick="document.querySelector('input').value = 'pressed'">Other</button>`,
    ),
  );
  const { member } = await begun(browser);
  const shown = await member.page(({ fields }) => fields.length === 5);
  assert.deepEqual(
    shown.fields.map(({ kind, label, choices, error }) => [kind, label, choices, error]),
    [
      ["code", "Code", [], "Six digits"],
      ["name", "User", [], null],
      ["button", "Other", [], null],
      ["choice", "Send by", ["Text", "Call"], null],
      ["button", "Send", [], null],
    ],
  );
  assert.deepEqual(
    shown.says.filter(({ text }) => /^(?:Before|After)$/.test(text)),
    [
      { is: "text", text: "Before", afterFields: 0 },
      { is: "text", text: "After", afterFields: 3 },
    ],
  );
  member.act({ act: "fill", field: fieldOf(shown, "code"), text: "123456" });
  member.act({ act: "press", field: fieldOf(shown, "button", "Other") });
  member.act({ act: "choose", field: fieldOf(shown, "choice"), choice: "Call" });
  member.act({ act: "press", field: fieldOf(shown, "button", "Send") });
  const sent = await member.page(({ says }) => says.some(({ text }) => text === "We sent you a code by Call"));
  assert.equal(sent.says.find(({ text }) => text.startsWith("We sent"))?.is, "alert");
  assert.deepEqual(
    sent.fields.filter(({ kind }) => kind === "code" || kind === "name").map(({ filled }) => filled),
    [true, true],
  );
  member.act({ act: "leave" });
  await member.over();
});

test("the picture is worked by hand: a press, a drag, a scroll, typing and going back", async () => {
  net.sites.set(SITE, (_, response, { path }) => {
    if (path !== "/login") return page(response, "<title>Next</title>");
    page(
      response,
      `<title>Canvas</title><style>body{margin:0;height:3000px}</style><canvas width="200" height="200"></canvas><input><a href="/next">on</a><script>
        const say = (word) => { document.title += " " + word; };
        const at = document.querySelector("canvas");
        at.onmousedown = (e) => say("down" + e.offsetX + (e.isTrusted ? "" : "?"));
        at.onmouseup = (e) => say("up" + e.offsetX);
        onscroll = () => { document.title = document.title.replace(/ scrolled.*|$/, " scrolled"); };
        document.querySelector("input").oninput = (e) => say("typed:" + e.target.value);
      </script>`,
    );
  });
  const { member } = await begun(browser);
  const shown = await member.page();
  member.act({ act: "point", x: 20, y: 30 });
  await member.page(({ title }) => title.includes("down20 up20"));
  member.act({ act: "drag", from: { x: 10, y: 10 }, to: { x: 90, y: 10 } });
  await member.page(({ title }) => title.includes("down10 up90"));
  member.act({ act: "press", field: fieldOf(shown, "text", "") });
  member.act({ act: "type", text: "abc" });
  await member.page(({ title }) => title.includes("typed:abc"));
  member.act({ act: "press", field: fieldOf(shown, "button", "on") });
  await member.page(({ title }) => title === "Next");
  member.act({ act: "back" });
  await member.page(({ title }) => title.startsWith("Canvas"));
  member.act({ act: "scroll", x: 50, y: 50, by: 400 });
  await member.page(({ title }) => title.includes("scrolled"));
  member.act({ act: "leave" });
  await member.over();
});

test("a link the site mailed is opened where the sign-in is, and only its origin is told", async () => {
  net.sites.set("mail.records.test", (_, response) => page(response, "<title>By link</title>"));
  const oversight = overseen();
  const { member } = await begun(browser, { oversight });
  await member.page();
  member.act({ act: "open-link", address: "https://mail.records.test/in/one-time-key?k=2" });
  await member.page(({ title }) => title === "By link");
  assert.deepEqual(
    oversight.asked.find(({ address }) => address.includes("mail")),
    {
      address: "https://mail.records.test/",
      given: "origin",
      for: "document",
      by: "member",
      kind: "document",
    },
  );
  assert.ok(net.got.some(({ path }) => path === "/in/one-time-key?k=2"));
  member.act({ act: "leave" });
  await member.over();
});

test("a window the site opens is shown in its place, and the page again once it is closed", async () => {
  net.sites.set(SITE, (_, response, { path }) =>
    page(
      response,
      path === "/login"
        ? `<title>Main</title><button onclick="window.open('/window')">Sign in with Other</button>`
        : `<title>Window</title><button onclick="window.close()">Allow</button>`,
    ),
  );
  const { member } = await begun(browser);
  member.act({ act: "press", field: fieldOf(await member.page(), "button") });
  const popup = await member.page(({ title }) => title === "Window");
  member.act({ act: "press", field: fieldOf(popup, "button") });
  await member.page(({ title }) => title === "Main");
  member.act({ act: "leave" });
  await member.over();
});

test("a link that opens a window of its own leads to it, and going back leaves it", async () => {
  net.sites.set(SITE, (_, response, { path }) =>
    page(
      response,
      path === "/login" ? `<title>Main</title><a href="/other" target="_blank">Other way</a>` : "<title>Other</title>",
    ),
  );
  const oversight = overseen();
  const { member } = await begun(browser, { oversight });
  member.act({ act: "press", field: fieldOf(await member.page(), "button") });
  await member.page(({ title }) => title === "Other");
  assert.equal(oversight.asked.filter(({ for: what }) => what === "document").at(-1)?.by, "member");
  member.act({ act: "back" });
  await member.page(({ title }) => title === "Main");
  member.act({ act: "leave" });
  await member.over();
});

// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
test("what a site's page asks in a box is the member's to answer, and leaving a page is not asked about", async () => {
  net.sites.set(SITE, (_, response, { path }) =>
    page(
      response,
      path === "/login"
        ? `<title>Asks</title><script>addEventListener("beforeunload", (event) => event.preventDefault())</script>
          <button onclick="document.title = 'said ' + confirm('Trust this browser?')">Trust</button>
          <button onclick="document.title = 'named ' + prompt('Name this browser')">Name</button>
          <button onclick="alert('Look out'); document.title = 'told'">Tell</button>
          <label>User <input name="user"></label><a href="/next">On</a>`
        : "<title>Next</title>",
    ),
  );
  const { member } = await begun(browser);
  const shown = await member.page();
  const press = (label: string) => member.act({ act: "press", field: fieldOf(shown, "button", label) });
  const asked = (text: string, asks: "yes-or-no" | "words") => ({ shows: "question", asks, text });
  for (const yes of [true, false]) {
    press("Trust");
    assert.deepEqual(await member.see(({ shows }) => shows === "question"), asked("Trust this browser?", "yes-or-no"));
    member.act({ act: "answer", yes, text: "" });
    await member.page(({ title }) => title === `said ${yes}`);
  }
  press("Name");
  assert.deepEqual(await member.see(({ shows }) => shows === "question"), asked("Name this browser", "words"));
  member.act({ act: "answer", yes: true, text: "the laptop" });
  await member.page(({ title }) => title === "named the laptop");
  press("Tell");
  const told = await member.page(({ title }) => title === "told");
  assert.deepEqual(told.says[0], { is: "alert", text: "Look out", afterFields: 0 });
  member.act({ act: "fill", field: fieldOf(shown, "name"), text: "ann" });
  press("On");
  const next = await member.page(({ title }) => title === "Next");
  assert.deepEqual(next.says, []);
  member.act({ act: "leave" });
  await member.over();
});

test("a page that hangs keeps the member neither from leaving nor from saying that they are signed in", {
  timeout: 90_000,
}, async () => {
  net.sites.set(SITE, (_, response) =>
    page(
      response,
      `<title>Hangs</title><button onclick="for (;;);">Go</button><script>localStorage.setItem("k", "1")</script>`,
      {
        "set-cookie": "session=known1; Max-Age=9999",
      },
    ),
  );
  const hung = async () => {
    const { member } = await begun(browser);
    member.act({ act: "press", field: fieldOf(await member.page(), "button") });
    await sleep(500);
    return member;
  };
  const leaves = await hung();
  const at = Date.now();
  leaves.act({ act: "leave" });
  assert.deepEqual(await leaves.over(), { ok: false, code: "left" });
  assert.ok(Date.now() - at < 3000);
  const done = await hung();
  done.act({ act: "done", savePassword: false });
  assert.ok((await done.over()).ok);
  net.sites.set(SITE, (_, response, got) => response.end(headerIn(got, "cookie")));
  assert.equal(await signedInAt(), "session=known1");
});

test("a page that moves by itself after the member's act led to it is told as the page's doing", async () => {
  net.sites.set(SITE, (_, response, { path }) =>
    page(
      response,
      path === "/login"
        ? `<title>One</title><a href="/two">on</a>`
        : path === "/two"
          ? `<title>Two</title><script>setTimeout(() => { location.href = "/three" }, 500)</script>`
          : "<title>Three</title>",
    ),
  );
  const oversight = overseen();
  const { member } = await begun(browser, { oversight });
  member.act({ act: "press", field: fieldOf(await member.page(), "button") });
  await member.page(({ title }) => title === "Three");
  assert.deepEqual(
    oversight.asked.filter(({ for: what }) => what === "document").map(({ by }) => by),
    ["asked", "member", "page"],
  );
  member.act({ act: "leave" });
  await member.over();
});

test("what this browser can't give, and what it doesn't open, is said, and the sign-in stays open", async () => {
  net.names.set("inside.records.test", ["10.0.0.1"]);
  net.sites.set(SITE, (_, response) =>
    page(
      response,
      `<title>Ways</title><button onclick="navigator.credentials.get({ publicKey: { challenge: new Uint8Array(8) } }).catch((e) => { document.title = e.name; })">Passkey</button>
      <a href="signin-app://go">App</a><a href="https://inside.records.test/">Inside</a>`,
    ),
  );
  const { member } = await begun(browser);
  const shown = await member.page();
  const press = (label: string) => member.act({ act: "press", field: fieldOf(shown, "button", label) });
  press("Passkey");
  assert.deepEqual(await member.see(({ shows }) => shows === "cannot"), { shows: "cannot", why: "passkey" });
  await member.page(({ title }) => title === "NotAllowedError");
  press("App");
  assert.deepEqual(await member.see(({ shows }) => shows === "cannot"), { shows: "cannot", why: "other-app" });
  press("Inside");
  assert.deepEqual(await member.see(({ shows }) => shows === "not-opened"), {
    shows: "not-opened",
    why: "private-address",
  });
  member.act({ act: "back" });
  await member.page(({ address }) => address === `${AT}/login`);
  member.act({ act: "leave" });
  await member.over();
});

test("going back from what was not opened leads to the page it was opened from, though the engine has not come to it yet", async (t) => {
  net.sites.set(SITE, (_, response, { path }) =>
    page(
      response,
      path === "/two" ? "<title>Two</title>" : `<title>Ways</title><a href="https://stopped.records.test/">On</a>`,
    ),
  );
  // The engine is kept from entering in its history what was stopped, as it is for a moment each time.
  let letOn = (): void => {};
  const held = new Promise<void>((resolve) => (letOn = resolve));
  let history = async (): Promise<Fields> => ({});
  const send = Cdp.prototype.send;
  t.mock.method(Cdp.prototype, "send", async function (this: Cdp, ...asked: Parameters<typeof send>) {
    if (asked[0] === "Fetch.failRequest") {
      history = () => send.call(this, "Page.getNavigationHistory", {}, asked[2]);
      await held;
    }
    return send.apply(this, asked);
  });
  const { member } = await begun(browser, {
    oversight: overseen(({ address }) => (address.includes("stopped") ? { go: false } : undefined)),
  });
  member.act({ act: "press", field: fieldOf(await member.page(), "button", "On") });
  assert.deepEqual(await member.see(({ shows }) => shows === "not-opened"), { shows: "not-opened", why: "stopped" });
  member.act({ act: "back" });
  const again = await member.page(({ title }) => title === "Ways");
  letOn();
  // Once the engine has it in its history, a later page leads back to it, and from there on to the page before.
  member.act({ act: "press", field: fieldOf(again, "button", "On") });
  await member.see(({ shows }) => shows === "not-opened");
  await until(async () => JSON.stringify((await history()).entries).includes("stopped"));
  member.act({ act: "open-link", address: `${AT}/two` });
  await member.page(({ title }) => title === "Two");
  member.act({ act: "back" });
  await member.see(({ shows }) => shows === "not-opened");
  member.act({ act: "back" });
  assert.equal((await member.page()).title, "Ways");
  member.act({ act: "leave" });
  await member.over();
});

// ---- a box, a key ----

test("a site that asks in the browser's own box is answered there, and again at each visit, on its one host alone", async () => {
  const boxed: Answers = (_, response, got) => {
    const given = Buffer.from((headerIn(got, "authorization") ?? "").replace("Basic ", ""), "base64").toString();
    if (got.path === "/away") return void response.writeHead(302, { location: "https://other.records.test/" }).end();
    if (given === "ann:correct") page(response, "<title>In</title>in the box");
    else response.writeHead(401, { "www-authenticate": 'Basic realm="records"' }).end("no");
  };
  net.sites.set(SITE, boxed);
  net.sites.set("other.records.test", boxed);
  const { member } = await begun(browser);
  assert.deepEqual(await member.see(({ shows }) => shows === "box"), { shows: "box", host: SITE, saved: false });
  member.act({ act: "answer-box", name: "ann", password: "wrong" });
  await member.see(({ shows }) => shows === "box");
  member.act({ act: "answer-box", name: "ann", password: "correct" });
  await member.page(({ title }) => title === "In");
  member.act({ act: "done", savePassword: false });
  const result = await member.over();
  assert.ok(result.ok);
  assert.deepEqual([result.remembered.way, result.remembered.saved], ["box", true]);
  assert.match(await signedInAt(), /in the box/);
  net.got.length = 0;
  assert.equal(await signedInAt({}, `${AT}/away`), "sign-in-asked");
  for (const got of net.got.filter(({ host }) => host !== SITE))
    assert.equal(headerIn(got, "authorization"), undefined);
  // The next time, what is saved answers when the member says so.
  const again = await begun(browser);
  assert.deepEqual(await again.member.see(({ shows }) => shows === "box"), { shows: "box", host: SITE, saved: true });
  again.member.act({ act: "fill-saved" });
  await again.member.page(({ title }) => title === "In");
  again.member.act({ act: "leave" });
  await again.member.over();
  assert.deepEqual(await browser.forgetSaved({ ...PLACE, owner: OWNER }), { ok: true, places: 1 });
  assert.deepEqual(await browser.remembered(OWNER), { ok: true, places: [] });
});

test("a key goes in the header the member names, to the site's one host alone, and is not told back", async () => {
  net.sites.set(SITE, (_, response, got) => {
    if (got.path === "/away") response.writeHead(302, { location: "https://other.records.test/" }).end();
    else response.end(`${headerIn(got, "x-api-key")}`);
  });
  const { member } = await begun(browser, { page: null });
  assert.deepEqual(await member.see(({ shows }) => shows === "key"), { shows: "key", host: SITE });
  member.act({ act: "give-key", header: "Cookie", key: "x" });
  await member.see(({ shows }) => shows === "key");
  member.act({ act: "give-key", header: "X-Api-Key", key: " k-123 " });
  member.act({ act: "done", savePassword: false });
  const result = await member.over();
  assert.ok(result.ok);
  assert.deepEqual([result.remembered.way, result.remembered.saved], ["key", false]);
  const got = await browser.visit(documentAt(`${AT}/rows`, { as: await openingOf(browser) }), overseen());
  assert.ok(got.ok && "body" in got);
  assert.equal(await new Response(got.body).text(), "k-123");
  assert.ok(!JSON.stringify(got.observed).includes("x-api-key"));
  await signedInAt({}, `${AT}/away`);
  for (const one of net.got.filter(({ host }) => host !== SITE)) assert.equal(headerIn(one, "x-api-key"), undefined);
});

// ---- saved names and passwords ----

test("a saved name and password are filled in when the member asks, on the host they were saved on alone, and pressed by nobody", async () => {
  assert.ok((await signedIn(browser, { save: true })).ok);
  const { member } = await begun(browser);
  const shown = await member.page();
  assert.deepEqual(
    shown.fields.map(({ saved }) => saved),
    [true, true, false, false, false],
  );
  net.got.length = 0;
  member.act({ act: "fill-saved" });
  const filled = await member.page(({ fields }) => fields.slice(0, 2).every((field) => field.filled));
  assert.ok(net.got.every(({ method }) => method === "GET"));
  member.act({ act: "press", field: fieldOf(filled, "button", "Continue") });
  await member.page(({ title }) => title === "Home");
  assert.match(
    net.got.find(({ method }) => method === "POST")?.body ?? "",
    /ann%40example\.org&password=correct\+horse/,
  );
  net.sites.set("city-records.test", (_, response) => page(response, form()));
  member.act({ act: "open-link", address: "https://city-records.test/login" });
  const alike = await member.page(({ address }) => address.startsWith("https://city-records.test"));
  assert.ok(alike.fields.every(({ saved }) => !saved));
  member.act({ act: "fill-saved" });
  member.act({ act: "tick", field: fieldOf(alike, "tick"), on: true });
  const still = await member.page(({ fields }) => fields.some(({ kind, filled }) => kind === "tick" && filled));
  assert.deepEqual(
    still.fields.slice(0, 2).map((field) => field.filled),
    [false, false],
  );
  member.act({ act: "leave" });
  await member.over();
  assert.deepEqual(await browser.forgetSaved({ ...PLACE, owner: OWNER }), { ok: true, places: 1 });
  assert.deepEqual(await browser.forgetSaved({ ...PLACE, owner: OWNER }), { ok: true, places: 0 });
  const left = await browser.remembered(OWNER);
  assert.ok(left.ok && left.places[0]?.saved === false);
  assert.match(await signedInAt(), /known1/);
});

test("a name and a password asked for on a page each are saved together, and each filled in on its own", async () => {
  const steps: Answers = (_, response, got) => {
    if (got.method === "GET")
      return page(
        response,
        `<title>Name</title><form method="post" action="/name"><label>Email <input type="email" name="email"></label><button>Next</button></form>`,
      );
    if (got.path === "/name")
      return page(
        response,
        `<title>Password</title><form method="post" action="/in"><label>Password <input type="password" name="password"></label><button>Go</button></form>`,
      );
    page(response, `<title>Home</title><label>Email <input type="email" value="other@example.org"></label>`, {
      "set-cookie": "session=known1; Max-Age=9999",
    });
  };
  net.sites.set(SITE, steps);
  const { member } = await begun(browser);
  const name = await member.page(({ title }) => title === "Name");
  member.act({ act: "fill", field: fieldOf(name, "name"), text: "ann@example.org" });
  member.act({ act: "press", field: fieldOf(name, "button") });
  const password = await member.page(({ title }) => title === "Password");
  member.act({ act: "fill", field: fieldOf(password, "password"), text: "correct horse" });
  member.act({ act: "press", field: fieldOf(password, "button") });
  await member.page(({ title }) => title === "Home");
  member.act({ act: "done", savePassword: true });
  const result = await member.over();
  assert.ok(result.ok && result.remembered.saved);
  net.got.length = 0;
  const again = (await begun(browser)).member;
  const first = await again.page(({ title }) => title === "Name");
  assert.equal(first.fields[0]?.saved, true);
  again.act({ act: "fill-saved" });
  again.act({ act: "press", field: fieldOf(first, "button") });
  const second = await again.page(({ title }) => title === "Password");
  again.act({ act: "fill-saved" });
  again.act({ act: "press", field: fieldOf(second, "button") });
  await again.page(({ title }) => title === "Home");
  assert.deepEqual(
    net.got.filter(({ method }) => method === "POST").map(({ body }) => body),
    ["email=ann%40example.org", "password=correct+horse"],
  );
  again.act({ act: "leave" });
  await again.over();
});

// ---- the site asks again; what it presents; what is remembered between visits ----

// canon:drdgpk — Supply your own source login so a refused capture can succeed
test("a site that asks for the sign-in again is told as that, by its answer or by the page it leads to, and nothing is tried", async () => {
  assert.ok((await signedIn(browser)).ok);
  net.got.length = 0;
  net.sites.set(SITE, (_, response, { path }) => {
    if (path === "/refuses") response.writeHead(401).end("no");
    else if (path === "/leads") response.writeHead(302, { location: "/in?key=1" }).end();
    else if (path === "/script") page(response, `<script>location.href = "/in"</script>`);
    else if (path === "/late")
      page(
        response,
        `<title>x</title><script>setTimeout(() => { document.body.innerHTML = "<input type=password>" }, 50)</script>`,
      );
    else
      page(
        response,
        path === "/in" || path.startsWith("/in?") ? form() : `<p>Members' page</p><input type="password">`,
      );
  });
  for (const path of ["/refuses", "/leads"]) assert.equal(await signedInAt({}, AT + path), "sign-in-asked", path);
  for (const path of ["/refuses", "/leads", "/script"])
    assert.equal(await visited(browser, pageAt(AT + path, { as: await openingOf(browser) })), "sign-in-asked", path);
  const places = await browser.remembered(OWNER);
  assert.ok(places.ok && places.places[0]?.asksAgain === true);
  assert.ok(net.got.every(({ method }) => method === "GET"));
  // A page that has such a field where it was asked for is that page, and no refusal.
  assert.match(await signedInAt({}, `${AT}/own`), /Members' page/);
});

test("where a signed-in document was led is told without its query, and no header that holds an address is", async () => {
  assert.ok((await signedIn(browser)).ok);
  net.sites.set(SITE, (_, response, { path }) => {
    if (path.startsWith("/a")) return void response.writeHead(302, { location: "/b/key?token=1" }).end();
    response.writeHead(200, {
      "content-type": "text/html",
      link: "</x?token=1>; rel=next",
      "content-location": "/b?token=1",
      "x-next": `${AT}/c?token=1`,
      "x-plain": "1",
      "set-cookie": "t=token",
    });
    response.end(`<script>fetch("/rows?token=1#x")</script><img src="https://pictures.records.test/i.png?token=1">`);
  });
  const oversight = overseen();
  const loads: unknown[] = [];
  const got = await browser.visit(
    pageAt(`${AT}/a?asked=1`, {
      as: await openingOf(browser),
      take: async ({ bytes: _, ...load }) => void loads.push(load),
    }),
    oversight,
  );
  assert.ok(got.ok);
  const { sent: _, at: __, ...observed } = got.observed;
  assert.deepEqual(observed.redirects, [{ from: `${AT}/a?asked=1`, to: `${AT}/b/key`, status: 302 }]);
  assert.equal(observed.servedFrom, `${AT}/b/key`);
  assert.ok(observed.headers.some(({ name }) => name === "x-plain"));
  assert.ok(!JSON.stringify([observed, loads, oversight.asked]).includes("token"));
  assert.deepEqual(
    oversight.asked.filter(({ for: what }) => what === "document").map(({ address, given }) => [address, given]),
    [
      [`${AT}/a?asked=1`, "whole"],
      [`${AT}/b/key`, "no-query"],
    ],
  );
  assert.ok(
    oversight.asked.some(({ address, given }) => address === "https://pictures.records.test/" && given === "origin"),
  );
  const digest = Buffer.from(await crypto.subtle.digest("SHA-256", Buffer.from(`${AT}/rows?token=1`))).toString("hex");
  assert.ok(JSON.stringify(loads).includes(`"address":"${AT}/rows","addressSha256":"${digest}"`));
});

test("a document led away and back to the very address given is told of that address whole", async () => {
  assert.ok((await signedIn(browser)).ok);
  let came = 0;
  net.sites.set(SITE, (_, response, { path }) => {
    if (path === "/doc?id=5" && came++ > 0) page(response, "the document");
    else response.writeHead(302, { location: path === "/hop?k=1" ? "/doc?id=5" : "/hop?k=1" }).end();
  });
  const oversight = overseen();
  const got = await browser.visit(documentAt(`${AT}/doc?id=5`, { as: await openingOf(browser) }), oversight);
  assert.ok(got.ok);
  assert.deepEqual(
    oversight.asked.map(({ address, given }) => [address, given]),
    [
      [`${AT}/doc?id=5`, "whole"],
      [`${AT}/hop`, "no-query"],
      [`${AT}/doc?id=5`, "whole"],
    ],
  );
});

// canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
test("nothing of a sign-in goes to an address that is not https, whether told, redirected or led to by a page", async () => {
  assert.ok((await signedIn(browser)).ok);
  const plain = `http://${SITE}/plain`;
  net.sites.set(SITE, (_, response, { path }) => {
    if (path === "/down") response.writeHead(302, { location: plain }).end();
    else if (path === "/moves") page(response, `<script>location.href = "${plain}"</script>`);
    else page(response, "plain");
  });
  net.got.length = 0;
  const oversight = overseen();
  for (const address of [plain, `${AT}/down`])
    assert.equal(await visited(browser, documentAt(address, { as: await openingOf(browser) }), oversight), "not-https");
  assert.equal(await visited(browser, pageAt(`${AT}/moves`, { as: await openingOf(browser) }), oversight), "not-https");
  assert.ok(!net.got.some(({ path }) => path === "/plain"));
  assert.ok(oversight.asked.every(({ address }) => address.startsWith("https:")));
});

test("what the site sets at one visit is there at the next, and at two at once", async () => {
  assert.ok((await signedIn(browser)).ok);
  const turn = () => signedInAt({}, `${AT}/turn`);
  assert.deepEqual([await turn(), await turn(), await turn()], ["known1", "known1x", "known1xx"]);
  await Promise.all([turn(), turn()]);
  assert.match(await turn(), /^known1xxxx+$/);
});

test("a visit at which the site sets more than is kept leaves what was remembered as it was", async () => {
  assert.ok((await signedIn(browser)).ok);
  net.sites.set(SITE, (_, response, got) => {
    if (got.path !== "/much") return void response.end(headerIn(got, "cookie"));
    page(
      response,
      `<script type="module">const asked = indexedDB.open("much", 1);
      asked.onupgradeneeded = () => asked.result.createObjectStore("s");
      await new Promise((opened) => { asked.onsuccess = opened; });
      const tx = asked.result.transaction("s", "readwrite");
      for (let i = 0; i < 11; i++) tx.objectStore("s").put("x".repeat(1024 * 1024), i);
      await new Promise((over) => { tx.oncomplete = over; });
      document.body.textContent = "full";</script>`,
      { "set-cookie": "session=after; Max-Age=9999" },
    );
  });
  assert.match(await visited(browser, pageAt(`${AT}/much`, { as: await openingOf(browser) })), /full/);
  assert.match(await signedInAt(), /session=known1/);
});

// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
test("a place is open in the container for no longer than what was asked there takes, bodies still being read included", async () => {
  assert.ok((await signedIn(browser)).ok);
  // Each place in use has a way out of its own, which listens; beside it do this internet's three servers and the
  // container's own.
  const idle = 4;
  const open = (): number => process.getActiveResourcesInfo().filter((kind) => kind === "TCPServerWrap").length;
  let let_go: () => void = () => {};
  net.sites.set(SITE, (_, response, { path }) => {
    if (path !== "/slow") return void response.end("quick");
    response.writeHead(200, { "content-type": "application/pdf" }).write("one ");
    let_go = () => response.end("two");
  });
  assert.equal(await signedInAt(), "quick");
  await until(() => open() === idle);
  const slow = await browser.visit(documentAt(`${AT}/slow`, { as: await openingOf(browser) }), overseen());
  assert.ok(slow.ok && "body" in slow);
  // Others come and go in the place while the body is read.
  for (let i = 0; i < 3; i++) assert.equal(await signedInAt(), "quick");
  assert.ok(open() > idle);
  let_go();
  assert.equal(await new Response(slow.body).text(), "one two");
  await until(() => open() === idle);
});

// canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
test("a site meets the browser that signed in, at its later version, whichever device the member is on", async () => {
  assert.ok((await signedIn(browser)).ok);
  const phone = { identification: "Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X)", hints: [] };
  const later = { identification: PRESENTING.identification?.replace("26.0", "26.0.1") ?? null, hints: [] };
  const presented = async (presenting: Presenting) => {
    net.got.length = 0;
    await signedInAt({ presenting });
    return headerIn(net.got[0] ?? assert.fail(), "user-agent");
  };
  assert.equal(await presented(phone), PRESENTING.identification);
  assert.equal(await presented(later), later.identification);
  assert.equal(await presented(PRESENTING), later.identification);
  assert.ok((await signedIn(browser, { presenting: phone })).ok);
  assert.equal(await presented(later), phone.identification);
});

// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
test("each place is kept apart: another site's, another account's and another member's are sent nothing of it", async () => {
  assert.ok((await signedIn(browser)).ok);
  const others: readonly (readonly [OwnerName, Place])[] = [
    [OWNER, { site: "news.records.test" as SiteName, whose: "own" }],
    [OWNER, { site: SITE, whose: "team" }],
    [`member-${++owners}-b` as OwnerName, PLACE],
  ];
  for (const [owner, place] of others) {
    net.sites.set("news.records.test", (_, response) => page(response, form()));
    net.got.length = 0;
    const { member } = await begun(browser, { owner, place, page: `https://${place.site}/login` });
    await member.page();
    for (const got of net.got) assert.equal(headerIn(got, "cookie"), undefined);
    member.act({ act: "leave" });
    await member.over();
    if (owner !== OWNER) await browser.forgetMember(owner);
  }
});

// ---- who can open it, and when ----

// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
test("an opening is for one place and ends with its time, its closing or the member's signing out; a visit begun goes on", async () => {
  assert.ok((await signedIn(browser)).ok);
  const [first, second] = [await openingOf(browser), await openingOf(browser)];
  assert.match(await visited(browser, documentAt(`${AT}/a`, { as: first })), /known1/);
  assert.deepEqual(await browser.close({ owner: OWNER, opening: first }), { ok: true });
  assert.equal(await visited(browser, documentAt(`${AT}/a`, { as: first })), "opening-over");
  assert.match(await visited(browser, documentAt(`${AT}/a`, { as: second })), /known1/);
  const altered = (second.slice(0, -2) + (second.endsWith("AA") ? "BB" : "AA")) as typeof second;
  assert.equal(await visited(browser, documentAt(`${AT}/a`, { as: altered })), "opening-over");
  // Begun in time, it goes on past the time.
  const long = visited(
    browser,
    documentAt(`${AT}/a`, { as: second }),
    overseen(async () => {
      clock.ahead += browserLimits.openingMs + 1;
      return undefined as never;
    }),
  );
  assert.match(await long, /known1/);
  assert.equal(await visited(browser, documentAt(`${AT}/a`, { as: second })), "opening-over");
  await tick(OWNER);
  assert.ok(![...held(OWNER).keys()].some((name) => name.startsWith("opening:")));
  const third = await openingOf(browser);
  const under = visited(
    browser,
    documentAt(`${AT}/a`, { as: third }),
    overseen(() => new Promise(() => {})),
  );
  await sleep(300);
  await browser.close({ owner: OWNER, opening: null });
  assert.equal(await under, "opening-over");
});

test("nothing is opened with another secret, or where nothing is remembered", async () => {
  const asked = async (password: string, place = PLACE) =>
    browser.open({ ...place, owner: OWNER, secret: await secretOf(password) });
  assert.deepEqual(await asked("old password"), { ok: false, code: "not-remembered" });
  assert.ok((await signedIn(browser)).ok);
  assert.deepEqual(await asked("another password"), { ok: false, code: "secret-other" });
  assert.deepEqual(await asked("old password", { ...PLACE, whose: "team" }), { ok: false, code: "not-remembered" });
  assert.ok((await asked("old password")).ok);
});

// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
test("a password changed while the old one is known loses nothing; one forgotten loses all, and the member begins afresh", async () => {
  assert.ok((await signedIn(browser, { save: true })).ok);
  const [from, to] = [await secretOf("old password"), await secretOf("new password")];
  const standing = await openingOf(browser);
  assert.deepEqual(await browser.changeSecret({ owner: OWNER, from: to, to: from }), { ok: true });
  assert.deepEqual(await browser.changeSecret({ owner: OWNER, from, to }), { ok: true });
  assert.deepEqual(await browser.changeSecret({ owner: OWNER, from, to }), { ok: true });
  assert.deepEqual(await browser.open({ ...PLACE, owner: OWNER, secret: from }), { ok: false, code: "secret-other" });
  assert.match(await visited(browser, documentAt(`${AT}/a`, { as: standing })), /known1/);
  assert.match(
    await visited(browser, documentAt(`${AT}/a`, { as: await openingOf(browser, "new password") })),
    /known1/,
  );
  const again = await begun(browser, { password: "new password" });
  assert.equal((await again.member.page()).fields[1]?.saved, true);
  again.member.act({ act: "leave" });
  await again.member.over();
  // Set anew by someone who does not know it: nothing opens what was kept, and no sign-in is made beside it.
  const [lost, fresh] = [await secretOf("unknown"), await secretOf("set anew")];
  assert.deepEqual(await browser.changeSecret({ owner: OWNER, from: lost, to: fresh }), {
    ok: false,
    code: "secret-other",
  });
  await assert.rejects(begun(browser, { password: "set anew" }), /secret-other/);
  assert.deepEqual(await browser.forgetPlace({ ...PLACE, owner: OWNER }), { ok: true, places: 1 });
  assert.ok((await signedIn(browser, { password: "set anew" })).ok);
});

test("for a member with nothing remembered there is nothing to seal again", async () => {
  const [from, to] = [await secretOf("old password"), await secretOf("new password")];
  assert.deepEqual(await browser.changeSecret({ owner: OWNER, from, to }), { ok: true });
});

// ---- forgetting ----

// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
test("a place is forgotten without the member, with all under way in it, and the others stand", async () => {
  assert.ok((await signedIn(browser)).ok);
  const news: Place = { site: "news.records.test" as SiteName, whose: "team" };
  net.sites.set(news.site, city);
  assert.ok((await signedIn(browser, { place: news, page: `https://${news.site}/login` })).ok);
  const opening = await openingOf(browser);
  const under = visited(
    browser,
    documentAt(`${AT}/a`, { as: opening }),
    overseen(() => new Promise(() => {})),
  );
  await sleep(300);
  assert.deepEqual(await browser.forgetPlace({ ...PLACE, owner: OWNER }), { ok: true, places: 1 });
  assert.equal(await under, "opening-over");
  assert.equal(await visited(browser, documentAt(`${AT}/a`, { as: opening })), "opening-over");
  assert.deepEqual(await browser.forgetPlace({ ...PLACE, owner: OWNER }), { ok: true, places: 0 });
  const left = await browser.remembered(OWNER);
  assert.ok(left.ok);
  assert.deepEqual(
    left.places.map(({ site, whose }) => ({ site, whose })),
    [news],
  );
  assert.equal([...held(OWNER).keys()].filter((name) => name.startsWith("sealed:")).length, 1);
  assert.deepEqual(await browser.forgetMember(OWNER), { ok: true, places: 1 });
  assert.equal(held(OWNER).size, 0);
  assert.ok(!running().includes(OWNER));
  assert.deepEqual(await browser.forgetMember(OWNER), { ok: true, places: 0 });
});

test("a sign-in under way ends with what it was in, and keeps nothing", async () => {
  const { member } = await begun(browser);
  await member.page();
  await browser.forgetPlace({ ...PLACE, owner: OWNER });
  assert.deepEqual(await member.over(), { ok: false, code: "opening-over" });
  const second = await begun(browser);
  await second.member.page();
  await browser.close({ owner: OWNER, opening: null });
  assert.deepEqual(await second.member.over(), { ok: false, code: "opening-over" });
  assert.deepEqual(await browser.remembered(OWNER), { ok: true, places: [] });
});

/** Begins a sign-in, and does something else once its container is being woken and nothing of it stands yet. */
async function beganUnder(meanwhile: () => Promise<unknown>, place = PLACE) {
  clock.ahead += browserLimits.idleMs + 1000;
  await tick(OWNER);
  assert.ok(!running().includes(OWNER));
  const began = browser.beginSignIn({
    ...place,
    owner: OWNER,
    secret: await secretOf("old password"),
    page: `https://${place.site}/login`,
    presenting: PRESENTING,
    window: { width: 390, height: 700 },
    told: browserNotices,
  });
  await until(() => running().includes(OWNER));
  await meanwhile();
  return began;
}

// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
test("a sign-in still being begun ends with what it was in: signed out of, forgotten, or with the member gone", async () => {
  const over = { ok: false, code: "opening-over" };
  for (const ends of [
    () => browser.close({ owner: OWNER, opening: null }),
    () => browser.forgetPlace({ ...PLACE, owner: OWNER }),
  ]) {
    const began = await beganUnder(ends);
    assert.ok(began.ok, JSON.stringify(began));
    assert.deepEqual(await new MemberPage(browser, began.ticket, overseen()).over(), over);
  }
  assert.deepEqual(await browser.remembered(OWNER), { ok: true, places: [] });
  await beganUnder(() => browser.forgetMember(OWNER));
  assert.equal(held(OWNER).size, 0);
  assert.ok(net.got.every(({ path }) => path !== "/login"));
});

test("of two sign-ins begun at once in one place the later stands", async () => {
  const [first, second] = await Promise.all([begun(browser), begun(browser)]);
  await second.member.page();
  assert.deepEqual(await browser.joinSignIn(new Request("https://team.example/"), first.ticket, overseen()), {
    ok: false,
    code: "ticket-over",
  });
  second.member.act({ act: "leave" });
  await second.member.over();
});

test("a place forgotten while the member begins to sign in at another leaves that one to be opened as it should", async () => {
  assert.ok((await signedIn(browser)).ok);
  const news: Place = { site: "news.records.test" as SiteName, whose: "own" };
  net.sites.set(news.site, city);
  const began = await beganUnder(() => browser.forgetPlace({ ...PLACE, owner: OWNER }), news);
  assert.ok(began.ok);
  const member = new MemberPage(browser, began.ticket, overseen());
  const shown = await member.page();
  member.act({ act: "fill", field: fieldOf(shown, "password"), text: "correct horse" });
  member.act({ act: "press", field: fieldOf(shown, "button", "Continue") });
  await member.page(({ title }) => title === "Home");
  member.act({ act: "done", savePassword: false });
  assert.ok((await member.over()).ok);
  assert.match(
    await visited(
      browser,
      documentAt(`https://${news.site}/a`, { as: await openingOf(browser, "old password", news) }),
    ),
    /known1/,
  );
});

// ---- beginning, and staying with it ----

test("no sign-in is begun for a member who was not told all there is to tell, or on a page that is not https", async () => {
  const request = {
    ...PLACE,
    owner: OWNER,
    secret: await secretOf("old password"),
    page: `${AT}/login`,
    presenting: PRESENTING,
    window: { width: 390, height: 700 },
    told: browserNotices,
  };
  assert.ok(browserNotices.length === 3);
  for (const untold of browserNotices)
    assert.deepEqual(await browser.beginSignIn({ ...request, told: browserNotices.filter((n) => n !== untold) }), {
      ok: false,
      code: "notices-untold",
    });
  assert.deepEqual(await browser.beginSignIn({ ...request, page: "http://city.records.test/" }), {
    ok: false,
    code: "not-https",
  });
  assert.deepEqual(await browser.beginSignIn({ ...request, site: "City.records.test" as SiteName }), {
    ok: false,
    code: "request-unknown",
    field: "site",
    build: "build-1",
  });
  assert.deepEqual(await browser.beginSignIn({ ...request, site: "city.records.test:8443" as SiteName }), {
    ok: false,
    code: "request-unknown",
    field: "site",
    build: "build-1",
  });
  assert.equal(net.got.length, 0);
});

test("a site named by an address of the newer kind is remembered, opened and forgotten by that name", async () => {
  const place: Place = { site: `[${WRITTEN}]` as SiteName, whose: "own" };
  net.sites.set(place.site, city);
  assert.ok((await signedIn(browser, { place, page: `https://${place.site}/login` })).ok);
  const kept = await browser.remembered(OWNER);
  assert.ok(kept.ok);
  assert.deepEqual(
    kept.places.map(({ site, whose }) => ({ site, whose })),
    [place],
  );
  const opening = await openingOf(browser, "old password", place);
  assert.match(await visited(browser, documentAt(`https://${place.site}/a`, { as: opening })), /known1/);
  assert.deepEqual(await browser.forgetPlace({ ...place, owner: OWNER }), { ok: true, places: 1 });
});

test("a page that lost its connection comes back to the sign-in where it stood", async () => {
  const { member } = await begun(browser);
  const shown = await member.page();
  member.act({ act: "fill", field: fieldOf(shown, "name"), text: "ann@example.org" });
  await member.page(({ fields }) => fields[0]?.filled === true);
  member.drop();
  await member.see(({ shows }) => shows === "rejoining");
  const back = await member.page();
  assert.equal(back.fields[0]?.filled, true);
  assert.deepEqual(member.ended, [{ ok: false, code: "still-open" }]);
  member.act({ act: "leave" });
  await member.over();
});

test("another page takes the sign-in up, and the first is shown so and lets it go", async () => {
  const { member, ticket } = await begun(browser);
  await member.page();
  const second = new MemberPage(browser, ticket, overseen());
  await second.page();
  await member.see(({ shows }) => shows === "elsewhere");
  assert.deepEqual(member.ended, [{ ok: false, code: "still-open" }]);
  second.act({ act: "leave" });
  assert.deepEqual(await second.over(), { ok: false, code: "left" });
  assert.equal(member.shown.at(-1)?.shows, "elsewhere");
});

test("while no page is joined the site's requests wait, and are ruled on by the next", async () => {
  net.sites.set(SITE, (_, response, { path }) =>
    page(
      response,
      path === "/login"
        ? `<title>Slow</title><script>setTimeout(() => { location.href = "/later" }, 800)</script>`
        : "<title>Later</title>",
    ),
  );
  const { member } = await begun(browser);
  await member.page(({ title }) => title === "Slow");
  member.reachable = false;
  member.drop();
  await sleep(1200);
  assert.ok(!net.got.some(({ path }) => path === "/later"));
  member.reachable = true;
  await member.page(({ title }) => title === "Later");
  member.act({ act: "leave" });
  await member.over();
});

test("a sign-in ends when its time is over, or when no page came back, and a page that comes just after is told", async () => {
  const lapsing = await begun(browser);
  await lapsing.member.page();
  clock.ahead += browserLimits.joinMs + 1;
  await tick(OWNER);
  // One joining lasts so long, and the page is back at once.
  await until(() => lapsing.member.ended.length === 1);
  await lapsing.member.page();
  clock.ahead += browserLimits.signInMs;
  await tick(OWNER);
  assert.deepEqual(await lapsing.member.over(), { ok: false, code: "lapsed" });
  const left = await begun(browser);
  await left.member.page();
  left.member.reachable = false;
  left.member.drop();
  await until(() => left.member.ended.length === 1);
  clock.ahead += browserLimits.awayMs + 1;
  await tick(OWNER);
  left.member.reachable = true;
  assert.deepEqual(await left.member.over(), { ok: false, code: "left" });
  clock.ahead += browserLimits.awayMs + 1;
  await tick(OWNER);
  const request = new Request("https://team.example/");
  const over = { ok: false, code: "ticket-over" };
  assert.deepEqual(await browser.joinSignIn(request, left.ticket, overseen()), over);
  assert.deepEqual(await browser.joinSignIn(request, `${OWNER}.none` as SignInTicket, overseen()), over);
});

test("a second sign-in in the same place takes the place of the first", async () => {
  const first = await begun(browser);
  await first.member.page();
  const second = await begun(browser);
  assert.deepEqual(await browser.joinSignIn(new Request("https://team.example/"), first.ticket, overseen()), {
    ok: false,
    code: "ticket-over",
  });
  await second.member.page();
  second.member.act({ act: "leave" });
  await second.member.over();
});

test("a sign-in that set nothing, or more than is kept, keeps nothing new", async () => {
  net.sites.set(SITE, (_, response, { path }) =>
    path === "/much"
      ? page(
          response,
          `<title>Filling</title><script>const asked = indexedDB.open("much", 1);
          asked.onupgradeneeded = () => asked.result.createObjectStore("s");
          asked.onsuccess = () => { const tx = asked.result.transaction("s", "readwrite"); for (let i = 0; i < 11; i++) tx.objectStore("s").put("x".repeat(1024 * 1024), i); tx.oncomplete = () => { document.title = "Full"; }; };</script>`,
        )
      : page(response, "<title>Bare</title>"),
  );
  const bare = await begun(browser);
  await bare.member.page();
  bare.member.act({ act: "done", savePassword: true });
  assert.deepEqual(await bare.member.over(), { ok: false, code: "nothing-set" });
  const much = await begun(browser, { page: `${AT}/much` });
  await much.member.page(({ title }) => title === "Full");
  much.member.act({ act: "done", savePassword: false });
  assert.deepEqual(await much.member.over(), { ok: false, code: "set-too-much" });
  assert.deepEqual(await browser.remembered(OWNER), { ok: true, places: [] });
});

test("what a site keeps in its pages' databases comes back as it was", async () => {
  const kept = `{ day: new Date(5), bytes: new Uint8Array([1, 2]), many: new Map([["a", new Set([1n])]]), none: undefined, list: [1, [null, NaN]] }`;
  net.sites.set(SITE, (_, response, { path }) =>
    page(
      response,
      path === "/login"
        ? `<title>x</title><script>const asked = indexedDB.open("app", 3);
          asked.onupgradeneeded = () => { asked.result.createObjectStore("own", { keyPath: "id", autoIncrement: true }).createIndex("by", "name", { unique: true }); asked.result.createObjectStore("out"); };
          asked.onsuccess = async () => {
            const tx = asked.result.transaction(["own", "out"], "readwrite");
            tx.objectStore("own").add({ name: "first" }); tx.objectStore("out").put(${kept}, ["k", 1]);
            tx.objectStore("out").put(await Promise.resolve(1) && null, "nothing");
            tx.oncomplete = () => { document.title = "Kept"; };
          };</script>`
        : `<pre></pre><script>const asked = indexedDB.open("app"); asked.onsuccess = () => {
            const tx = asked.result.transaction(["own", "out"]); const [a, b] = [tx.objectStore("own").index("by").get("first"), tx.objectStore("out").get(["k", 1])];
            tx.oncomplete = () => { const v = b.result; document.querySelector("pre").textContent = [asked.result.version, a.result.id, v.day.getTime(), v.bytes, v.bytes.constructor.name, [...v.many.get("a")].map(String), "none" in v, JSON.stringify(v.list)].join("|"); };
          };</script>`,
    ),
  );
  const { member } = await begun(browser);
  await member.page(({ title }) => title === "Kept");
  member.act({ act: "done", savePassword: false });
  assert.ok((await member.over()).ok);
  const html = await visited(browser, pageAt(`${AT}/again`, { as: await openingOf(browser) }));
  assert.match(html, /<pre>3\|1\|5\|1,2\|Uint8Array\|1\|true\|\[1,\[null,null\]\]<\/pre>/);
});

// ---- the platform's own ways ----

test("the object that holds a sign-in may be ended under it, and the page comes back to it all the same", async () => {
  const { member } = await begun(browser);
  await member.page();
  member.reachable = false;
  evict(OWNER);
  member.drop();
  clock.ahead += browserLimits.idleMs + 1000;
  await tick(OWNER);
  member.reachable = true;
  const back = await member.page();
  member.act({ act: "fill", field: fieldOf(back, "name"), text: "ann@example.org" });
  member.act({ act: "fill", field: fieldOf(back, "password"), text: "correct horse" });
  member.act({ act: "press", field: fieldOf(back, "button", "Continue") });
  await member.page(({ title }) => title === "Home");
  member.act({ act: "done", savePassword: false });
  assert.ok((await member.over()).ok);
  assert.match(await signedInAt(), /known1/);
});

test("a sign-in that cannot be kept ends, with its page told, what was before standing and its page given back", async () => {
  assert.ok((await signedIn(browser, { save: true })).ok);
  const before = await browser.remembered(OWNER);
  faults.put = (name) => name.startsWith("sealed:");
  assert.deepEqual(await signedIn(browser, { save: true }), { ok: false, code: "browser-stopped" });
  faults.put = (name) => name.startsWith("sign-in:");
  await assert.rejects(begun(browser), /browser-unreachable/);
  faults.put = () => false;
  assert.deepEqual(await browser.remembered(OWNER), before);
  // So many could not be begun were one of the pages still taken.
  const all = await Promise.all(
    Array.from({ length: browserLimits.pagesEach }, (_, i) =>
      begun(browser, { place: { ...PLACE, site: `p${i}.records.test` as SiteName } }),
    ),
  );
  for (const { member } of all) member.act({ act: "leave" });
});

test("a container that ends under a sign-in ends it, and what was remembered before stands", async () => {
  assert.ok((await signedIn(browser)).ok);
  const { member } = await begun(browser);
  await member.page();
  await kill(OWNER);
  assert.deepEqual(await member.over(), { ok: false, code: "browser-stopped" });
  assert.match(await signedInAt(), /known1/);
});

test("a container told to stop seals what is in use before it does", async () => {
  assert.ok((await signedIn(browser)).ok);
  net.sites.set(SITE, (_, response, got) => {
    if (got.path === "/still") return;
    page(response, `<script>fetch("/still")</script>${headerIn(got, "cookie")}`, {
      "set-cookie": "session=late; Max-Age=999",
    });
  });
  const under = visited(browser, pageAt(`${AT}/a`, { as: await openingOf(browser) }));
  await until(() => net.got.some(({ path }) => path === "/still"));
  await stopping(OWNER);
  await under;
  await kill(OWNER);
  assert.match(await signedInAt(), /session=late/);
});

test("a container nobody uses is ended, and one in use is not", async () => {
  assert.ok((await signedIn(browser)).ok);
  const { member } = await begun(browser);
  await member.page();
  clock.ahead += browserLimits.idleMs + 1000;
  await tick(OWNER);
  assert.ok(running().includes(OWNER));
  member.act({ act: "leave" });
  await member.over();
  await sleep(100);
  await tick(OWNER);
  assert.ok(running().includes(OWNER));
  clock.ahead += browserLimits.idleMs + 1000;
  await tick(OWNER);
  assert.ok(!running().includes(OWNER));
  assert.match(await signedInAt(), /known1/);
});

test("a visit that comes as an idle container is being ended wakes the next", async () => {
  assert.ok((await signedIn(browser)).ok);
  clock.ahead += browserLimits.idleMs + 1000;
  const opening = await openingOf(browser);
  const ending = tick(OWNER);
  await sleep(20);
  assert.match(await visited(browser, documentAt(`${AT}/a`, { as: opening })), /known1/);
  await ending;
  await tick(OWNER);
  assert.ok(running().includes(OWNER));
});

// canon:hgsrwd — Long readings are carried by a durable workflow, and heavy kinds of file are read by established tools on a larger machine, built in stages
test("a member has so many pages open at once, and the next is told when to ask again", async () => {
  assert.ok((await signedIn(browser)).ok);
  const opening = await openingOf(browser);
  let let_go: () => void = () => {};
  const waits = overseen(
    () =>
      new Promise(
        (resolve) =>
          (let_go = ((before) => () => {
            before();
            resolve({ go: false });
          })(let_go)),
      ),
  );
  const under = Array.from({ length: browserLimits.pagesEach }, () =>
    visited(browser, documentAt(`${AT}/a`, { as: opening }), waits),
  );
  await until(() => waits.asked.length === browserLimits.pagesEach);
  const refused = await browser.visit(documentAt(`${AT}/a`, { as: opening }), overseen());
  assert.ok(!refused.ok && refused.code === "browser-full" && Date.parse(refused.until) > Date.now());
  let_go();
  assert.deepEqual(await Promise.all(under), Array(browserLimits.pagesEach).fill("stopped"));
});
