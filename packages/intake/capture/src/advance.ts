// The machine that works one request, a step at a time, in whatever call has its claim: a member's own, another
// package's, an assistant's, or the alarm's.
import type { OrderCode } from "@civicsmith/intake-fetch";
import { compareInstants, type Instant, instantAt } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { normOf } from "./address.ts";
import { told } from "./filing.ts";
import { RUN_CLAIM } from "./keep.ts";
import { heldThere, notCaptured, recordLook } from "./outcomes.ts";
import { remove, rowOf, update } from "./rows.ts";
import {
  endRequest,
  finishParts,
  type Job,
  leave,
  letLoadsGo,
  letServedGo,
  rest,
  signedIn,
  still,
  tried,
  triesOf,
  unattended,
} from "./settle.ts";
import { isActive, requestRow, seenDoc } from "./sight.ts";
import type { SignInGiven, State } from "./state.ts";
import { STEPS } from "./steps.ts";
import { REQUEST, type RequestRow } from "./tables.ts";
import { accept } from "./values.ts";

export { endRequest, type RequestEnd } from "./settle.ts";

/* What a row says of its request, which every reader here goes by:
 * - `until_at` is the instant from which the alarm works it; none, and there is nothing left for the alarm to do.
 * - `state` "working" beside a claim (`claim_mark`, live until `claim_until`): a call is at it. "working" beside none:
 *   what a run fetched signed in waits for the alarm to file it. A document that is in keeps `state` "captured", or
 *   "needs_login" for its parts, whoever is at it, and `step` "parts".
 * - A waiting or captured request whose `refusal` is "member_gone" is another package's act's that is paused: it is
 *   looked at again each hour. A member's own is told paused by whether the member is active, and by that alone.
 * - `sign_place` is set while what is left must be asked signed in, and is gone once the request has ended. */

const MINUTE = 60_000;
/** Past what any call can last: the alarm's may read a long file. */
const CLAIMS_FOR = RUN_CLAIM;
/** The most steps one call takes, so that nothing goes round for ever: the longest way is a third of it. */
const STEPS_MOST = 20;
/** How often in a row a call may be cut off at a request, which leaves no word, before it is given up. */
const DEATHS = 3;

// ---- the claim ----

/** What was fetched for a request that this call can't go on with: under another member's name, or signed in where the
 *  call is not, or at another place. One capture is all public or all signed in, at one place. */
// canon:drdgpk — Supply your own source login so a refused capture can succeed
function unfit(row: RequestRow, signIn: SignInGiven): boolean {
  if (row.served === null) return false;
  const { made } = row.served;
  if (row.asked_by === "member" && made.onBehalfOf !== row.member) return true;
  if (signIn === null) return false;
  // What came through one place would be kept, and forgotten, as having come through the other.
  const { site, whose } = row.sign_place ?? {};
  return made.signedInAs === null || site !== signIn.place.site || whose !== signIn.place.whose;
}
/** Takes the claim of a request, or answers `null` where there is nothing here for this call to do: another call is at
 *  it, it is over, it waits for a login, or its member has left. One that calls were cut off at time after time is
 *  ended instead. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
// canon:amzw46 — A claim carries its time and expires by itself
function take(state: State, ctx: CallContext, request: string, signIn: SignInGiven): string | null {
  const mark = state.word();
  let taken = false;
  state.transact(ctx, (tx) => {
    const row = requestRow(state, request);
    if (row === null || isClaimed(state, row) || !goesOn(row, signIn !== null)) return accept(true);
    if (row.asked_by === "member" && (row.member === null || isActive(state, row.member) !== true)) return accept(true);
    // It is counted before the work, since whoever is cut off says nothing.
    const deaths = triesOf(row, "died") + (row.claim_mark === null ? 0 : 1);
    if (deaths >= DEATHS) {
      giveUpOn(tx, state, ctx, row);
      return accept(true);
    }
    const signs = signIn !== null && row.public_only !== true;
    const anew = row.document === null && unfit(row, signs ? signIn : null);
    if (anew) {
      letServedGo(tx, state, row);
      letLoadsGo(tx, state, row.request);
    }
    update(
      tx,
      REQUEST,
      { n: row.n },
      {
        ...(anew ? { step: "fetch", served: null, visit: null } : {}),
        ...(row.document === null ? { state: "working" } : {}),
        ...(signs ? { sign_place: signIn.place } : {}),
        claim_mark: mark,
        claim_until: state.later(CLAIMS_FOR),
        tries: tried(row, "died", deaths),
      },
    );
    taken = true;
    return accept(true);
  });
  return taken ? mark : null;
}
const isClaimed = (state: State, { claim_mark, claim_until }: RequestRow): boolean =>
  claim_mark !== null && claim_until !== null && Date.parse(claim_until) > state.now();
/** Whether anything of the request is left that such a call may go on with. */
function goesOn(row: RequestRow, signs: boolean): boolean {
  // One whose call was cut off is taken from it, only to rest again as one that waits for its login.
  if (row.state === "needs_login") return signs || row.claim_mark !== null;
  if (row.state === "captured") return row.until_at !== null || row.claim_mark !== null;
  return row.state === "waiting" || row.state === "working";
}
/** Ends a request that calls were cut off at each time: what it asks for may be what ends them. The source may have
 *  answered each time, so nothing is said of it. */
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
function giveUpOn(tx: Transaction, state: State, ctx: CallContext, row: RequestRow): void {
  if (row.document !== null) return finishParts(tx, state, row, "fetch_failed");
  const refusal = notCaptured("capture_stopped");
  recordLook(state, tx, ctx, row, { found: null, refusal, before: heldThere(state, row, signedIn(row)) });
  endRequest(tx, state, row.n, { state: "refused", refusal }, unattended(ctx, row));
}

