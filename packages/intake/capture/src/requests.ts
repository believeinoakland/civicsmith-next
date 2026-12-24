// The requests to capture, as the members, the runs and the packages that asked see them; and what each may do to one.
import {
  judgeOrder,
  keepBrowser,
  type MandateReader,
  type Order,
  type OrderCode,
  type SignIn,
} from "@civicsmith/intake-fetch";
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, RunId } from "@civicsmith/kernel-ops";
import type { ActReader, DirectingAct } from "@civicsmith/kernel-provenance";
import { type Actor, allocateId, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type AddressRead, addressOf } from "./address.ts";
import { workRequest } from "./advance.ts";
import { leftOf } from "./held.ts";
import { CAPTURE_REQUEST_ID, requestId } from "./ids.ts";
import { outstanding } from "./parts.ts";
import { insert, remove, rowOf, update } from "./rows.ts";
import { brings, endRequest, isForAlarm, letLoadsGo, letServedGo, signedIn } from "./settle.ts";
import {
  hasLeft,
  mayContribute,
  ownSession,
  purposeRefused,
  purposeTold,
  requestRow,
  seenDoc,
  seesProject,
} from "./sight.ts";
import { runMember } from "./slots.ts";
import { armAll, nextNumber, page, type Run, type Standing, State } from "./state.ts";
import { type NewRequest, REQUEST, type RequestRow } from "./tables.ts";
import { accept, limitOf, must, refuse } from "./values.ts";

export { registerNamedRequests, registerRunReader } from "./slots.ts";

const DAY = 24 * 60 * 60_000;
/** How long a call that is signed in goes on asking the source, which nothing asks once it has ended. */
export const SIGNED_IN_MS = 5 * 60_000;

/** Writes a new request and answers its row. The caller has judged who asks and what, the address by `addressOf`; the id
 *  and the number are given here. */
export function newRequest(
  tx: Transaction,
  state: State,
  { raw, norm }: AddressRead,
  given: Omit<NewRequest, "n" | "request" | "address" | "address_norm">,
): RequestRow {
  const request = must(allocateId(tx, CAPTURE_REQUEST_ID, state.year(), null), "a request's id");
  insert(tx, REQUEST, { ...given, n: nextNumber(tx, "request"), request, address: raw, address_norm: norm });
  return rowNow(state, request);
}
function rowNow(state: State, request: string): RequestRow {
  const row = requestRow(state, request);
  if (row === null) throw new TypeError("capture: a request just written is not there");
  return row;
}

// ---- where a request stands ----

const ENDED: ReadonlySet<C.RequestState> = new Set(["captured", "refused", "expired", "withdrawn"]);
/** Whether the source is still to be asked something for it: not where what is still to come of its document is brought
 *  in by others alone. What an archive has yet to be cut into asks nobody. */
const asksStill = (state: State, row: RequestRow): boolean =>
  !ENDED.has(row.state) || (row.document !== null && brings(row) && outstanding(state, row.document) > 0);
/** Whether a request rests because the member behind it has left. It is asked at each use and is in no row, so that it
 *  ends as they are back. For another package's act the word is fetch's, as it last answered. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
function isPaused(state: State, row: RequestRow): boolean {
  if (row.asked_by === "act") return row.refusal === "member_gone" && row.state !== "refused" && asksStill(state, row);
  return row.member !== null && hasLeft(state, row.member) && asksStill(state, row);
}

const purposeOf = ({ question, project }: RequestRow): C.Purpose => ({ question, project });
/** Whether a request of another member's may be shown: it was for nothing, or the call sees a half of what it was for.
 *  One with every half withheld was for something, and is not shown. */
