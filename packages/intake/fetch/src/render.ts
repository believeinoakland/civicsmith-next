// A page as a visitor's browser shows it. Every request the page makes is held in the browser until this package has
// judged its address, so the page reaches nothing a fetch would not; and a page an archive served is shown from that
// archive's copies alone.
import { captureLimits } from "@civicsmith/found-html-capture";
import { readBounds } from "@civicsmith/found-runtime-limits";
import { type Accepted, type Instant, instantAt, type Refused } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type {
  Fetching,
  FetchRefusal,
  Header,
  Order,
  PublicAddress,
  RenderEmpty,
  Rendered,
  RenderLoad,
  RenderUnavailable,
  RenderWaits,
  Visit,
  VisitOver,
} from "../contract.ts";
import { heldOwn, hostOf, readPublicAddress, shownAddress } from "./address.ts";
import { mayBring } from "./archive.ts";
import { keyOf } from "./attempts.ts";
import {
  type BrowserEvent,
  BrowserFault,
  BrowserSession,
  type Fields,
  fieldsOf,
  isBinding,
  NoSession,
  textIn,
} from "./browser-session.ts";
import { failed, isAddress, ledTo, REDIRECTS_MOST, refusalOf } from "./exchange.ts";
import { headerOf } from "./headers.ts";
import { HOLD_BACK, socketAddress } from "./held-back.ts";
import { ARCHIVE, copyAt, httpsForm, rawCopy, replayed, stampOf } from "./memento.ts";
import { covers, madeOf } from "./order.ts";
import { accept, refuse } from "./outcome.ts";
import { cooling, type Held, heard, heldRefusal } from "./pace.ts";
import { bytesOf, parseAddress, sleep, utf8 } from "./platform.ts";
import { FetchState, runIn } from "./state.ts";
import { RENDERING } from "./tables.ts";
import { type Visiting, visiting } from "./visits.ts";

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

/** How much the team's copy renders: so long a day, so many pages at once. */
const DAY_ALLOWANCE = 20 * MINUTE;
const AT_ONCE = 10;
/** How long a page is given: to be reached, and then to come to rest. Both are set aside before it begins. */
const REACH_MS = 10_000;
const REST_MS = 15_000;
const RESERVED_MS = REACH_MS + REST_MS;
/** How long a rendering holds its place if it never says that it ended. */
const PLACE_MS = 2 * MINUTE;

/** A page is at rest once nothing was in flight for so long. */
const QUIET_MS = 500;
/** A request open for so long is one the page holds open by design. */
const LONG_OPEN_MS = 4000;
const POLL_MS = 25;
/** How long one command that lets a request go, or stops it, may take. */
const COMMAND_MS = 5000;
/** How long the bodies still to be handed over may take after the page is at rest, and how many are read at once. */
const BODIES_MS = 10_000;
const LANES = 3;

const WINDOW = { width: 1280, height: 800 } as const;
const TIME_ZONE = "UTC";
const LANGUAGE = /^[A-Za-z]{2,3}(?:-[A-Za-z0-9]{1,8})*$/;

const DOCUMENT_BYTES = readBounds.render.dom_bytes.standard;

// ---- the day's allowance ----

/** Takes a place for one rendering, setting aside the time it may take; or answers when to ask again. */
// canon:amzw46 — A claim carries its time and expires by itself
function takePlace(state: FetchState): { readonly place: string } | { readonly until: Instant } {
  const now = state.now();
  const day = Math.floor(now / DAY) * DAY;
  return state.write(null, (tx) => {
    runIn(tx, sql`DELETE FROM ${RENDERING} WHERE until_ms < ${now - 2 * DAY}`);
    const [held] = runIn(
      tx,
      sql`SELECT COUNT(*) FILTER (WHERE until_ms > ${now}) AS open, MIN(until_ms) FILTER (WHERE until_ms > ${now}) AS first, COALESCE(SUM(spent) FILTER (WHERE began >= ${day}), 0) AS spent FROM ${RENDERING}`,
    );
    if (Number(held?.open) >= AT_ONCE) return { until: instantAt(Number(held?.first), "millisecond") };
    if (Number(held?.spent) + RESERVED_MS > DAY_ALLOWANCE) return { until: instantAt(day + DAY, "millisecond") };
    const place = `rendering-${state.drawn(8)}`;
    runIn(
      tx,
      sql`INSERT INTO ${RENDERING} (rendering, began, until_ms, spent) VALUES (${place}, ${now}, ${now + PLACE_MS}, ${RESERVED_MS})`,
    );
    return { place };
  });
}

