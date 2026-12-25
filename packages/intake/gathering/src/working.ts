// A request being worked: taken up by a claim, tried, and written as what that came to; and what the consumer
// `capture-continue` does of requests: taking up those whose turn has come, ending those whose day is over, and pausing
// those whose member has left. The states, and what is counted, are the table in the head of `state.ts`.
import type { AlreadyHeld, Captured } from "@civicsmith/intake-capture";
import { judgeOrder, type OrderCode, type SourceAsked } from "@civicsmith/intake-fetch";
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { attempt, type Call, fetchedWhole, isInPlace, isLast, isSigned, orderOf } from "./attempt.ts";
import { bringParts, type Left } from "./bringing.ts";
import type { Work } from "./consumers.ts";
import { fileCame, isLeftForLogin, leaveForLogin, mine } from "./filed.ts";
import { lookEnded } from "./looked.ts";
import { type Attempted, type Came, stoppedHere } from "./nothing.ts";
import { browserOf, wholeness } from "./pages.ts";
import {
  attemptedAt,
  come,
  type Held,
  heldFor,
  hold,
  noteAsked,
  type Request,
  requestOf,
  requestsOf,
} from "./requests.ts";
import { type Rows, rowsIn, type State } from "./state.ts";
import { PAGE, PART, REQUEST } from "./tables.ts";
import { accept, refuse } from "./values.ts";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
/** A claim outlives the longest call that makes one: one somebody waits on for seconds, or any other, which the platform
 *  ends after a quarter of an hour. */
// canon:amzw46 — A claim carries its time and expires by itself
export const CLAIM = { short: 5 * MINUTE, long: 20 * MINUTE } as const;
/** How long a request waits after the first and the second of its source's failures, or of our own stops. */
export const WAITS = [HOUR, DAY] as const;
/** How long the consumer goes on taking up requests in one firing, and reads one file. */
export const FIRING = 150_000;

// ---- one call's work ----

/** Takes a request up: from here on it is this call's, until the claim ends. That the call may be cut off is counted
 *  now. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export function take(state: State, tx: Transaction, r: Request, isShort: boolean): Request {
  r.stops += 1;
  r.doing = doingOf(heldFor(r));
  const claim = CLAIM[isShort ? "short" : "long"];
  const until = state.from(claim);
  // The claim says whose call is at it, so one taken from another call is never the same.
  come(state, tx, r, "working", until === r.until ? state.from(claim + 1) : until);
  return r;
}
const doingOf = (held: Held | null): Request["doing"] =>
  held === null
    ? "fetching"
    : held.held === "page"
      ? "rendering"
      : held.held === "parts" && !held.all
        ? "fetching"
        : "keeping";

/** What a call's work at a request came to: what was filed; or the code its order was refused with. `isUnasked` says
 *  that nothing was sent by then, when nothing of the attempt is written. */
export type Worked = {
  readonly filed: Captured | AlreadyHeld | null;
  readonly refused: OrderCode | null;
  readonly isUnasked: boolean;
};
const WORKED: Worked = { filed: null, refused: null, isUnasked: false };

/** Works at a request this call has taken, and writes what came of it. */
export async function workAt(state: State, call: Call, taken: Request): Promise<Worked> {
  if (taken.document !== null) return workAtPage(state, call, taken);
  let tried = await attempt(state, call, taken);
  // What the assistant's call brought is filed by the system, in a call of its own.
  // canon:9hp1m2 — The assistant never touches the provenance chain and never performs a capture
  while (call.ctx.class !== "assistant") {
    const { came } = tried;
    if (came.came !== "ready" && came.came !== "unchanged") break;
    const filed = await fileCame(state, call, taken, came, tried.visit);
    if (filed.ok) return { ...WORKED, filed: await withParts(state, call, filed.value, taken.request) };
    if (filed.code === "gone") return WORKED;
    if (filed.code === "document_unknown") {
      // What the source was asked about is held no more, or stands for another address.
      tried = await fetchedWhole(state, call, taken);
      continue;
    }
    const held = came.came === "ready" ? came.held : null;
    const ended: Came =
      filed.code === "member_gone"
        ? { came: "order", code: filed.code }
        : { came: "stopped", said: stoppedHere(filed.code), held };
    tried = { ...tried, came: ended };
  }
  const { came, source } = tried;
  if (came.came === "order" && source?.asked === "no" && !source.archive)
    return { filed: null, refused: came.code, isUnasked: true };
  state.transact(call.ctx, (tx) => {
    const r = mine(tx, taken);
    if (r === null) return refuse("gone");
    settle(state, tx, call.ctx, r, tried);
    return accept(true);
  });
  return { ...WORKED, refused: came.came === "order" ? came.code : null };
}

