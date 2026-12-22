// One request and what came back: the headers it goes out with, the redirects it follows, and what its answer says of
// the source. Every request leaves through `ask`, which keeps the host's pace.
import type { Instant, Refused } from "@civicsmith/kernel-grammar";
import type {
  AddressCode,
  AddressNotCovered,
  FailureReason,
  FetchRefusal,
  Header,
  IncomingAnswer,
  Observed,
  OutgoingRequest,
  OwnHost,
  PublicAddress,
  Redirect,
  RequestsSpent,
  SourceReason,
  Validators,
} from "../contract.ts";
import { heldOwn, hostOf, readPublicAddress, shownAddress, withoutLogins } from "./address.ts";
import { Arriving, type BodyEnd, dropBody } from "./body.ts";
import { headerOf } from "./headers.ts";
import { type Presented, repeats } from "./logins.ts";
import { replayed } from "./memento.ts";
import { refuse } from "./outcome.ts";
import { admit, cooling, heard, heldRefusal, type Spender } from "./pace.ts";
import { parseAddress } from "./platform.ts";
import type { FetchState } from "./state.ts";

/** The most redirects one fetch follows. */
export const REDIRECTS_MOST = 10;

/** An answer: when its request went out, and until when its host is then left alone, where it refused. */
export type Asked = { readonly answer: IncomingAnswer; readonly at: Instant; readonly until: Instant | null };

/** Why a request brought no answer: its host is held, or nothing came back. */
export type Unasked = Extract<FetchRefusal, { readonly code: "host_held" | "source_failed" }> | Refused<RequestsSpent>;

export const failed = (reason: FailureReason, status: number | null = null) =>
  refuse("source_failed" as const, { reason, status });

/** How a request is let out: on an admission of its own, spent by whom, or on the visit a page was admitted for. */
export type Pacing = { readonly spends: Spender } | "visit";

/** Sends one request once its host's pace admits it, and tells the pace what the host answered. */
// canon:9xhdps — Every outbound fetch to another party's server is paced per host
// canon:y0zxhv — How a fetch is admitted
export async function ask(
  state: FetchState,
  request: OutgoingRequest,
  answerWithinMs: number,
  pacing: Pacing = { spends: "documents" },
): Promise<Asked | Unasked> {
  const host = hostOf(request.address);
  const held = pacing === "visit" ? cooling(state, host) : await admit(state, host, pacing.spends);
  if (held !== null) return heldRefusal(held);
  const at = state.instant();
  let answer: Awaited<ReturnType<FetchState["network"]>>;
  try {
    answer = await state.network(request, answerWithinMs);
  } catch {
    return failed("unreachable");
  }
  if ("unanswered" in answer)
    return answer.unanswered === "requests_spent" ? refuse("requests_spent") : failed(answer.unanswered);
  const until = heard(
    state,
    host,
    replayed(host, answer.headers) ? 200 : answer.status,
    headerOf(answer.headers, "retry-after"),
  );
  return { answer, at, until };
}

// ---- a request and its redirects ----

/** Where a fetch may be led: asked of each address a redirect gives that is public and none of the team's own. */
export type Leads = (address: PublicAddress) => boolean;

export type Request = {
  readonly address: PublicAddress;
  /** The member's browser identification, `null` where it presents none. */
  readonly identification: string | null;
  readonly login: Presented | null;
  readonly headers: readonly Header[];
  readonly answerWithinMs: number;
  readonly pacing: Pacing;
  readonly leads: Leads;
};

/** An answer that is no redirect, and how it was come to. */
export type Reached = Asked & {
  readonly address: PublicAddress;
  readonly observed: Observed;
  readonly validators: Validators;
  /** Whether the login went with any request on the way to it. */
  readonly signedIn: boolean;
};

const REDIRECTS: readonly number[] = [301, 302, 303, 307, 308];

type LedAstray = Extract<FetchRefusal, { readonly code: "redirect_refused" }>;
type Astray = AddressCode | OwnHost | AddressNotCovered | "too_many";

const astray = (target: string, why: Astray, signedIn: boolean): LedAstray =>
  refuse("redirect_refused", { target: shownAddress(target, signedIn), why });

/** Where an answer leads, or `null` where it is no redirect. */
function redirectOf({ status, headers }: IncomingAnswer, from: string): string | null {
  const location = REDIRECTS.includes(status) ? headerOf(headers, "location") : null;
  if (location === null) return null;
  return parseAddress(location, from)?.toString() ?? location;
}

/** Judges where a page or a redirect leads: the address, or why it is not followed. */
// canon:vvbs2x — A sweep follows one hop from its listing pages, stays in scope, and only the instance fetches for it
// canon:f79d4s — Fetches are of public hosts over https only
export function ledTo(state: FetchState, target: string, leads: Leads): PublicAddress | Astray {
  const read = readPublicAddress(target);
  if (!read.ok) return read.code;
  if (heldOwn(state, hostOf(read.value))) return "own_host";
  return leads(read.value) ? read.value : "address_not_covered";
}

/** Whether where something leads was judged fit to follow. */
export const isAddress = (value: PublicAddress | Astray): value is PublicAddress => value.startsWith("https://");

/** Headers whose value is an address: a signed-in answer's may hold the session's own key. */
const ADDRESSED: readonly string[] = ["location", "content-location", "refresh", "link"];

const withoutRepeats = (headers: readonly Header[], login: Presented | null): readonly Header[] =>
  headers.filter(({ value }) => !repeats(login, value));

