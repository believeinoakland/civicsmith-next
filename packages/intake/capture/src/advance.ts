// The machine that works one request, a step at a time, in whatever call has its claim.
import type { OrderCode } from "@civicsmith/intake-fetch";
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { SignInGiven, State } from "./state.ts";
import type { RequestRow } from "./tables.ts";
import { notWritten, untilWritten } from "./unwritten.ts";

/** Works a request as far as it goes until `until`, in milliseconds by the clock: under its claim, and not at all while
 *  another call has that. A sign-in is used in this call and is in no row. What it came to is read from the row. One that is refused is reset by whoever goes on with it: `state` "waiting", `until_at` now, in a
 *  transaction of theirs right before this call. Answers the order's refusal where the call is signed in and the place
 *  can't be used now, else `null`. */
export const workRequest = (
  _state: State,
  _ctx: CallContext,
  _request: C.CaptureRequestId,
  _how: { readonly signIn: SignInGiven; readonly until: number },
): Promise<OrderCode | null> => notWritten("workRequest");
/** When the next request wants the alarm: a wait's end, a claim's, a run's expiry. Those that ended, need a login or
 *  are paused want none; one whose member can't be told of is looked at in an hour. */
export const nextRequest = (_state: State, _now: Instant): Instant | null => untilWritten("nextRequest", null);
/** Works the requests that are due, the longest waiting first, and ends those that ran out. */
export const workRequests = (_state: State, _ctx: CallContext, _until: number): Promise<boolean> =>
  notWritten("workRequests");

/* What a row says of its request, which every reader here goes by:
 * - `until_at` is the instant from which the alarm works it; none, and there is nothing left for the alarm to do.
 * - `state` "working" beside a claim (`claim_mark`, live until `claim_until`): a call is at it. A document that is in
 *   keeps `state` "captured", or "needs_login" for its parts, whoever is at it, and `step` "parts".
 * - A waiting or captured request whose `refusal` is "member_gone" is another package's act's that is paused: it is
 *   looked at again each hour. A member's own is told paused by whether the member is active, and by that alone. */

/** How a request ends. */
export type RequestEnd =
  | { readonly state: "captured"; readonly document: C.InformationId }
  | { readonly state: "refused"; readonly refusal: C.NotCaptured | OrderCode }
  | { readonly state: "expired" | "withdrawn" };
/** Ends a request in the open transaction: its state, its place in the feed of ends where it is no member's, and what
 *  it kept while it was worked let go. `unattended` says that it ended in no call of its member's. The parts and files
 *  of a document that is in may still be coming. */
export const endRequest = (_tx: Transaction, _state: State, _n: number, _how: RequestEnd, _unattended: boolean): void =>
  notWritten("endRequest");
/** Cuts the address of the requests of it that `whose` answers for back to `keep`, and ends what of each needs the
 *  source: one with nothing in is withdrawn, and a page's parts still to come are given up. */
export const cutRequests = (
  _tx: Transaction,
  _state: State,
  _norm: string,
  _keep: string,
  _whose: (row: RequestRow) => boolean,
): void => notWritten("cutRequests");
/** Removes the requests of a document that is being expunged, leaving in the feed of ends that each ended, and no
 *  address. */
export const dropRequestsOf = (_tx: Transaction, _state: State, _document: C.InformationId): void =>
  notWritten("dropRequestsOf");
