// A better document held already: whether there is one, asked of the slot above; and the reason of a member who brings the
// lesser one in all the same, from the act that gives it to the filing that hands it on.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Actor, Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { State } from "./state.ts";

// canon:b7098j — What a search or a standing request finds is listed, not brought in, where the team holds the same data in a later or more final state
export async function laterFor(
  state: State,
  whom: CallContext | Actor,
  words: string,
  mayGoBy: (document: C.HeldLater["document"]) => boolean = () => true,
): Promise<C.HeldLater | null> {
  if (typeof whom !== "string" && whom.sight.projects === "all")
    throw new TypeError("gathering: a call that sees every project asks for nobody");
  const later = (await state.heldLater?.(whom, words)) ?? [];
  return later.find(({ document }) => mayGoBy(document)) ?? null;
}
export const heldLater: typeof C.heldLater = (handle, whom, words, mayGoBy) =>
  laterFor(State.of(handle), whom, words, mayGoBy);

/** A reason as it waits for its document: the words, who gave them and when. */
export type Reason = { readonly words: string; readonly by: Actor; readonly at: Instant };
/** Hands a reason on in the transaction that files its document, and answers whether it was taken. */
// canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
export function handOn(state: State, tx: Transaction, document: Id<string>, reason: Reason | null): boolean {
  if (reason === null || state.reasonKept === null) return false;
  state.reasonKept(tx, document, reason.words, reason.by, reason.at);
  return true;
}
/** The reason of an act of now. */
export const reasonBy = (state: State, words: string | null, by: Actor): Reason | null =>
  words === null ? null : { words, by, at: state.instant() };