/** The headers of an answer that may be told: none that sets a cookie, repeats a login or, signed in, gives an
 *  address. */
// canon:drdgpk — Supply your own source login so a refused capture can succeed
const toldHeaders = (headers: readonly Header[], login: Presented | null): readonly Header[] =>
  withoutRepeats(headers, login)
    .filter(({ name }) => !/^set-cookie2?$/i.test(name) && (login === null || !ADDRESSED.includes(name.toLowerCase())))
    .map(({ name, value }) => ({ name, value: withoutLogins(value) }));

const wholeNumber = (text: string | null): number | null =>
  text !== null && /^\d{1,15}$/.test(text.trim()) ? Number(text) : null;

/** The whole size a source states: a range's own total, else the length stated. */
export function statedSize({ status, headers }: IncomingAnswer): number | null {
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

/** Sends a request and follows where it is led, up to ten times, each host asked at its own pace. The login goes to its
 *  own host alone. */
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
export async function reach(state: FetchState, request: Request): Promise<Reached | Unasked | LedAstray> {
  const { login, identification } = request;
  const plain: readonly Header[] = [{ name: "accept", value: "*/*" }, ...request.headers];
  const presenting: readonly Header[] = identification === null ? [] : [{ name: "user-agent", value: identification }];
  const hops: { readonly from: string; readonly to: string; readonly status: number }[] = [];
  let address = request.address;
  let signedIn = false;
  const shown = (hop: string, led: boolean) => shownAddress(hop, led && signedIn) as PublicAddress;
  for (;;) {
    const presented = login !== null && hostOf(address) === login.host ? login : null;
    signedIn ||= presented !== null;
    const sent = plain.filter(({ name }) => name !== presented?.header.name);
    const asked = await ask(
      state,
      {
        address,
        method: "GET",
        headers: [...presenting, ...sent, ...(presented === null ? [] : [presented.header])],
        body: null,
      },
      request.answerWithinMs,
      request.pacing,
    );
    if ("ok" in asked) return asked;
    const { answer } = asked;
    const target = redirectOf(answer, address);
    if (target === null) {
      const headers = withoutRepeats(answer.headers, signedIn ? login : null);
      // Shown as the whole chain was made: a login first sent on a later request covers the hops before it.
      const redirects = hops.map(
        ({ from, to, status }, i): Redirect => ({ from: shown(from, i > 0), to: shown(to, true), status }),
      );
      const observed: Observed = {
        requested: shown(request.address, false),
        sent,
        presented: identification !== null,
        redirects,
        servedFrom: shown(address, hops.length > 0),
        servedBy: hostOf(address),
        status: answer.status,
        headers: toldHeaders(answer.headers, signedIn ? login : null),
        mediaType: mediaTypeOf(headers),
        statedBytes: statedSize(answer),
        at: asked.at,
      };
      return { ...asked, address, observed, validators: validatorsOf(headers), signedIn };
    }
    await dropBody(answer.body);
    const next = hops.length >= REDIRECTS_MOST ? "too_many" : ledTo(state, target, request.leads);
    if (!isAddress(next)) return astray(target, next, signedIn);
    hops.push({ from: address, to: next, status: answer.status });
    address = next;
  }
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

// A password goes by the web's own sign-in, and a key in a header: any scheme that is neither asks for an exchange no
// login kept here can make.
const EXCHANGED = /^(?:digest|negotiate|ntlm|kerberos|hoba|mutual|scram-.*|vapid|oauth)$/i;
function takesLogin(answer: IncomingAnswer): boolean {
  const schemes = answer.headers
    .filter(({ name }) => name.toLowerCase() === "www-authenticate")
    .map(({ value }) => /^\s*([^\s,]+)/.exec(value)?.[1] ?? "");
  return answer.status === 401 && schemes.some((scheme) => scheme !== "" && !EXCHANGED.test(scheme));
}

/** Why an answer is no document, read from its status and headers alone; `null` where it may be one. */
// canon:sm9h8n — A refused source is explained in plain words, with what was tried and the one next step a member can take
// canon:jdn93k — A refusal by a source is recorded as a refusal
export function refusalOf(
  { answer, until }: Asked,
  signedIn: boolean,
): Extract<FetchRefusal, { readonly code: "source_refused" | "source_failed" }> | null {
  const { status } = answer;
  if (status >= 200 && status < 300) return null;
  const reason = REASONS[status];
  if (reason === undefined && status >= 500) return failed("source_error", status);
  return refuse("source_refused", {
    reason: reason ?? "other",
    status,
    signedIn,
    takesLogin: takesLogin(answer),
    until,
  });
}

/** The body of an answer that is no refusal, its first bytes arrived; or why there is none to hand on: over its bound
 *  by the size stated or as it began, broken off, or holding nothing. */
// canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
export async function bodyOf(
  { answer, observed }: Reached,
  bound: { readonly begins: number; readonly limitBytes: number },
  told?: (end: BodyEnd) => void,
): Promise<Arriving | Extract<FetchRefusal, { readonly code: "body_too_large" | "source_failed" }>> {
  const { limitBytes } = bound;
  if (observed.statedBytes !== null && observed.statedBytes > limitBytes) {
    await dropBody(answer.body);
    return refuse("body_too_large", { statedBytes: observed.statedBytes, limitBytes });
  }
  const body = new Arriving(answer.body, bound, told);
  const first = await body.peek();
  if (!first.ok) return first.code === "body_too_large" ? first : failed("unreachable");
  return first.value === null ? failed("empty", answer.status) : body;
}
