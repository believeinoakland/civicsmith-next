// A sign-in under way: the source's own page, shown to the member and worked by their hand alone, and what the source
// set once they say that they are signed in. It outlives the connections it is shown over, and the Worker's own line to
// it.

import type { Header, SignInAct, SignInEnd, SignInShown, Way } from "../contract.ts";
import type { Fields } from "../src/codec.ts";
import { browserLimitsImpl as limits } from "../src/limits.ts";
import type { Frame, Line } from "../src/line.ts";
import { STILL_MS } from "../src/view.ts";
import { ViewHost } from "../src/view-host.ts";
import { type Job, mayNotCarry } from "../src/wire.ts";
import type { Engine, Opened } from "./engine.mts";
import { type Given, sleep, within } from "./given.mts";
import { digestOf, isSaved, type Look, lookAt, type Mark, pictureOf, type Typed } from "./look.mts";
import { Overseer } from "./overseer.mts";
import { type Credentials, openPage, Page, type PageRules, type Told } from "./page.mts";
import { OpenPlace, openSaved, type Saved, sealSaved } from "./places.mts";

export type SignInJob = Extract<Job, { readonly t: "sign-in" }>;

/** How often the page is looked at while someone is there to see it. */
const LOOK_MS = 300;
/** How long one act may take before the next is begun: a page that hangs would hold them all. */
const ACT_MS = 10_000;
/** How long a page may take to be read before it is taken for one that hangs. */
const READ_MS = 5000;

