// The requests to capture, as the members, the runs and the packages that asked see them; and what each may do to one.
import type { MandateReader } from "@civicsmith/intake-fetch";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { ActReader } from "@civicsmith/kernel-provenance";
import { allocateId, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { normOf } from "./address.ts";
import { CAPTURE_REQUEST_ID } from "./ids.ts";
import { insert } from "./rows.ts";
import { requestRow } from "./sight.ts";
import { nextNumber, type Run, type Standing, type State } from "./state.ts";
import { type NewRequest, REQUEST, type RequestRow } from "./tables.ts";
import { notWritten } from "./unwritten.ts";
import { must } from "./values.ts";

export { registerNamedRequests, registerRunReader } from "./slots.ts";

export const askForCaptureRun: Run<typeof C.askForCapture> = () => notWritten("askForCaptureRun");
export const requestCaptureRun: Run<typeof C.requestCapture> = () => notWritten("requestCaptureRun");
export const captureRequestsRun: Run<typeof C.captureRequests> = () => notWritten("captureRequestsRun");
export const retryRun: Run<typeof C.retryCaptureRequest> = () => notWritten("retryRun");
export const retryStanding: Standing<typeof C.retryCaptureRequest> = () => notWritten("retryStanding");
export const withdrawRun: Run<typeof C.withdrawCaptureRequest> = () => notWritten("withdrawRun");
export const withdrawStanding: Standing<typeof C.withdrawCaptureRequest> = () => notWritten("withdrawStanding");
export const takeOverRun: Run<typeof C.takeOverCaptureRequest> = () => notWritten("takeOverRun");
export const takeOverStanding: Standing<typeof C.takeOverCaptureRequest> = () => notWritten("takeOverStanding");

export const requestsEnded: typeof C.requestsEnded = () => notWritten("requestsEnded");
export const requestsUnder: typeof C.requestsUnder = () => notWritten("requestsUnder");
export const requestsToPause: typeof C.requestsToPause = () => notWritten("requestsToPause");

/** Writes a new request and answers its row. The caller has judged who asks and what; the id, the number and what the
 *  address is compared by are given here. */
export function newRequest(
  tx: Transaction,
  state: State,
  given: Omit<NewRequest, "n" | "request" | "address_norm">,
): RequestRow {
  const address_norm = normOf(given.address);
  if (address_norm === null) throw new TypeError("capture: a request was made of no public address");
  const request = must(allocateId(tx, CAPTURE_REQUEST_ID, state.year(), null), "a request's id");
  insert(tx, REQUEST, { ...given, n: nextNumber(tx, "request"), request, address_norm });
  const made = requestRow(state, request);
  if (made === null) throw new TypeError("capture: a request just written is not there");
  return made;
}
/** A request as the call is told of it, or `null` where it may not see it. */
export const requestSeen = (_state: State, _ctx: CallContext, _row: RequestRow): C.CaptureRequest | null =>
  notWritten("requestSeen");
/** A request with no sight applied, for whoever made it by an act of another package's. */
export const requestWhole = (_state: State, _row: RequestRow): C.CaptureRequest => notWritten("requestWhole");

/** What every act of the kind `request` may direct, and who may see it, as fetch, provenance and the log of looks ask:
 *  for this package's own requests, and for the named ones through the slot, empty until its owner fills it. */
export const requestReaders = (_state: State): { readonly mandate: MandateReader; readonly seen: ActReader } => ({
  mandate: () => notWritten("requestReaders.mandate"),
  seen: () => notWritten("requestReaders.seen"),
});
