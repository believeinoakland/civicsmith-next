// One request and what came back: the headers it goes out with, the redirects it follows, and what its answer says of
// the source. Every request to an outside party leaves through `ask` or, signed in, through `reachSignedIn`, by the
// team's own browser and at the host's pace.
import type { NotVisited, Presenting } from "@civicsmith/fleet-browser";
import type { Instant, Refused } from "@civicsmith/kernel-grammar";
import type {
  BrowserRefusal,
  FailureReason,
  FetchRefusal,
  Header,
  IncomingAnswer,
  Observed,
  OutgoingRequest,
  PrivateAddress,
  PublicAddress,
  Redirect,
  RequestsSpent,
  SourceReason,
  Validators,
} from "../contract.ts";
import {
  hostOf,
  isOfSite,
  isUnprotected,
  overHttp,
  overHttps,
  shownAddress,
  siteOf,
  withoutLogins,
} from "./address.ts";
import { Arriving, type BodyEnd, dropBody } from "./body.ts";
import { servesDrive } from "./drive.ts";
import { headerOf, presentingHeaders } from "./headers.ts";
import { replayed } from "./memento.ts";
import { refuse } from "./outcome.ts";
import { arriving, browserRefusal, instantOf, mayHaveLeft } from "./outlet.ts";
import { type Astray, isAddress, type Leads, type LedAstray, ledTo, Overseer, REDIRECTS_MOST } from "./overseer.ts";
import { admit, cooling, heard, heldRefusal, type Spender } from "./pace.ts";
import { parseAddress } from "./platform.ts";
import type { Sends } from "./sends.ts";
import type { Session } from "./signed-in.ts";
import type { FetchState } from "./state.ts";

/** An answer: when its request went out, and until when its host is then left alone, where it refused. */
export type Asked = { readonly answer: IncomingAnswer; readonly at: Instant; readonly until: Instant | null };

/** Why a request brought no answer: its host is held or leads to no public address, nothing came back, or the browser
 *  carried nothing. */
export type Unasked =
  Extract<FetchRefusal, { readonly code: "host_held" | "source_failed" }> | Refused<PrivateAddress> | BrowserRefusal;

export const failed = (reason: FailureReason, status: number | null = null) =>
  refuse("source_failed" as const, { reason, status });

/** How a request is let out: on an admission of its own, spent by whom, or on the visit a page was admitted for. */
export type Pacing = { readonly spends: Spender } | "visit";

/** Tells the pace what a host answered. */
const answeredBy = (state: FetchState, host: string, answer: IncomingAnswer, at: Instant): Asked => ({
  answer,
  at,
  until: heard(
    state,
    host,
    replayed(host, answer.headers) ? 200 : answer.status,
    headerOf(answer.headers, "retry-after"),
  ),
});

/** Why a request may not go now, by its host's pace. */
// canon:9xhdps — Every outbound fetch to another party's server is paced per host
// canon:y0zxhv — How a fetch is admitted
const paced = async (state: FetchState, host: string, pacing: Pacing) => {
  const held = pacing === "visit" ? cooling(state, host) : await admit(state, host, pacing.spends);
  return held === null ? null : heldRefusal(held);
};

/** Sends one request to an outside party, by the team's own browser, once its host's pace admits it, noting it as it
 *  goes. */
// canon:xy09dq — Signed-in fetches and page rendering run in a browser of the team's own, in a container in its account
export async function ask(
  state: FetchState,
  sends: Sends,
  request: OutgoingRequest,
  answerWithinMs: number,
  pacing: Pacing = { spends: "documents" },
): Promise<Asked | Unasked> {
  const host = hostOf(request.address);
  const held = await paced(state, host, pacing);
  if (held !== null) return held;
  const { address, method, body } = request;
  const headers = request.headers.map(({ name, value }) => ({ name: name.toLowerCase(), value }));
  const sent = sends.goes(address);
  const got = await state.browser.send({ address, method, headers, body, answerWithinMs: waitOf(answerWithinMs) });
  if (got.ok) {
    sent.arrived();
    const answer = { status: got.status, headers: got.headers, body: arriving(got.body) };
    return answeredBy(state, host, answer, instantOf(state, got.at));
  }
  switch (got.code) {
    case "unreachable":
      return failed("unreachable");
    case "no-answer":
      sent.arrived();
      return failed("no_answer");
    case "private-address":
      sent.neverLeft();
      return refuse("private_address");
    default:
      if (!mayHaveLeft(got)) sent.neverLeft();
      return browserRefusal(state, got);
  }
}

