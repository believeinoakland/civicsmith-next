// The requests to capture, as the members, the runs and the packages that asked see them; and what each may do to one.
import {
  judgeOrder,
  keepBrowser,
  type MandateReader,
  type Order,
  type OrderCode,
  type SignIn,
} from "@civicsmith/intake-fetch";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, RunId } from "@civicsmith/kernel-ops";
import type { ActReader, DirectingAct } from "@civicsmith/kernel-provenance";
import { type Actor, allocateId, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type AddressRead, addressOf } from "./address.ts";
import { cutOffAt, isClaimed, workRequest } from "./advance.ts";
import { leftOf } from "./held.ts";
import { CAPTURE_REQUEST_ID, requestId } from "./ids.ts";
import { brings, endTold, isForAlarm, placeOf, signedIn } from "./life.ts";
import { outstanding } from "./parts.ts";
import { rowOf } from "./rows.ts";
import { begun, happened } from "./settle.ts";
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
import { REQUEST, type RequestRow } from "./tables.ts";
import { accept, limitOf, must, refuse } from "./values.ts";

export { registerNamedRequests, registerRunReader } from "./slots.ts";

const DAY = 24 * 60 * 60_000;
/** How long a call that is signed in goes on asking the source, which nothing asks once it has ended. */
export const SIGNED_IN_MS = 5 * 60_000;

/** What is asked of a new request, and whether the call that asks is signed in. How it stands follows from that. */
type AskedOf = Omit<Parameters<typeof begun>[2], "n" | "request" | "address" | "address_norm"> & {
  readonly signs: boolean;
};
/** Writes a new request and answers its row. The caller has judged who asks and what, the address by `addressOf`; the id
 *  and the number are given here. */
