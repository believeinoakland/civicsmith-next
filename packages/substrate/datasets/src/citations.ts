// What an act newly cites, asked of the record before anything is written: whether each document is released for use. What
// is held already is never asked again, so a read of it answers whatever became of its document since.
import type { Id, JsonValue, Outcome, Refused, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { readPassage } from "@civicsmith/kernel-passages";
import { heldAndVisible } from "@civicsmith/kernel-record";
import type { CitedPassage, Unchecked } from "@civicsmith/substrate-entities";
import type { CaptureRead } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { CODES_OF, over, passedOn } from "./refusals.ts";
import type { DatasetsState } from "./state.ts";

/** Reads a capture for an act that newly cites it, at most the bytes given: refused where it is not held or
 *  not seen; where its document is not released for use; or where it is over the bound, naming its size and the bound.
 *  Any other refusal of the reader carries its code. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
export async function readCapture(
  state: DatasetsState,
  ctx: CallContext,
  capture: string,
  bound: number,
): Promise<
  Outcome<CaptureRead, "capture_unknown" | "document_not_in_use" | "table_over" | "port_refused", OffendingItems>
> {
  const read = await state.captures(ctx, capture as Sha256Hex, bound);
  if (read.ok) return heldOutOfUse(state, ctx, [read.value.document]) ?? read;
  if (read.code === "capture_unknown") return refuse("capture_unknown");
  if (read.code === "document_not_in_use") return notInUse(state, ctx, read.items ?? []);
  if (read.code === "capture_over") return over("table_over", read.size ?? null, bound);
  return passedOn("port_refused", read.code, CODES_OF.captures);
}

/** Asks the record of a passage newly cited: refused where its document is not seen; where nothing in it can be cited
 *  now, saying why; where it does not hold the passage, saying what the passage is outside; or where no passage can be
 *  judged at all. Else the bound that could not be checked, or nothing. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
export async function judgePassage(
  state: DatasetsState,
  ctx: CallContext,
  { document, extent }: CitedPassage,
): Promise<Outcome<Unchecked, "passage_unknown" | "document_not_in_use" | "passages_unreadable", OffendingItems>> {
  const read = await readPassage(state.record, ctx, { document, extent: extent as unknown as JsonValue }, null);
  if (!read.ok)
    return read.code === "document_not_in_use"
      ? heldOut([document], read.heldFor ?? null)
      : read.code === "passage_unknown"
        ? passageUnseen(document)
        : refuse(read.code);
  const { bounds } = read.value;
  if (!bounds.ok) return refuse("passage_unknown", { items: [document], outside: bounds });
  if (bounds.within === "inside") return accept({});
  return accept({ unchecked: { within: bounds.within, level: bounds.level, why: bounds.why } });
}

/** The refusal of a passage whose document the call may not see, naming the document as it was given. */
export const passageUnseen = (document: Id<string>): Refused<"passage_unknown", OffendingItems> =>
  refuse<"passage_unknown", OffendingItems>("passage_unknown", { items: [document] });

/** Whether the record holds a bundle of that id and the call may see it: a row (an entity, an event) is no
 *  document. */
export function isBundle(state: DatasetsState, ctx: CallContext, id: string): boolean {
  const held = heldAndVisible(state.record, ctx, id as Id<string>);
  return held.ok && held.value.held === "bundle";
}

/** The refusal of the documents given that are held and not released for use, naming them; `null` where none is. What
 *  is no document, a calculation or an event among the ids of a set, has no use to be released for. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export function heldOutOfUse(state: DatasetsState, ctx: CallContext, documents: readonly string[]) {
  const waiting = [...new Set(documents)].filter((document) => {
    const held = heldAndVisible(state.record, ctx, document as Id<string>);
    return held.ok && held.value.held === "bundle" && !held.value.inUse;
  });
  return waiting.length === 0 ? null : notInUse(state, ctx, waiting);
}

/** The refusal of documents not in use, with why where it is one alone: of several, no reason would say whose it is. */
// canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
function notInUse(state: DatasetsState, ctx: CallContext, documents: readonly string[]) {
  const [first, ...more] = documents as readonly Id<string>[];
  const held = first === undefined || more.length > 0 ? null : heldAndVisible(state.record, ctx, first);
  const why = held?.ok && held.value.held === "bundle" ? held.value.heldFor : null;
  return heldOut(documents.slice(0, 50) as Id<string>[], why);
}

const heldOut = (items: readonly Id<string>[], heldFor: string | null) =>
  refuse("document_not_in_use", { items, ...(heldFor === null ? {} : { heldFor }) });
