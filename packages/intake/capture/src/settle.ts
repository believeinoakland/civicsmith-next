// How a request's row is held while a call works it, and how that ends: put to rest until something, or ended.
import type { OrderCode } from "@civicsmith/intake-fetch";
import { compareInstants, type Instant, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { Filed } from "./filing.ts";
import { dropSpool, intended, letGo } from "./keep.ts";
import { heldThere, oweLook, recordLook } from "./outcomes.ts";
import { closePlan } from "./parts.ts";
import { remove, rowOf, update } from "./rows.ts";
import { requestRow } from "./sight.ts";
import { nextNumber, type SignInGiven, type State } from "./state.ts";
import { LOAD, REQUEST, type RequestRow } from "./tables.ts";
import { accept } from "./values.ts";

const MINUTE = 60_000;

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
  /** The order's refusal, where fetch refused to ask at all. */
  refused: OrderCode | null;
};
/** Whether the machine goes on with the row's next step, or has put it to rest. */
export type Turn = "on" | "rest";

/** The row as it stands, or `null` once the claim is another's or the request is over: asked after every wait, in the
 *  transaction that writes. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
export function still({ state, request, mark }: Job): RequestRow | null {
  const row = requestRow(state, request);
  return row !== null && row.claim_mark === mark ? row : null;
}
/** Writes to the row, and whatever goes with that, in one transaction; or writes nothing and answers `false` where it
 *  is no longer this call's. */
export function change(job: Job, work: (tx: Transaction, row: RequestRow) => void): boolean {
  let mine = false;
  job.state.transact(job.ctx, (tx) => {
    const row = still(job);
    mine = row !== null;
    if (row !== null) work(tx, row);
    return accept(true);
  });
  return mine;
}
/** Writes to the row and goes on, or stops where it is no longer this call's. */
export const go = (job: Job, to: (row: RequestRow) => Partial<RequestRow>): Turn =>
  change(job, (tx, row) => update(tx, REQUEST, { n: row.n }, to(row))) ? "on" : "rest";

// ---- tries ----

export const triesOf = (row: RequestRow, kind: string): number => row.tries?.[kind] ?? 0;
export const tried = (row: RequestRow, kind: string, times = triesOf(row, kind) + 1): RequestRow["tries"] => ({
  ...row.tries,
  [kind]: times,
});
/** What counts the browser's stops at the step a request is at. It goes back as that step is done, so that only those
 *  with no success between them add up. */
export const stopsAt = (row: RequestRow): string => `stopped_${row.step}`;
/** What a call that got to its end leaves of its claim: nothing, not even that one before it was cut off; and what is
 *  counted within one call alone is not counted on: a visit is over by the next, however good it was. Of what went
 *  wrong over several calls, the one that is named is counted once more. */
const released = (row: RequestRow, counts: string | null) =>
  ({
    claim_mark: null,
    claim_until: null,
    tries: { ...row.tries, died: 0, visit: 0, ...(counts === null ? {} : { [counts]: triesOf(row, counts) + 1 }) },
  }) as const;

// ---- rest ----

/** Whether what is left of the request can only be asked for signed in: also where its document came so and the place is
 *  no longer named, as when another member took it over. */
export const signedIn = (row: RequestRow): boolean =>
  row.public_only === false || (row.sign_place !== null && row.public_only !== true);
/** Whether what a run fetched signed in is here, and wants nothing more of the source: the alarm judges and files it. */
export const isForAlarm = (row: RequestRow): boolean =>
  row.asked_by === "run" && row.document === null && (row.step === "keep" || row.step === "file");
/** Where a row rests that waits for an instant. What is left of one that is signed in waits for nothing but the login,
 *  since the alarm never asks a source signed in. */
// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
const restingAt = (row: RequestRow, until: Instant): Partial<RequestRow> =>
  signedIn(row)
    ? isForAlarm(row)
      ? { state: "working", until_at: until }
      : { state: "needs_login", until_at: null }
    : { state: row.document === null ? "waiting" : "captured", until_at: until };

/** Puts the request to rest until an instant, or, signed in, until its member goes on with it. `counts` names what went
 *  wrong, where that is counted; what else is written is no count. */
export function rest(
  job: Job,
  until: Instant,
  also: {
    readonly browser?: C.GoingOn["browser"];
    readonly counts?: string;
    readonly to?: Omit<Partial<RequestRow>, "tries">;
  } = {},
): Turn {
  const { state, ctx } = job;
  change(job, (tx, row) => {
    const to: Partial<RequestRow> = {
      refusal: null,
      ...released(row, also.counts ?? null),
      ...restingAt(row, until),
      browser: also.browser ?? null,
      ...also.to,
    };
    // It can go no further without its member, who is told so where they made no call that says it.
    const stops = to.state === "needs_login" && row.asked_by === "member" && unattended(ctx, row);
    update(tx, REQUEST, { n: row.n }, stops ? { ...to, ended_unattended: true, ended_at: state.instant() } : to);
  });
  return "rest";
}
/** Rests until what holds the work back ends, and never less than a minute: an instant that is past would have the alarm
 *  ask again and again. */
export const restTill = (job: Job, until: Instant, also?: Parameters<typeof rest>[2]): Turn => {
  const soonest = job.state.later(MINUTE);
  return rest(job, compareInstants(until, soonest) < 0 ? soonest : until, also);
};
/** Leaves the rest to the alarm, which is due at once. */
export const leave = (job: Job): Turn => rest(job, job.state.instant());

