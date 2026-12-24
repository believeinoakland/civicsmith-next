// The one place that writes a request's row. Each thing that happens to a request is one line of the table in `life.ts`,
// and is done here whole: the row, its files, its page's plan, the log of looks and the feed of ends, in the open
// transaction. And how a call that has a request's claim does that.
import type { OrderCode, SaysAsked } from "@civicsmith/intake-fetch";
import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { Filed } from "./filing.ts";
import { dropSpool, intended, letGo } from "./keep.ts";
import { brings, type Given, type Happening, type Moved, mayHaveAsked, move, placeOf, signedIn } from "./life.ts";
import { heldThere, oweLook, recordLook } from "./outcomes.ts";
import { closePlan } from "./parts.ts";
import { insert, remove, rowOf, update } from "./rows.ts";
import { requestRow } from "./sight.ts";
import { nextNumber, type SignInGiven, type State } from "./state.ts";
import { LOAD, type NewRequest, REQUEST, type RequestRow, type RequestTable } from "./tables.ts";
import { accept } from "./values.ts";

const ROWS: RequestTable = REQUEST;

// ---- what happens to a request ----

/** In what a request's row is written: the open transaction, and the call that does it, `null` where nobody's is asked
 *  about. `asked`: as `move` takes it, where the call that is at the request does this and knows. */
type Within = {
  readonly tx: Transaction;
  readonly state: State;
  readonly ctx: CallContext | null;
  readonly asked?: boolean;
};

/** Whether nobody whose request it is made this call, so that they are told of what came of it. */
const unattended = (ctx: CallContext | null, row: RequestRow): boolean => ctx !== null && ctx.caller !== row.member;

/** Does to a request what the table says of an event. One that the table has no line for where the request stands is a
 *  defect of whoever raised it, and undoes the transaction. */
// canon:c486z7 — A capture attempt made outside any project is shown to the whole team, with who made it
// canon:3n1hvc — An assistant run waiting on an expiring request is woken once, on the alarm that expires it
export function happened<E extends Happening>(
  { tx, state, ctx, asked }: Within,
  row: RequestRow,
  event: E,
  given: Given[E],
): Moved {
  const moved = move(row, event, given, {
    now: state.now(),
    away: unattended(ctx, row),
    ...(asked === undefined ? {} : { asked }),
  });
  if (moved === null) throw new TypeError(`capture: a request at ${placeOf(row)} has no line for ${event}`);
  const { line, ends, ended, owed, to } = moved;
  const refusal = to?.refusal ?? null;
  if (line.look === "attempt") {
    if (ctx === null || refusal === null || typeof refusal === "string")
      throw new TypeError(`capture: nothing is told of what ended a request by ${event}`);
    recordLook(state, tx, ctx, row, { found: null, refusal, before: heldThere(state, row, signedIn(row)) }, ended);
  }
  if (owed !== null) oweLook(tx, owed);
  if (line.lets?.includes("bytes")) letServedGo(tx, state, row);
  if (line.givesUp !== undefined && row.document !== null)
    if (closeUnbrought(tx, state, row.document, line.givesUp, row.request))
      // What the page loaded, as any of its requests rendered it, was kept for the last of them.
      for (const { request } of requestsOf(state, row.document)) letLoadsGo(tx, state, request);
  if (line.lets?.includes("loads")) letLoadsGo(tx, state, row.request);
  if (to === null) remove(tx, ROWS, { n: row.n });
  else {
    const told = ends && row.asked_by !== "member";
    const place = told ? { end_n: nextNumber<C.CaptureFeedPosition>(tx, "request_end") } : {};
    update(tx, ROWS, { n: row.n }, { ...to, ...place });
  }
  return moved;
}

/** Writes a request there was none of, as it is first asked: `given` is all of it but how it stands. */
export function begun(
  tx: Transaction,
  state: State,
  given: Omit<NewRequest, "state" | "step" | "until_at" | "ended_unattended" | "cut">,
  signs: boolean,
): void {
  const moved = move(null, "asked", { signs }, { now: state.now(), away: false });
  const { state: stands, until_at = null } = moved?.to ?? {};
  if (stands === undefined) throw new TypeError("capture: a request begins as nothing");
  insert(tx, ROWS, { ...given, state: stands, until_at, step: "fetch", ended_unattended: false, cut: false });
}

/** Lets go of the bytes a request kept while it was worked. */
function letServedGo(tx: Transaction, state: State, { served }: RequestRow): void {
  if (served?.answer !== "served") return;
  if (served.digest === null) return served.spool === null ? undefined : dropSpool(tx, state, served.spool);
  const digests = [served.digest, ...(served.rendered === undefined ? [] : [served.rendered.digest])];
  intended(tx, digests);
  letGo(tx, state, digests);
}
/** Lets go of what a page loaded as it was rendered. */
export function letLoadsGo(tx: Transaction, state: State, request: C.CaptureRequestId): void {
  const digests = state
    .rows(sql`SELECT * FROM ${LOAD} WHERE request = ${request}`)
    .flatMap((row) => rowOf(LOAD, row).capture ?? []) as readonly Sha256Hex[];
  remove(tx, LOAD, { request });
  letGo(tx, state, digests);
}