/** Goes on with a request whose document is in: what is left of its page is brought in here where the call is signed in,
 *  and else by the consumer; the address itself is asked for no more. */
async function workAtPage(state: State, call: Call, taken: Request): Promise<Worked> {
  const left = call.signIn === null ? null : await bringParts(state, call, taken);
  if (left?.left === "order" && left.isUnasked) return { filed: null, refused: left.code, isUnasked: true };
  state.transact(call.ctx, (tx) => {
    const r = mine(tx, taken);
    if (r !== null) pageLeft(state, tx, call.ctx, r, left);
    return accept(true);
  });
  return WORKED;
}
/** Leaves a request whose document is in: `captured`, or to its asker where what is left needs a sign-in, `left` saying
 *  why the last call that was signed in brought in no more, `null` where that was cut off or none was. */
function pageLeft(state: State, tx: Transaction, ctx: CallContext, r: Request, left: Left | null): void {
  r.stops = 0;
  come(state, tx, r, "captured", null);
  if (left?.left === "waits") r.browser = left.browser;
  if (isLeftForLogin(tx, r)) r.toldByItem = isUntold(r, ctx);
  leaveForLogin(state, tx, r, left?.left === "waits" ? left.until : null);
}
/** Brings in the parts of a page that a call has just filed signed in, and answers the filing as the page then is. */
// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
async function withParts<F extends Captured | AlreadyHeld>(
  state: State,
  call: Call,
  filed: F,
  request: string,
): Promise<F> {
  const r = requestOf(state.rows, request);
  if (call.signIn === null || r?.state !== "needs_login" || r.document === null) return filed;
  const left = await bringParts(state, call, r);
  state.transact(call.ctx, (tx) => {
    const now = requestOf(rowsIn(tx), request);
    if (now?.state === "needs_login" && left.left === "waits") pageLeft(state, tx, call.ctx, now, left);
    return accept(true);
  });
  return filed.outcome === "captured" ? { ...filed, page: wholeness(state.rows, filed.document) } : filed;
}

/** The codes by which a sign-in ended while it was used: what is left goes on once its member signs in anew. */
export const SIGNED_OUT: readonly OrderCode[] = [
  "opening_over",
  "not_remembered",
  "secret_other",
  "login_not_directed",
];

/** Writes what an attempt came to that filed nothing. */
export function settle(state: State, tx: Transaction, ctx: CallContext, r: Request, tried: Attempted): void {
  const { came, source, visit, isAnswered } = tried;
  if (source !== null) noteAsked(state, r, source);
  // What an attempt found that asked nobody is of the file it went on from.
  const at = source === null ? (heldFor(r)?.source.observed.at ?? state.instant()) : attemptedAt(state, source);
  if (visit !== undefined) r.visit = visit;
  if (isAnswered === true) Object.assign(r, { failures: 0, stops: Math.min(r.stops, 1) });
  // Our own stops count in a row, which a call ends that worked at the request and wasn't stopped; one that only waited,
  // or was let do nothing, takes back its own alone.
  if (came.came === "failed" || came.came === "more") r.stops = 0;
  else if (came.came !== "stopped") r.stops = Math.max(0, r.stops - 1);
  switch (came.came) {
    case "ready":
      Object.assign(r, { failures: 0, stops: 0, doing: "keeping" });
      hold(state, tx, r, came.held);
      return come(state, tx, r, "waiting", state.instant());
    case "more":
      if (came.isFurther) Object.assign(r, { failures: 0, stops: 0 });
      r.doing = came.doing;
      return goOn(state, tx, ctx, r, came.held, state.instant());
    case "waits":
      r.browser = came.browser;
      r.refusal = came.said ?? r.refusal;
      return goOn(state, tx, ctx, r, came.held, came.until);
    case "failed":
    case "stopped": {
      if (isLast(r, came.came, came.held)) return refused(state, tx, ctx, r, came.said, at);
      if (came.came === "failed") r.failures += 1;
      r.refusal = came.said;
      const times = came.came === "failed" ? r.failures : r.stops;
      return goOn(state, tx, ctx, r, came.held, state.from(times < 2 ? WAITS[0] : WAITS[1]));
    }
    case "nothing":
      return refused(state, tx, ctx, r, came.said, at);
    case "order":
      if (isSigned(r, heldFor(r)) && SIGNED_OUT.includes(came.code)) return goOn(state, tx, ctx, r, null, null);
      return orderRefused(state, tx, ctx, r, came.code);
    case "unchanged":
      throw new TypeError("gathering: what is unchanged is filed");
  }
}
/** Leaves a request, with what it holds, until its next turn; or to its asker, where that needs a sign-in. */
function goOn(state: State, tx: Transaction, ctx: CallContext, r: Request, held: Held | null, until: Instant | null) {
  hold(state, tx, r, held);
  if (!isSigned(r, held)) return come(state, tx, r, "waiting", until ?? state.instant());
  r.toldByItem = isUntold(r, ctx);
  come(state, tx, r, "needs_login", until);
}
/** Whether a member's request comes to an end, or can go no further, in no call of theirs. */
const isUntold = (r: Request, ctx: CallContext | null): boolean => r.by === "member" && ctx?.caller !== r.member;