export function newRequest(
  tx: Transaction,
  state: State,
  { raw, norm }: AddressRead,
  { signs, ...given }: AskedOf,
): RequestRow {
  const request = must(allocateId(tx, CAPTURE_REQUEST_ID, state.year(), null), "a request's id");
  const named = { n: nextNumber(tx, "request"), request, address: raw, address_norm: norm };
  begun(tx, state, { ...given, ...named }, signs);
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

/** Has a request whose row stands at `needs_login` worked signed in, in this call. One the platform ends on the way so
 *  stands as what it is, and is never gone on with publicly. Answers the order's refusal, where nobody was asked. */
const workSignedIn = (state: State, ctx: CallContext, request: C.CaptureRequestId, signIn: SignIn) =>
  workRequest(state, ctx, request, { signIn, until: state.now() + SIGNED_IN_MS });
/** Has a request go on with a login. A call that was at it signed in, whose claim has run out, is counted first, as one
 *  that was cut off: its claim goes, and nothing else would ever count it. One that is at it still is never put aside for
 *  a login, which whoever calls has seen to. Answers the request as it stood when the login was given, or `null` where
 *  that call was the last there may be, and ended it. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
function goesOnSigned(
  within: Parameters<typeof happened>[0],
  row: RequestRow,
  expires: RequestRow["expires"],
): RequestRow | null {
  const at = placeOf(row);
  let now = row;
  if (at === "work_parts" || (at === "work" && signedIn(row))) {
    const { sign_place } = row;
    const nobodys = { claim_mark: null, claim_until: null, trying: null, sign_place, signs: false };
    happened(within, row, "cut_off", { ...nobodys, ...cutOffAt(within.state, row) });
    now = rowNow(within.state, row.request);
    if (placeOf(now) !== "login" && placeOf(now) !== "login_parts") return null;
  }
  happened(within, now, "login_given", { expires });
  return now;
}
/** Puts a request back as it stood before a call went on with it signed in, whose login was refused before anybody was
 *  asked: but one that needed a login already now says why this one was refused. */
function putBack(state: State, ctx: CallContext, before: RequestRow, word: OrderCode): void {
  state.transact(ctx, (tx) => {
    const now = requestRow(state, before.request);
    const at = now === null ? null : placeOf(now);
    if (now !== null && (at === "login" || at === "login_parts"))
      happened({ tx, state, ctx }, now, "login_refused", { before, word });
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
        signs: false,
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
  // too. One that came signed in and is still to be filed is asked for no more: the alarm files it. And one that a call
  // of the run's is at signed in is that call's, until its claim runs out.
  const isIn =
    before !== null &&
    (before.state === "needs_login"
      ? isClaimed(state, before)
      : before.document !== null ||
        (before.state === "working" && signedIn(before) && (isForAlarm(before) || isClaimed(state, before))));
  if (before !== null && (signIn === null || isIn)) return accept(answered(state, ctx, before.request));
  const directedBy = { directed: "act", kind: "run", act: run.id as string as Id<string> } as const;
  const order = judged(state, ctx, address, directedBy, signIn);
  if (!order.ok) return order;
  const expires = state.later(DAY);
  let stood = before;
  const request = state.transact(ctx, (tx) => {
    if (before !== null) {
      stood = goesOnSigned({ tx, state, ctx }, before, expires);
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
      expires,
      signs: signIn !== null,
    });
    return accept(made.request);
  }).value;
  const isOver = before !== null && stood === null;
  const refused = signIn === null || isOver ? null : await workSignedIn(state, ctx, request, signIn);
  if (refused !== null && stood !== null) putBack(state, ctx, stood, refused);
  // There is then no request that the run could be told of later.
  if (refused !== null && before === null)
    state.transact(ctx, (tx) => {
      const made = requestRow(state, request);
      if (made !== null) happened({ tx, state, ctx }, made, "never_asked", {});
      return accept(true);
    });
  await armAll(state);
  if (refused !== null) return refuse(refused);
  const now = requestRow(state, request);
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

/** Not one that a call is still at, which asks for what is left with the login it has. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
const mayRetry = (state: State, ctx: CallContext) => (row: RequestRow) =>
  isOwn(ctx, row) && !row.cut && (row.state === "refused" || row.state === "needs_login") && !isClaimed(state, row);
export const retryStanding: Standing<typeof C.retryCaptureRequest> = (state, ctx, request) => {
  const refused = mayContribute(state, ctx);
  return refused !== null ? [{ code: refused }] : standingOf(requestFor(state, ctx, request, mayRetry(state, ctx)));
};
// canon:drdgpk — Supply your own source login so a refused capture can succeed
// canon:y550ez — Add
export const retryRun: Run<typeof C.retryCaptureRequest> = async (state, ctx, { request, signIn }) => {
  const refused = mayContribute(state, ctx);
  if (refused !== null) return refuse(refused);
  const mine = requestFor(state, ctx, request, mayRetry(state, ctx));
  if ("code" in mine) return refuse(mine.code);
  const { row } = mine;
  if (row.state === "needs_login" && signIn === null) return refuse("request_standing");
  if (signIn === null) keepBrowser(state.given.fetching, ctx);
  const order = judged(state, ctx, row.address, NAMED_HERE, signIn);
  if (!order.ok) return order;
  const { value: stood } = state.transact(ctx, (tx) => {
    const within = { tx, state, ctx };
    if (signIn !== null) return accept(goesOnSigned(within, row, row.expires));
    happened(within, row, "tried_again", {});
    return accept(null);
  });
  const over = signIn === null || stood === null ? null : await workSignedIn(state, ctx, row.request, signIn);
  if (over !== null && stood !== null) putBack(state, ctx, stood, over);
  await armAll(state);
  if (over !== null) return refuse(over);
  const now = requestRow(state, row.request);
  // Its document was removed while the call worked, and it with that.
  if (now === null || isGone(now)) return refuse("request_unknown");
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
    happened({ tx, state, ctx }, row, "withdrawn", {});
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
    happened({ tx, state, ctx }, row, "taken_over", { member: ctx.caller });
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
