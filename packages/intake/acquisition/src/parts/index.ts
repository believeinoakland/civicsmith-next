// Interpreting the parts of a document that somebody opened, cited or asked for. What this section offers the others and
// the contract; its work stands in the files beside this one.
import type { Extent } from "@civicsmith/found-passages";
import type { InformationId, Purpose } from "@civicsmith/intake-capture";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { RowResolver } from "@civicsmith/kernel-record";
import type { Transaction } from "@civicsmith/kernel-store";
import type { WorkProposalId } from "@civicsmith/kernel-work";
import type { Reference } from "@civicsmith/substrate-entities";
import type * as C from "../../contract.ts";
import type { Handlers } from "../ops.ts";
import type { PARTS_OPS } from "../ops-parts.ts";
import { putOff, type Worker, type Workers } from "../queue.ts";
import type { State } from "../state.ts";
import { accept } from "../values.ts";

const unwritten = (): never => {
  throw new Error("unwritten");
};
const unwrittenAsync = async (): Promise<never> => unwritten();
/** UNWRITTEN: leaves the work waiting, so that the others can be tried meanwhile. */
const later: Worker = {
  turn: async (state, _ctx, held) => {
    state.transact(null, (tx) => {
      putOff(state, tx, held, null);
      return accept(true);
    });
  },
  end: async () => {
    throw new Error("unwritten");
  },
};

export const partsHandlers: Handlers<typeof PARTS_OPS> = {
  interpretedParts: unwrittenAsync,
  openPart: unwrittenAsync,
  interpretPart: unwrittenAsync,
  proposedParts: unwrittenAsync,
  cellsIn: unwrittenAsync,
};
/** `part`: what a part still owes of its kinds. `stated`: the names of a stated reading (`statedNames`), given to entities
 *  as a part's are. `stale`: what nothing gives any longer, told to who holds it. */
export const partsWorkers: Pick<Workers, "part" | "stated" | "stale"> = {
  part: later,
  stated: later,
  stale: later,
};

/** Whether the row of a member's request is held, and its document and all it was for are seen: the record's resolver of
 *  `PART_ASK_ID`. */
export const partAskSeen =
  (_state: State): RowResolver =>
  (_id, _ctx) =>
    unwritten();
/** Asks for parts to be interpreted as a member's own act, in the act's transaction, each place judged already
 *  (`placeIn`) and the purpose seen; and answers each as the member may see it. Two of one canonical place are one. The
 *  act awaits `arm` after it. */
export const askForParts = (
  _state: State,
  _tx: Transaction,
  _ctx: CallContext,
  _document: InformationId,
  _parts: readonly Extent[],
  _purpose: Purpose,
  _from: { readonly proposal: WorkProposalId; readonly uptake: C.ReadingUptake } | null,
): readonly C.InterpretedPart[] => unwritten();
/** Has the parts on the pages read again (`null`: on any) interpreted once more, in the transaction that ends the reading:
 *  each of their kinds waits again, though what was given from the reading before stands until it is given anew. A
 *  reading refused, failed, or of pictures alone changes no part, and calls this with no page. UNWRITTEN: it does nothing. */
export const partsAfterReading = (
  _state: State,
  _tx: Transaction,
  _document: Id<string>,
  _pages: readonly number[] | null,
): void => undefined;
/** Whether a name a document's reading gives, or a member stated of it, was resolved to an entity here: whether any of
 *  the references it is given by (`referencesOf`, a stated name's with its quote) was, as exactly that was given. */
export const isResolved = (_state: State, _document: string, _references: readonly Reference[]): boolean => unwritten();

// ---- the contract's own ----

export const interpretCited: typeof C.interpretCited = unwrittenAsync;