const leavePlace = (state: FetchState, rendering: string): void => {
  const now = state.now();
  state.put(sql`UPDATE ${RENDERING} SET until_ms = ${now}, spent = ${now} - began WHERE rendering = ${rendering}`);
};

// ---- one page's loads ----

type Load = {
  readonly id: string;
  readonly address: string;
  readonly since: number;
  readonly target: string | null;
  kind: string;
  outcome: RenderLoad["outcome"];
  status: number | null;
  /** Whether it was answered by a redirect, which has no body of its own. */
  redirected: boolean;
};

type Take = (load: RenderLoad) => Promise<void>;

/** Hands each load over once it ends, one at a time, with its bytes where the browser gives them. What is read is held
 *  to the bounds a page's parts are captured within. */
// canon:pwc60v — A Worker has a 128 MB memory ceiling
class HandingOver {
  readonly #session: BrowserSession;
  readonly #take: Take;
  readonly #queue: Load[] = [];
  #reading = 0;
  #count = 0;
  #bytes = 0;
  #handing: Promise<void> = Promise.resolve();
  /** Whether nothing more is handed over: the page is refused, or its answer given. */
  #dropped = false;
  #fault: { readonly why: unknown } | null = null;

  constructor(session: BrowserSession, take: Take) {
    this.#session = session;
    this.#take = take;
  }

  offer(load: Load): void {
    if (this.#dropped) return;
    this.#queue.push(load);
    this.#pump();
  }

  /** Waits for what was offered, no longer than given; what is left is handed over without its bytes. */
  async finish(withinMs: number, now: () => number): Promise<void> {
    const end = now() + withinMs;
    while ((this.#queue.length > 0 || this.#reading > 0) && now() < end && this.#fault === null) await sleep(POLL_MS);
    for (const load of this.#queue.splice(0)) this.#hand(load, null);
    await this.#settled();
  }

  /** Hands nothing more over, and waits for what is under way, so that none of it outlasts the answer. */
  // canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
  async drop(): Promise<void> {
    this.#dropped = true;
    this.#queue.length = 0;
    await this.#settled();
  }

  /** Waits for the reads under way, each of which the browser is given so long for, and for what they are handed to. */
  async #settled(): Promise<void> {
    while (this.#reading > 0) await sleep(POLL_MS);
    await this.#handing;
    if (this.#fault !== null) throw this.#fault.why;
  }

  #pump(): void {
    while (this.#reading < LANES && this.#queue.length > 0) {
      const load = this.#queue.shift() as Load;
      this.#reading++;
      void this.#read(load).then((bytes) => {
        this.#reading--;
        this.#hand(load, bytes);
        this.#pump();
      });
    }
  }

  async #read(load: Load): Promise<Uint8Array | null> {
    if (load.outcome !== "completed" || load.redirected) return null;
    if (this.#count >= captureLimits.count || this.#bytes >= captureLimits.budgetBytes) return null;
    try {
      const got = await this.#session.send("Network.getResponseBody", { requestId: load.id }, load.target, COMMAND_MS);
      const body = textIn(got, "body");
      if (body === null || body.length > captureLimits.partBytes * 2) return null;
      const bytes = got.base64Encoded === true ? bytesOf(body) : utf8(body);
      if (bytes === null || bytes.length > captureLimits.partBytes) return null;
      this.#count++;
      this.#bytes += bytes.length;
      return bytes;
    } catch {
      return null;
    }
  }

  #hand({ address, kind, outcome, status }: Load, bytes: Uint8Array | null): void {
    this.#handing = this.#handing.then(async () => {
      if (this.#fault !== null || this.#dropped) return;
      try {
        await this.#take({ address, kind, outcome, status, bytes });
      } catch (why) {
        this.#fault = { why };
      }
    });
  }
}