/** Ends a request that brought nothing in: for what came of the last attempt, made at `at`; or for the code its order is
 *  refused with, when the attempts before it came to no end. */
function refused(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  r: Request,
  why: C.NotCaptured | OrderCode,
  at: Instant = state.instant(),
): void {
  lookEnded(state, tx, ctx, r, typeof why === "string" ? null : { said: why, at });
  r.refusal = why;
  r.toldByItem = isUntold(r, ctx);
  come(state, tx, r, "refused", null);
}
/** What becomes of a request whose order is not to be carried out now. */
function orderRefused(state: State, tx: Transaction, ctx: CallContext, r: Request, code: OrderCode): void {
  if (code === "unattended_paused") return come(state, tx, r, "waiting", state.from(HOUR));
  if (code !== "member_gone" || r.by === "run") return refused(state, tx, ctx, r, code);
  // Whether the member is one can't be told now: it is asked again.
  if (r.member !== null && state.given.activeMember(r.member) !== false)
    return come(state, tx, r, "waiting", state.from(HOUR));
  pause(state, tx, r);
}
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export function pause(state: State, tx: Transaction, r: Request): void {
  if (r.state === "working") noteCutOff(state, r);
  come(state, tx, r, "paused", r.by === "act" ? state.from(DAY) : null);
}

// ---- what is due ----

/** The pages of requests that captured them, of which parts are still to come. */
const pagesToCome = (rows: Rows): string[] =>
  rows(
    sql`SELECT DISTINCT r.document FROM ${PART} p JOIN ${REQUEST} r ON r.document = p.document WHERE p.capture IS NULL AND p.why IS NULL AND r.state = 'captured' AND r.address_cut = 0
      UNION SELECT r.document FROM ${PAGE} p JOIN ${REQUEST} r ON r.document = p.document WHERE p.state = 'unread' AND r.state = 'captured' AND r.address_cut = 0`,
  ).map(({ document }) => String(document));
/** The members' requests of which something is still to be done, which another's request alone may bring in not
 *  counted: those of one member, or of everyone. */
export function undone(rows: Rows, member: Actor | null): Request[] {
  const pages = JSON.stringify(pagesToCome(rows));
  return requestsOf(
    rows(
      sql`SELECT * FROM ${REQUEST} WHERE asked_by = 'member' AND (${member} IS NULL OR member = ${member}) AND (state IN ('waiting', 'working', 'needs_login')
        OR (state = 'captured' AND address_cut = 0 AND document IN (SELECT value FROM json_each(${pages})))) ORDER BY n DESC`,
    ),
  );
}
/** The requests whose member left while something of them was still to be done: they are paused from then on, though that
 *  is written only at the next firing. */
export function leftBehind(state: State, rows: Rows): Request[] {
  const pages = JSON.stringify(pagesToCome(rows));
  const members = rows(
    sql`SELECT DISTINCT member FROM ${REQUEST} WHERE asked_by = 'member' AND (state IN ('waiting', 'working', 'needs_login')
      OR (state = 'captured' AND address_cut = 0 AND document IN (SELECT value FROM json_each(${pages}))))`,
  );
  return members
    .map(({ member }) => member as Actor)
    .filter((member) => state.given.activeMember(member) === false)
    .flatMap((member) => undone(rows, member));
}
/** The first instant at which a run's request runs out, and those that have. One whose file came whole is filed first, by
 *  the call that is at it or by the turn that it has by then; what waits for longer runs out. */
const expiring = (rows: Rows, by: Instant): Request[] =>
  requestsOf(
    rows(
      sql`SELECT * FROM ${REQUEST} WHERE expires <= ${by} AND state IN ('waiting', 'working', 'needs_login', 'captured')
        AND NOT ((state = 'working' OR (state = 'waiting' AND until <= expires)) AND json_extract(file, '$.isOver') IS NULL
          AND (coalesce(json_extract(file, '$.held'), '') = 'ready' OR coalesce(json_extract(file, '$.all'), 0) = 1))
        AND NOT (state = 'captured' AND document NOT IN (SELECT value FROM json_each(${JSON.stringify(pagesToCome(rows))}))) ORDER BY expires LIMIT 200`,
    ),
  );

