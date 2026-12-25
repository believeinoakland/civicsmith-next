// A page as a visitor's browser shows it, in the team's own browser, which asks about every request the page makes
// before it leaves; and a page an archive served shown from that archive's copies alone.

import type { Load, RenderedPage } from "@civicsmith/fleet-browser";
import { captureLimits } from "@civicsmith/found-html-capture";
import { readBounds } from "@civicsmith/found-runtime-limits";
import { type Accepted, parseSha256, type Refused } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type {
  Fetching,
  FetchRefusal,
  Order,
  PublicAddress,
  RenderEmpty,
  Rendered,
  RenderLoad,
  SaysAsked,
  Visit,
  VisitOver,
} from "../contract.ts";
import { hostOf, isUnprotected, overHttp, overHttps, shownAddress } from "./address.ts";
import { mayBring } from "./archive.ts";
import { offersHttps, refusalOf, unvisited } from "./exchange.ts";
import { headerOf } from "./headers.ts";
import { ARCHIVE, type Copy, copyAt, httpDate, httpsForm, replayed, stampOf } from "./memento.ts";
import { covers, madeOf } from "./order.ts";
import { accept, refuse } from "./outcome.ts";
import { instantOf } from "./outlet.ts";
import { Overseer } from "./overseer.ts";
import { cooling, heard, heldRefusal } from "./pace.ts";
import { parseAddress, textOf } from "./platform.ts";
import { NOT_ASKED, Sends, says, standsIn } from "./sends.ts";
import { FetchState } from "./state.ts";
import { type Visiting, visiting } from "./visits.ts";

/** How long a page is given to be reached. How long it then has to come to rest is the browser's to say. */
const REACH_MS = 10_000;
const WINDOW = { width: 1280, height: 800 } as const;
const LANGUAGE = /^[A-Za-z]{2,3}(?:-[A-Za-z0-9]{1,8})*$/;

const DOCUMENT_BYTES = readBounds.render.dom_bytes.standard;

type Take = (load: RenderLoad) => Promise<void>;
type Answer = Accepted<Rendered> | FetchRefusal | Refused<VisitOver | RenderEmpty>;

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

/** The language the page is shown in, `null` where none is named or the reader fails. */
function localeOf(state: FetchState): string | null {
  try {
    const named = state.locale();
    return named !== null && LANGUAGE.test(named) ? named : null;
  } catch {
    return null;
  }
}

const OUTCOMES = {
  completed: "completed",
  failed: "failed",
  blocked: "blocked",
  "still-open": "still_open",
} as const satisfies Record<Load["outcome"], RenderLoad["outcome"]>;

const ENDED = {
  settled: "settled",
  "settled-with-open-requests": "settled_with_open_requests",
  "timed-out": "timed_out",
} as const satisfies Record<RenderedPage["ended"], Rendered["ended"]>;

/** Kinds of what only lays a page out, which is neither its data nor its code. */
const LAID_OUT: readonly string[] = ["stylesheet", "font"];

/** What a page loads, as it is handed on, and what is learned of it on the way: whether any came over an unprotected
 *  connection, and which origins an archive's copies are of. */
class Loads {
  readonly #overseer: Overseer;
  readonly #take: Take;
  readonly #archived: boolean;
  readonly originals = new Set<string>();
  unprotected = false;

  constructor(overseer: Overseer, take: Take, archived: boolean) {
    this.#overseer = overseer;
    this.#take = take;
    this.#archived = archived;
  }

  readonly take = async ({ address, addressSha256, kind, outcome, status, bytes }: Load): Promise<void> => {
    if (outcome === "completed") {
      this.unprotected ||= this.#overseer.wentOpen(address);
      const url = LAID_OUT.includes(kind) ? null : parseAddress(copyAt(address)?.original ?? address);
      if (url !== null && /^https?:$/.test(url.protocol) && url.hostname !== ARCHIVE.name)
        this.originals.add(`https://${url.hostname}`);
    }
    const archivedAt = this.#archived ? this.#overseer.handedOver(address) : null;
    // Led to a copy, the archive may still answer with a refusal of its own, which a copy of a refusal can't be told from.
    const isServed = status !== null && status >= 200 && status < 300;
    const digest = addressSha256 === null ? null : parseSha256(addressSha256);
    await this.#take({
      address,
      addressSha256: digest?.ok === true ? digest.value : null,
      kind,
      outcome: OUTCOMES[outcome],
      status,
      bytes,
      archivedAt: isServed ? archivedAt : null,
    });
  };
}

/** Every origin but the page's own host that supplied its data or ran its code; and whether that could be seen. */
// canon:3z3f4w — A rendered capture's authority is the host only when the host alone supplied it
// canon:mfgg9y — Authority follows the data, not the code that rendered it
function originsOf(
  told: readonly string[] | null,
  host: string,
  copies: ReadonlySet<string> | null,
): Pick<Rendered, "hostAlone" | "otherOrigins"> {
  // What an archive answered came from it, and is of the origin it copied.
  const named = [...(told ?? []), ...(copies ?? [])].filter(
    (origin) => copies === null || hostOf(origin) !== ARCHIVE.name,
  );
  const otherOrigins = [...new Set(named.filter((origin) => hostOf(origin) !== host))].sort();
  return { hostAlone: otherOrigins.length > 0 ? false : told === null ? null : true, otherOrigins };
}