// ---- one request ----

/** What a call's work on a request came to beside the row: what is told of what it filed, and why the order was refused. */
type Worked = Pick<Job, "told" | "refused">;

/** Works a request as far as it goes, under its claim; or does nothing where that isn't to be had. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export async function workOn(
  state: State,
  ctx: CallContext,
  request: C.CaptureRequestId,
  how: { readonly signIn: SignInGiven; readonly until: number; readonly patient: boolean },
): Promise<Worked> {
  const mark = take(state, ctx, request, how.signIn);
  if (mark === null) return { told: null, refused: null };
  const job: Job = { state, ctx, request, mark, ...how, filed: null, told: null, refused: null };
  try {
    for (let step = 1; ; step += 1) {
      const row = still(job);
      if (row === null) break;
      // The alarm asks nothing signed in: that waits for the login, and only what a run fetched so is filed by it.
      const asks = row.step === "fetch" || row.step === "render" || row.step === "parts";
      if (asks && signedIn(row) && how.signIn === null) {
        leave(job);
        break;
      }
      if (step > STEPS_MOST || (step > 1 && state.now() >= how.until && !how.patient)) {
        leave(job);
        break;
      }
      if ((await STEPS[row.step](job, row)) === "rest") break;
    }
  } catch (error) {
    stumbled(job);
    throw error;
  }
  return { told: toldNow(job), refused: job.refused };
}
/** What is told of what the call filed: as it is now, or, where it is gone from the call's sight, as it was. */
const toldNow = ({ state, ctx, filed, told: landed }: Job): Job["told"] =>
  filed !== null && seenDoc(state, ctx, filed.document) !== null ? told(state, ctx, filed) : landed;
/** Puts off a request whose work threw, as one whose call was cut off, so that it holds no other back. */
function stumbled(job: Job): void {
  const row = still(job);
  if (row === null) return;
  const deaths = triesOf(row, "died") + 1;
  rest(job, job.state.later(5 * MINUTE * deaths), { to: { tries: tried(row, "died", deaths) } });
}

/** Works a request as far as it goes until `until`, in milliseconds by the clock: under its claim, and not at all while
 *  another call has that. A sign-in is used in this call and is in no row. What it came to is read from the row. One
 *  that is refused is reset by whoever goes on with it: `state` "waiting", `until_at` now, in a transaction of theirs
 *  right before this call. Answers the order's refusal where the call is signed in and the place can't be used now, else
 *  `null`. */
export const workRequest = async (
  state: State,
  ctx: CallContext,
  request: C.CaptureRequestId,
  { signIn, until }: { readonly signIn: SignInGiven; readonly until: number },
): Promise<OrderCode | null> =>
  (await workOn(state, ctx, request, { signIn, until, patient: signIn !== null })).refused;