function purposeSeen(state: State, ctx: CallContext, row: RequestRow): boolean {
  if (row.question === null && row.project === null) return true;
  const told = purposeTold(state, ctx, purposeOf(row));
  return told.question !== null || told.project !== null;
}
/** Whether the document it brought in was expunged, of which nothing stays but that the request ended. */
const isGone = (row: RequestRow): boolean => row.address === "";
/** Whether the request is the call's own: the member's whose it is now, or the run's. */
const isOwn = (ctx: CallContext, row: RequestRow): boolean =>
  ctx.class === "interface"
    ? row.asked_by === "member" && row.member === ctx.caller
    : ctx.class === "assistant" && row.run !== null && ctx.run?.id === row.run;
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
function maySee(state: State, ctx: CallContext, row: RequestRow): boolean {
  if (isGone(row)) return false;
  if (isOwn(ctx, row)) return true;
  if (ctx.class !== "interface") return false;
  if (row.run !== null) return runMember(state, ctx, row.run) !== null;
  return row.asked_by === "member" && isPaused(state, row) && purposeSeen(state, ctx, row);
}

const askerOf = (row: RequestRow): C.AskedBy => {
  if (row.asked_by === "member") return { by: "member", member: row.member as Actor };
  if (row.asked_by === "run") return { by: "run", run: row.run as RunId };
  return { by: "act", act: { directed: "act", kind: row.act_kind, act: row.act } as DirectingAct };
};
/** A request as it is told, the parts that go by sight given: what it was for, and its document. */
function told(
  state: State,
  row: RequestRow,
  seen: Pick<C.CaptureRequest, "purpose" | "document"> & { readonly paused?: boolean },
): C.CaptureRequest {
  const { purpose, document, paused = isPaused(state, row) } = seen;
  const now = state.instant();
  const waits =
    !paused && row.until_at !== null && row.until_at > now && !(ENDED.has(row.state) && row.state !== "captured");
  return {
    request: row.request,
    address: row.address,
    askedBy: askerOf(row),
    asked: row.asked,
    page: row.page_as,
    purpose,
    state: paused ? "paused" : row.state,
    until: waits ? row.until_at : null,
    browser: paused ? null : row.browser,
    document,
    outstanding: document === null ? 0 : leftOf(state, document),
    // A try that failed and is made again has not failed yet, and what a pause rests on is told by its word.
    refusal: !paused && (row.state === "refused" || row.state === "needs_login") ? row.refusal : null,
    expires: row.expires,
  };
}
const toldTo = (state: State, ctx: CallContext, row: RequestRow, paused?: true): C.CaptureRequest =>
  told(state, row, {
    purpose: purposeTold(state, ctx, purposeOf(row)),
    document: row.document === null ? null : (seenDoc(state, ctx, row.document)?.document ?? null),
    ...(paused === undefined ? {} : { paused }),
  });
/** A request as the call is told of it, or `null` where it may not see it. */
const requestSeen = (state: State, ctx: CallContext, row: RequestRow): C.CaptureRequest | null =>
  maySee(state, ctx, row) ? toldTo(state, ctx, row) : null;
/** A request with no sight applied, for whoever made it by an act of another package's. */
const requestWhole = (state: State, row: RequestRow): C.CaptureRequest =>
  told(state, row, { purpose: purposeOf(row), document: row.document });

// ---- the reads ----

const rowsOf = (rows: ReturnType<State["rows"]>): readonly RequestRow[] => rows.map((row) => rowOf(REQUEST, row));
const numberOf = (row: RequestRow): number => row.n;
/** Below every number for the start: the newest come first. */
const before = (after: number | null): number => after ?? Number.MAX_SAFE_INTEGER;
/** The members with a request who have left, of whose requests another member may see those that are paused. */
const leavers = (state: State): readonly Actor[] =>
  state
    .rows(sql`SELECT DISTINCT member FROM ${REQUEST} WHERE asked_by = 'member'`)
    .map((row) => row.member as Actor)
    .filter((member) => hasLeft(state, member));

const isOpen = (one: C.CaptureRequest): boolean =>
  !ENDED.has(one.state) || (one.state === "captured" && one.outstanding > 0);