const isHeaderName = (name: string): boolean => /^[!#$%&'*+.^_`|~\w-]{1,100}$/.test(name);
const isHeaderValue = (value: string): boolean =>
  value !== "" && value.length <= 16_384 && /^[\t\x20-\x7e\x80-\xff]+$/.test(value);

export class SignIn {
  readonly id: string;
  readonly #job: SignInJob;
  readonly #given: Given;
  readonly #overseer: Overseer;
  #engine: Engine | null = null;
  #line: Line | null = null;
  #place: OpenPlace | null = null;
  /** The page shown is the last: one that a page opened stands before the one that opened it. */
  readonly #pages: Page[] = [];
  #view: { readonly n: number; readonly host: ViewHost } | null = null;
  #last: SignInShown = { shows: "starting" };
  #look: Look | null = null;
  #digest = "";
  #before: { readonly document: string; readonly texts: ReadonlySet<string> } | null = null;
  /** The name last typed on a page that asks for one; and the password last typed, with its name. A site may ask for each
   *  on a page of its own. */
  #name: Typed | null = null;
  #typed: Saved | null = null;
  /** What the member saved here before, to be filled in when they ask. */
  #saved: Saved | null = null;
  #box: { readonly host: string; readonly answer: (given: Credentials | null) => void } | null = null;
  /** What the page asks in a dialog, which holds it until the member answers. */
  #question: Extract<Told, { readonly what: "question" }> | null = null;
  #boxGiven: Credentials | null = null;
  #key: Header | null = null;
  #acting: Promise<void> = Promise.resolve();
  /** Why it ended, once it has. */
  over = false;
  readonly #gone: () => void;

  constructor(job: SignInJob, given: Given, gone: () => void) {
    this.#given = given;
    this.#overseer = new Overseer(null, "sign-in", given);
    this.id = job.id;
    this.#job = job;
    this.#gone = gone;
  }

  /** Opens the place as it stands, and in it the page to sign in on, which waits for its first ruling. */
  async open(engine: Engine, sealed: Uint8Array | null): Promise<void> {
    this.#engine = engine;
    const { place, page } = this.#job;
    this.#place =
      (await OpenPlace.open(engine, place, sealed, this.#popup)) ??
      // What was there cannot be opened, so the source is met as by a new browser.
      (await OpenPlace.open(engine, place, null, this.#popup));
    if (this.over) return void this.#place?.context.close();
    if (page === null) return this.#show({ shows: "key", host: place.site });
    const first = await openPage(engine, (this.#place as OpenPlace).context, this.#rules());
    this.#add(first);
    first.go(page, "asked");
    void this.#watch();
  }

  readonly #popup = (opened: Opened): void => {
    const [engine, place] = [this.#engine, this.#place];
    if (engine === null || place === null || this.over) return;
    const page = new Page(engine, place.context, this.#rules());
    // A window that the member's own act opens is theirs.
    if (this.#pages.some(({ isMembers }) => isMembers)) page.byMember();
    void page.take(opened).catch(() => {});
    this.#add(page);
  };

  #add(page: Page): void {
    this.#pages.push(page);
    this.#engine?.closed.set(page.session, () => {
      if (this.#question?.session === page.session) this.#question = null;
      const at = this.#pages.indexOf(page);
      if (at > 0) this.#pages.splice(at, 1);
    });
  }

  #rules(): PageRules {
    const { presenting, window } = this.#job;
    return {
      presenting,
      window,
      locale: null,
      lead: [],
      unprotected: false,
      key: null,
      rule: (asked) => this.#overseer.rule(asked),
      answered: (host, status, retryAfter) => this.#overseer.answered(host, status, retryAfter),
      box: (host) => this.#asksBox(host),
      arriving: async (address) => this.#place?.arriving(address),
      takesBytes: () => false,
      told: (what) => {
        if (what.what === "dialog") this.#dialog = what.text;
        else if (what.what === "question") {
          this.#question = what;
          this.#show({ shows: "question", asks: what.asks, text: what.text });
        } else if (what.what === "question-over") {
          this.#question = null;
          this.#digest = "";
        } else if (what.what === "not-opened") this.#aside({ shows: "not-opened", why: what.why });
        else this.#aside({ shows: "cannot", why: what.what });
      },
    };
  }
  #dialog: string | null = null;

  /** Asks the member what a host's own box asks for. */
  async #asksBox(host: string): Promise<Credentials | null> {
    this.#box?.answer(null);
    const given = await new Promise<Credentials | null>((answer) => {
      this.#box = { host, answer };
      this.#show({ shows: "box", host, saved: this.#place?.kept.box !== null && host === this.#job.place.site });
    });
    this.#box = null;
    if (host === this.#job.place.site) this.#boxGiven = given;
    return given;
  }

  // ---- what is shown ----

  /** Shows something in place of the page, and the page again after it. */
  #aside(shown: SignInShown): void {
    void this.#view?.host.show(shown);
    this.#digest = "";
  }

  #show(shown: SignInShown): void {
    // A page is shown again after anything else, though nothing on it changed.
    if (shown.shows !== "page") this.#digest = "";
    this.#last = shown;
    void this.#view?.host.show(shown);
  }

  /** Looks at the page as long as the sign-in lasts, and shows it anew where it changed. */
  async #watch(): Promise<void> {
    let failed: unknown = null;
    while (!this.over) {
      await sleep(this.#given, LOOK_MS);
      if (this.#engine?.ended === true) return this.#end("browser-stopped");
      const page = this.#pages.at(-1);
      if (page === undefined || this.#isHeld) continue;
      if (typeof page.landed === "string") {
        if (failed !== page.outcome) this.#show({ shows: "not-opened", why: page.landed });
        failed = page.outcome;
        continue;
      }
      if (this.#view === null || page.landed === null) continue;
      await this.#acting;
      await within(this.#given, READ_MS, this.#lookAgain(page)).catch(() => {});
    }
  }

  /** Whether the page waits for an answer of the member's to what is shown in its place. */
  get #isHeld(): boolean {
    return this.#box !== null || this.#question !== null;
  }

  /** Notes what the member typed. A name goes with a password typed on the same host, on whichever page it was asked. */
  #note({ name, password }: Look["typed"]): void {
    this.#name = name ?? this.#name;
    if (password === null) return;
    const { host, text } = password;
    const before = this.#typed?.host === host ? this.#typed.name : "";
    this.#typed = { name: this.#name?.host === host ? this.#name.text : before, password: text, host };
  }

  async #lookAgain(page: Page): Promise<void> {
    let look = await lookAt(page, this.#saved, this.#before);
    if (this.#dialog !== null) {
      const says = [{ is: "alert" as const, text: this.#dialog, afterFields: 0 }, ...look.shown.says];
      look = { ...look, shown: { ...look.shown, says } };
    }
    this.#look = look;
    this.#note(look.typed);
    const picture = await pictureOf(page, this.#job.window);
    const digest = digestOf(look.shown, picture.jpeg);
    if (digest === this.#digest || this.over || this.#isHeld || page !== this.#pages.at(-1)) return;
    this.#digest = digest;
    this.#show({ ...look.shown, picture });
  }

  // ---- what the member does ----

  /** Takes what the member did. Acts are done one after another; but none may keep them from leaving, from answering what
   *  holds the page, or for long from saying that they are signed in. */
  #did(act: SignInAct): void {
    if (this.over) return;
    if (act.act === "leave") return this.#end("left");
    if (act.act === "answer") return this.#question?.answer(act.yes, act.text);
    if (act.act !== "done") {
      this.#acting = this.#acting
        .then(() => within(this.#given, ACT_MS, this.#act(act)))
        .then(
          () => {},
          () => {},
        );
      return;
    }
    if (this.#isDone || this.#place === null) return;
    this.#isDone = true;
    void within(this.#given, ACT_MS, this.#acting)
      .then(() => this.#done(act.savePassword))
      // Nothing could be read of what the site set.
      .catch(() => this.#end("browser-stopped"));
  }
  #isDone = false;

  // canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
  async #act(act: SignInAct): Promise<void> {
    if (this.over) return;
    if (act.act === "give-key") return this.#giveKey(act.header, act.key);
    if (this.#box !== null) {
      const { host, answer } = this.#box;
      const kept = this.#place?.kept.box ?? null;
      if (act.act === "answer-box") answer({ name: act.name, password: act.password });
      else if (act.act === "fill-saved" && kept !== null && host === this.#job.place.site) answer(kept);
      else if (act.act === "back") answer(null);
      return;
    }
    const page = this.#pages.at(-1);
    if (page === undefined || this.#question !== null) return;
    // What the page says from here on is new.
    if (this.#look !== null) {
      // A name and password typed on the picture are read before the page can send them and clear its fields.
      const look = await within(this.#given, READ_MS, lookAt(page, this.#saved, this.#before)).catch(() => null);
      if (look !== null) this.#note(look.typed);
      this.#look = look ?? this.#look;
      this.#before = this.#look === null ? null : { document: this.#look.document, texts: this.#look.texts };
    }
    this.#dialog = null;
    page.byMember();
    if ("field" in act) {
      const mark = this.#look?.marks.get(act.field);
      if (mark !== undefined) await this.#onField(page, act, mark);
      return;
    }
    const mouse = (type: string, x: number, y: number, more: Fields = {}) =>
      page.send("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount: 1, ...more });
    switch (act.act) {
      case "fill-saved":
        return this.#fillSaved(page);
      case "point":
        await mouse("mouseMoved", act.x, act.y, { button: "none" });
        await mouse("mousePressed", act.x, act.y);
        return void (await mouse("mouseReleased", act.x, act.y));
      case "drag": {
        const { from, to } = act;
        await mouse("mouseMoved", from.x, from.y, { button: "none" });
        await mouse("mousePressed", from.x, from.y);
        // The member's hand gave where it began and where it ended; the engine is told of the way between.
        for (let i = 1; i <= 10; i++)
          await mouse("mouseMoved", from.x + ((to.x - from.x) * i) / 10, from.y + ((to.y - from.y) * i) / 10, {
            buttons: 1,
          });
        return void (await mouse("mouseReleased", to.x, to.y));
      }
      case "scroll":
        return void (await mouse("mouseWheel", act.x, act.y, { button: "none", deltaX: 0, deltaY: act.by }));
      case "type":
        return typeIn(page, page.session, act.text);
      case "back": {
        const { currentIndex, entries } = await page.send("Page.getNavigationHistory");
        const entry = (entries as readonly Fields[])[Number(currentIndex) - 1];
        if (entry !== undefined && String(entry.url) !== "about:blank")
          await page.send("Page.navigateToHistoryEntry", { entryId: entry.id });
        else if (this.#pages.length > 1) page.close();
        return;
      }
      case "open-link":
        return page.go(act.address.trim(), "member");
    }
  }

  async #onField(page: Page, act: Extract<SignInAct, { readonly field: string }>, mark: Mark): Promise<void> {
    const { session, node } = mark;
    const object = async (): Promise<unknown> =>
      ((await page.send("DOM.resolveNode", { backendNodeId: node }, session)).object as Fields).objectId;
    const call = async (functionDeclaration: string, ...given: readonly unknown[]): Promise<unknown> => {
      const got = await page.send(
        "Runtime.callFunctionOn",
        {
          objectId: await object(),
          functionDeclaration,
          arguments: given.map((value) => ({ value })),
          returnByValue: true,
        },
        session,
      );
      return (got.result as Fields | undefined)?.value;
    };
    switch (act.act) {
      case "fill":
        return fill(page, mark, act.text);
      case "choose":
        await call(
          `function (choice) { const at = [...this.options].findIndex((o) => o.label === choice); if (at < 0) return; this.selectedIndex = at; for (const kind of ["input", "change"]) this.dispatchEvent(new Event(kind, { bubbles: true })); }`,
          act.choice,
        );
        return;
      case "tick": {
        const on = await call(
          `function () { return this.checked === true || this.getAttribute("aria-checked") === "true"; }`,
        );
        if (on !== act.on) await press(page, mark);
        return;
      }
      case "press":
        return press(page, mark);
    }
  }

  /** Fills in what the member saved, where the page is of the host it was saved on, and presses nothing. */
  // canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
  async #fillSaved(page: Page): Promise<void> {
    const saved = this.#saved;
    if (saved === null) return;
    for (const mark of this.#look?.marks.values() ?? [])
      if (mark.host === saved.host && isSaved(saved, mark.kind))
        await fill(page, mark, mark.kind === "name" ? saved.name : saved.password);
  }

  #giveKey(header: string, key: string): void {
    if (this.#job.page !== null) return;
    const name = header.trim().toLowerCase();
    const value = key.trim();
    const refused = name !== "authorization" && mayNotCarry({ name, value });
    if (isHeaderName(name) && isHeaderValue(value) && !refused) this.#key = { name, value };
    else this.#show(this.#last);
  }

  // ---- its end ----

  async #done(savePassword: boolean): Promise<void> {
    const place = this.#place;
    if (place === null) return;
    const page = this.#pages.at(-1);
    if (page !== undefined) {
      const look = await within(this.#given, READ_MS, lookAt(page, null, null)).catch(() => null);
      if (look !== null) this.#note(look.typed);
      // One that hangs, or waits on its own question, would keep what its site stored from being read.
      else for (const one of this.#pages) one.close();
    }
    const way: Way = this.#job.page === null ? "key" : this.#boxGiven !== null ? "box" : "page";
    await place.read();
    const { cookies, stored } = place.kept;
    if (way === "key" ? this.#key === null : way === "page" && cookies.length === 0 && stored.length === 0)
      return this.#end("nothing-set");
    place.kept = {
      cookies,
      stored,
      box: way === "box" ? this.#boxGiven : null,
      key: way === "key" ? this.#key : null,
    };
    const sealed = await place.sealed({ id: this.#job.as, turn: 1 });
    if (sealed === null) return this.#end("set-too-much");
    // The member may have left meanwhile.
    if (this.over) return;
    this.over = true;
    if (way === "page" && savePassword && this.#typed !== null)
      await this.#line?.send({ t: "saved" }, await sealSaved(this.#job.place, this.#typed, this.#given));
    await this.#line?.send({ t: "signed-in", way }, sealed);
  }

  /** Ends it with nothing kept, and tells the Worker, which tells the member. */
  #end(why: SignInEnd): void {
    if (this.over) return;
    this.over = true;
    void this.#line?.send({ t: "not-signed-in", why });
  }

  // ---- the line it is steered by ----

  /** Is steered over a line until it ends. One lost before the sign-in is over leaves it standing, for another to take
   *  up, as long as a page may be away. */
  async steeredBy(line: Line): Promise<void> {
    this.#line = line;
    let ended = false;
    let read = false;
    const still = (): void => {
      this.#view?.host.still();
      if (!read) this.#given.after(STILL_MS, still);
    };
    this.#given.after(STILL_MS, still);
    for (let frame = await line.next(); frame !== null; frame = await line.next())
      if (this.#heard(frame, line)) ended = true;
    read = true;
    if (this.#line !== line) return;
    this.#line = null;
    this.#view = null;
    this.#overseer.handTo(null);
    if (!ended) await sleep(this.#given, limits.awayMs);
    if (this.#line === null) await this.close();
  }

  #heard({ head, bytes }: Frame, line: Line): boolean {
    const view = this.#view;
    switch (head.t) {
      case "ruling":
        this.#overseer.heard(head);
        return false;
      case "ruled":
        this.#overseer.handTo(line);
        return false;
      case "unruled":
        this.#overseer.handTo(null);
        return false;
      case "page-joined": {
        const n = Number(head.n);
        void view?.host.show({ shows: "elsewhere" }).then(() => line.send({ t: "page-close", n: view.n }));
        const host = new ViewHost(this.#given.random(32), {
          out: (sealed) => void line.send({ t: "page", n }, sealed),
          did: (act) => this.#did(act as unknown as SignInAct),
          ready: () => {
            this.#digest = "";
            void host.show(this.#last);
          },
        });
        this.#view = { n, host };
        return false;
      }
      case "page":
        if (view !== null && view.n === head.n && bytes !== null) view.host.heard(bytes);
        return false;
      case "saved":
        if (bytes !== null) void openSaved(this.#job.place, bytes).then((saved) => (this.#saved = saved));
        return false;
      case "forget-saved":
        this.#saved = null;
        return false;
      case "page-left":
        if (view?.n === head.n) this.#view = null;
        return false;
      case "over":
        this.over = true;
        void (view?.host.show({ shows: "over", result: head.result } as SignInShown) ?? Promise.resolve()).then(() =>
          line.send({ t: "finished" }),
        );
        return true;
      default:
        return false;
    }
  }

  async close(): Promise<void> {
    this.over = true;
    this.#gone();
    this.#box?.answer(null);
    for (const page of this.#pages) page.close();
    await this.#place?.context.close();
  }
}

// ---- hands ----

async function fill(page: Page, { session, node }: Mark, text: string): Promise<void> {
  await page.send("DOM.focus", { backendNodeId: node }, session);
  const { object } = await page.send("DOM.resolveNode", { backendNodeId: node }, session);
  await page.send(
    "Runtime.callFunctionOn",
    {
      objectId: (object as Fields).objectId,
      functionDeclaration: `function () { this.select ? this.select() : getSelection().selectAllChildren(this); }`,
    },
    session,
  );
  if (text === "") await key(page, session, "Delete", 46);
  else await page.send("Input.insertText", { text }, session);
}

const key = async (page: Page, session: string, name: string, code: number, text = ""): Promise<void> => {
  const of = { key: name, code: name, windowsVirtualKeyCode: code, ...(text === "" ? {} : { text }) };
  await page.send("Input.dispatchKeyEvent", { type: "keyDown", ...of }, session);
  await page.send("Input.dispatchKeyEvent", { type: "keyUp", ...of }, session);
};

async function typeIn(page: Page, session: string, text: string): Promise<void> {
  const lines = text.split(/\r?\n/);
  for (const [i, line] of lines.entries()) {
    if (i > 0) await key(page, session, "Enter", 13, "\r");
    if (line !== "") await page.send("Input.insertText", { text: line }, session);
  }
}

/** Presses a thing as a hand would, at its middle. One that shows nothing to press at is pressed by its own code. */
async function press(page: Page, { session, node }: Mark): Promise<void> {
  await page.send("DOM.scrollIntoViewIfNeeded", { backendNodeId: node }, session).catch(() => {});
  const { quads } = await page.send("DOM.getContentQuads", { backendNodeId: node }, session).catch((): Fields => ({}));
  const quad = Array.isArray(quads) ? (quads[0] as readonly number[] | undefined) : undefined;
  if (quad === undefined || session !== page.session) {
    const { object } = await page.send("DOM.resolveNode", { backendNodeId: node }, session);
    await page.send(
      "Runtime.callFunctionOn",
      {
        objectId: (object as Fields).objectId,
        functionDeclaration: "function () { this.click(); }",
        userGesture: true,
      },
      session,
    );
    return;
  }
  const x = ((quad[0] ?? 0) + (quad[4] ?? 0)) / 2;
  const y = ((quad[1] ?? 0) + (quad[5] ?? 0)) / 2;
  for (const type of ["mouseMoved", "mousePressed", "mouseReleased"])
    await page.send("Input.dispatchMouseEvent", {
      type,
      x,
      y,
      button: type === "mouseMoved" ? "none" : "left",
      clickCount: 1,
    });
}