/** The refusal an archive's own word makes of a page's answer: a copy it holds of a refusal says nothing of what the
 *  archive itself will bear. */
// canon:gmxz18 — A refusal starts a cool-off that lengthens with each consecutive refusal, up to a cap
const archiveUntil = (state: FetchState, { observed: { status, headers } }: RenderedPage) =>
  status >= 400 && !replayed(ARCHIVE.name, headers)
    ? heard(state, ARCHIVE.name, status, headerOf(headers, "retry-after"))
    : null;

async function rendering(state: FetchState, sends: Sends, under: Visiting, take: Take): Promise<Answer> {
  const { ready, copied, served } = under;
  const { address } = ready.order;
  // canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
  const { session } = ready;
  const isOpen = session === null && served.open.includes(overHttp(address));
  const asked = copied?.original ?? (isOpen ? overHttp(address) : overHttps(address));
  const overseer = new Overseer(state, sends, {
    of: "document",
    signedIn: session !== null,
    led: "rides",
    leads: (to) => covers(ready, to, "by_redirect"),
    http:
      copied !== null || session !== null
        ? null
        : {
            secures: !isUnprotected(served.from),
            open: served.open,
            offers: (to) => offersHttps(state, sends, ready.presenting, to),
          },
    archive:
      copied === null
        ? null
        : {
            leads: (original) => mayBring(state, ready, copied.original, original),
            // Where the archive leads by itself, it is to the copy it holds nearest.
            answers: (at): Copy | null =>
              copyAt(at) ??
              (hostOf(at) !== ARCHIVE.name && /^https?:/i.test(at)
                ? { stamp: stampOf(copied.archivedAt), original: at }
                : null),
          },
    asked,
  });
  const loads = new Loads(overseer, take, copied !== null);
  const got = await state.browser.visit(
    {
      what: "rendered",
      address: asked,
      as: copied === null ? (session?.opening ?? null) : null,
      presenting: ready.presenting,
      headers: [],
      mostBytes: DOCUMENT_BYTES,
      answerWithinMs: REACH_MS,
      locale: localeOf(state),
      window: WINDOW,
      loads: {
        count: captureLimits.count,
        eachBytes: captureLimits.partBytes,
        allBytes: captureLimits.budgetBytes,
      },
      take: loads.take,
    },
    overseer,
  );
  overseer.ends(got);
  const signedIn = copied === null && session !== null;
  if (!got.ok) return unvisited(state, got, overseer, { signedIn, limitBytes: DOCUMENT_BYTES });
  if (got.what !== "rendered") throw new TypeError("fetch: the browser served what was asked for as it is rendered");
  // What was stopped once the page had come to something is the page's own move, which refuses the whole.
  const stopped = overseer.refusal();
  if (stopped !== null) return stopped;
  const { status } = got.observed;
  const at = copied === null ? shownAddress(overseer.wentTo(got.observed.servedFrom), false) : overseer.landed;
  const until = copied === null ? overseer.untilOf(hostOf(at)) : archiveUntil(state, got);
  const isOver =
    copied === null && [at, ...got.observed.redirects.map(({ from }) => overseer.wentTo(from))].some(isUnprotected);
  const refused = refusalOf({ status, until, unprotected: isOver }, signedIn);
  if (refused !== null) return refused;
  if (got.document === null || nothingIn(textOf(got.document))) return refuse("render_empty");
  const from = overseer.copy ?? (at as PublicAddress);
  return accept({
    servedFrom: from,
    document: got.document,
    ended: ENDED[got.ended],
    engine: got.engine,
    viewport: got.window,
    locale: got.locale,
    timeZone: got.timeZone,
    ...originsOf(got.origins, hostOf(httpsForm(at)), copied === null ? null : loads.originals),
    asksPassword: got.asksPassword,
    unprotected: loads.unprotected || isOver,
    archivedAt: copied === null ? null : httpDate(headerOf(got.observed.headers, "memento-datetime") ?? ""),
    made: madeOf(ready, from, copied === null ? session : null),
    at: instantOf(state, got.observed.at),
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
): Promise<Answer & SaysAsked> {
  const state = FetchState.of(fetching);
  const under = await visiting(state, ctx, order, visit);
  if (!under.ok) return says(under, NOT_ASKED);
  const { copied, ready } = under.value;
  try {
    const held = cooling(state, copied === null ? hostOf(order.address) : ARCHIVE.name);
    if (held !== null) return says(heldRefusal(held), NOT_ASKED);
    const sends = new Sends(state, copied !== null && standsIn(order));
    return says(await rendering(state, sends, under.value, take), sends.source);
  } finally {
    await ready.session?.end();
  }
}
