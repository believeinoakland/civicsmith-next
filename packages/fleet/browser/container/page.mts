// One page of the engine, held to what the main program rules: every request it makes, and every frame, worker and
// redirect of it, waits until it has been judged, and goes out presenting the member's browser.

import type { Header, Leaving, Load, Presenting, RenderEnded, Ruling } from "../contract.ts";
import { browserLimitsImpl as limits } from "../src/limits.ts";
import { type EngineEvent, EngineFault, type Fields, fieldsOf, listIn, textIn } from "./cdp.mts";
import type { Context, Engine, Opened } from "./engine.mts";
import type { Forwarder, Passing } from "./forwarder.mts";
import { type Given, sleep } from "./given.mts";
import { HOLD_BACK, HOLD_BACK_WORKER, socketAddress, TOLD } from "./held-back.mts";

export type Asked = Omit<Leaving, "given">;
export type Credentials = { readonly name: string; readonly password: string };

/** What a page is held to and shown as. */
export type PageRules = {
  readonly presenting: Presenting;
  readonly locale: string | null;
  readonly window: { readonly width: number; readonly height: number } | null;
  /** The headers of the first request beside the engine's own. */
  readonly lead: readonly Header[];
  /** Whether it may go to an address that is not https, where a site offers no other. Nothing a site knows a member by
   *  crosses a connection that is not protected. */
  readonly unprotected: boolean;
  readonly rule: (asked: Asked) => Promise<Ruling>;
  readonly answered: (host: string, status: number, retryAfter: string | null) => void;
  /** A key for one host alone. */
  readonly key: { readonly host: string; readonly header: Header } | null;
  /** What to answer a host's own box with; `null` for nothing, and the host's refusal then stands. */
  readonly box: (host: string, again: boolean) => Promise<Credentials | null>;
  /** Told of a document about to be shown, so that what its origin stored is there before it. */
  readonly arriving: (address: string) => Promise<void>;
  /** Whether the bytes of a document's answer are taken from it, so that the page never shows it. */
  readonly takesBytes: (head: Answered) => boolean;
  /** Where the page is to load one thing alone, as the page at `of` would: a blank page then stands for it, nothing is
   *  asked of its host for it, and what is sought takes the place of the page's document. Each is written as the engine
   *  reports it (`asReported`). */
  readonly part?: { readonly of: string; readonly sought: string };
  /** Told of what only a sign-in shows: what a page says or asks in a dialog, a passkey asked for, another program asked
   *  for, and a frame's document that was not opened. */
  readonly told?: (what: Told) => void;
};

export type Told =
  | { readonly what: "dialog"; readonly text: string }
  /** The page is held until its question is answered; and then, or once it is gone, the question is over. */
  | {
      readonly what: "question";
      readonly asks: "yes-or-no" | "words";
      readonly text: string;
      readonly answer: (yes: boolean, words: string) => void;
      /** The session of the page or frame that asks. */
      readonly session: string;
    }
  | { readonly what: "question-over" }
  | { readonly what: "passkey" | "other-app" }
  | { readonly what: "not-opened"; readonly why: Failed; readonly address: string };

/** Why the page's own document brought no answer. */
export type Failed = "stopped" | "not-https" | "private-address" | "unreachable" | "no-answer";

/** The head of the answer the page's document came with. `body` reads its bytes, where they are taken from it. */
export type Answered = {
  readonly address: string;
  readonly status: number;
  /** As they came, but for what sets a cookie, which the engine keeps to itself. */
  readonly headers: readonly Header[];
  readonly request: string;
  readonly session: string;
  /** Whether the document was led here by a redirect or by itself. */
  readonly led: boolean;
  /** Whether it came over a connection of the newer kind, whose header names are all in lower case. */
  readonly newer: boolean;
  /** The connection it is arriving over, as far as the forwarder can tell. */
  readonly over: Passing | null;
};

export type Redirect = { readonly from: string; readonly to: string; readonly status: number };

type Loading = {
  readonly id: string;
  readonly address: string;
  readonly session: string | null;
  since: number;
  kind: string;
  outcome: Load["outcome"];
  status: number | null;
  /** When an archive took what it was answered with, as the answer's own header says. */
  mementoDatetime: string | null;
  /** Whether it was answered by a redirect, which has no body of its own. */
  redirected: boolean;
};

export type { Loading };

/** A page is at rest once nothing was in flight for so long. */
const QUIET_MS = 500;
/** A request open for so long is one the page holds open by design. */
const LONG_OPEN_MS = 4000;
const POLL_MS = 25;
export const COMMAND_MS = 5000;
/** How long after an act of the member's where the page goes is taken as that act's: as long as the engine itself takes
 *  what a page does for its visitor's doing. */
const ACT_MS = 5000;
/** Longer than a page can wait for its first request to be ruled on, with nobody there to rule for a while. */
const STANDS_MS = limits.signInMs;

export const WINDOW = { width: 1280, height: 800 } as const;
export const TIME_ZONE = "UTC";

/** Time that stands still while a request waits for its ruling, so that a host's pace costs a page none of its own. */
export class Clock {
  #waiting = 0;
  #stood = 0;
  #since = 0;
  readonly #time: () => number;

