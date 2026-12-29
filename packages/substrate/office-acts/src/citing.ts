// Whether what an act or a proposal is about to cite may be cited: its document seen and released for use, its passage
// inside it, and whether the document's text holds the words. All of it is asked before the turn in which it is written,
// and `isOfNow` says there whether it still holds.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { readPassage } from "@civicsmith/kernel-passages";
import type { CitationRefused, DocumentId, DocumentNotInUse, UncheckedBound } from "@civicsmith/substrate-entities";
import type { PassageUnknown, TextsUnreadable, WordsNotThere } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { sightOf } from "./reading.ts";
import type { Given } from "./shapes.ts";
import type { ActsState } from "./state.ts";

/** The refusal of a document not released for use, saying why it is held, or `null`; the call sees it. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export function notInUse(state: ActsState, ctx: CallContext, id: string) {
  const document = state.document(ctx, id);
  if (document === null || document.inUse) return null;
  const why = document.heldFor === null ? {} : { heldFor: document.heldFor };
  return refuse<DocumentNotInUse, OffendingItems>("document_not_in_use", { items: [id as Id<string>], ...why });
}

/** What was cited, judged: the bound the record could not check, or `null`; whether the text holds the words, `null`
 *  where that can't be told; and whether the document is as it was when that was asked. An act asks this last in the turn
 *  in which it writes, and where it isn't so begins again: the same place may hold other words since. */
export type Cited = {
  readonly bound: UncheckedBound | null;
  readonly inText: boolean | null;
  readonly isOfNow: () => boolean;
};

/** Judges the passage and the words. A machine reads the text alone, so of it none is taken that the text doesn't hold,
 *  nor one of which that can't be told, nor one of a text that is kept from it. */
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
// canon:g666ab — The machine never names an unstated reason
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export async function cited(
  state: ActsState,
  ctx: CallContext,
  { cites, words }: Pick<Given, "cites" | "words">,
): Promise<Outcome<Cited, CitationRefused | PassageUnknown | WordsNotThere | TextsUnreadable, OffendingItems>> {
  const document = cites.document as Id<string>;
  if (state.document(ctx, document) === null || !sightOf(state, ctx).gives(cites)) return refuse("passage_unknown");
  const before = notInUse(state, ctx, document);
  if (before !== null) return before;
  const version = state.versionOf(ctx, document);
  const items = [document];
  const read = await readPassage(state.given.record, ctx, { document, extent: cites.extent as never }, null);
  if (!read.ok) return refuse(read.code, read.heldFor === undefined ? { items } : { items, heldFor: read.heldFor });
  const { bounds } = read.value;
  if (!bounds.ok) return refuse("passage_outside", { items, outside: bounds });
  const inText = state.texts === null ? null : await state.texts(ctx, document as DocumentId, words);
  if (ctx.class !== "interface" && inText !== true)
    return refuse(inText === null ? "texts_unreadable" : "words_not_there", { items });
  const { within, level, why } = { level: undefined, why: undefined, ...bounds };
  return accept({
    bound: within === "undetermined" ? ({ within, level, why } as UncheckedBound) : null,
    inText,
    isOfNow: () => state.versionOf(ctx, document) === version && notInUse(state, ctx, document) === null,
  });
}