// ---- the page ----

const HOLDS_ALL = { patterns: [{ urlPattern: "*", requestStage: "Request" }] };

type Astray = Extract<FetchRefusal, { readonly code: "redirect_refused" }>;

/** What the browser is told of a request it holds: to let it go, to another address and with other headers; or not. */
type Ruling = { readonly go: { readonly url?: string; readonly host: string } } | { readonly stop: Held | null };

const MAIN = "Document";
/** What the browser is told to present for a member whose own browser presents nothing: it takes an empty text as no
 *  word on the matter, and presents itself. */
const NO_NAME = " ";
const isData = (address: string): boolean => /^(?:data|blob|about):/i.test(address);

/** Whether a request is for a list of pages to fetch ahead, which a page may name in a header: the browser then fetches
 *  them by itself, held by nothing. It gives such a list no kind, and asks for it as for anything at all. */
const listsAhead = (params: Fields): boolean =>
  textIn(params, "resourceType") === "Other" &&
  Object.entries(fieldsOf(fieldsOf(params.request).headers)).some(
    ([name, value]) => name.toLowerCase() === "accept" && value === "*/*",
  );

class Page {
  readonly #state: FetchState;
  readonly #session: BrowserSession;
  readonly #under: Visiting;
  readonly #loads = new Map<string, Load>();
  readonly #scripts = new Set<string>();
  readonly #handing: HandingOver;
  readonly #stopped = new Set<string>();
  /** What was let go, by the browser's name for the request, or its address where it has none. */
  readonly #let = new Set<string>();
  #target: string | null = null;
  #frame: string | null = null;
  #moves = 0;
  #loaded = false;
  #quietSince: number | null = null;
  #restingSince: number | null = null;
  /** Whether every load has been handed over, so that one ending now is told of no more. */
  #over = false;
  seesScripts = false;
  /** The address the page's document was last let go to. */
  landed: string;
  status: { readonly status: number; readonly headers: readonly Header[]; readonly until: Instant | null } | null =
    null;
  astray: Astray | null = null;
  held: Held | null = null;

  constructor(state: FetchState, session: BrowserSession, under: Visiting, take: Take) {
    this.#state = state;
    this.#session = session;
    this.#under = under;
    this.landed = under.copied?.original ?? under.ready.order.address;
    this.#handing = new HandingOver(session, take);
    session.heard = (event) => this.#heard(event);
  }