// canon:y550ez — Add
// canon:5h729s — Let the assistant request captures while it works
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
export const captureRequestsRun: Run<typeof C.captureRequests> = async (state, ctx, { which, after, limit }) => {
  const see = (row: RequestRow): C.CaptureRequest | null => {
    const one = requestSeen(state, ctx, row);
    if (one === null || which === "all") return one;
    return (which === "refused" ? one.state === "refused" : isOpen(one)) ? one : null;
  };
  const gone = ctx.class === "interface" ? JSON.stringify(leavers(state)) : "[]";
  const read = (last: number | null, most: number) =>
    rowsOf(
      ctx.class === "interface"
        ? state.rows(
            sql`SELECT * FROM ${REQUEST} WHERE n < ${before(last)}
                AND (asked_by = 'run' OR member = ${ctx.caller} OR member IN (SELECT value FROM json_each(${gone})))
                ORDER BY n DESC LIMIT ${most}`,
          )
        : state.rows(
            sql`SELECT * FROM ${REQUEST} WHERE run = ${ctx.run?.id ?? null} AND n < ${before(last)}
                ORDER BY n DESC LIMIT ${most}`,
          ),
    );
  return page(state, `requests ${which}`, after, limit, read, see, numberOf);
};

/** The paused requests of others that `captureRequests` shows the call, as `tell` answers each. */
export function pausedRequests<T>(
  state: State,
  ctx: CallContext,
  after: string | null,
  limit: number,
  tell: (row: RequestRow) => T,
): Outcome<C.CapturePage<T>, C.PositionMalformed> {
  const gone = JSON.stringify(leavers(state));
  const read = (last: number | null, most: number) =>
    rowsOf(
      state.rows(
        sql`SELECT * FROM ${REQUEST} WHERE asked_by = 'member' AND n < ${before(last)}
            AND member IN (SELECT value FROM json_each(${gone})) ORDER BY n DESC LIMIT ${most}`,
      ),
    );
  const see = (row: RequestRow) =>
    ctx.class === "interface" && isPaused(state, row) && maySee(state, ctx, row) ? tell(row) : null;
  return page(state, "paused", after, limit, read, see, numberOf);
}

// canon:3ztv17 — The system creates a capture record only from named standing intent, and only as held
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
export const requestsUnder: typeof C.requestsUnder = (capturing, { kind, act }, after, limit) => {
  const state = State.of(capturing);
  const read = (last: number | null, most: number) =>
    rowsOf(
      state.rows(
        sql`SELECT * FROM ${REQUEST} WHERE act_kind = ${kind} AND act = ${act} AND n < ${before(last)}
            ORDER BY n DESC LIMIT ${most}`,
      ),
    );
  return page(
    state,
    `under ${kind} ${act}`,
    after,
    limit,
    read,
    (row) => (isGone(row) ? null : requestWhole(state, row)),
    numberOf,
  );
};

// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
// canon:m3nb22 — A count is a disclosure
export const requestsToPause: typeof C.requestsToPause = (capturing, ctx, member, after, limit) => {
  const state = State.of(capturing);
  const read = (last: number | null, most: number) =>
    rowsOf(
      state.rows(
        sql`SELECT * FROM ${REQUEST} WHERE asked_by = 'member' AND member = ${member} AND n < ${before(last)}
            ORDER BY n DESC LIMIT ${most}`,
      ),
    );
  const see = (row: RequestRow) =>
    asksStill(state, row) && purposeSeen(state, ctx, row) ? toldTo(state, ctx, row, true) : null;
  return page(state, `to pause ${member}`, after, limit, read, see, numberOf);
};

/** What a request's end was. One whose document came in ended so, whatever became of the rest of it. */
const endTold = (row: RequestRow): RequestRow["state"] => {
  if (row.document !== null) return "captured";
  return ENDED.has(row.state) ? row.state : (row.end_was ?? row.state);
};
// canon:3n1hvc — An assistant run waiting on an expiring request is woken once, on the alarm that expires it
// canon:y1p6hn — Each document a sweep brings in records the sweep that matched it and the actor that fetched it
export const requestsEnded: typeof C.requestsEnded = (capturing, after, limit) => {
  const ended = rowsOf(
    State.of(capturing).rows(
      sql`SELECT * FROM ${REQUEST} WHERE end_n > ${after ?? 0} AND asked_by <> 'member'
          ORDER BY end_n LIMIT ${limitOf(limit)}`,
    ),
  ).map((row) => ({
    position: row.end_n as C.CaptureFeedPosition,
    askedBy: askerOf(row) as Exclude<C.AskedBy, { readonly by: "member" }>,
    request: row.request,
    state: endTold(row),
    document: row.document,
  }));
  return { ended, next: ended.at(-1)?.position ?? after };
};