  constructor(time: () => number) {
    this.#time = time;
  }

  now(): number {
    const at = this.#time();
    return at - this.#stood - (this.#waiting > 0 ? at - this.#since : 0);
  }

  async standing<T>(work: () => Promise<T>): Promise<T> {
    if (this.#waiting++ === 0) this.#since = this.#time();
    try {
      return await work();
    } finally {
      if (--this.#waiting === 0) this.#stood += this.#time() - this.#since;
    }
  }
}

const HOLDS = {
  handleAuthRequests: true,
  patterns: [
    { urlPattern: "*", requestStage: "Request" },
    { urlPattern: "*", resourceType: "Document", requestStage: "Response" },
  ],
};
const PART_HOLDS = {
  handleAuthRequests: true,
  patterns: [
    { urlPattern: "*", requestStage: "Request" },
    { urlPattern: "*", requestStage: "Response" },
  ],
};
/** What stands for a page of which one part alone is asked. */
const BLANK = Buffer.from("<!DOCTYPE html><title></title>").toString("base64");

const DOCUMENT = "Document";
/** What the engine is told to present for a member whose own browser presents nothing: it takes an empty text as no
 *  word on the matter, and presents itself. */
const NO_NAME = " ";
const isData = (address: string): boolean => /^(?:data|blob|about):/i.test(address);
const isRedirect = (status: number, headers: readonly Header[]): boolean =>
  [301, 302, 303, 307, 308].includes(status) && headers.some(({ name }) => name === "location");
/** An address as the engine reports it: in the one form it has of each, and without what is never sent of it. */
export function asReported(address: string): string {
  const url = new URL(address);
  url.hash = "";
  return url.href;
}
const hostOf = (address: string): string => (URL.canParse(address) ? new URL(address).hostname : "");

const headerList = (given: Fields): readonly Header[] =>
  Object.entries(given).map(([name, value]) => ({ name: name.toLowerCase(), value: String(value) }));

/** The value of a header of an answer the engine reports, by its name in lower case. */
const headerIn = (response: Fields, name: string): string | null =>
  headerList(fieldsOf(response.headers)).find((header) => header.name === name)?.value ?? null;
// canon:hq1y65 — An archive's copy is delegated attestation, and the chain says so
const mementoIn = (response: Fields): string | null => headerIn(response, "memento-datetime");

/** What an answer's headers may have the engine do by itself, held by nothing: fetch a list of pages ahead, and send
 *  reports once a page has gone. The page is given its answer without them. */
const LEADS_AHEAD = /^(?:speculation-rules|report-to|reporting-endpoints|nel)$/;

/** The hints as the engine's own form of them, so that a page's code reads what its requests carry. */
function hinted(hints: readonly Header[]): Fields | null {
  const of = (name: string): string | undefined => hints.find((hint) => hint.name === name)?.value;
  const brands = of("sec-ch-ua");
  if (brands === undefined) return null;
  return {
    brands: [...brands.matchAll(/"((?:[^"\\]|\\.)*)";\s*v="([^"]*)"/g)].map(([, brand, version]) => ({
      brand,
      version,
    })),
    mobile: of("sec-ch-ua-mobile") === "?1",
    platform: (of("sec-ch-ua-platform") ?? "").replace(/^"|"$/g, ""),
    platformVersion: "",
    architecture: "",
    model: "",
  };
}

export class Page {
  readonly engine: Engine;
  readonly rules: PageRules;
  readonly #forwarder: Forwarder;
  readonly clock: Clock;
  readonly given: Given;
  readonly loads = new Map<string, Loading>();
  readonly scripts = new Set<string>();
  readonly redirects: Redirect[] = [];
  /** The sessions of the page itself and of each frame that has one of its own, with the frame's name. */
  readonly frames = new Map<string, string>();
  readonly #stopped = new Set<string>();
  readonly #boxed = new Set<string>();
  session = "";
  frame = "";
  #moves = 0;
  #loaded = false;
  #quietSince: number | null = null;
  #restingSince: number | null = null;
  #over = false;
  #closed = false;
  /** Whether what the page goes to next is what the caller asked for. */
  #isAsked = false;
  /** Until when where the page goes is taken as the member's doing. */
  #membersUntil = 0;
  /** Whether the blank page that stands for a part's own is there. */
  #stands = false;
  seesScripts = false;
  /** Whether the engine showed the document it was given; it shows nothing of a file it would have saved. */
  shown = true;
  environment: {
    readonly window: { readonly width: number; readonly height: number } | null;
    readonly locale: string | null;
    readonly timeZone: string | null;
  } = { window: null, locale: null, timeZone: null };
  /** When the document's first request left. */
  left: string | null = null;
  /** The headers the document's first request went out with, once the engine tells of them. */
  sent: readonly Header[] | null = null;
  /** The document's own request, by the engine's name for it. */
  #main: string | null = null;
  #settle: (outcome: Answered | Failed) => void = () => {};
  /** What the document last came to: the answer it was given, or why there was none. */
  outcome: Promise<Answered | Failed>;
  /** The same, once it has come to it. */
  landed: Answered | Failed | null = null;
  /** In a sign-in, the entry in the engine's history of the page last shown, noted as it is shown: once a page is led on,
   *  the engine may already give the one it is led to as the one it is at, and may enter one that failed only some time
   *  after it tells of it. */
  #stoodAt: Promise<Fields | null> = Promise.resolve(null);
  /** Whether what the engine shows is its own page, for one that failed. */
  #isErrorShown = false;
  /** The entry of a page gone back to that had never been left, until the page is led on again. */
  #returnedTo: unknown = null;
  /** Told of each load as it ends. */
  ended: (load: Loading) => void = () => {};

