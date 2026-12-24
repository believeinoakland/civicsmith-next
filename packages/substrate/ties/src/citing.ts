// Whether what an act is about to cite may be cited: each document released for use, and each passage inside its
// document. It is asked before an act reads what it decides on, or that is read again after, so that no answer it
// waited for is out of date in its transaction.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { readPassage } from "@civicsmith/kernel-passages";
import { heldAndVisible } from "@civicsmith/kernel-record";
import type { CitationRefused, CitedPassage, UncheckedBound } from "@civicsmith/substrate-entities";
import type { DocumentNotInUse, PassageUnknown } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { keyOf, uncheckedBound } from "./shapes.ts";
import type { TiesState } from "./state.ts";

/** The refusal, saying why it is held where it is one alone, of the documents given that are not released for use, or
 *  `null`. An id that names none is passed over: whether the call sees it is the act's to ask. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
export function notInUse(state: TiesState, ctx: CallContext, documents: readonly string[]) {
  const held = [...new Set(documents)].flatMap((document) => {
    const found = heldAndVisible(state.record, ctx, document as Id<string>);
    if (!found.ok || found.value.held !== "bundle" || found.value.inUse) return [];
    return [{ document: document as Id<string>, heldFor: found.value.heldFor }];
  });
  const [first] = held;
  if (first === undefined) return null;
  const why = held.length > 1 || first.heldFor === null ? {} : { heldFor: first.heldFor };
  return refuse<DocumentNotInUse, OffendingItems>("document_not_in_use", {
    items: held.map((one) => one.document),
    ...why,
  });
}

/** Judges the passages an act is about to cite and the documents it names without one, and answers for each passage the
 *  bound the record could not check, or `null`; or refuses. Each distinct passage is read once. Whether the documents
 *  are in use is asked again once every passage is read, since it may be withdrawn meanwhile. */
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
export async function mayCite(
  state: TiesState,
  ctx: CallContext,
  cited: readonly CitedPassage[],
  documents: readonly string[] = [],
): Promise<Outcome<readonly (UncheckedBound | null)[], CitationRefused | PassageUnknown, OffendingItems>> {
  const named = [...documents, ...cited.map((one) => one.document)];
  const before = notInUse(state, ctx, named);
  if (before !== null) return before;
  const distinct = new Map(cited.map((one) => [keyOf(one), one] as const));
  const read = await Promise.all(
    [...distinct].map(async ([key, { document, extent }]) => ({
      key,
      document: document as Id<string>,
      answer: await readPassage(state.record, ctx, { document: document as Id<string>, extent: extent as never }, null),
    })),
  );
  const unchecked = new Map<string, UncheckedBound>();
  for (const { key, document, answer } of read) {
    const items = [document];
    if (!answer.ok)
      return refuse(answer.code, answer.heldFor === undefined ? { items } : { items, heldFor: answer.heldFor });
    const { bounds } = answer.value;
    if (!bounds.ok) return refuse("passage_outside", { items, outside: bounds });
    if (bounds.within === "undetermined") unchecked.set(key, uncheckedBound(bounds));
  }
  return notInUse(state, ctx, named) ?? accept(cited.map((one) => unchecked.get(keyOf(one)) ?? null));
}