// ---- asking ----

/** Whether the address may be asked for by this very call, as fetch judges it before anything is sent. */
const judged = (
  state: State,
  ctx: CallContext,
  address: string,
  directedBy: Order["directedBy"],
  signIn: SignIn | null,
): Outcome<true, OrderCode> => {
  const read = addressOf(address);
  if (!read.ok) throw new TypeError("capture: a request holds no public address");
  return judgeOrder(state.given.fetching, ctx, { address: read.value.address, directedBy, signIn });
};
/** An address a member names in this call. A request is no act that directs it before the call has written it. */
const NAMED_HERE = { directed: "none" } as const;

/** Lets go of what a request keeps while it is worked: what the source sent, and what a rendering loaded. */
function letWorkGo(tx: Transaction, state: State, row: RequestRow): void {
  letServedGo(tx, state, row);
  letLoadsGo(tx, state, row.request);
}
/** How a request stands that begins anew, as nothing it was brought is in yet. */
const ANEW = {
  step: "fetch",
  served: null,
  visit: null,
  sign_place: null,
  public_only: null,
  browser: null,
  tries: null,
} as const satisfies Partial<RequestRow>;
/** What a request that goes on is, however it stood: worked by nobody, its last end no news to its member any more, and
 *  that end still told to whoever reads the feed of ends. */
const goingOn = (row: RequestRow): Partial<RequestRow> => ({
  refusal: null,
  ended_at: null,
  ended_unattended: false,
  end_was: row.end_n === null ? null : endTold(row),
  claim_mark: null,
  claim_until: null,
});
/** It is due at once, or when the wait it was in ends. */
const dueAt = (state: State, row: RequestRow): Instant => {
  const now = state.instant();
  return row.until_at !== null && row.until_at > now ? row.until_at : now;
};
/** Has a request whose row stands at `needs_login` worked signed in, in this call. One the platform ends on the way so
 *  stands as what it is, and is never gone on with publicly. */
const workSignedIn = (state: State, ctx: CallContext, request: C.CaptureRequestId, signIn: SignIn) =>
  workRequest(state, ctx, request, { signIn, until: state.now() + SIGNED_IN_MS });
/** Whether nothing of what a request asks for has come, so that an order refused is all there is to tell. */
const nothingCame = (row: RequestRow): boolean => row.document === null && row.served === null;
/** Puts a request back as it stood before a call went on with it signed in, whose login was refused before anybody was
 *  asked. What it had fetched was let go, so it asks for that again. One that needed a login already stands so still, now
 *  with why this one was refused. */
function putBack(state: State, ctx: CallContext, before: RequestRow): void {
  if (before.state === "needs_login") return;
  state.transact(ctx, (tx) => {
    const now = requestRow(state, before.request);
    if (now?.state !== "needs_login" || now.claim_mark !== null) return accept(true);
    const { refusal, ended_at, ended_unattended, end_was, public_only, sign_place, browser, tries, expires } = before;
    // A call that was at it lost its claim to this one, and leaves the rest to the alarm.
    const stands =
      before.state === "working"
        ? ({ state: "waiting", until_at: state.instant() } as const)
        : { state: before.state, until_at: before.until_at };
    const was = { refusal, ended_at, ended_unattended, end_was, public_only, sign_place, browser, tries, expires };
    update(tx, REQUEST, { n: before.n }, { ...was, ...stands, step: "fetch" });
    return accept(true);
  });
}
/** The request after the act, for whoever made that. */
function answered(state: State, ctx: CallContext, request: C.CaptureRequestId): C.CaptureRequest {
  return toldTo(state, ctx, rowNow(state, request));
}

