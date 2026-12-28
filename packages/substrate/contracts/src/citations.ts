// What an act that cites asks of the record before it writes: that the document is held, seen and in use, and that the
// passage lies inside it. A read of a fact already held asks none of this but the sight, and whether the passage was read
// in the file that its document has now.

import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { readPassage } from "@civicsmith/kernel-passages";
import { heldAndVisible, type RecordHold, type VersionKey } from "@civicsmith/kernel-record";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import type { CitationRefused, DocumentNotInUse, HeldPassage, PassageUnknown } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import type { ContractsState } from "./state.ts";

/** Takes the passages an act cites and the act's write, and does the write with those passages as they are held, or with
 *  the first refusal of one, in the turn in which each was judged by the live version of its document: where one took
 *  another version while the act waited, all are judged again, since the same place may then hold other words. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export async function citing<T, C extends string>(
  state: ContractsState,
  ctx: CallContext,
  given: readonly CitedPassage[],
  write: (cited: Outcome<readonly HeldPassage[], CitationRefused, OffendingItems>) => Outcome<T, C, OffendingItems>,
): Promise<Outcome<T, C, OffendingItems>> {
  for (;;) {
    const held: HeldPassage[] = [];
    const judged: Judged[] = [];
    let refused: Extract<Awaited<ReturnType<typeof citePassage>>, { readonly ok: false }> | null = null;
    for (const one of given) {
      const cited = await citePassage(state.record, ctx, one);
      if (!cited.ok) {
        refused = cited;
        break;
      }
      held.push(cited.value.held);
      judged.push(cited.value);
    }
    if (judged.every(({ held: { document }, version }) => state.versionOf(ctx, document) === version))
      return write(refused ?? accept(held));
  }
}

/** A passage as it is held, and the version of its document that it was judged by. */
type Judged = { readonly held: HeldPassage; readonly version: VersionKey };

/** Takes a passage an act cites, and answers it as it is held, marked where the record cannot tell whether it lies
 *  inside its document, with the level and why; or refuses it, naming the document only once the call is known to see
 *  it. The act asks `documentsInUse` again as it writes. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
async function citePassage(
  record: RecordHold,
  ctx: CallContext,
  cited: CitedPassage,
): Promise<Outcome<Judged, CitationRefused, OffendingItems>> {
  const document = cited.document as Id<string>;
  const read = await readPassage(record, ctx, { document, extent: cited.extent as never }, null);
  if (!read.ok)
    return read.code === "document_not_in_use" ? notInUse(document, read.heldFor ?? null) : refuse(read.code);
  const { bounds, version } = read.value;
  if (!bounds.ok) return refuse("passage_outside_document", { items: [document], outside: bounds });
  const passage = { document: cited.document, extent: cited.extent };
  if (bounds.within === "inside") return accept({ held: passage, version });
  return accept({ held: { ...passage, within: bounds.within, level: bounds.level, why: bounds.why }, version });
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