// ---- the requests of one page ----

const requestsOf = (state: State, document: string): readonly RequestRow[] =>
  state.rows(sql`SELECT * FROM ${REQUEST} WHERE document = ${document} ORDER BY n`).map((row) => rowOf(REQUEST, row));
/** The requests that still bring in the parts of a page. */
export const bringing = (state: State, document: string): readonly RequestRow[] =>
  requestsOf(state, document).filter(brings);
/** Has the parts of a page that are still to come told as not held, for the reason given, but not while a request other
 *  than the one that ends still brings them in: the plan is every request's that met the page. Answers whether nobody
 *  does. No plan is closed in any other way. */
// canon:mqs8ht — A failed supporting file is recorded as failed
export function closeUnbrought(
  tx: Transaction,
  state: State,
  document: C.InformationId,
  why: C.PartNotHeld,
  ends: C.CaptureRequestId | null,
): boolean {
  if (bringing(state, document).some((one) => one.request !== ends)) return false;
  closePlan(tx, state, document, why);
  return true;
}

// ---- a call at work ----

/** One call at work on one request, under its claim. */
export type Job = {
  readonly state: State;
  readonly ctx: CallContext;
  readonly request: C.CaptureRequestId;
  /** What the claim is told by: the row carries it for as long as the claim is this call's. */
  readonly mark: string;
  readonly signIn: SignInGiven;
  /** When to begin nothing more, in milliseconds by the clock. */
  readonly until: number;
  /** Nobody waits a few seconds for this call, or only it can ask: it takes a long body to its end, renders, and takes
   *  up parts. Any other leaves those to the alarm. */
  readonly patient: boolean;
  /** What this call filed, and what whoever asked is told of it, as it was when it landed: the document may be removed
   *  while the call still works. */
  filed: Filed | null;
  told: C.Captured | C.AlreadyHeld | null;
  /** The order's refusal, where fetch refused that. */
  refused: OrderCode | null;
  /** Whether this call may have asked its source, as each answer of fetch's says of itself (`hears`, `heard`), and
   *  nothing else does: then it is an attempt to be told of (`attemptToTell`). It is no fact of the row, whose bytes may
   *  be of a call before, or gone again. */
  asked: boolean;
  /** Whether anything came of this call, from its source, from an archive or from what is held, or an archive was asked
   *  in the source's place, though it held nothing. Where none of this is so and no source was asked, nothing was tried,
   *  and a refusal of its order is all there is to tell. */
  came: boolean;
};
type Answer = SaysAsked & { readonly ok: boolean };
/** Notes what an answer of fetch's says of whether the source was asked. */
export function hears(job: Job, said: Answer): void {
  job.asked ||= mayHaveAsked(said);
  job.came ||= said.ok || (said.source.asked === "no" && said.source.archive);
}
/** Waits for an answer of fetch's to what the document is asked by, and notes what it says. Where it throws, fetch gave
 *  no word, and the source is taken as asked just where it is of a call that was cut off (`Tried`). */
export async function heard<A extends Answer>(job: Job, answer: Promise<A>): Promise<A> {
  let said: A;
  try {
    said = await answer;
  } catch (error) {
    job.asked ||= still(job)?.trying?.held !== true;
    throw error;
  }
  hears(job, said);
  return said;
}
/** Whether the machine goes on with the row's next step, or has put it to rest. */
export type Turn = "on" | "rest";

/** The row as it stands, or `null` once the claim is another's or the request is over: asked after every wait, in the
 *  transaction that writes. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
export function still({ state, request, mark }: Job): RequestRow | null {
  const row = requestRow(state, request);
  return row !== null && row.claim_mark === mark ? row : null;
}
/** Does what goes with the row in one transaction, while the row is this call's; or nothing, and answers `false`. */
export function change(job: Job, work: (within: Within, row: RequestRow) => void): boolean {
  const { state, ctx } = job;
  let mine = false;
  state.transact(ctx, (tx) => {
    const row = still(job);
    mine = row !== null;
    if (row !== null) work({ tx, state, ctx }, row);
    return accept(true);
  });
  return mine;
}
/** Has an event happen to the request, with what else goes into its commit, and says whether the call goes on with it:
 *  not where it is no longer this call's, when nothing is written, nor where the event put it to rest or ended it. */
export function happens<E extends Happening>(
  job: Job,
  event: E,
  given: Given[E],
  also: (within: Within, row: RequestRow) => void = () => undefined,
): Turn {
  let goesOn = false;
  change(job, (within, row) => {
    also(within, row);
    const { to } = happened({ ...within, asked: job.asked }, row, event, given).line;
    goesOn = to === "same" || to === "work";
  });
  return goesOn ? "on" : "rest";
}
