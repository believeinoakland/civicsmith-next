// Interpreting the parts of a document that somebody opened, cited or asked for. What this section offers the others and
// the contract; its work stands in the files beside this one.
import type { Id } from "@civicsmith/kernel-grammar";
import type { Transaction } from "@civicsmith/kernel-store";
import type { Handlers } from "../ops.ts";
import type { PARTS_OPS } from "../ops-parts.ts";
import { pictureName } from "../pictures.ts";
import type { State } from "../state.ts";
import { pageOf } from "../units.ts";
import { interpretedParts, interpretPart, openPart } from "./asked.ts";
import { cellsIn } from "./cells.ts";
import { partsOf, wantAnew } from "./held.ts";
import { proposedParts } from "./proposed.ts";

export const partsHandlers: Handlers<typeof PARTS_OPS> = {
  interpretedParts,
  openPart,
  interpretPart,
  proposedParts,
  cellsIn,
};
/** Asks for parts to be interpreted as a member's own act, in the act's transaction, each place judged already
 *  (`placeIn`) and the purpose seen; and answers each as the member may see it. Two of one canonical place are one. The
 *  act awaits `arm` after it. */
/** Whether the row of a member's request is held, and its document and all it was for are seen: the record's resolver of
 *  `PART_ASK_ID`. */
export { askForParts, partAskSeen } from "./asked.ts";
/** Whether a name a document's reading gives, or a member stated of it, was resolved to an entity here: whether any of
 *  the references it is given by (`referencesOf`) was, as exactly that was given. */
export { isResolved } from "./given.ts";
export { partsLeft, partsWait } from "./held.ts";
/** `part`: what a part still owes of its kinds. `agenda`: an agenda to be looked through again. `stated`: the names of a stated
 *  reading (`statedNames`), given to entities as a part's are. `stale`: what nothing gives any longer, told to who holds
 *  it. */
export { fileCame, partsWorkers } from "./work.ts";

/** Has the parts on the pages read again (`null`: on any) interpreted once more, in the transaction that ends the reading:
 *  each of their kinds waits again, though what was given from the reading before stands until it is given anew. A
 *  reading refused, failed, or of pictures alone changes no part of the text, and calls this with no page. */
export function partsAfterReading(
  state: State,
  tx: Transaction,
  document: Id<string>,
  pages: readonly number[] | null,
): void {
  if (pages !== null && pages.length === 0) return;
  for (const one of partsOf(state, document)) {
    const page = pageOf(one.place);
    if (pages === null || page === null || pages.includes(page)) wantAnew(state, tx, one);
  }
}

/** Has the parts at a picture beside the text interpreted once more, in the transaction that lands words an engine read
 *  in it: what they were told by, that no text was read there or what the words before said, stands no longer. */
export function partsAfterPicture(state: State, tx: Transaction, document: Id<string>, picture: string): void {
  for (const one of partsOf(state, document))
    if (one.place.kind === "image" && pictureName(one.place) === picture) wantAnew(state, tx, one);
}

// ---- the contract's own ----

export { interpretCited } from "./asked.ts";
