// What an act that cites asks of the record before it writes: that the document is held, seen and in use, and that the
// passage lies inside it. A read of a fact already held asks none of this but the sight.

import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { readPassage } from "@civicsmith/kernel-passages";
import { heldAndVisible, type RecordHold } from "@civicsmith/kernel-record";
import type { HeldPassage } from "@civicsmith/substrate-contracts";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import type { CitationRefused, DocumentNotInUse, PassageUnknown } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import type { MoneyState } from "./state.ts";

/** What an act rests on, as judged, and whether it was judged by the version its document has now. The act asks that in
 *  the turn in which it writes, and where it isn't so begins again: the same place may hold other words since. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export type OfNow = { readonly isOfNow: () => boolean };

/** The version of a document now, and whether it is the same still. */
export function versionNow(state: MoneyState, ctx: CallContext, document: string): () => boolean {
  const version = state.versionOf(ctx, document);
  return () => state.versionOf(ctx, document) === version;
}

/** Takes a passage an act cites, and answers it as it is held, marked where the record cannot tell whether it lies
 *  inside its document, with the level and why; or refuses it, naming the document only once the call is known to see
 *  it. The act asks `documentsInUse` again as it writes. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
export async function citePassage(
  state: MoneyState,
  ctx: CallContext,
  cited: CitedPassage,
): Promise<Outcome<OfNow & { readonly passage: HeldPassage }, CitationRefused, OffendingItems>> {
  const document = cited.document as Id<string>;
  const isOfNow = versionNow(state, ctx, document);
  const read = await readPassage(state.record, ctx, { document, extent: cited.extent as never }, null);
  if (!read.ok)
    return read.code === "document_not_in_use" ? notInUse(document, read.heldFor ?? null) : refuse(read.code);
  const { bounds } = read.value;
  if (!bounds.ok) return refuse("passage_outside_document", { items: [document], outside: bounds });
  const passage = { document: cited.document, extent: cited.extent };
  if (bounds.within === "inside") return accept({ passage, isOfNow });
  const { within, level, why } = bounds;
  return accept({ passage: { ...passage, within, level, why }, isOfNow });
}

/** The refusal of a document the call sees that is not released for use, with why it is held. */
// canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
const notInUse = (document: Id<string>, heldFor: string | null) =>
  refuse<DocumentNotInUse, OffendingItems>("document_not_in_use", {
    items: [document],
    ...(heldFor === null ? {} : { heldFor }),
  });

/** Takes the documents an act rests something new on, and answers whether each is held, seen and in use now, or refuses
 *  for the first that is not. Asked in the transaction that writes, whatever was answered before: a document may go out
 *  of use while the act waits. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export function documentsInUse(
  record: RecordHold,
  ctx: CallContext,
  documents: readonly string[],
): Outcome<true, PassageUnknown | DocumentNotInUse, OffendingItems> {
  for (const document of new Set(documents)) {
    const id = document as Id<string>;
    const held = heldAndVisible(record, ctx, id);
    if (!held.ok || held.value.held !== "bundle") return refuse("passage_unknown");
    if (!held.value.inUse) return notInUse(id, held.value.heldFor);
  }
  return accept(true);
}