// ---- the alarm ----

/** The rows the alarm may work, each with when: one that waits, from then; one that a call has, once its claim ends. A
 *  member's is worked only while they are active, so each member's first is found apart. */
type Due = { readonly n: number; readonly request: C.CaptureRequestId; readonly at: Instant };
const dueRows = (state: State): readonly (Due & { readonly member: Actor | null; readonly by: string })[] =>
  state
    .rows(
      sql`SELECT n, request, member, asked_by, MIN(CASE WHEN claim_mark IS NULL THEN until_at ELSE claim_until END) AS at
          FROM ${REQUEST} WHERE state IN ('waiting', 'working', 'captured', 'needs_login')
          AND (claim_mark IS NOT NULL OR (until_at IS NOT NULL AND state <> 'needs_login'))
          GROUP BY asked_by, member ORDER BY at, n`,
    )
    .map(({ n, request, member, asked_by, at }) => ({
      n: Number(n),
      request: String(request) as C.CaptureRequestId,
      at: String(at) as Instant,
      member: member as Actor | null,
      by: String(asked_by),
    }));
const HOUR = 60 * MINUTE;
const OPEN = ["waiting", "working", "needs_login"] as const;
/** When the next request wants the alarm: a wait's end, a claim's, a run's expiry. Those that ended, need a login or
 *  are paused want none; one whose member can't be told of is looked at in an hour. */
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
export function nextRequest(state: State, now: Instant): Instant | null {
  const wants = dueRows(state).flatMap(({ by, member, at }): readonly Instant[] => {
    if (by !== "member") return [at];
    const active = member === null ? false : isActive(state, member);
    return active === null ? [instantAt(Date.parse(now) + HOUR, "millisecond")] : active ? [at] : [];
  });
  const [expiring] = state.rows(
    sql`SELECT MIN(CASE WHEN claim_mark IS NOT NULL AND claim_until > expires THEN claim_until ELSE expires END) AS at
        FROM ${REQUEST} WHERE expires IS NOT NULL AND (state = 'needs_login' OR (document IS NULL AND state IN ('waiting', 'working')))`,
  );
  if (expiring?.at != null) wants.push(String(expiring.at) as Instant);
  return wants.reduce<Instant | null>(
    (first, at) => (first === null || compareInstants(at, first) < 0 ? at : first),
    null,
  );
}

/** The most requests worked in one run, whatever the clock says. */
const BATCH = 10;
/** Works the requests that are due, the longest waiting first, and ends those that ran out. One that fails holds no
 *  other back: what it threw is thrown when the others were worked. */
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
export async function workRequests(state: State, ctx: CallContext, until: number): Promise<boolean> {
  let moved = expire(state, ctx);
  const failed: unknown[] = [];
  const seen = new Set<string>();
  for (let count = 0; count < BATCH && (count === 0 || state.now() < until); count += 1) {
    const next = nextDue(state, seen);
    if (next === null) break;
    seen.add(next);
    try {
      await workOn(state, ctx, next, { signIn: null, until, patient: true });
    } catch (error) {
      failed.push(error);
    }
    moved = true;
  }
  if (failed.length > 0)
    throw failed.length === 1 ? failed[0] : new AggregateError(failed, "capture: requests could not be worked");
  return moved;
}
/** The request that has waited longest and may be worked now, none of those already worked in this run. */
function nextDue(state: State, seen: ReadonlySet<string>): C.CaptureRequestId | null {
  const active = new Map<string, boolean>();
  const isMembers = (member: Actor): boolean => {
    const known = active.get(member) ?? isActive(state, member) === true;
    active.set(member, known);
    return known;
  };
  const now = state.instant();
  let after = -1;
  for (;;) {
    const rows = state.rows(
      sql`SELECT * FROM (SELECT ROW_NUMBER() OVER (ORDER BY CASE WHEN claim_mark IS NULL THEN until_at ELSE claim_until END, n)
          AS place, request, member, asked_by FROM ${REQUEST}
          WHERE state IN ('waiting', 'working', 'captured', 'needs_login')
          AND ((claim_mark IS NOT NULL AND claim_until <= ${now})
            OR (claim_mark IS NULL AND state <> 'needs_login' AND until_at <= ${now})))
          WHERE place > ${after} ORDER BY place LIMIT 100`,
    );
    for (const row of rows) {
      after = Number(row.place);
      const request = String(row.request) as C.CaptureRequestId;
      if (seen.has(request)) continue;
      if (row.asked_by !== "member" || (row.member !== null && isMembers(row.member as Actor))) return request;
    }
    if (rows.length < 100) return null;
  }
}
/** Ends the runs' requests that were not answered in time. What a call is still at may yet come in. One whose page is in
 *  and still wants a login gets it no more, and the page says what it lacks. */
