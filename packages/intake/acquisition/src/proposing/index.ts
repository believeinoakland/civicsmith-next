// What a machine or a member proposes of a document, what members state of one, and finding documents by what they name.
// What this section offers the others; its work stands in the files beside this one.
import type { InformationId } from "@civicsmith/intake-capture";
import type * as C from "../../contract.ts";
import type { Handlers } from "../ops.ts";
import type { PROPOSING_OPS } from "../ops-proposing.ts";
import type { State } from "../state.ts";

const unwritten = (): never => {
  throw new Error("unwritten");
};
const unwrittenAsync = async (): Promise<never> => unwritten();

/** An act that states names owes their resolving (`owe`, `stated`, about the stated reading's id). */
export const proposingHandlers: Handlers<typeof PROPOSING_OPS> = {
  askForReading: unwrittenAsync,
  proposeReading: unwrittenAsync,
  openReadingProposals: unwrittenAsync,
  acceptReading: unwrittenAsync,
  declineReading: unwrittenAsync,
  stateReading: unwrittenAsync,
  withdrawStated: unwrittenAsync,
  statedReadings: unwrittenAsync,
  documentsNaming: unwrittenAsync,
};
/** The names of a stated reading that was not withdrawn, each with whether the document's reading has its words now
 *  (`stillThere`);
 *  `null` where it is gone or withdrawn. It applies no sight: `parts/` gives the names to entities. */
export const statedNames = (
  _state: State,
  _stated: string,
): {
  readonly document: InformationId;
  readonly names: readonly (C.NameStated & { readonly still: boolean | null })[];
} | null => unwritten();
