// Whether what an act is about to cite may be cited: each document released for use, and each passage inside its
// document. It is asked before an act reads what it decides on, or that is read again after, so that no answer it waited
// for is out of date in its transaction.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { heldAndVisible, readPassage } from "@civicsmith/kernel-record";
import type { CitationRefused, CitedPassage } from "@civicsmith/substrate-entities";
import type { DocumentNotInUse, PassageUnknown } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { keyOf } from "./shapes.ts";
import type { TiesState } from "./state.ts";

/** The refusal of the documents given that are not released for use, or `null`. An id that names none is passed over:
 *  whether the call sees it is the act's to ask. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
export function notInUse(state: TiesState, ctx: CallContext, documents: readonly string[]) {
  const held = [...new Set(documents)].filter((document) => {
    const found = heldAndVisible(state.record, ctx, document as Id<string>);
    return found.ok && found.value.held === "bundle" && !found.value.inUse;
  });
  return held.length === 0
    ? null
    : refuse<DocumentNotInUse, OffendingItems>("document_not_in_use", { items: held as Id<string>[] });
}

/** Judges the passages an act is about to cite and the documents it names without one, and answers whether each passage
 *  is one the record could not check; or refuses. Each distinct passage is read once. Whether the documents are in use
 *  is asked again once every passage is read, since it may be withdrawn meanwhile. */
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
export async function mayCite(
  state: TiesState,
  ctx: CallContext,
  cited: readonly CitedPassage[],
  documents: readonly string[] = [],
): Promise<Outcome<readonly boolean[], CitationRefused | PassageUnknown, OffendingItems>> {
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
  const unchecked = new Set<string>();
  for (const { key, document, answer } of read) {
    if (!answer.ok) return refuse(answer.code, { items: [document] });
    if (answer.value.holds === false) return refuse("passage_outside", { items: [document] });
    if (answer.value.holds === null) unchecked.add(key);
  }
  return notInUse(state, ctx, named) ?? accept(cited.map((one) => unchecked.has(keyOf(one))));
}
