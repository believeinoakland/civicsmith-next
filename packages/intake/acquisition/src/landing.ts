// What of a document is under way, and whether what a turn has made may still land.
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import { disownAll, finish, type Held, isOurs, owe, putOff, takeBackTry } from "./queue.ts";
import { ladderRow, requestOf } from "./requests.ts";
import { firstEnded, type HeldText, type InUse, isRegister, phaseOf, standing } from "./standing.ts";
import type { State } from "./state.ts";

/** Whether a document is being read, for the first time or again, waits to be, or is asked to be: another request waits
 *  for that. It is so in a copy put back too, which has a document half read and neither a ladder nor work for it. An act
 *  asks it inside its transaction. */
export function isUnderWay(state: State, document: string): boolean {
  const phase = phaseOf(state, document);
  if (phase === "register") return false;
  if (phase === "waiting" || phase === "reading") return true;
  return ladderRow(state, document) !== null || requestOf(state, document) !== null;
}
/** Whether more units of the current reading are to come, which `take` will bring the index: its first reading goes on,
 *  or pages are read into the body that stands. A whole reading again lands beside it, and is none of this. */
export const isLanding = (state: State, held: HeldText): boolean =>
  !firstEnded(state, held.document) || ladderRow(state, held.document)?.body === held.body;

/** Why a turn may land nothing. `lost`: the claim is another's, or the row went with its document. `gone`: the document
 *  did. `out_of_use`: it is held. `register`: it proved to be a public register's kept file. */
export type MayNot = "lost" | "gone" | "out_of_use" | "register";
/** Whether a turn's landing may write: asked first in every transaction that lands anything drawn from a document's text,
 *  after everything awaited. Where it may not, `standDown` does what is due and the transaction writes nothing else. A
 *  ladder asks its own `revision` besides; `clearing`, `leaving` and `stale` land nothing and ask `isOurs` alone. */
export function mayLand(
  state: State,
  ctx: CallContext,
  held: Held,
): { readonly may: true; readonly document: InUse } | { readonly may: false; readonly why: MayNot } {
  if (!isOurs(state, held)) return { may: false, why: "lost" };
  const document = standing(state, ctx, held.document);
  if (document.is === "unknown") return { may: false, why: "gone" };
  if (document.is !== "in_use") return { may: false, why: "out_of_use" };
  return isRegister(state, held.document) ? { may: false, why: "register" } : { may: true, document };
}
/** Moves the row of a turn that may land nothing. The step under way, if one is named, was no try where the document went
 *  out of use: the row waits until it comes back. */
export function standDown(state: State, tx: Transaction, held: Held, why: MayNot, step: string | null = null): void {
  if (why === "lost") return;
  if (why === "gone") return disownAll(tx, held.document);
  if (why === "register") {
    owe(state, tx, { document: held.document, kind: "leaving" });
    return finish(state, tx, held);
  }
  if (step !== null) takeBackTry(tx, held, step);
  putOff(state, tx, held, null);
}