// canon:y550ez — Add
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
// canon:q719ej — Standing intent
export const askForCaptureRun: Run<typeof C.askForCapture> = async (state, ctx, args) => {
  const refused = mayContribute(state, ctx);
  if (refused !== null) return refuse(refused);
  const read = addressOf(args.address);
  if (!read.ok) return read;
  const unknown = purposeRefused(state, ctx, args.purpose);
  if (unknown !== null) return refuse(unknown);
  // What the member's browser says of itself is kept now, for a fetch made when they are not there.
  keepBrowser(state.given.fetching, ctx);
  const order = judged(state, ctx, args.address, NAMED_HERE, null);
  if (!order.ok) return order;
  const made = state.transact(ctx, (tx) =>
    accept(
      newRequest(tx, state, read.value, {
        asked_by: "member",
        member: ctx.caller,
        first_member: ctx.caller,
        asked: state.instant(),
        page_as: args.page,
        question: args.purpose.question,
        project: args.purpose.project,
        weighing: args.weighing,
        archive_save: args.archiveSave,
        state: "waiting",
        step: "fetch",
        until_at: state.instant(),
        ended_unattended: false,
        cut: false,
      }),
    ),
  );
  await armAll(state);
  return accept(answered(state, ctx, made.value.request));
};

/** The request a run made of an address, the latest where there are several. One whose address was cut back names
 *  another page now. */
const madeByRun = (state: State, run: RunId, norm: string): RequestRow | null =>
  rowsOf(
    state.rows(
      sql`SELECT * FROM ${REQUEST} WHERE run = ${run} AND address_norm = ${norm} AND cut = 0 ORDER BY n DESC LIMIT 1`,
    ),
  )[0] ?? null;
// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
// canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
// canon:5h729s — Let the assistant request captures while it works
// canon:9hp1m2 — The assistant never touches the provenance chain and never performs a capture
// canon:3n1hvc — An assistant run waiting on an expiring request is woken once, on the alarm that expires it
export const requestCaptureRun: Run<typeof C.requestCapture> = async (state, ctx, { address, page, signIn }) => {
  const { run } = ctx;
  if (run === null) return refuse("run_missing");
  const read = addressOf(address);
  if (!read.ok) return read;
  const before = madeByRun(state, run.id, read.value.norm);
  // A document that is in is what the run asked for, and a page held as it came publicly gets the rest of it publicly
  // too. One that came signed in and is still to be filed is asked for no more: the alarm files it.
  const isIn =
    before !== null &&
    (before.state === "needs_login"
      ? false
      : before.document !== null || (before.state === "working" && signedIn(before) && isForAlarm(before)));
  if (before !== null && (signIn === null || isIn)) return accept(answered(state, ctx, before.request));
  const directedBy = { directed: "act", kind: "run", act: run.id as string as Id<string> } as const;
  const order = judged(state, ctx, address, directedBy, signIn);
  if (!order.ok) return order;
  const stands = { state: signIn === null ? "waiting" : "needs_login", expires: state.later(DAY) } as const;
  const request = state.transact(ctx, (tx) => {
    if (before !== null) {
      const anew = before.state === "needs_login" ? {} : ANEW;
      if (anew === ANEW) letWorkGo(tx, state, before);
      update(tx, REQUEST, { n: before.n }, { ...goingOn(before), ...anew, ...stands, until_at: null });
      return accept(before.request);
    }
    const { kind } = run.context;
    const made = newRequest(tx, state, read.value, {
      asked_by: "run",
      run: run.id,
      run_project: run.context.kind === "project" ? run.context.item : null,
      asked: state.instant(),
      page_as: page,
      question: run.context.kind === "question" ? run.context.item : null,
      project: kind === "project" ? run.context.item : null,
      archive_save: "team_setting",
      step: "fetch",
      until_at: signIn === null ? state.instant() : null,
      ended_unattended: false,
      cut: false,
      ...stands,
    });
    return accept(made.request);
  }).value;
  const over = signIn === null ? null : await workSignedIn(state, ctx, request, signIn);
  const now = requestRow(state, request);
  const refused = over !== null && now !== null && nothingCame(now);
  // The order was refused before anybody was asked: there is no request the run could be told of later.
  if (refused && before === null) state.transact(ctx, (tx) => accept(remove(tx, REQUEST, { n: now.n })));
  if (refused && before !== null) putBack(state, ctx, before);
  await armAll(state);
  if (refused) return refuse(over);
  // Its document was removed while the call worked.
  if (now === null || isGone(now)) return refuse("act_not_in_force");
  return accept(answered(state, ctx, request));
};