/** A time to wait in the whole milliseconds the browser takes. */
const waitOf = (ms: number): number => Math.max(1, Math.round(ms));

/** Sends one request to a host of the team's own, over the main program's network. */
export async function askOwn(
  state: FetchState,
  request: OutgoingRequest,
  answerWithinMs: number,
  pacing: Pacing,
): Promise<Asked | Unasked | Refused<RequestsSpent>> {
  const host = hostOf(request.address);
  const held = await paced(state, host, pacing);
  if (held !== null) return held;
  const at = state.instant();
  let answer: Awaited<ReturnType<FetchState["ownNetwork"]>>;
  try {
    answer = await state.ownNetwork(request, answerWithinMs);
  } catch {
    return failed("unreachable");
  }
  if ("unanswered" in answer)
    return answer.unanswered === "requests_spent" ? refuse("requests_spent") : failed(answer.unanswered);
  return answeredBy(state, host, answer, at);
}

// ---- a request and its redirects ----

export type Request = {
  readonly address: PublicAddress;
  readonly presenting: Presenting;
  readonly headers: readonly Header[];
  readonly answerWithinMs: number;
  readonly pacing: Pacing;
  readonly leads: Leads;
  /** Addresses found already to be served over http alone: one given over http at a site of theirs is asked so at once. */
  readonly open?: readonly PublicAddress[];
  /** Whether nothing is asked over http, as for a page that came over https. */
  readonly secureOnly?: boolean;
};

/** An answer that is no redirect, and how it was come to. */
export type Reached = Asked & {
  readonly address: PublicAddress;
  readonly observed: Observed;
  readonly validators: Validators;
  /** The place it was asked in, `null` where the fetch was not signed in. */
  readonly session: Session | null;
};

const REDIRECTS: readonly number[] = [301, 302, 303, 307, 308];

const astray = (target: string, why: Astray | PrivateAddress): LedAstray =>
  refuse("redirect_refused", { target: shownAddress(target, false), why });

/** Where an answer leads, or `null` where it is no redirect. */
function redirectOf({ status, headers }: IncomingAnswer, from: string): string | null {
  const location = REDIRECTS.includes(status) ? headerOf(headers, "location") : null;
  if (location === null) return null;
  return parseAddress(location, from)?.toString() ?? location;
}

/** Headers whose value is an address: a signed-in answer's may hold the session's own key. */
const ADDRESSED: readonly string[] = ["location", "content-location", "refresh", "link"];

/** The headers of an answer that may be told: none that sets a cookie or, signed in, gives an address. */
// canon:drdgpk — Supply your own source login so a refused capture can succeed
const toldHeaders = (headers: readonly Header[], signedIn: boolean): readonly Header[] =>
  headers
    .filter(({ name }) => !/^set-cookie2?$/i.test(name) && !(signedIn && ADDRESSED.includes(name.toLowerCase())))
    .map(({ name, value }) => ({ name, value: withoutLogins(value) }));

const wholeNumber = (text: string | null): number | null =>
  text !== null && /^\d{1,15}$/.test(text.trim()) ? Number(text) : null;

/** The whole size a source states: a range's own total, else the length stated. */
export function statedSize({ status, headers }: Pick<IncomingAnswer, "status" | "headers">): number | null {
  if (status === 206) return wholeNumber(/\/(\d+)\s*$/.exec(headerOf(headers, "content-range") ?? "")?.[1] ?? null);
  return wholeNumber(headerOf(headers, "content-length"));
}

/** The media type an answer states, without its parameters, in lower case. */
export const mediaTypeOf = (headers: readonly Header[]): string | null =>
  headerOf(headers, "content-type")?.split(";")[0]?.trim().toLowerCase() || null;

