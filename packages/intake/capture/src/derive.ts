// What is made of a document once it is in use: its digests, by which one repeats another, and the page as it looked.
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { Run, Standing, State } from "./state.ts";
import type { SweepWhat } from "./tables.ts";
import { notWritten, untilWritten } from "./unwritten.ts";

export const digestsOf: typeof C.digestsOf = () => notWritten("digestsOf");
export const companionOf: typeof C.companionOf = () => notWritten("companionOf");
export const repeatsOfRun: Run<typeof C.repeatsOf> = () => notWritten("repeatsOfRun");
export const repeatsOfStanding: Standing<typeof C.repeatsOf> = () => notWritten("repeatsOfStanding");

/** Marks what is made of a document due, all of it unless `what` says which. One marked already keeps its place. */
export const markDue = (
  _tx: Transaction,
  _state: State,
  _document: C.InformationId,
  _what?: readonly SweepWhat[],
): void => untilWritten("markDue", undefined);
/** When something of a document in use is next to be made. One held out of use wants nothing until `useJudged`. */
export const nextDue = (_state: State, _now: Instant): Instant | null => untilWritten("nextDue", null);
/** Makes what is due, one document at a time: digests, links, the companion, edges, verdicts. */
export const workDue = (_state: State, _ctx: CallContext, _until: number): Promise<boolean> => notWritten("workDue");

/** The earlier document that one repeats, that the call may see, judged as both stand now; `null` for none. */
export const repeatedOf = (_state: State, _ctx: CallContext, _document: C.InformationId): C.InformationId | null =>
  untilWritten("repeatedOf", null);
/** The later documents that repeat one, those the call may see, the newest first. */
export const repeating = (_state: State, _ctx: CallContext, _document: C.InformationId): readonly C.InformationId[] =>
  untilWritten("repeating", []);
/** The same with no sight applied, for what is counted or fed without a call: the earlier document it repeats. */
export const repeatedWhole = (_state: State, _document: C.InformationId): C.InformationId | null =>
  untilWritten("repeatedWhole", null);
/** Removes what was made of a document that is being removed, letting its files go, and marks what rested on it due. */
export const clearDerived = (_tx: Transaction, _state: State, _document: C.InformationId): void =>
  notWritten("clearDerived");