// ---- going on with one, stopping it, taking it over ----

type Mine = { readonly row: RequestRow } | { readonly code: C.RequestUnknown | C.RequestStanding };
/** The request an act is on, where the call sees it and `fits` says the act fits it as it stands. */
function requestFor(state: State, ctx: CallContext, asked: string, fits: (row: RequestRow) => boolean): Mine {
  const id = requestId(asked);
  const row = id === null ? null : requestRow(state, id);
  if (row === null || !maySee(state, ctx, row)) return { code: "request_unknown" };
  return fits(row) ? { row } : { code: "request_standing" };
}
const standingOf = (mine: Mine) => ("code" in mine ? [{ code: mine.code }] : []);

const mayRetry = (ctx: CallContext) => (row: RequestRow) =>
  isOwn(ctx, row) && !row.cut && (row.state === "refused" || row.state === "needs_login");
export const retryStanding: Standing<typeof C.retryCaptureRequest> = (state, ctx, request) => {
  const refused = mayContribute(state, ctx);
  return refused !== null ? [{ code: refused }] : standingOf(requestFor(state, ctx, request, mayRetry(ctx)));
};
// canon:drdgpk — Supply your own source login so a refused capture can succeed
// canon:y550ez — Add
export const retryRun: Run<typeof C.retryCaptureRequest> = async (state, ctx, { request, signIn }) => {
  const refused = mayContribute(state, ctx);
  if (refused !== null) return refuse(refused);
  const mine = requestFor(state, ctx, request, mayRetry(ctx));
  if ("code" in mine) return refuse(mine.code);
  const { row } = mine;
  if (row.state === "needs_login" && signIn === null) return refuse("request_standing");
  if (signIn === null) keepBrowser(state.given.fetching, ctx);
  const order = judged(state, ctx, row.address, NAMED_HERE, signIn);
  if (!order.ok) return order;
  state.transact(ctx, (tx) => {
    const anew = row.state === "needs_login" ? {} : ANEW;
    if (anew === ANEW) letWorkGo(tx, state, row);
    const stands =
      signIn === null
        ? ({ state: "waiting", until_at: state.instant(), there: false } as const)
        : ({ state: "needs_login", until_at: null } as const);
    update(tx, REQUEST, { n: row.n }, { ...goingOn(row), ...anew, ...stands });
    return accept(true);
  });
  const over = signIn === null ? null : await workSignedIn(state, ctx, row.request, signIn);
  const now = requestRow(state, row.request);
  const refusedAll = over !== null && now !== null && !isGone(now) && nothingCame(now);
  if (refusedAll) putBack(state, ctx, row);
  await armAll(state);
  // Its document was removed while the call worked, and it with that.
  if (now === null || isGone(now)) return refuse("request_unknown");
  if (refusedAll) return refuse(over);
  return accept(answered(state, ctx, row.request));
};

const mayWithdraw = (state: State, ctx: CallContext) => (row: RequestRow) =>
  (isOwn(ctx, row) || (row.run !== null && runMember(state, ctx, row.run) === ctx.caller)) && asksStill(state, row);
export const withdrawStanding: Standing<typeof C.withdrawCaptureRequest> = (state, ctx, request) =>
  ownSession(ctx) ? standingOf(requestFor(state, ctx, request, mayWithdraw(state, ctx))) : [{ code: "not_a_session" }];