const validatorsOf = (headers: readonly Header[]): Validators => ({
  etag: headerOf(headers, "etag"),
  lastModified: headerOf(headers, "last-modified"),
});

/** What has come of asking one address, in either scheme, so far: whether the admission it was asked over https on
 *  still stands for http; whether it was asked over http; and what came of https where no connection could be made. */
type Tried = { readonly stands: boolean; readonly open: boolean; readonly none: Unasked | null };

/** Whether an address is asked over https alone: Drive's hosts are known to offer it, so one that can't be reached so is
 *  unreachable for now. */
const isSecureOnly = ({ secureOnly }: Request, address: PublicAddress): boolean =>
  secureOnly === true || servesDrive(address);

/** Whether what came of asking an address over https is that no connection could be made. */
const isUnconnected = (asked: Asked | Unasked): asked is Unasked =>
  "ok" in asked && asked.code === "source_failed" && asked.reason === "unreachable";

/** Asks an address, however it was given, over https first, and over http only where its site offers no https: no
 *  connection could be made, or it led back here. The two are one fetch, on one admission, or a slow host's gap would
 *  hold the second for ever. An http answer that leads to the same address over https is followed there alone, and ends
 *  the fetch where no connection could be made to it: the two would lead to each other for ever. `tried` holds what
 *  came of each address so far, by its https form. */
// canon:y0zxhv — How a fetch is admitted
// canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
async function askOffered(
  state: FetchState,
  sends: Sends,
  request: Request,
  address: PublicAddress,
  tried: Map<string, Tried>,
): Promise<{ readonly asked: Asked | Unasked; readonly address: PublicAddress }> {
  const sent: Omit<OutgoingRequest, "address"> = {
    method: "GET",
    headers: [...presentingHeaders(request.presenting), ...plain(request)],
    body: null,
  };
  const over = async (to: PublicAddress, pacing: Pacing) => ({
    asked: await ask(state, sends, { ...sent, address: to }, request.answerWithinMs, pacing),
    address: to,
  });
  const secure = overHttps(address);
  const overOpen = (pacing: Pacing, none: Unasked | null) => {
    tried.set(secure, { stands: false, open: true, none });
    return over(overHttp(address), pacing);
  };
  const before = tried.get(secure);
  if (isUnprotected(address) && before !== undefined)
    return overOpen(before.stands ? "visit" : request.pacing, before.none);
  const isLedBack = before?.open === true;
  if (isLedBack && before.none !== null) return { asked: before.none, address: secure };
  const isHeld = isSecureOnly(request, address);
  if (!isHeld && !isLedBack && isUnprotected(address) && isOfSite(address, request.open ?? []))
    return overOpen(request.pacing, null);
  const first = await over(secure, request.pacing);
  const none = isUnconnected(first.asked) ? first.asked : null;
  tried.set(secure, { stands: true, open: isLedBack, none });
  return none === null || isLedBack || isHeld ? first : overOpen("visit", none);
}

/** How long a site may take to answer over https when it is asked only whether it does. */
const OFFERS_WAIT_MS = 5000;

/** Whether the site an address is of offers https, found by asking the address over it on the visit's admission. */
// canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
export async function offersHttps(
  state: FetchState,
  sends: Sends,
  presenting: Presenting,
  address: PublicAddress,
): Promise<boolean> {
  if (servesDrive(address)) return true;
  const secure = overHttps(address);
  const headers = [...presentingHeaders(presenting), ANYTHING];
  const request = { address: secure, method: "GET", headers, body: null } as const;
  const asked = await ask(state, sends, request, OFFERS_WAIT_MS, "visit");
  if ("ok" in asked) return !isUnconnected(asked);
  await dropBody(asked.answer.body);
  const target = redirectOf(asked.answer, secure);
  return target === null || !isUnprotected(target) || siteOf(target as PublicAddress) !== siteOf(address);
}