// ---- ends ----

/** How a request ends. `parts`: the parts of its page are still to be taken up. */
export type RequestEnd =
  | { readonly state: "captured"; readonly document: C.InformationId; readonly parts?: boolean }
  | { readonly state: "refused"; readonly refusal: C.NotCaptured | OrderCode }
  | { readonly state: "expired" | "withdrawn" };

/** Lets go of the bytes a request kept while it was worked. */
export function letServedGo(tx: Transaction, state: State, { served }: RequestRow): void {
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

const OVER = {
  claim_mark: null,
  claim_until: null,
  until_at: null,
  visit: null,
  served: null,
  tries: null,
  sign_place: null,
  failed: null,
} as const;

/** Ends a request in the open transaction: its state, its place in the feed of ends where it is no member's, and what
 *  it kept while it was worked let go. `unattended` says that it ended in no call of its member's. The files of a
 *  document that is in may still be coming, and so may its parts, for which the row then stays as it is. One whose
 *  document is in ended with that, and is told of once: withdrawn or worked out since, what was still to come of it is
 *  given up. It keeps its document, and is `captured` still, or `withdrawn` where its asker stopped the rest. Where the
 *  end itself is no word of the source's, the last time the source failed it is told of in the log. */
// canon:c486z7 — A capture attempt made outside any project is shown to the whole team, with who made it
// canon:3n1hvc — An assistant run waiting on an expiring request is woken once, on the alarm that expires it
export function endRequest(tx: Transaction, state: State, n: number, how: RequestEnd, unattended: boolean): void {
  const [found] = state.rows(sql`SELECT * FROM ${REQUEST} WHERE n = ${n}`);
  if (found === undefined) return;
  const row = rowOf(REQUEST, found);
  if (row.document !== null) {
    finishParts(tx, state, row, "fetch_failed");
    return how.state === "withdrawn" ? update(tx, REQUEST, { n }, { state: how.state }) : undefined;
  }
  letServedGo(tx, state, row);
  const ended = {
    ended_at: state.instant(),
    ended_unattended: unattended,
    ...(row.asked_by === "member" ? {} : { end_n: nextNumber<C.CaptureFeedPosition>(tx, "request_end") }),
  };
  if (how.state === "captured" && how.parts === true) {
    const to = { state: how.state, document: how.document, step: "parts", served: null, refusal: null } as const;
    return update(tx, REQUEST, { n }, { ...ended, ...to, browser: null });
  }
  letLoadsGo(tx, state, row.request);
  const isAnswer = how.state === "captured" || (how.state === "refused" && typeof how.refusal !== "string");
  if (row.failed !== null && !isAnswer) oweLook(tx, row.failed);
  update(
    tx,
    REQUEST,
    { n },
    {
      ...OVER,
      ...ended,
      state: how.state,
      document: how.state === "captured" ? how.document : null,
      refusal: how.state === "refused" ? how.refusal : null,
      // What an expired request was waiting for is told with it: no source may ever have been asked.
      browser: how.state === "expired" ? row.browser : null,
    },
  );
}
/** Whether a request whose document is in still brings in the rest of it: it waits for its turn or its login, or is
 *  being worked. That the document still lacks parts says nothing of it, since another request may bring those in. One
 *  that rests because its member has left counts: whoever takes it over goes on with it. */
export const brings = ({ document, state, until_at, claim_mark }: RequestRow): boolean =>
  document !== null &&
  (state === "needs_login" || (state === "captured" && (until_at !== null || claim_mark !== null)));
/** The requests that still bring in the parts of a page. */
export const bringing = (state: State, document: string): readonly RequestRow[] =>
  state
    .rows(sql`SELECT * FROM ${REQUEST} WHERE document = ${document} ORDER BY n`)
    .map((row) => rowOf(REQUEST, row))
    .filter(brings);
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
/** Ends what a request still did for the parts of its page. What the page loaded as any of its requests rendered it is
 *  kept until the last has ended. */
// canon:mqs8ht — A failed supporting file is recorded as failed
export function finishParts(tx: Transaction, state: State, row: RequestRow, why: C.PartNotHeld): void {
  if (row.document === null) return;
  if (!closeUnbrought(tx, state, row.document, why, row.request)) {
    if (why === "address_cut_back") letLoadsGo(tx, state, row.request);
  } else {
    const all = state.rows(sql`SELECT request FROM ${REQUEST} WHERE document = ${row.document}`);
    for (const { request } of all) letLoadsGo(tx, state, request as C.CaptureRequestId);
  }
  update(tx, REQUEST, { n: row.n }, { ...OVER, state: "captured", refusal: null, browser: null });
}

/** Whether nobody whose request it is made this call, so that they are told of what came of it. */
export const unattended = (ctx: CallContext, row: RequestRow): boolean => ctx.caller !== row.member;
/** Ends the request with nothing captured, and records the attempt. */
// canon:cx8aw6 — The gap to Grade A is recorded, and a failed capture is recorded as attempted and unavailable
export function endWith(job: Job, refusal: C.NotCaptured): Turn {
  const { state, ctx } = job;
  change(job, (tx, row) => {
    recordLook(state, tx, ctx, row, { found: null, refusal, before: heldThere(state, row, signedIn(row)) });
    endRequest(tx, state, row.n, { state: "refused", refusal }, unattended(ctx, row));
  });
  return "rest";
}