// canon:nnapet — The store is accretive
export const withdrawRun: Run<typeof C.withdrawCaptureRequest> = async (state, ctx, { request }) => {
  if (!ownSession(ctx)) return refuse("not_a_session");
  const mine = requestFor(state, ctx, request, mayWithdraw(state, ctx));
  if ("code" in mine) return refuse(mine.code);
  const { row } = mine;
  state.transact(ctx, (tx) => {
    // Of one whose document is in, what is left is given up, and the page says what it lacks.
    endRequest(tx, state, row.n, { state: "withdrawn" }, false);
    return accept(true);
  });
  await armAll(state);
  return accept(answered(state, ctx, row.request));
};

const mayTakeOver = (state: State) => (row: RequestRow) => row.asked_by === "member" && isPaused(state, row);
export const takeOverStanding: Standing<typeof C.takeOverCaptureRequest> = (state, ctx, request) => {
  const refused = mayContribute(state, ctx);
  return refused !== null ? [{ code: refused }] : standingOf(requestFor(state, ctx, request, mayTakeOver(state)));
};
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export const takeOverRun: Run<typeof C.takeOverCaptureRequest> = async (state, ctx, { request }) => {
  const refused = mayContribute(state, ctx);
  if (refused !== null) return refuse(refused);
  const mine = requestFor(state, ctx, request, mayTakeOver(state));
  if ("code" in mine) return refuse(mine.code);
  const { row } = mine;
  keepBrowser(state.given.fetching, ctx);
  const order = judged(state, ctx, row.address, NAMED_HERE, null);
  if (!order.ok) return order;
  state.transact(ctx, (tx) => {
    // What was fetched as the member who left is theirs, and so is where they signed in: nothing of it goes on.
    const anew = row.document === null ? ANEW : { visit: null, sign_place: null };
    if (anew === ANEW) letWorkGo(tx, state, row);
    // A page that came signed in gets the rest of it so, now by the new member's login.
    const signs = row.document !== null && signedIn(row);
    const stands = signs ? "needs_login" : row.state === "working" ? "waiting" : row.state;
    const until_at = stands === "needs_login" ? null : dueAt(state, row);
    const { tries } = row;
    update(
      tx,
      REQUEST,
      { n: row.n },
      { ...goingOn(row), ...anew, tries, there: false, member: ctx.caller, state: stands, until_at },
    );
    return accept(true);
  });
  await armAll(state);
  return accept(answered(state, ctx, row.request));
};

// ---- an act of the kind `request` ----

/** What every act of the kind `request` may direct, and who may see it, as fetch, provenance and the log of looks ask:
 *  for this package's own requests, and for the named ones through the slot, empty until its owner fills it. */
// canon:62cc7g — A named request names exactly one target document, with its source constraint, criticality and cadence
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
export const requestReaders = (state: State): { readonly mandate: MandateReader; readonly seen: ActReader } => ({
  mandate(ctx, act) {
    const id = requestId(act);
    if (id === null) return state.slots.named?.mandate(ctx, act) ?? null;
    const row = requestRow(state, id);
    // It stands after the document is in, for the page's parts and its folder. Fetch itself says that a member has
    // left, which tells a pause from an end.
    if (row === null || row.member === null || row.cut || row.state === "refused" || row.state === "withdrawn")
      return null;
    if (ctx.class !== "scheduler" && !isOwn(ctx, row)) return null;
    return {
      member: row.member,
      // The address of an order is always the row's: what else is asked of is where that leads, or another route to it.
      covers: () => true,
      finishes: true,
      directsLogin: () => false,
    };
  },
  seen(ctx, act) {
    const id = requestId(act);
    if (id === null) return state.slots.named?.seen(ctx, act) === true;
    const row = requestRow(state, id);
    if (row === null || row.asked_by !== "member") return false;
    // canon:c486z7 — A capture attempt made outside any project is shown to the whole team, with who made it
    if (ctx.class === "scheduler" || ctx.class === "operator" || isOwn(ctx, row)) return true;
    return row.project === null || seesProject(state, ctx, row.project);
  },
});
