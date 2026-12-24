// What a capture of an address came to, as its caller is told and as the log of looks records it.
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import type { LookChange } from "@civicsmith/slice-looks";
import type * as C from "../contract.ts";
import type { State } from "./state.ts";
import type { RequestRow } from "./tables.ts";
import { notWritten, untilWritten } from "./unwritten.ts";

/** What a request came to so far, as its own caller is answered. */
export const outcomeOf = (_state: State, _ctx: CallContext, _row: RequestRow): C.CaptureOutcome =>
  notWritten("outcomeOf");
/** What the look recorded of a request found: the document and how it stands to what was held, or why there is none. */
export type LookedAt =
  | { readonly found: C.InformationId; readonly change: LookChange }
  | { readonly found: null; readonly refusal: C.NotCaptured; readonly heldBefore: boolean };
/** Records the look of a request in the commit that lands it: in the caller's name where it is theirs, and else as one
 *  owed to the member who tried, carried afterwards (`workLooks`). */
export const recordLook = (
  _state: State,
  _tx: Transaction,
  _ctx: CallContext,
  _row: RequestRow,
  _looked: LookedAt,
): void => notWritten("recordLook");
/** When a look is next to be carried. */
export const nextLook = (_state: State, _now: Instant): Instant | null => untilWritten("nextLook", null);
/** Carries the looks owed to the log, each once, in the name of the member who tried. */
export const workLooks = (_state: State, _ctx: CallContext, _until: number): Promise<boolean> =>
  notWritten("workLooks");
