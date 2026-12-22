// What an act that cites asks of the record before it writes: that the document is held, seen and in use, and that the
// passage lies inside it. A read of a fact already held asks none of this but the sight.

import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type RecordHold, readPassage } from "@civicsmith/kernel-record";
import type { HeldPassage } from "@civicsmith/substrate-contracts";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import type { CitationRefused } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";

/** Takes a passage an act cites, and answers it as it is held, marked where the record cannot tell whether it lies
 *  inside its document; or refuses it, naming the document only once the call is known to see it. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
export async function citePassage(
  record: RecordHold,
  ctx: CallContext,
  cited: CitedPassage,
): Promise<Outcome<HeldPassage, CitationRefused, OffendingItems>> {
  const document = cited.document as Id<string>;
  const read = await readPassage(record, ctx, { document, extent: cited.extent as never }, null);
  if (!read.ok)
    return read.code === "document_not_in_use" ? refuse(read.code, { items: [document] }) : refuse(read.code);
  if (read.value.holds === false) return refuse("passage_outside_document", { items: [document] });
  const passage = { document: cited.document, extent: cited.extent };
  return accept(read.value.holds === true ? passage : { ...passage, within: "undetermined" });
}
