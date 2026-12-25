// What an act that cites asks of the record before it writes: that the document is held, seen and in use, and that the
// passage lies inside it. A read of a fact already held asks none of this but the sight.

import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { readPassage } from "@civicsmith/kernel-passages";
import { heldAndVisible, type RecordHold } from "@civicsmith/kernel-record";
import type { HeldPassage } from "@civicsmith/substrate-contracts";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import type { CheckParameter, CitationRefused, DocumentNotInUse, PassageUnknown } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { isObject, keysAre, memberText, passage as passageOf } from "./shapes.ts";

/** Takes a passage an act cites, and answers it as it is held, marked where the record cannot tell whether it lies
 *  inside its document, with the level and why; or refuses it, naming the document only once the call is known to see
 *  it. The act asks `documentsInUse` again as it writes. */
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
    return read.code === "document_not_in_use" ? notInUse(document, read.heldFor ?? null) : refuse(read.code);
  const { bounds } = read.value;
  if (!bounds.ok) return refuse("passage_outside_document", { items: [document], outside: bounds });
  const passage = { document: cited.document, extent: cited.extent };
  if (bounds.within === "inside") return accept(passage);
  return accept({ ...passage, within: bounds.within, level: bounds.level, why: bounds.why });
}

/** What a parameter cites, from outside: a passage, judged as `citePassage` does, or the member's own word. */
// canon:g5cxf1 — A check's threshold or share is a cited parameter of its definition, never a default
export async function readCites(
  record: RecordHold,
  ctx: CallContext,
  value: unknown,
): Promise<Outcome<CheckParameter["cites"], "arguments_malformed" | CitationRefused, OffendingItems>> {
  if (isObject(value) && keysAre(value, ["passage"])) {
    const given = passageOf(value.passage);
    if (given === null) return refuse("arguments_malformed");
    const held = await citePassage(record, ctx, given);
    return held.ok ? accept({ passage: held.value }) : held;
  }
  const word = isObject(value) && keysAre(value, ["memberWord"]) ? memberText(value.memberWord) : null;
  return word === null ? refuse("arguments_malformed") : accept({ memberWord: word });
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