// canon:3n1hvc — An assistant run waiting on an expiring request is woken once, on the alarm that expires it
function expire(state: State, ctx: CallContext): boolean {
  const now = state.instant();
  const rows = state.rows(
    sql`SELECT n FROM ${REQUEST} WHERE expires <= ${now}
        AND (state = 'needs_login' OR (document IS NULL AND state IN ('waiting', 'working'))) AND (claim_mark IS NULL OR claim_until <= ${now})
        ORDER BY expires, n LIMIT 200`,
  );
  if (rows.length === 0) return false;
  state.transact(ctx, (tx) => {
    for (const { n } of rows) endRequest(tx, state, Number(n), { state: "expired" }, true);
    return accept(true);
  });
  return true;
}

// ---- what is taken away ----

const allOf = (state: State, statement: ReturnType<typeof sql>): readonly RequestRow[] =>
  state.rows(statement).map((row) => rowOf(REQUEST, row));
/** Cuts the address of the requests of it that `whose` answers for back to `keep`, and ends what of each needs the
 *  source: one with nothing in is withdrawn, and a page's parts still to come are given up. One that was cut before is
 *  cut again. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export function cutRequests(
  tx: Transaction,
  state: State,
  norm: string,
  keep: string,
  whose: (row: RequestRow) => boolean,
): void {
  const rows = allOf(state, sql`SELECT * FROM ${REQUEST} WHERE address_norm = ${norm} ORDER BY n`);
  const kept = normOf(keep) ?? keep;
  for (const row of rows.filter(whose)) {
    if (row.document !== null) {
      if (goesOn(row, true)) finishParts(tx, state, row, "address_cut_back");
      else letLoadsGo(tx, state, row.request);
    } else if ((OPEN as readonly string[]).includes(row.state))
      endRequest(tx, state, row.n, { state: "withdrawn" }, false);
    // Where a refused redirect led, or where a login's page is, may hold the words that are cut.
    const refusal =
      row.refusal === null || typeof row.refusal === "string" ? row.refusal : { ...row.refusal, target: null };
    update(
      tx,
      REQUEST,
      { n: row.n },
      { address: keep, address_norm: kept, cut: true, ...(row.state === "refused" ? { refusal } : {}) },
    );
  }
}
/** Removes the requests of a document that is being expunged, leaving in the feed of ends that each ended, how, and who
 *  asked: such a row has no address, and is shown to nobody. One that only heard from its source that the document is
 *  what it still has asks anew. */
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export function dropRequestsOf(tx: Transaction, state: State, document: C.InformationId): void {
  for (const row of allOf(state, sql`SELECT * FROM ${REQUEST} WHERE document = ${document}`)) {
    finishParts(tx, state, row, "fetch_failed");
    letLoadsGo(tx, state, row.request);
    if (row.end_n === null) remove(tx, REQUEST, { n: row.n });
    else update(tx, REQUEST, { n: row.n }, NOTHING_KEPT);
  }
  const unchanged = sql`SELECT * FROM ${REQUEST} WHERE json_extract(served, '$.document') = ${document}`;
  for (const { n } of allOf(state, unchanged)) update(tx, REQUEST, { n }, { step: "fetch", served: null });
}
const NOTHING_KEPT = {
  address: "",
  address_norm: "",
  document: null,
  arrived: null,
  question: null,
  project: null,
  run_project: null,
  weighing: null,
  formats: null,
  look: null,
  expires: null,
  cut: true,
} as const satisfies Partial<RequestRow>;