/** The addresses an answer was reached at, or led on by, over http: each is served over it alone. */
export const openOf = ({
  servedFrom,
  redirects,
}: Pick<Observed, "servedFrom" | "redirects">): readonly PublicAddress[] => [
  ...new Set([servedFrom, ...redirects.map(({ from }) => from)].filter(isUnprotected)),
];

const ANYTHING: Header = { name: "accept", value: "*/*" };

const plain = ({ headers }: Request): readonly Header[] => [ANYTHING, ...headers];

/** Sends a request with no browser and follows where it is led, up to ten times, each host asked at its own pace. */
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
export async function reach(state: FetchState, sends: Sends, request: Request): Promise<Reached | Unasked | LedAstray> {
  const redirects: Redirect[] = [];
  const tried = new Map<string, Tried>();
  let next = request.address;
  let unprotected = false;
  const shown = (address: string) => shownAddress(address, false) as PublicAddress;
  for (;;) {
    const { asked, address } = await askOffered(state, sends, request, next, tried);
    if ("ok" in asked)
      return asked.code === "private_address" && redirects.length > 0 ? astray(address, "private_address") : asked;
    const { answer } = asked;
    unprotected ||= isUnprotected(address);
    const target = redirectOf(answer, address);
    if (target === null) {
      const { headers, status } = answer;
      const observed: Observed = {
        requested: shown(request.address),
        sent: plain(request),
        presented: request.presenting.identification !== null,
        redirects,
        servedFrom: shown(address),
        servedBy: hostOf(address),
        unprotected,
        status,
        headers: toldHeaders(headers, false),
        mediaType: mediaTypeOf(headers),
        statedBytes: statedSize(answer),
        at: asked.at,
      };
      return { ...asked, address, observed, validators: validatorsOf(headers), session: null };
    }
    await dropBody(answer.body);
    const led = redirects.length >= REDIRECTS_MOST ? "too_many" : ledTo(state, target, request.leads);
    if (!isAddress(led)) return astray(target, led);
    if (isSecureOnly(request, led) && isUnprotected(led) && tried.has(overHttps(led)))
      return astray(target, "address_not_https");
    redirects.push({ from: shown(address), to: shown(led), status: answer.status });
    next = led;
  }
}

// ---- a request signed in ----

/** Says of a visit that brought nothing why, by what the browser answers and what its overseer stopped. */
export function unvisited(
  state: FetchState,
  got: NotVisited,
  overseer: Overseer,
  { signedIn, limitBytes }: { readonly signedIn: boolean; readonly limitBytes: number },
): FetchRefusal {
  switch (got.code) {
    case "stopped":
      // One not ruled on in time was stopped by nobody's word, and says nothing of the source.
      // canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
      return overseer.refusal() ?? refuse("browser_down", { fault: "stopped" });
    case "sign-in-asked":
      return refuse("sign_in_asked");
    case "not-remembered":
      return refuse("not_remembered");
    case "opening-over":
      return refuse("opening_over");
    case "not-https":
      return refuse("redirect_refused", { target: null, why: "address_not_https" });
    case "private-address":
      return overseer.moved
        ? refuse("redirect_refused", { target: shownAddress(overseer.landed, signedIn), why: "private_address" })
        : refuse("private_address");
    case "unreachable":
      return failed("unreachable");
    case "no-answer":
      return failed("no_answer");
    case "too-large":
      return refuse("body_too_large", { statedBytes: got.statedBytes, limitBytes });
    default:
      return browserRefusal(state, got);
  }
}

/** Fetches in the browser kept for the member, at the place their sign-in is, which follows its own redirects, each
 *  ruled on before it is asked: a document, or, where the page it is of is given, a part of one. */