  /** Holds every request of a target, and of whatever it starts, before it can send one. */
  // canon:f79d4s — Fetches are of public hosts over https only
  // canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
  async #guard(target: string, withinMs: () => number): Promise<void> {
    const send = (method: string, params: Fields = {}) => this.#session.send(method, params, target, withinMs());
    await send("Network.enable");
    await send("Emulation.setUserAgentOverride", { userAgent: this.#under.ready.identification ?? NO_NAME });
    await send("Fetch.enable", HOLDS_ALL);
    // Only a target told to report on its page runs the code in it, and a frame's page may be there already.
    await send("Page.enable");
    await send("Page.addScriptToEvaluateOnNewDocument", { source: HOLD_BACK, runImmediately: true });
    // A socket is no request the browser holds, and the first page shown may open one before this is in force.
    await send("Network.setBlockedURLs", { urls: ["ws://*", "wss://*"] });
    await send("Target.setAutoAttach", { autoAttach: true, waitForDebuggerOnStart: true, flatten: true });
  }

  /** Opens the page and answers the browser's refusal of it, if any. */
  async open(
    withinMs: () => number,
    locale: string | null,
  ): Promise<{
    readonly refused: boolean;
    readonly environment: Pick<Rendered, "engine" | "viewport" | "locale" | "timeZone">;
  }> {
    const session = this.#session;
    const version = await session.send("Browser.getVersion", {}, null, withinMs()).catch((): Fields => ({}));
    // What no page is named as asking for, such as a worker's own code, is held at the browser itself.
    await session.send("Fetch.enable", HOLDS_ALL, null, withinMs());
    // In a context of its own the browser opens no connection ahead for a page.
    const { browserContextId } = await session.send(
      "Target.createBrowserContext",
      { disposeOnDetach: true },
      null,
      withinMs(),
    );
    const made = await session.send("Target.createTarget", { url: "about:blank", browserContextId }, null, withinMs());
    const attached = await session.send(
      "Target.attachToTarget",
      { targetId: made.targetId, flatten: true },
      null,
      withinMs(),
    );
    const target = textIn(attached, "sessionId");
    if (target === null) throw new BrowserFault("attached no page");
    this.#target = target;
    const tried = (method: string, params: Fields = {}): Promise<boolean> =>
      session.send(method, params, target, withinMs()).then(
        () => true,
        () => false,
      );
    await session.send("Page.enable", {}, target, withinMs());
    const tree = fieldsOf((await session.send("Page.getFrameTree", {}, target, withinMs())).frameTree);
    this.#frame = textIn(fieldsOf(tree.frame), "id");
    const window = await tried("Emulation.setDeviceMetricsOverride", {
      ...WINDOW,
      deviceScaleFactor: 1,
      mobile: false,
    });
    const spoken = locale !== null && (await tried("Emulation.setLocaleOverride", { locale }));
    const zone = await tried("Emulation.setTimezoneOverride", { timezoneId: TIME_ZONE });
    this.seesScripts = await tried("Debugger.enable");
    if (this.seesScripts) await tried("Debugger.setSkipAllPauses", { skip: true });
    await this.#guard(target, withinMs);
    const went = await session.send("Page.navigate", { url: this.landed }, target, withinMs());
    return {
      refused: textIn(went, "errorText") !== null,
      environment: {
        engine: textIn(version, "product"),
        viewport: window ? WINDOW : null,
        locale: spoken ? locale : null,
        timeZone: zone ? TIME_ZONE : null,
      },
    };
  }

  /** Waits until the page is at rest, or the time given is over. */
  // canon:61jach — A rendered capture's completeness is stated apart from its grade
  async rest(until: number): Promise<Rendered["ended"]> {
    for (;;) {
      const now = this.#state.now();
      if (this.astray !== null || now >= until) return "timed_out";
      const open = [...this.#loads.values()].filter(({ outcome }) => outcome === "still_open");
      const young = open.filter(({ since }) => now - since < LONG_OPEN_MS);
      this.#quietSince = open.length === 0 ? (this.#quietSince ?? now) : null;
      this.#restingSince = young.length === 0 ? (this.#restingSince ?? now) : null;
      if (this.#loaded && this.#quietSince !== null && now - this.#quietSince >= QUIET_MS) return "settled";
      if (this.#loaded && this.#restingSince !== null && now - this.#restingSince >= QUIET_MS && open.length > 0)
        return "settled_with_open_requests";
      await sleep(POLL_MS);
    }
  }

  /** The document as it stands and where it is, or its size alone where that is over the bound. */
  async document(
    withinMs: number,
  ): Promise<{ readonly html: string | null; readonly size: number; readonly address: string }> {
    const expression = `(() => { const html = document.documentElement ? (document.doctype ? "<!DOCTYPE " + document.doctype.name + ">\\n" : "") + document.documentElement.outerHTML : ""; return JSON.stringify({ html: html.length > ${DOCUMENT_BYTES} ? null : html, size: html.length, address: location.href }); })()`;
    const got = await this.#session.send(
      "Runtime.evaluate",
      { expression, returnByValue: true },
      this.#target,
      withinMs,
    );
    let read: Fields = {};
    try {
      read = fieldsOf(JSON.parse(textIn(fieldsOf(got.result), "value") ?? "{}"));
    } catch {}
    return { html: textIn(read, "html"), size: Number(read.size ?? 0), address: textIn(read, "address") ?? "" };
  }

  /** Tells of no more loads, and waits for the telling under way. */
  drop(): Promise<void> {
    this.#over = true;
    return this.#handing.drop();
  }

  /** Hands over what is still open, and waits for the rest. */
  async handOver(): Promise<void> {
    this.#over = true;
    for (const load of this.#loads.values()) if (load.outcome === "still_open") this.#handing.offer({ ...load });
    await this.#handing.finish(BODIES_MS, () => this.#state.now());
  }

  /** Every origin but the page's own host that supplied its data or ran its code; and whether that could be seen. */
  // canon:3z3f4w — A rendered capture's authority is the host only when the host alone supplied it
  // canon:mfgg9y — Authority follows the data, not the code that rendered it
  origins(host: string): Pick<Rendered, "hostAlone" | "otherOrigins"> {
    const LAID_OUT = ["script", "stylesheet", "font"];
    const data = [...this.#loads.values()]
      .filter(({ outcome, kind }) => outcome === "completed" && !LAID_OUT.includes(kind))
      .map(({ address }) => address);
    const found = new Set<string>();
    for (const address of [...data, ...this.#scripts]) {
      const url = parseAddress(copyAt(address)?.original ?? address);
      if (url !== null && /^https?:$/.test(url.protocol) && hostOf(url.href) !== host)
        found.add(`https://${url.hostname}`);
    }
    const otherOrigins = [...found].sort();
    return { hostAlone: otherOrigins.length > 0 ? false : this.seesScripts ? true : null, otherOrigins };
  }

  // ---- what the browser reports ----

  #heard({ method, params, target }: BrowserEvent): void {
    switch (method) {
      case "Fetch.requestPaused":
        if (target === null) this.#pausedAgain(params);
        else this.#paused(params, target);
        return;
      case "Target.attachedToTarget": {
        const child = textIn(params, "sessionId");
        // A target that cannot be held is left waiting, so it sends nothing.
        if (child !== null)
          void this.#guard(child, () => COMMAND_MS)
            .then(() => this.#session.send("Runtime.runIfWaitingForDebugger", {}, child, COMMAND_MS))
            .catch(() => {});
        return;
      }
      case "Network.requestWillBeSent":
        this.#began(params, target);
        return;
      case "Network.responseReceived":
        this.#answered(params);
        return;
      case "Network.loadingFinished":
        this.#ended(textIn(params, "requestId"), "completed");
        return;
      case "Network.loadingFailed": {
        const id = textIn(params, "requestId");
        this.#ended(id, id !== null && this.#stopped.has(id) ? "blocked" : "failed");
        return;
      }
      case "Network.webSocketCreated": {
        const [id, address] = [textIn(params, "requestId"), textIn(params, "url")];
        if (id !== null && address !== null && !this.#over)
          this.#handing.offer({
            ...this.#load(id, socketAddress(address), target, "websocket"),
            outcome: "blocked",
          });
        return;
      }
      case "Page.loadEventFired":
        // A frame tells of its own.
        if (target === this.#target) this.#loaded = true;
        return;
      case "Page.javascriptDialogOpening":
        // A dialog holds the page until it is answered.
        void this.#session.send("Page.handleJavaScriptDialog", { accept: false }, target, COMMAND_MS).catch(() => {});
        return;
      case "Debugger.scriptParsed": {
        const address = textIn(params, "url");
        if (address) this.#scripts.add(address);
        return;
      }
    }
  }

  #began(params: Fields, target: string | null): void {
    const id = textIn(params, "requestId");
    const address = textIn(fieldsOf(params.request), "url");
    if (this.#over || id === null || address === null || isData(address)) return;
    const before = this.#loads.get(id);
    if (before !== undefined && params.redirectResponse !== undefined) {
      const hop: Load = {
        ...before,
        outcome: "completed",
        status: Number(fieldsOf(params.redirectResponse).status) || before.status,
        redirected: true,
      };
      this.#loads.set(`${id} ${this.#loads.size}`, hop);
      this.#handing.offer(hop);
    }
    this.#loads.set(id, this.#load(id, address, target, textIn(params, "type") ?? "other"));
  }

  #load(id: string, address: string, target: string | null, kind: string): Load {
    return {
      id,
      address,
      since: this.#state.now(),
      target,
      kind: kind.toLowerCase(),
      outcome: "still_open",
      status: null,
      redirected: false,
    };
  }

  #answered(params: Fields): void {
    const response = fieldsOf(params.response);
    const status = Number(response.status) || null;
    const load = this.#loads.get(textIn(params, "requestId") ?? "");
    if (load !== undefined) load.status = status;
    if (status === null) return;
    const headers = Object.entries(fieldsOf(response.headers)).map(
      ([name, value]): Header => ({ name: name.toLowerCase(), value: String(value) }),
    );
    const main = textIn(params, "type") === MAIN && textIn(params, "frameId") === this.#frame;
    // An archive's copy of a refusal says nothing of what the archive itself will bear.
    const asked = this.#under.copied === null ? hostOf(textIn(response, "url") ?? "") : ARCHIVE.name;
    const copy = replayed(asked, headers);
    const until =
      !copy && (main || status >= 400) ? heard(this.#state, asked, status, headerOf(headers, "retry-after")) : null;
    if (main) this.status = { status, headers, until };
  }

  #ended(id: string | null, outcome: "completed" | "failed" | "blocked"): void {
    const load = id === null ? undefined : this.#loads.get(id);
    if (this.#over || load === undefined || load.outcome !== "still_open") return;
    load.outcome = outcome;
    this.#handing.offer(load);
  }

  // ---- what is let go ----

  #paused(params: Fields, target: string | null): void {
    const requestId = textIn(params, "requestId");
    const request = fieldsOf(params.request);
    const address = textIn(request, "url") ?? "";
    const main = textIn(params, "resourceType") === MAIN && textIn(params, "frameId") === this.#frame;
    const ruling = isData(address)
      ? null
      : main
        ? this.#move(address)
        : listsAhead(params)
          ? { stop: null }
          : this.#part(address);
    const command =
      ruling === null
        ? this.#session.send("Fetch.continueRequest", { requestId }, target, COMMAND_MS)
        : "go" in ruling
          ? this.#session.send(
              "Fetch.continueRequest",
              {
                requestId,
                ...(ruling.go.url === undefined ? {} : { url: ruling.go.url }),
                headers: this.#headers(fieldsOf(request.headers), ruling.go.host),
              },
              target,
              COMMAND_MS,
            )
          : this.#session.send("Fetch.failRequest", { requestId, errorReason: "BlockedByClient" }, target, COMMAND_MS);
    void command.catch(() => {});
    const network = textIn(params, "networkId");
    if (ruling === null || "go" in ruling) {
      this.#let.add(network ?? ruling?.go.url ?? address);
      return;
    }
    if (network !== null) this.#stopped.add(network);
    if (main && ruling.stop !== null) this.held = ruling.stop;
  }

  /** Rules on a request at the browser itself, where each comes that its page was let make, and with them those no page
   *  is named as making, which were judged by nobody and are stopped. */
  // canon:f79d4s — Fetches are of public hosts over https only
  #pausedAgain(params: Fields): void {
    const requestId = textIn(params, "requestId");
    const address = textIn(fieldsOf(params.request), "url") ?? "";
    const network = textIn(params, "networkId");
    // An address judged for a page's request is spent by it: the browser may ask for the same by itself, as itself.
    const known = isData(address) || (network === null ? this.#let.delete(address) : this.#let.has(network));
    void (
      known
        ? this.#session.send("Fetch.continueRequest", { requestId }, null, COMMAND_MS)
        : this.#session.send("Fetch.failRequest", { requestId, errorReason: "BlockedByClient" }, null, COMMAND_MS)
    ).catch(() => {});
  }

  /** The headers a request goes out with: the member's browser identification for the engine's own, none of the hints
   *  that would tell of the engine, and the page's login to its own host alone. */
  // canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
  // canon:drdgpk — Supply your own source login so a refused capture can succeed
  #headers(given: Fields, host: string): readonly Header[] {
    const { identification, presented } = this.#under.ready;
    const login = this.#under.copied === null && presented?.host === host ? presented.header : null;
    const kept = Object.entries(given)
      .map(([name, value]): Header => ({ name, value: String(value) }))
      .filter(
        ({ name }) => !/^(?:user-agent|sec-ch-.*)$/i.test(name) && name.toLowerCase() !== login?.name.toLowerCase(),
      );
    return [
      ...kept,
      // Left out, the browser would put its own back.
      { name: "User-Agent", value: identification ?? "" },
      ...(login === null ? [] : [login]),
    ];
  }

  /** Judges something the page loads. */
  #part(address: string): Ruling {
    if (this.#under.copied !== null) return this.#fromArchive(address);
    const read = readPublicAddress(address);
    if (!read.ok) return { stop: null };
    const host = hostOf(read.value);
    if (heldOwn(this.#state, host)) return { stop: null };
    const held = cooling(this.#state, host);
    return held === null ? { go: { host } } : { stop: held };
  }

  /** Has a request of an archived page answered by that archive's copy nearest the page's own instant. */
  // canon:hq1y65 — An archive's copy is delegated attestation, and the chain says so
  #fromArchive(address: string): Ruling {
    const { copied } = this.#under;
    const held = cooling(this.#state, ARCHIVE.name);
    if (held !== null) return { stop: held };
    // Where the archive leads by itself, it is to the copy it holds nearest.
    const copy = copyAt(address);
    const original = copy === null && hostOf(address) !== ARCHIVE.name && /^https?:/i.test(address);
    if (copied === null || (copy === null && !original)) return { stop: null };
    const url = rawCopy(copy ?? { stamp: stampOf(copied.archivedAt), original: address });
    return { go: { host: ARCHIVE.name, ...(url === address ? {} : { url }) } };
  }

  /** Judges where the page itself goes: first to its own address, and after that as a redirect is judged. */
  // canon:vvbs2x — A sweep follows one hop from its listing pages, stays in scope, and only the instance fetches for it
  #move(address: string): Ruling {
    const { ready, copied } = this.#under;
    const first = this.#moves++ === 0;
    if (!first) {
      const why = this.#moves > REDIRECTS_MOST + 1 ? "too_many" : this.#astrayAt(address);
      if (why !== null) {
        const target = shownAddress(copyAt(address)?.original ?? address, ready.presented !== null);
        this.astray ??= refuse("redirect_refused", { target, why });
        return { stop: null };
      }
      this.#loaded = false;
      this.landed = copyAt(address)?.original ?? address;
    }
    return copied === null ? this.#part(address) : this.#fromArchive(address);
  }

  #astrayAt(address: string): Astray["why"] | null {
    const { ready, copied } = this.#under;
    if (copied !== null) {
      const original = copyAt(address)?.original ?? address;
      return mayBring(this.#state, ready, copied.original, original) ? null : "address_not_covered";
    }
    const led = ledTo(this.#state, address, (to) => covers(ready, to, "by_redirect"));
    return isAddress(led) ? null : led;
  }
}

const CONTENT =
  /<(?:img|picture|video|audio|canvas|svg|iframe|object|embed|input|textarea|select|button|table|map|math)\b/i;

/** Whether a document's body holds nothing a visitor would see. */
export function nothingIn(html: string): boolean {
  const body = /<body\b[^>]*>([\s\S]*?)(?:<\/body\s*>|$)/i.exec(html)?.[1];
  const inner = (body ?? html.replace(/<head\b[\s\S]*?<\/head\s*>/i, ""))
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(script|style|noscript|template)\b[\s\S]*?<\/\1\s*>/gi, "");
  return !CONTENT.test(inner) && inner.replace(/<[^>]*>|&nbsp;|&#160;|&#xa0;/gi, " ").trim() === "";
}

type Answer =
  | Accepted<Rendered>
  | FetchRefusal
  | Refused<VisitOver | RenderUnavailable | RenderEmpty>
  | Refused<RenderWaits, { readonly until: Instant }>;

const waits = (until: Instant) => refuse("render_waits" satisfies RenderWaits, { until });

/** Where a rendered page is served from, as it is told: the address it ended at, or the archive's copy of it. */
function servedFrom({ ready, copied }: Visiting, landed: string, at: string): PublicAddress {
  if (copied !== null) return rawCopy({ stamp: stampOf(copied.archivedAt), original: landed });
  // A page may write another path of its own host into its address; anything else it says of itself is not where its
  // document came from.
  const read = readPublicAddress(at);
  const own = read.ok && hostOf(read.value) === hostOf(landed) ? read.value : landed;
  const moved = keyOf(own) !== keyOf(ready.order.address);
  return shownAddress(own, moved && ready.presented !== null) as PublicAddress;
}

async function renderIn(state: FetchState, session: BrowserSession, under: Visiting, take: Take): Promise<Answer> {
  const page = new Page(state, session, under, take);
  let answer: Answer;
  try {
    answer = await shown(state, page, under);
  } catch (why) {
    await page.drop();
    throw why;
  }
  await page.drop();
  return answer;
}

async function shown(state: FetchState, page: Page, under: Visiting): Promise<Answer> {
  const began = state.now();
  const at = state.instant();
  const { ready, copied } = under;
  const left = () => Math.max(1, began + REACH_MS - state.now());
  let named: string | null = null;
  try {
    named = state.locale();
  } catch {}
  const opened = await page.open(left, named !== null && LANGUAGE.test(named) ? named : null);
  const refusal = (): FetchRefusal | null => {
    if (page.astray !== null) return page.astray;
    if (page.held !== null) return heldRefusal(page.held);
    if (page.status === null) return null;
    const { status, headers, until } = page.status;
    return refusalOf({ answer: { status, headers, body: null }, at, until }, ready.presented !== null);
  };
  if (opened.refused) return refusal() ?? failed("unreachable");
  const ended = await page.rest(Math.min(state.now() + REST_MS, began + RESERVED_MS));
  const refusedNow = refusal();
  if (refusedNow !== null) return refusedNow;
  const { html, size, address } = await page.document(COMMAND_MS);
  if (/^chrome-error:/i.test(address)) return failed("unreachable");
  if (html === null || size === 0) {
    if (size > DOCUMENT_BYTES) return refuse("body_too_large", { statedBytes: size, limitBytes: DOCUMENT_BYTES });
    return refuse("render_empty");
  }
  if (nothingIn(html)) return refuse("render_empty");
  const document = utf8(html);
  if (document.length > DOCUMENT_BYTES)
    return refuse("body_too_large", { statedBytes: document.length, limitBytes: DOCUMENT_BYTES });
  await page.handOver();
  // The page may have moved itself while its parts were handed over.
  if (page.astray !== null) return page.astray;
  const from = servedFrom(under, page.landed, address);
  return accept({
    servedFrom: from,
    document,
    ended,
    ...opened.environment,
    ...page.origins(hostOf(copied === null ? from : httpsForm(page.landed))),
    made: madeOf(ready, from, copied === null ? ready.presented : null),
    at,
  });
}

// canon:rfv6pz — Capture a page as a visitor saw it, from a web archive, or from a Drive link
// canon:y0zxhv — How a fetch is admitted
export async function renderPage(
  fetching: Fetching,
  ctx: CallContext,
  order: Order,
  visit: Visit,
  take: Take,
): Promise<Answer> {
  const state = FetchState.of(fetching);
  const under = await visiting(state, ctx, order, visit);
  if (!under.ok) return under;
  const held = cooling(state, under.value.copied === null ? hostOf(order.address) : ARCHIVE.name);
  if (held !== null) return heldRefusal(held);
  const { browser } = state;
  if (!isBinding(browser)) return refuse("render_unavailable");
  const taken = takePlace(state);
  if ("until" in taken) return waits(taken.until);
  let session: BrowserSession | null = null;
  try {
    session = await BrowserSession.open(browser, REACH_MS);
    return await renderIn(state, session, under.value, take);
  } catch (why) {
    // The page never came to an end the browser could tell of within its time.
    if (why instanceof BrowserFault) return failed("no_answer");
    if (!(why instanceof NoSession)) throw why;
    return why.forNow ? waits(instantAt(state.now() + MINUTE, "millisecond")) : refuse("render_unavailable");
  } finally {
    await session?.close();
    leavePlace(state, taken.place);
  }
}
