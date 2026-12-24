// Section C: a signed entry placed, by the call that signed it and by the consumer that goes on with it.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type { ConsumerSpec } from "@civicsmith/kernel-scheduler";
import type { Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { PHASE, type Run, type State } from "./state.ts";

const notBuilt = (): never => {
  throw new Error("not built");
};

export const placeEntryRun: Run<typeof C.placeEntry> = notBuilt;
export const placingsRun: Run<typeof C.placings> = notBuilt;

/** Runs the commit of an entry, once all that is waited for is done; what `beside` writes lands with the entry's row. */
export type Around = <R>(commit: (beside: (tx: Transaction, placing: C.PlacingId) => void) => R) => Promise<R>;
/** Places a withdrawal, an order or a deletion, which wait for nothing and stop whatever else is under way there. */
export const placeAtOnce: (
  state: State,
  ctx: CallContext,
  signed: C.Signed<C.WithdrawalAsked | C.OrderAsked | C.DeletionAsked>,
  around?: Around,
) => Promise<Outcome<C.PlacedAtOnce, "not_a_session" | "not_an_owner" | C.PlaceRefused, OffendingItems>> = notBuilt;
/** Stops a placing under way, in the open transaction, and empties what it holds; none that is in public already. */
export const stopIn: (
  state: State,
  tx: Transaction,
  placing: C.PlacingId,
  why: C.PlaceRefused | "not_an_owner",
) => void = notBuilt;

export const placingConsumer = (_state: State): ConsumerSpec => ({
  name: "docket-placing",
  phase: PHASE,
  wake: () => null,
  due: () => null,
  holdsItself: false,
  run: notBuilt,
});
