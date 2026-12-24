// Removing a document for good, and telling of it who must know.
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { ExpungeGround, HoldAnswer, HoldInPlace, HoldUnknown, Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { Run, Standing, State } from "./state.ts";
import { notWritten, untilWritten } from "./unwritten.ts";

export { registerDocumentForgetter } from "./slots.ts";

export const expungeRun: Run<typeof C.expungeDocument> = () => notWritten("expungeRun");
export const expungeStanding: Standing<typeof C.expungeDocument> = () => notWritten("expungeStanding");
export const documentsGone: typeof C.documentsGone = () => notWritten("documentsGone");
export const expungedUnderHold: typeof C.expungedUnderHold = () => notWritten("expungedUnderHold");
export const holdersOf: typeof C.holdersOf = () => notWritten("holdersOf");

/** Whether a document can be removed at all: throws while any package that must forget it has registered nothing. It is
 *  asked before anything is written. */
export const mayExpunge = (_state: State): void => notWritten("mayExpunge");
/** Removes a document in the open transaction, for the member whose own call it is, on a ground and by the hold's answer
 *  asked of that document. The caller has judged who may, and the ground; a hold that stands in the way is refused here. */
export const expungeIn = (
  _state: State,
  _tx: Transaction,
  _ctx: CallContext,
  _given: {
    readonly document: C.InformationId;
    readonly ground: ExpungeGround;
    readonly reason: string;
    readonly hold: HoldAnswer;
  },
): Outcome<C.DocumentExpunged, HoldInPlace | HoldUnknown> => notWritten("expungeIn");

/** When it is next to be seen whether anything still holds the bytes of what was removed. */
export const nextGone = (_state: State, _now: Instant): Instant | null => untilWritten("nextGone", null);
/** Clears what was kept beside a removal once nothing holds its bytes. */
export const clearGone = (_state: State, _ctx: CallContext, _until: number): Promise<boolean> =>
  notWritten("clearGone");
