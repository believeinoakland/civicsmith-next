// A visit: an address opened as a browser opens it, for a document's bytes, one part of a page, or the page as rendered.

import { createHash } from "node:crypto";
import type { Header, Load, Observed } from "../contract.ts";
import { utf8 } from "../src/codec.ts";
import { browserLimitsImpl as limits } from "../src/limits.ts";
import { type Line, type Room, sendParts } from "../src/line.ts";
import type { PlaceGiven, VisitAnswered, VisitPlain } from "../src/wire.ts";
import { textIn } from "./cdp.mts";
import type { Context, Engine, Opened } from "./engine.mts";
import { sleep } from "./given.mts";
import { Overseer, withoutQuery } from "./overseer.mts";
import { type Answered, asReported, COMMAND_MS, type Loading, openPage, type Page, type PageRules } from "./page.mts";
import type { OpenPlace, Places } from "./places.mts";

/** How long the bodies still to be handed over may take after the page is at rest, and how many are read at once. */
const BODIES_MS = 10_000;
const LANES = 3;

type Rendered = Extract<VisitPlain, { readonly what: "rendered" }>;

/** What a visit works with. `stop` is aborted when its caller leaves. */
export type Visiting = {
  readonly engine: Engine;
  readonly places: Places;
  readonly visit: VisitPlain;
  readonly given: PlaceGiven | null;
  readonly sealed: Uint8Array | null;
  readonly line: Line;
  readonly room: Room;
  readonly overseer: Overseer;
  readonly taken: () => Promise<void>;
  readonly stop: AbortSignal;
};

// ---- what is told of an answer ----

const TELLS_OF_BROWSER = /^(?:user-agent|sec-ch-.*|cookie2?|authorization|proxy-authorization)$/;
const SETS_OR_REPEATS =
  /^(?:set-cookie2?|www-authenticate|authentication-info|proxy-authenticate|proxy-authentication-info)$/;
const HOLDS_ADDRESS = /^(?:location|content-location|refresh|link|sourcemap|x-sourcemap|report-to|nel|referer|origin)$/;
const holdsAddress = (value: string): boolean => value.includes("://");

/** What is told of the document's answer. In a place no address is given but the one asked for and, without its query,
 *  each it was led to. */
// canon:drdgpk — Supply your own source login so a refused capture can succeed
function observedOf(page: Page, answered: Answered, asked: string, place: OpenPlace | null): Observed {
  const key = place?.kept.key?.name;
  const shown = (address: string): string => (place === null || address === asked ? address : withoutQuery(address));
  const tellable = ({ name, value }: Header): boolean =>
    !SETS_OR_REPEATS.test(name) &&
    name !== key &&
    (place === null || !(HOLDS_ADDRESS.test(name) || holdsAddress(value)));
  return {
    sent: (page.sent ?? []).filter((header) => !TELLS_OF_BROWSER.test(header.name) && tellable(header)),
    redirects: page.redirects.map(({ from, to, status }) => ({ from: shown(from), to: shown(to), status })),
    servedFrom: shown(answered.address),
    status: answered.status,
    headers: answered.headers.filter(tellable),
    at: page.left ?? new Date(page.given.now()).toISOString(),
  };
}

const headerOf = (headers: readonly Header[], name: string): string | null =>
  headers.find((header) => header.name === name)?.value ?? null;
const isMarkup = ({ headers }: Answered): boolean =>
  /^\s*(?:text\/html|application\/xhtml\+xml)\b/i.test(headerOf(headers, "content-type") ?? "text/html");

/** The size an answer states, where the transfer packed it in nothing. */
function statedOf({ headers }: Answered): number | null {
  const stated = headerOf(headers, "content-length");
  return stated !== null && /^\d+$/.test(stated) && headerOf(headers, "content-encoding") === null
    ? Number(stated)
    : null;
}

/** Whether a body that seems to have ended had in truth broken off, where the source stated no length of it to hold it
 *  to. The engine tells no difference; but the end of an answer leaves its connection standing, unless the source said
 *  that it would close it, or ends an answer in no other way. */
function brokeOff({ headers, newer, over }: Answered): boolean {
  if (over === null || !over.ended() || /\bclose\b/i.test(headerOf(headers, "connection") ?? "")) return false;
  return newer || headerOf(headers, "transfer-encoding") !== null || headerOf(headers, "content-length") !== null;
}

// ---- whether a page asks for a password ----

/** Whether a frame shows a field for a password, in itself or in a part it keeps apart. */
const ASKS_PASSWORD = `(() => {
  const within = (root) => [...root.querySelectorAll("*")].some((node) =>
    (node.localName === "input" && node.type === "password" && node.getClientRects().length > 0) ||
    (node.shadowRoot && within(node.shadowRoot)));
  return within(document);
})()`;