  constructor(engine: Engine, context: Context, rules: PageRules) {
    this.engine = engine;
    this.given = engine.given;
    this.clock = new Clock(engine.given.now);
    this.#forwarder = context.forwarder;
    this.rules = rules;
    this.outcome = this.#fresh();
  }

  #fresh(): Promise<Answered | Failed> {
    this.landed = null;
    return new Promise((resolve) => {
      this.#settle = (outcome) => {
        this.landed = outcome;
        resolve(outcome);
      };
    });
  }

  send(method: string, params: Fields = {}, session = this.session, withinMs = COMMAND_MS): Promise<Fields> {
    return this.engine.cdp.send(method, params, session, withinMs);
  }

  /** Takes a page the engine opened, which waits, and holds it before it runs.
   *
   *  One that a link opened apart from its own page has nothing yet that could answer what is told it here: that comes
   *  with its document, which it can only ask for once it runs. So all is told in order, the last being to run, and only
   *  the hold on its requests, which the engine itself answers for, is waited for before that. */
  async take({ session, id, isApart }: Opened): Promise<void> {
    this.session = session;
    // A page's first frame goes by the page's own name.
    this.frame = id;
    this.frames.set(session, id);
    this.engine.cdp.listen(session, (event) => this.#heard(event));
    const withinMs = isApart ? STANDS_MS : COMMAND_MS;
    const tried = (method: string, params: Fields = {}): Promise<boolean> =>
      this.send(method, params, session, withinMs).then(
        () => true,
        () => false,
      );
    const window = this.rules.window ?? WINDOW;
    const mobile = hinted(this.rules.presenting.hints)?.mobile === true;
    const { locale } = this.rules;
    const told = Promise.all([
      tried("Emulation.setDeviceMetricsOverride", { ...window, deviceScaleFactor: 1, mobile }),
      locale === null ? false : tried("Emulation.setLocaleOverride", { locale }),
      tried("Emulation.setTimezoneOverride", { timezoneId: TIME_ZONE }),
      tried("Debugger.enable"),
      tried("Debugger.setSkipAllPauses", { skip: true }),
    ]);
    const { held, all } = this.#guard(session, withinMs);
    await held;
    const runs = this.send("Runtime.runIfWaitingForDebugger", {}, session, withinMs);
    const [[sized, spoken, zoned, seesScripts]] = await Promise.all([told, all, runs]);
    this.seesScripts = seesScripts;
    this.environment = {
      window: sized ? { width: window.width, height: window.height } : null,
      locale: spoken ? locale : null,
      timeZone: zoned ? TIME_ZONE : null,
    };
  }

  /** Holds every request of a page or frame, and of whatever it starts, before it can send one: `held` once its requests
   *  are, and `all` once all else is in force. */
  // canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
  // canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
  #guard(session: string, withinMs = COMMAND_MS): { readonly held: Promise<unknown>; readonly all: Promise<unknown> } {
    const send = (method: string, params: Fields = {}) => this.send(method, params, session, withinMs);
    const { presenting, locale } = this.rules;
    const metadata = hinted(presenting.hints);
    const held = send("Fetch.enable", this.rules.part === undefined ? HOLDS : PART_HOLDS);
    const all = Promise.all([
      held,
      send("Network.enable", { maxTotalBufferSize: 256 * 1024 * 1024, maxResourceBufferSize: 64 * 1024 * 1024 }),
      send("Emulation.setUserAgentOverride", {
        userAgent: presenting.identification ?? NO_NAME,
        ...(metadata === null ? {} : { userAgentMetadata: metadata }),
        ...(locale === null ? {} : { acceptLanguage: locale }),
      }),
      send("Runtime.addBinding", { name: TOLD }),
      // Only a target told to report on its page runs the code in it, and a frame's page may be there already.
      send("Page.enable"),
      send("Runtime.enable"),
      send("Page.addScriptToEvaluateOnNewDocument", { source: HOLD_BACK, runImmediately: true }),
      // A socket is no request the engine holds, and the first page shown may open one before this is in force.
      send("Network.setBlockedURLs", { urls: ["ws://*", "wss://*"] }),
      send("Target.setAutoAttach", { autoAttach: true, waitForDebuggerOnStart: true, flatten: true }),
    ]);
    // Each is waited for in its turn, and may fail before it is.
    all.catch(() => {});
    return { held, all };
  }

  /** Holds a worker of a page's, whose requests the engine hands over with the page's own. */
  async #guardWorker(session: string): Promise<void> {
    const send = (method: string, params: Fields = {}) => this.send(method, params, session);
    await send("Network.enable");
    await send("Network.setUserAgentOverride", { userAgent: this.rules.presenting.identification ?? NO_NAME });
    await send("Runtime.evaluate", { expression: HOLD_BACK_WORKER });
  }

  /** Has the page go to an address, by whose wish `by` says. */
  go(address: string, by: "asked" | "member"): void {
    this.#isAsked = by === "asked";
    this.#membersUntil = by === "asked" ? 0 : Number.POSITIVE_INFINITY;
    this.#returnedTo = null;
    this.outcome = this.#fresh();
    if (!this.mayAsk(address)) return this.#settle("not-https");
    this.send("Page.navigate", { url: address }, this.session, 600_000)
      .then((went) => {
        if (textIn(went, "errorText") !== null && this.landed === null) this.#settle(this.#failure(address));
      })
      .catch(() => this.#settle("unreachable"));
  }

  /** Notes the entry of the page now shown, which is of this address, whatever the engine is already led on to. */
  #notesShown(address: string): void {
    if (this.rules.told === undefined) return;
    const isOf = (entry: Fields | undefined): entry is Fields =>
      entry !== undefined && textIn(entry, "url") === address;
    const noted = async (): Promise<Fields | null> => {
      const { entries, at } = await this.#history();
      if (isOf(entries[at])) return entries[at];
      // It may be told of a moment before it is entered.
      await sleep(this.given, POLL_MS);
      const then = await this.#history();
      return isOf(then.entries[then.at]) ? (then.entries[then.at] ?? null) : (then.entries.findLast(isOf) ?? null);
    };
    this.#stoodAt = noted().catch(() => null);
  }

  async #history(): Promise<{ readonly entries: readonly Fields[]; readonly at: number }> {
    const history = await this.send("Page.getNavigationHistory");
    return { entries: listIn(history, "entries"), at: Number(history.currentIndex) };
  }

  /** Notes that a page is shown which nothing was asked for anew. */
  #showsAgain(address: string, session: string): void {
    this.#settle({ address, status: 200, headers: [], request: "", session, led: true, newer: false, over: null });
  }

  /** Goes back to the page before, or, from what could not be opened, to the page it was to be opened from; and says
   *  whether there is one. Where going back is what failed, it goes further back, as long as there is a page there. */
  async back(): Promise<boolean> {
    const stood = typeof this.landed === "string" ? await this.#stoodAt : null;
    const { entries, at } = await this.#history();
    const addressOf = (entry: Fields | null | undefined): string => {
      const address = entry ? (textIn(entry, "url") ?? "") : "";
      return address === "about:blank" ? "" : address;
    };
    const from = stood === null ? -1 : entries.findIndex(({ id }) => id === stood.id);
    // What failed may have taken its place.
    if (addressOf(stood) !== "" && from < 0) {
      this.go(addressOf(stood), "member");
      return true;
    }
    const isBehind = stood === null || from > at || (from === at && this.#isErrorShown);
    const place = isBehind && (from <= at || addressOf(entries[at - 1]) !== "") ? at - 1 : from;
    const entry = entries[place];
    const address = addressOf(entry);
    if (entry === undefined || address === "") return false;
    const isThere = place === at && !this.#isErrorShown;
    if (isThere) this.#returnedTo = entry.id;
    await this.send("Page.navigateToHistoryEntry", { entryId: entry.id });
    // The engine gives up what was to come, and tells nothing of a page that it never left.
    if (isThere && !this.#isErrorShown && typeof this.landed === "string") this.#showsAgain(address, this.session);
    return true;
  }

  /** The engine shows its own page for one that failed too far on to be given up. It stands in the way of the page gone
   *  back to; or it is that page which failed. */
  async #errorShown(): Promise<void> {
    const entryId = this.#returnedTo;
    if (entryId !== null) {
      const { entries, at } = await this.#history();
      if (this.#returnedTo !== entryId) return;
      this.#returnedTo = null;
      if (entries[at]?.id !== entryId) return void (await this.send("Page.navigateToHistoryEntry", { entryId }));
    }
    // It is never shown as the source's, though the source had begun to answer.
    if (this.rules.told === undefined || this.landed === null || typeof this.landed === "string") return;
    this.outcome = this.#fresh();
    this.#settle("unreachable");
  }

  // canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
  mayAsk(address: string): boolean {
    return /^https:/i.test(address) || (this.rules.unprotected && /^http:/i.test(address));
  }

  /** Shows the blank page that stands for the one a part is asked as of, and has it load the part by code that comes to
   *  an end once the part was loaded or could not be. */
  async standIn(code: string): Promise<void> {
    this.#isAsked = true;
    await this.send("Page.navigate", { url: this.rules.part?.of ?? "" });
    // The answer to going there comes before the page is all there.
    await this.evaluate(
      `new Promise((there) => document.readyState === "complete" ? there() : addEventListener("load", there))`,
    );
    this.#stands = true;
    // A page may be kept from loading a part at all, as one whose own connection is protected is from what is not.
    void this.evaluate(code)
      .catch(() => {})
      .then(() => {
        if (this.#main === null) this.#settle("unreachable");
      });
  }

  #failure(address: string): Failed {
    return this.#forwarder.why(address) ?? "unreachable";
  }

  /** Waits for the document's answer, no longer than given from when its request left. */
  async answer(withinMs: number): Promise<Answered | Failed> {
    const { outcome } = this;
    const late = async (): Promise<Failed> => {
      while (this.landed === null && !this.engine.ended && !this.#closed) {
        await sleep(this.given, POLL_MS);
        // Counted from the last request of it that left: each redirect is a request of its own.
        if (this.#leftAt !== null && this.clock.now() - this.#leftAt >= withinMs) break;
      }
      return "no-answer";
    };
    return Promise.race([outcome, late()]);
  }
  #leftAt: number | null = null;

  /** Waits until the page is at rest, or the time given is over. */
  // canon:61jach — A rendered capture's completeness is stated apart from its grade
  async rest(withinMs: number): Promise<RenderEnded> {
    const until = this.clock.now() + withinMs;
    for (;;) {
      const now = this.clock.now();
      if (typeof this.landed === "string" || now >= until || this.engine.ended || this.#closed) return "timed-out";
      const open = [...this.loads.values()].filter(({ outcome }) => outcome === "still-open");
      const young = open.filter(({ since }) => now - since < LONG_OPEN_MS);
      this.#quietSince = open.length === 0 ? (this.#quietSince ?? now) : null;
      this.#restingSince = young.length === 0 ? (this.#restingSince ?? now) : null;
      if (this.#loaded && this.#quietSince !== null && now - this.#quietSince >= QUIET_MS) return "settled";
      if (this.#loaded && this.#restingSince !== null && now - this.#restingSince >= QUIET_MS && open.length > 0)
        return "settled-with-open-requests";
      await sleep(this.given, POLL_MS);
    }
  }

  /** What an expression comes to in a frame's own code, or in a world apart from it. */
  async evaluate(expression: string, session = this.session): Promise<unknown> {
    const got = await this.send(
      "Runtime.evaluate",
      { expression, returnByValue: true, awaitPromise: true },
      session,
      COMMAND_MS * 4,
    );
    if (got.exceptionDetails !== undefined) throw new EngineFault("could not run a page's code");
    return fieldsOf(got.result).value;
  }

  /** Every frame of the page, the page's own first: the session it is told of in, and its name. */
  async everyFrame(): Promise<readonly { readonly session: string; readonly frame: string }[]> {
    const found: { readonly session: string; readonly frame: string }[] = [];
    const walk = (session: string, at: Fields): void => {
      found.push({ session, frame: textIn(fieldsOf(at.frame), "id") ?? "" });
      for (const child of listIn(at, "childFrames")) walk(session, child);
    };
    for (const session of this.frames.keys()) {
      const tree = await this.send("Page.getFrameTree", {}, session).catch(() => null);
      if (tree !== null) walk(session, fieldsOf(tree.frameTree));
    }
    return found;
  }

  /** What an expression comes to in a frame, in a world of our own that its page has no part in. */
  async evaluateIn({ session, frame }: { readonly session: string; readonly frame: string }, expression: string) {
    const world = await this.send("Page.createIsolatedWorld", { frameId: frame }, session);
    const got = await this.send(
      "Runtime.evaluate",
      { expression, returnByValue: true, contextId: world.executionContextId },
      session,
    );
    return fieldsOf(got.result).value;
  }

  /** Tells of no more loads. */
  finish(): void {
    this.#over = true;
  }

  /** Closes the page. Whoever waits for it waits no longer. */
  close(): void {
    this.#closed = true;
    this.finish();
    for (const session of this.frames.keys()) this.engine.cdp.forget(session);
    // Closed so, it asks its visitor nothing before it goes. A page's own name is its first frame's.
    void this.engine.cdp.send("Target.closeTarget", { targetId: this.frame }).catch(() => {});
  }

  // ---- what the engine reports ----

  #heard({ method, params, session }: EngineEvent): void {
    if (session === null) return;
    switch (method) {
      case "Fetch.requestPaused":
        void this.#paused(params, session).catch(() => {});
        return;
      case "Fetch.authRequired":
        void this.#asksBox(params, session).catch(() => {});
        return;
      case "Target.attachedToTarget": {
        const child = textIn(params, "sessionId");
        if (child !== null) this.#adopt(child, fieldsOf(params.targetInfo));
        return;
      }
      case "Target.detachedFromTarget": {
        const child = textIn(params, "sessionId");
        if (child !== null) this.frames.delete(child);
        return;
      }
      case "Network.requestWillBeSent":
        this.#began(params, session);
        return;
      case "Network.requestWillBeSentExtraInfo":
        if (textIn(params, "requestId") === this.#main) this.sent ??= headerList(fieldsOf(params.headers));
        return;
      case "Network.responseReceived":
        this.#answered(params);
        return;
      case "Network.loadingFinished":
        this.#ended(textIn(params, "requestId"), "completed");
        return;
      case "Network.loadingFailed":
        this.#failed(params);
        return;
      case "Network.webSocketCreated": {
        const [id, address] = [textIn(params, "requestId"), textIn(params, "url")];
        if (id !== null && address !== null && !this.#over)
          this.ended({ ...this.#load(id, socketAddress(address), session, "websocket"), outcome: "blocked" });
        return;
      }
      case "Page.frameNavigated": {
        const frame = fieldsOf(params.frame);
        if (textIn(frame, "id") !== this.frame) return;
        this.#isErrorShown = textIn(frame, "unreachableUrl") !== null;
        if (this.#isErrorShown) return void this.#errorShown().catch(() => {});
        const address = textIn(frame, "url") ?? "";
        this.#notesShown(address + (textIn(frame, "urlFragment") ?? ""));
        // A page gone back to may be shown as it was left, with no request of its own.
        if (typeof this.landed === "string" && /^https:/i.test(address)) this.#showsAgain(address, session);
        return;
      }
      case "Page.navigatedWithinDocument":
        if (textIn(params, "frameId") === this.frame) this.#notesShown(textIn(params, "url") ?? "");
        return;
      case "Page.loadEventFired":
        // A frame tells of its own.
        if (session === this.session) this.#loaded = true;
        return;
      case "Page.javascriptDialogOpening":
        this.#asks(textIn(params, "type"), textIn(params, "message") ?? "", session);
        return;
      case "Page.javascriptDialogClosed":
        this.rules.told?.({ what: "question-over" });
        return;
      case "Runtime.bindingCalled":
        if (textIn(params, "name") === TOLD)
          this.rules.told?.({ what: params.payload === "other-app" ? "other-app" : "passkey" });
        return;
      case "Debugger.scriptParsed": {
        const address = textIn(params, "url");
        if (address) this.scripts.add(address);
        return;
      }
    }
  }

  /** Meets a dialog, which holds the page until it is answered. One that only says something is told and let go. Whether
   *  to leave a page is never asked: whoever goes on from it means to. Any other question is for whoever is there to
   *  answer it, and where nobody is, the answer is no. */
  // canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
  #asks(kind: string | null, text: string, session: string): void {
    const answer = (accept: boolean, promptText = ""): void =>
      void this.send("Page.handleJavaScriptDialog", { accept, promptText }, session).catch(() => {});
    const { told } = this.rules;
    if (kind === "beforeunload") return answer(true);
    if (kind === "alert" || told === undefined) {
      answer(false);
      return told?.({ what: "dialog", text });
    }
    told({ what: "question", asks: kind === "prompt" ? "words" : "yes-or-no", text, answer, session });
  }

  /** Holds what the page started. A target that cannot be held is left waiting, so it sends nothing. */
  #adopt(session: string, info: Fields): void {
    const frame = textIn(info, "type") === "iframe";
    this.engine.cdp.listen(session, (event) => this.#heard(event));
    void (frame ? this.#guard(session).all : this.#guardWorker(session))
      .then(() => {
        if (frame) this.frames.set(session, textIn(info, "targetId") ?? "");
        return this.send("Runtime.runIfWaitingForDebugger", {}, session);
      })
      .catch(() => {});
  }

  /** Whether what the engine reports is of the page's document, or of the one thing it is there to load. */
  #isMain(params: Fields): boolean {
    if (this.rules.part === undefined) {
      const kind = textIn(params, "resourceType") ?? textIn(params, "type");
      return kind === DOCUMENT && textIn(params, "frameId") === this.frame;
    }
    const id = textIn(params, "networkId") ?? textIn(params, "requestId");
    if (this.#main !== null) return id === this.#main;
    if (!this.#stands) return false;
    return textIn(fieldsOf(params.request), "url") === this.rules.part.sought;
  }

  #began(params: Fields, session: string): void {
    const id = textIn(params, "requestId");
    const address = textIn(fieldsOf(params.request), "url");
    if (id !== null && this.#isMain(params)) this.#main = id;
    if (this.#over || id === null || address === null || isData(address)) return;
    const before = this.loads.get(id);
    if (before !== undefined && params.redirectResponse !== undefined) {
      const response = fieldsOf(params.redirectResponse);
      const status = Number(response.status) || before.status;
      const mementoDatetime = mementoIn(response);
      const hop: Loading = { ...before, outcome: "completed", status, mementoDatetime, redirected: true };
      this.loads.set(`${id} ${this.loads.size}`, hop);
      this.ended(hop);
      if (status !== null && !this.#isMain(params)) this.#tellAnswered(before.address, status, response);
    }
    this.loads.set(id, this.#load(id, address, session, textIn(params, "type") ?? "other"));
  }

  #load(id: string, address: string, session: string, kind: string): Loading {
    return {
      id,
      address,
      // It is no older than its ruling: until then it has not left.
      since: Number.POSITIVE_INFINITY,
      session,
      kind: kind.toLowerCase(),
      outcome: "still-open",
      status: null,
      mementoDatetime: null,
      redirected: false,
    };
  }

  #tellAnswered(address: string, status: number, response: Fields): void {
    this.rules.answered(hostOf(address), status, headerIn(response, "retry-after"));
  }

  #answered(params: Fields): void {
    const response = fieldsOf(params.response);
    const status = Number(response.status) || null;
    const load = this.loads.get(textIn(params, "requestId") ?? "");
    if (load === undefined || status === null) return;
    load.status = status;
    load.mementoDatetime = mementoIn(response);
    // The document's own answer is told of as it comes, before the page is given it.
    // A blank page that stands for another was answered by nobody.
    if (!this.#isMain(params) && this.rules.part === undefined)
      this.#tellAnswered(textIn(response, "url") ?? "", status, response);
  }

  #failed(params: Fields): void {
    const id = textIn(params, "requestId");
    const load = id === null ? undefined : this.loads.get(id);
    const isPrivate = load !== undefined && !isData(load.address) && this.#failure(load.address) === "private-address";
    if (id !== null && id === this.#main && load !== undefined && this.landed === null && !this.#stopped.has(id))
      this.#settle(this.#failure(load.address));
    if (id !== null && id === this.#main && this.landed !== null && this.#moves > 0) {
      this.shown = false;
      this.#loaded = true;
    }
    this.#ended(id, isPrivate || (id !== null && this.#stopped.has(id)) ? "blocked" : "failed");
  }

  #ended(id: string | null, outcome: "completed" | "failed" | "blocked"): void {
    const load = id === null ? undefined : this.loads.get(id);
    if (this.#over || load === undefined || load.outcome !== "still-open") return;
    load.outcome = outcome;
    this.ended(load);
  }

  // ---- what is let go ----

  async #paused(params: Fields, session: string): Promise<void> {
    const requestId = textIn(params, "requestId");
    if (params.responseStatusCode !== undefined) return this.#answers(params, session);
    if (params.responseErrorReason !== undefined) {
      if (this.rules.part !== undefined && this.#isMain(params)) this.#settle("unreachable");
      await this.send("Fetch.failRequest", { requestId, errorReason: params.responseErrorReason }, session);
      return;
    }
    const request = fieldsOf(params.request);
    const address = textIn(request, "url") ?? "";
    if (isData(address)) return void (await this.send("Fetch.continueRequest", { requestId }, session));
    const main = this.#isMain(params);
    if (this.rules.part !== undefined && !main) return this.#stand(params, session, address);
    const network = textIn(params, "networkId");
    const first = main && this.#moves++ === 0;
    const redirected = textIn(params, "redirectedRequestId") !== null;
    if (main) this.#returnedTo = null;
    if (main) this.#arriving(redirected);
    const by = redirected ? "redirect" : main ? this.#whose() : "page";
    const ruled = await this.#ruling(params, address, main, by);
    if (typeof ruled === "string") {
      if (network !== null) this.#stopped.add(network);
      if (main) this.#settle(ruled);
      else if (textIn(params, "resourceType") === DOCUMENT)
        this.rules.told?.({ what: "not-opened", why: ruled, address });
      await this.send("Fetch.failRequest", { requestId, errorReason: "BlockedByClient" }, session);
      return;
    }
    if (main) {
      await this.rules.arriving(address);
      this.left ??= new Date(this.given.now()).toISOString();
      this.#leftAt = this.clock.now();
    }
    this.#forwarder.admit(ruled.to ?? address);
    this.engine.letGo(network, ruled.to ?? address);
    const load = network === null ? undefined : this.loads.get(network);
    if (load !== undefined) load.since = this.clock.now();
    await this.send(
      "Fetch.continueRequest",
      {
        requestId,
        ...(ruled.to === null ? {} : { url: ruled.to }),
        headers: this.#headers(headerList(fieldsOf(request.headers)), ruled.to ?? address, first),
      },
      session,
    );
  }

  /** Gives a blank page for the one a part is asked as of, and nothing for all else it would load by itself. */
  async #stand(params: Fields, session: string, address: string): Promise<void> {
    const requestId = textIn(params, "requestId");
    const blank = textIn(params, "resourceType") === DOCUMENT && address === this.rules.part?.of;
    await (blank
      ? this.send(
          "Fetch.fulfillRequest",
          {
            requestId,
            responseCode: 200,
            responseHeaders: [{ name: "content-type", value: "text/html; charset=utf-8" }],
            body: BLANK,
          },
          session,
        )
      : this.send("Fetch.failRequest", { requestId, errorReason: "BlockedByClient" }, session));
  }

  /** Begins what the document comes to anew, where it moves on by itself once it has come to something. */
  #arriving(redirected: boolean): void {
    this.#loaded = false;
    this.shown = true;
    if (this.landed !== null && !redirected) this.outcome = this.#fresh();
  }

  async #ruling(
    params: Fields,
    address: string,
    main: boolean,
    by: Leaving["by"],
  ): Promise<Failed | { readonly to: string | null }> {
    if (!this.mayAsk(address)) return "not-https";
    const kind = (textIn(params, "resourceType") ?? "other").toLowerCase();
    const ruling = await this.clock.standing(() =>
      this.rules.rule({ address, for: main && this.rules.part === undefined ? "document" : "part", by, kind }),
    );
    if (!ruling.go) return "stopped";
    return ruling.to === null || this.mayAsk(ruling.to) ? { to: ruling.to } : "not-https";
  }

  /** Has where the page goes next be told as the member's doing, who acts on it now. */
  byMember(): void {
    this.#membersUntil = this.clock.now() + ACT_MS;
  }

  /** Whether the member acted on it just now, and it has gone nowhere since. */
  get isMembers(): boolean {
    return this.clock.now() < this.#membersUntil;
  }

  /** By whose wish the page goes where it is going, which counts for this one going alone. */
  #whose(): "asked" | "member" | "page" {
    const by = this.#isAsked ? "asked" : this.isMembers ? "member" : "page";
    this.#isAsked = false;
    this.#membersUntil = 0;
    return by;
  }

  /** The headers a request goes out with: the member's browser identification and hints for the engine's own, and a key
   *  to its own host alone. */
  // canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
  // canon:drdgpk — Supply your own source login so a refused capture can succeed
  #headers(given: readonly Header[], address: string, first: boolean): readonly Header[] {
    const { presenting, lead, key } = this.rules;
    const added = [
      ...(first ? lead : []),
      // Left out, the engine would put its own back.
      { name: "user-agent", value: presenting.identification ?? "" },
      // No browser gives its hints over a connection that is not protected.
      ...(/^https:/i.test(address) ? presenting.hints : []),
      ...(key !== null && key.host === hostOf(address) ? [key.header] : []),
    ];
    const taken = new Set([...added, ...(key === null ? [] : [key.header])].map(({ name }) => name));
    return [...given.filter(({ name }) => !/^sec-ch-/.test(name) && !taken.has(name)), ...added];
  }

  /** Rules on an answer as it arrives, before the page is given it. */
  async #answers(params: Fields, session: string): Promise<void> {
    const requestId = textIn(params, "requestId") ?? "";
    const address = textIn(fieldsOf(params.request), "url") ?? "";
    const status = Number(params.responseStatusCode);
    const headers = listIn(params, "responseHeaders").map(({ name, value }) => ({
      name: String(name).toLowerCase(),
      value: String(value),
    }));
    if (this.#isMain(params)) {
      const retry = headers.find(({ name }) => name === "retry-after")?.value ?? null;
      this.rules.answered(hostOf(address), status, retry);
      const to = headers.find(({ name }) => name === "location")?.value ?? "";
      if (isRedirect(status, headers)) {
        this.redirects.push({ from: address, to: URL.canParse(to, address) ? new URL(to, address).href : to, status });
      } else {
        const names = listIn(params, "responseHeaders").map(({ name }) => String(name));
        const answered: Answered = {
          address,
          status,
          headers,
          request: requestId,
          session,
          led: this.#moves > 1,
          newer: names.every((name) => name === name.toLowerCase()),
          over: this.#forwarder.passing(address),
        };
        const takes = this.rules.takesBytes(answered);
        this.#settle(answered);
        // Its bytes are read by whoever waits for them, and the request then ends there.
        if (takes) return;
      }
    }
    const kept = headers.filter(({ name }) => !LEADS_AHEAD.test(name));
    if (kept.length === headers.length) await this.send("Fetch.continueRequest", { requestId }, session);
    else await this.send("Fetch.continueResponse", { requestId, responseCode: status, responseHeaders: kept }, session);
  }

  // canon:bm1s5j — The system's own capture works signed in, on a site with a sign-in form on its page included
  async #asksBox(params: Fields, session: string): Promise<void> {
    const requestId = textIn(params, "requestId") ?? "";
    const { source, origin } = fieldsOf(params.authChallenge);
    const again = this.#boxed.has(requestId);
    this.#boxed.add(requestId);
    const given =
      source === "Proxy" ? null : await this.clock.standing(() => this.rules.box(hostOf(String(origin)), again));
    await this.send(
      "Fetch.continueWithAuth",
      {
        requestId,
        authChallengeResponse:
          given === null
            ? { response: "CancelAuth" }
            : { response: "ProvideCredentials", username: given.name, password: given.password },
      },
      session,
    );
  }

  /** The bytes of an answer that was held for them, as they arrive. Leaving off before the end ends the request. */
  async *bytes(answered: Answered): AsyncGenerator<Uint8Array> {
    const { request: requestId, session } = answered;
    let handle: string | null = null;
    try {
      handle = textIn(await this.send("Fetch.takeResponseBodyAsStream", { requestId }, session), "stream");
      for (;;) {
        const read = await this.send("IO.read", { handle, size: 256 * 1024 }, session, 600_000);
        const data = textIn(read, "data") ?? "";
        if (data !== "") yield Buffer.from(data, read.base64Encoded === true ? "base64" : "utf8");
        if (read.eof === true) return;
      }
    } finally {
      if (handle !== null) void this.send("IO.close", { handle }, session).catch(() => {});
      void this.send("Fetch.failRequest", { requestId, errorReason: "Aborted" }, session).catch(() => {});
    }
  }

  /** Gives the page an answer that was held, once its bytes have been looked at. */
  async show(answered: Answered): Promise<void> {
    await this.send("Fetch.continueRequest", { requestId: answered.request }, answered.session);
  }
}

/** Opens a page in a context, held before it runs. */
export async function openPage(engine: Engine, context: Context, rules: PageRules): Promise<Page> {
  const page = new Page(engine, context, rules);
  await page.take(await context.page());
  return page;
}