// canon:bm1s5j — The system's own capture works signed in, on a site with a sign-in form on its page included
// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
export async function reachSignedIn(
  state: FetchState,
  sends: Sends,
  request: Omit<Request, "open" | "secureOnly">,
  session: Session,
  mostBytes: number,
  page: string | null = null,
): Promise<Reached | FetchRefusal> {
  const address = overHttps(request.address);
  const held = await paced(state, hostOf(address), request.pacing);
  if (held !== null) return held;
  const overseer = new Overseer(state, sends, {
    of: page === null ? "document" : "part",
    signedIn: true,
    led: request.pacing === "visit" ? "rides" : "admits",
    leads: request.leads,
    http: null,
    archive: null,
    asked: address,
  });
  const visit = {
    address,
    as: session.opening,
    presenting: request.presenting,
    headers: request.headers,
    mostBytes,
    answerWithinMs: waitOf(request.answerWithinMs),
  };
  const got = await state.browser.visit(
    page === null ? { ...visit, what: "document" } : { ...visit, what: "part", page },
    overseer,
  );
  overseer.ends(got);
  if (!got.ok) return unvisited(state, got, overseer, { signedIn: true, limitBytes: mostBytes });
  if (got.what === "rendered") throw new TypeError("fetch: the browser rendered what was asked for as it is served");
  const { observed: seen } = got;
  const { status, headers } = seen;
  const at = instantOf(state, seen.at);
  const shown = (led: string, first = false) =>
    first ? (shownAddress(request.address, false) as PublicAddress) : (shownAddress(led, true) as PublicAddress);
  const servedFrom =
    seen.redirects.length === 0 ? (shownAddress(address, false) as PublicAddress) : shown(seen.servedFrom);
  const observed: Observed = {
    requested: shown(request.address, true),
    sent: seen.sent,
    presented: request.presenting.identification !== null,
    redirects: seen.redirects.map(({ from, to, status }, i) => ({
      from: i === 0 ? (shownAddress(address, false) as PublicAddress) : shown(from),
      to: shown(to),
      status,
    })),
    servedFrom,
    servedBy: hostOf(servedFrom),
    unprotected: false,
    status,
    headers: toldHeaders(headers, true),
    mediaType: mediaTypeOf(headers),
    statedBytes: statedSize(seen),
    at,
  };
  return {
    answer: { status, headers, body: arriving(got.body) },
    at,
    until: overseer.untilOf(hostOf(servedFrom)),
    address: servedFrom,
    observed,
    validators: validatorsOf(headers),
    session,
  };
}

// ---- what a source's answer says ----

const REASONS: Readonly<Record<number, SourceReason>> = {
  401: "login",
  402: "fee",
  403: "forbidden",
  404: "not_found",
  410: "not_found",
  429: "too_many",
  451: "legal",
  503: "unavailable",
};

/** Why an answer is no document, read from its status alone; `null` where it may be one. */
// canon:sm9h8n — A refused source is explained in plain words, with what was tried and the one next step a member can take
// canon:jdn93k — A refusal by a source is recorded as a refusal
export function refusalOf(
  {
    status,
    until,
    unprotected,
  }: { readonly status: number; readonly until: Instant | null; readonly unprotected: boolean },
  signedIn: boolean,
): Extract<FetchRefusal, { readonly code: "source_refused" | "source_failed" }> | null {
  if (status >= 200 && status < 300) return null;
  const reason = REASONS[status];
  if (reason === undefined && status >= 500) return failed("source_error", status);
  const takesLogin = status === 401;
  return refuse("source_refused", { reason: reason ?? "other", status, signedIn, takesLogin, until, unprotected });
}

/** The body of an answer that is no refusal, its first bytes arrived; or why there is none to hand on: over its bound
 *  by the size stated or as it began, broken off, holding nothing, or lost with the browser. */
// canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
export async function bodyOf(
  { answer, observed, session }: Reached,
  bound: { readonly begins: number; readonly limitBytes: number },
  told?: (end: BodyEnd) => void,
): Promise<Arriving | Extract<FetchRefusal, { readonly code: "body_too_large" | "source_failed" | "browser_down" }>> {
  const { limitBytes } = bound;
  if (observed.statedBytes !== null && observed.statedBytes > limitBytes) {
    await dropBody(answer.body);
    return refuse("body_too_large", { statedBytes: observed.statedBytes, limitBytes });
  }
  const body = new Arriving(answer.body, bound, told, session?.end);
  const first = await body.peek();
  if (!first.ok) return first.code === "body_interrupted" ? failed("unreachable") : first;
  return first.value === null ? failed("empty", answer.status) : body;
}