export async function asksPassword(page: Page): Promise<boolean> {
  const frames = await page.everyFrame();
  return (await Promise.all(frames.map((frame) => page.evaluateIn(frame, ASKS_PASSWORD).catch(() => false)))).includes(
    true,
  );
}

// ---- a page's loads ----

/** Hands each load over once it ends, one at a time, with its bytes where the engine gives them and they are within the
 *  bounds the caller set. */
class HandingOver {
  readonly #page: Page;
  readonly #visiting: Visiting;
  readonly #bounds: Rendered["loads"];
  readonly #queue: Loading[] = [];
  readonly #reading = new Set<Loading>();
  #over = false;
  #count = 0;
  #bytes = 0;
  #handing: Promise<void> = Promise.resolve();

  constructor(page: Page, visiting: Visiting, bounds: Rendered["loads"]) {
    this.#page = page;
    this.#visiting = visiting;
    this.#bounds = bounds;
    page.ended = (load) => {
      this.#queue.push(load);
      this.#pump();
    };
  }

  /** Hands over what is still open, and waits for the rest no longer than it may take. */
  async finish(): Promise<void> {
    this.#page.finish();
    for (const load of this.#page.loads.values()) if (load.outcome === "still-open") this.#queue.push({ ...load });
    this.#pump();
    const { given } = this.#page;
    const end = given.now() + BODIES_MS;
    while ((this.#queue.length > 0 || this.#reading.size > 0) && given.now() < end && !this.#visiting.stop.aborted)
      await sleep(given, 20);
    // What is still being read by now is told of without its bytes, which are let go of when they come.
    this.#over = true;
    for (const load of [...this.#reading, ...this.#queue.splice(0)]) this.#hand(load, null);
    await this.#handing;
  }

  #pump(): void {
    while (!this.#over && this.#reading.size < LANES && this.#queue.length > 0) {
      const load = this.#queue.shift() as Loading;
      this.#reading.add(load);
      void this.#read(load).then((bytes) => {
        if (this.#over) return;
        this.#reading.delete(load);
        this.#hand(load, bytes);
        this.#pump();
      });
    }
  }

  async #read(load: Loading): Promise<Uint8Array | null> {
    const { count, eachBytes, allBytes } = this.#bounds;
    if (load.outcome !== "completed" || load.redirected || load.session === null) return null;
    if (this.#count >= count || this.#bytes >= allBytes) return null;
    try {
      const got = await this.#page.send("Network.getResponseBody", { requestId: load.id }, load.session, COMMAND_MS);
      const bytes = Buffer.from(textIn(got, "body") ?? "", got.base64Encoded === true ? "base64" : "utf8");
      if (bytes.length > eachBytes || this.#count >= count || this.#bytes + bytes.length > allBytes) return null;
      this.#count++;
      this.#bytes += bytes.length;
      return bytes;
    } catch {
      return null;
    }
  }

  #hand({ address, kind, outcome, status, mementoDatetime }: Loading, bytes: Uint8Array | null): void {
    const { line, room, given, taken, stop } = this.#visiting;
    this.#handing = this.#handing.then(async () => {
      if (stop.aborted) return;
      const load: Omit<Load, "bytes"> =
        given === null
          ? { address, addressSha256: null, kind, outcome, status, mementoDatetime }
          : {
              address: withoutQuery(address),
              addressSha256: createHash("sha256").update(address).digest("hex"),
              kind,
              outcome,
              status,
              mementoDatetime: mementoDatetime === null || holdsAddress(mementoDatetime) ? null : mementoDatetime,
            };
      if (bytes !== null) await sendParts(line, room, bytes);
      await line.send({ t: "load", load, bytes: bytes !== null });
      await taken();
    });
  }
}

/** Every origin that supplied a page's data or ran its code. */
// canon:3z3f4w — A rendered capture's authority is the host only when the host alone supplied it
function originsOf(page: Page): readonly string[] | null {
  if (!page.seesScripts) return null;
  const LAID_OUT = ["script", "stylesheet", "font"];
  const data = [...page.loads.values()]
    .filter(({ outcome, kind }) => outcome === "completed" && !LAID_OUT.includes(kind))
    .map(({ address }) => address);
  const found = [...data, ...page.scripts].flatMap((address) =>
    /^https?:/i.test(address) && URL.canParse(address) ? [new URL(address).origin] : [],
  );
  return [...new Set(found)].sort();
}

// ---- the visit ----

/** Puts an element into a page, and ends once it has loaded or could not. */
const put = (tag: string, fields: string, into = "document.head ?? document.documentElement"): string =>
  `new Promise((over) => (${into}).append(Object.assign(document.createElement("${tag}"), ${fields}, { onload: over, onerror: over }))).then(() => {})`;

/** How the one part asked for is loaded: as the page's markup would, where its name tells of a kind; and otherwise in a
 *  frame, since the engine gives the bytes of another host's data to no code of a page. */
function loading(address: string, page: string): string {
  const { pathname, origin } = new URL(address);
  const at = JSON.stringify(address);
  if (/\.css$/i.test(pathname)) return put("link", `{ rel: "stylesheet", href: ${at} }`);
  if (/\.m?js$/i.test(pathname)) return put("script", `{ src: ${at} }`);
  if (/\.(?:png|jpe?g|gif|webp|avif|svg|ico|bmp)$/i.test(pathname)) return put("img", `{ src: ${at} }`);
  if (/\.(?:woff2?|ttf|otf)$/i.test(pathname))
    return `new FontFace("part", "url(" + JSON.stringify(${at}) + ")").load().then(() => {}, () => {})`;
  if (origin === new URL(page).origin)
    return `fetch(${at}, { mode: "no-cors", credentials: "include" }).then(() => {}, () => {})`;
  return put("iframe", `{ src: ${at} }`);
}

const FRAMED = (address: string): string =>
  put("iframe", `{ src: ${JSON.stringify(address)} }`, "document.documentElement");

/** Does the visit and answers it on its line. */
export async function visitIn(visiting: Visiting): Promise<void> {
  const { engine, places, visit, given, sealed, line, room, overseer, stop } = visiting;
  const asked = URL.canParse(visit.address) ? asReported(visit.address) : visit.address;
  let place: OpenPlace | null = null;
  let entered: OpenPlace | null = null;
  let own: Context | null = null;
  let page: Page | null = null;
  // A page a visit's page opens is of no use to it, and is closed before it runs.
  const popup = ({ session }: Opened) => void engine.cdp.send("Page.close", {}, session).catch(() => {});
  /** Seals the place, if this visit is the last in it, and has the Worker keep it before the visit is answered. */
  const leave = async (): Promise<void> => {
    if (place === null) return;
    const left = place;
    place = null;
    const kept = await places.leave(left);
    if (kept !== null) await line.send({ t: "kept", turn: left.place.turn + 1 }, kept);
  };
  const say = async (answer: VisitAnswered): Promise<void> => {
    await leave();
    if (!stop.aborted) await line.send({ t: "answer", answer });
  };
  try {
    if (given !== null) {
      place = await places.enter(engine, given, sealed ?? new Uint8Array(), popup);
      if (place === null) return await say({ ok: false, code: "not-remembered" });
      entered = place;
      if (visit.what === "part" && !/^https:/i.test(visit.page)) return await say({ ok: false, code: "not-https" });
    } else own = await engine.context(popup);
    const inPlace = place;
    const context = inPlace?.context ?? (own as Context);
    const { box, key } = inPlace?.kept ?? { box: null, key: null };
    const isTheirs = (host: string): boolean => host === given?.site;
    const rules: PageRules = {
      presenting: visit.presenting,
      locale: visit.what === "rendered" ? visit.locale : null,
      window: visit.what === "rendered" ? visit.window : null,
      lead: visit.headers,
      unprotected: given === null,
      rule: (asked) => overseer.rule(asked),
      answered: (host, status, retryAfter) => overseer.answered(host, status, retryAfter),
      key: key === null || given === null ? null : { host: given.site, header: key },
      box: async (host, again) => (again || !isTheirs(host) ? null : box),
      arriving: async (address) => inPlace?.arriving(address),
      takesBytes: () => visit.what !== "rendered",
      ...(visit.what === "part" ? { part: { of: asReported(visit.page), sought: asked } } : {}),
    };
    page = await openPage(engine, context, rules);
    const opened = page;
    stop.addEventListener("abort", () => opened.close(), { once: true });
    const handing = visit.what === "rendered" ? new HandingOver(page, visiting, visit.loads) : null;
    if (visit.what === "part") {
      if (!page.mayAsk(asked)) return await say({ ok: false, code: "not-https" });
      await page.standIn(loading(asked, visit.page));
    } else page.go(visit.address, "asked");
    let answered = await page.answer(visit.answerWithinMs);
    if (visit.what === "part" && answered === "unreachable" && context.forwarder.why(asked) === null) {
      // The engine kept the answer from the page, since it is not of the kind its name tells: a frame is given it.
      const again = await openPage(engine, context, rules);
      page.close();
      page = again;
      await page.standIn(FRAMED(asked));
      answered = await page.answer(visit.answerWithinMs);
    }
    if (typeof answered === "string")
      return await say({ ok: false, code: engine.ended ? "browser-stopped" : answered });
    const asksAgain = async (): Promise<void> => {
      await line.send({ t: "asked-again" });
      await say({ ok: false, code: "sign-in-asked" });
    };
    if (place !== null && answered.status === 401) return await asksAgain();
    const observed = () => observedOf(page as Page, answered as Answered, asked, inPlace);
    const moved = (): boolean => answered !== null && typeof answered === "object" && answered.led;

    if (visit.what === "rendered") {
      const ended = await page.rest(limits.restMs);
      const { landed } = page;
      if (typeof landed === "string") return await say({ ok: false, code: landed });
      answered = landed ?? answered;
      if (place !== null && answered.status === 401) return await asksAgain();
      const asks = await asksPassword(page);
      const read = await documentOf(page, visit.mostBytes);
      if (place !== null && asks && (moved() || !sameDocument(read.address, visit.address))) return await asksAgain();
      if (read.size > visit.mostBytes) return await say({ ok: false, code: "too-large", statedBytes: read.size });
      const document = answered.status >= 400 || !page.shown || read.html === null ? null : utf8(read.html);
      await handing?.finish();
      // The page may have moved itself while its parts were handed over.
      if (typeof page.landed === "string") return await say({ ok: false, code: page.landed });
      const { window, locale, timeZone } = page.environment;
      await say({
        ok: true,
        what: "rendered",
        observed: observed(),
        document: document !== null,
        ended,
        asksPassword: asks,
        engine: engine.name,
        window,
        locale,
        timeZone,
        origins: originsOf(page),
      });
      if (document === null) return;
      await sendParts(line, room, document);
      return await line.send({ t: "end" });
    }

    const stated = statedOf(answered);
    if (stated !== null && stated > visit.mostBytes)
      return await say({ ok: false, code: "too-large", statedBytes: stated });
    const hasBody = ![204, 205, 304].includes(answered.status);
    let bytes: AsyncIterable<Uint8Array> = page.bytes(answered);
    if (place !== null && visit.what === "document" && answered.led && isMarkup(answered) && hasBody) {
      // Where it was led to may be the page it signs its visitors in on, which only its fields tell.
      const got = await page.send("Fetch.getResponseBody", { requestId: answered.request }, answered.session, 60_000);
      const whole = Buffer.from(textIn(got, "body") ?? "", got.base64Encoded === true ? "base64" : "utf8");
      if (whole.length > visit.mostBytes) return await say({ ok: false, code: "too-large", statedBytes: null });
      const told = observed();
      await page.show(answered);
      await page.rest(limits.restMs);
      if (await asksPassword(page)) return await asksAgain();
      bytes = (async function* () {
        yield whole;
      })();
      await say({ ok: true, what: visit.what, observed: told, body: true });
    } else {
      // The headers are told of a moment before or after the answer.
      for (let i = 0; page.sent === null && i < 20; i++) await sleep(page.given, 10);
      await say({ ok: true, what: visit.what, observed: observed(), body: hasBody });
    }
    if (!hasBody) return;
    let size = 0;
    try {
      for await (const piece of bytes) {
        size += piece.length;
        if (stop.aborted) return await line.send({ t: "broken" });
        if (size > visit.mostBytes) return await line.send({ t: "too-large" });
        await sendParts(line, room, piece);
      }
    } catch {
      // Of an engine that ended nothing is said, by which it is told from a source that broke off.
      return engine.ended ? undefined : await line.send({ t: "broken" });
    }
    if (engine.ended) return;
    const whole = stated === null ? !brokeOff(answered) : size === stated;
    await line.send({ t: whole ? "end" : "broken" });
  } finally {
    page?.close();
    await leave().catch(() => {});
    // Only now: what a visit brings is read from its context after its place was sealed and left.
    await own?.close();
    if (entered !== null) await places.letGo(entered);
  }
}

/** Whether a page is still at the document it was asked for, whatever it wrote after it. */
const sameDocument = (at: string, asked: string): boolean => withoutQuery(at) === withoutQuery(asked);

/** The document as it stands and where it is, or its size alone where that is over the bound. */
async function documentOf(
  page: Page,
  mostBytes: number,
): Promise<{ readonly html: string | null; readonly size: number; readonly address: string }> {
  // In a world of our own, since the page may have put its own in place of what this asks of its document.
  const got = await page.evaluateIn(
    { session: page.session, frame: page.frame },
    `(() => { const html = document.documentElement ? (document.doctype ? "<!DOCTYPE " + document.doctype.name + ">\\n" : "") + document.documentElement.outerHTML : ""; const size = new TextEncoder().encode(html).length; return [size > ${mostBytes} ? null : html, size, location.href]; })()`,
  );
  const [html, size, address] = got as [string | null, number, string];
  return { html, size, address };
}