/** Ends the requests of runs whose day is over, and pauses those whose member has left. */
export const passing: Work = {
  wake: (state) => {
    if (leftBehind(state, state.rows).length > 0) return state.now();
    const [first] = expiring(state.rows, "9999-12-31T23:59:59.999Z" as Instant);
    return first?.expires == null ? null : Date.parse(first.expires);
  },
  run: async (state, ctx) => {
    const { value: isAny } = state.transact(ctx, (tx) => {
      const rows = rowsIn(tx);
      const over = expiring(rows, state.instant());
      // canon:3n1hvc — An assistant run waiting on an expiring request is woken once, on the alarm that expires it
      for (const r of over) end(state, tx, ctx, r, "expired");
      const left = leftBehind(state, rows);
      for (const r of left) pause(state, tx, r);
      return accept(over.length + left.length > 0);
    });
    return isAny;
  },
};
/** What a call may have asked the source that says nothing more of what it did since it took the request up; `null` where
 *  all it had to do asks the source nothing: filing a file, making one whole of its parts, or rendering a page that an
 *  archive served in its place. */
function cutOff(r: Request): SourceAsked | null {
  const held = heldFor(r);
  if (held?.held === "ready" || (held?.held === "parts" && held.all && !isSigned(r, held))) return null;
  if (held?.held === "page" && isInPlace(r, held.source)) return null;
  return { asked: "perhaps", host: "", at: r.since };
}
/** Takes note that the call at a request is at it no more, though it said nothing. */
export function noteCutOff(state: State, r: Request): void {
  const source = cutOff(r);
  if (source !== null) noteAsked(state, r, source);
}
/** Ends a request before it brought in what it was to; `ctx` is `null` where the end is no act of whoever calls. */
export function end(
  state: State,
  tx: Transaction,
  ctx: CallContext | null,
  r: Request,
  to: "expired" | "withdrawn",
): void {
  if (r.state === "working") noteCutOff(state, r);
  lookEnded(state, tx, ctx, r, null);
  if (to === "expired" && r.document !== null && r.state === "captured") r.browser = browserOf(rowsIn(tx), r.document);
  come(state, tx, r, to, null);
}

/** The request whose turn came first, `null` for none by then. */
function next(rows: Rows, by: Instant): Request | null {
  const [first] = requestsOf(
    rows(
      sql`SELECT * FROM ${REQUEST} WHERE until <= ${by} AND (state IN ('waiting', 'working') OR (state = 'paused' AND asked_by = 'act')) ORDER BY until, n LIMIT 1`,
    ),
  );
  return first ?? null;
}

/** Takes up the requests whose turn has come, what has waited longest first. */
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
export const turns: Work = {
  wake: (state) => {
    const first = next(state.rows, "9999-12-31T23:59:59.999Z" as Instant);
    return first === null ? null : Date.parse(first.until ?? first.since);
  },
  run: async (state, ctx) => {
    const stop = state.now() + FIRING;
    let isAny = false;
    while (!isAny || state.now() < stop) {
      const turn = state.transact(ctx, (tx) => {
        const r = next(rowsIn(tx), state.instant());
        return r === null ? refuse("none") : accept(turnOf(state, tx, ctx, r));
      });
      if (!turn.ok) break;
      isAny = true;
      if (turn.value === null) continue;
      const call = { ctx, signIn: null, stop: state.now() + FIRING, isShort: false, isNamed: false };
      const { refused: code, isUnasked } = await workAt(state, call, turn.value);
      if (code === null || !isUnasked) continue;
      state.transact(ctx, (tx) => {
        const r = turn.value === null ? null : mine(tx, turn.value);
        if (r !== null) settle(state, tx, ctx, r, { came: { came: "order", code }, source: null });
        return accept(true);
      });
    }
    return isAny;
  },
};
/** What a request whose turn has come is due: it is taken up, and answered; or it is moved on at once. */
function turnOf(state: State, tx: Transaction, ctx: CallContext, r: Request): Request | null {
  if (r.state === "working" && r.document === null) {
    const came: Came = { came: "stopped", said: stoppedHere("capture_stopped"), held: heldFor(r) };
    settle(state, tx, ctx, r, { came, source: cutOff(r) });
    return null;
  }
  if (r.state === "paused") {
    // Where its document is in and its act is over, what is to come of the page is given up as the page's turn comes.
    const judged = judgeOrder(state.given.fetching, ctx, orderOf(r, { signIn: null, isNamed: false }));
    if (!judged.ok && (judged.code === "member_gone" || judged.code === "unattended_paused")) pause(state, tx, r);
    else if (judged.ok || r.document !== null) come(state, tx, r, "waiting", state.instant());
    else refused(state, tx, ctx, r, judged.code);
    return null;
  }
  if (r.document !== null) {
    // What is to come of its page is all that is left: another took it over, its act goes on, or a call was cut off.
    pageLeft(state, tx, ctx, r, null);
    return null;
  }
  return take(state, tx, r, false);
}
