// Whether what an act is about to cite may be cited: each document released for use, and each passage inside its
// document. It is asked before an act reads anything it decides on, so that from there to its transaction the act
// waits on nothing. What the call may not see is left to the act to refuse, as it refuses what is not held.
import { canonicalJson, type Id, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { readPassage } from "@civicsmith/kernel-passages";
import { heldAndVisible, type VersionKey } from "@civicsmith/kernel-record";
import type { CitationRefused, CitedPassage, UncheckedBound } from "@civicsmith/substrate-entities";
import type { DocumentNotInUse } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { uncheckedBound } from "./shapes.ts";
import type { CalendarState } from "./state.ts";

type Answer<T> = Promise<Outcome<T, CitationRefused, OffendingItems>>;

/** The refusal, saying why it is held where it is one alone, of the documents given that the call sees and that are not
 *  released for use, or `null`. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
export function notInUse(state: CalendarState, ctx: CallContext, documents: readonly string[]) {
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

/** Passages judged: for each the bound the record could not check, or `null`; and whether each was judged by the version
 *  its document has now. An act asks that in the turn in which it writes, and where it isn't so begins again: the same
 *  place may hold other words since. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export type Judged = { readonly bounds: readonly (UncheckedBound | null)[]; readonly isOfNow: () => boolean };

/** Judges the passages an act is about to cite, `null` standing for none, and the documents it names without one; or
 *  refuses. Each distinct passage is read once. Whether the documents are in use is asked again once every passage is
 *  read, since it may be withdrawn meanwhile. */
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
export async function mayCite(
  state: CalendarState,
  ctx: CallContext,
  cited: readonly (CitedPassage | null)[],
  documents: readonly string[] = [],
): Answer<Judged> {
  const seen = cited.map((one) => (one !== null && state.sees(ctx, one.document) ? one : null));
  const keys = seen.map((one) => (one === null ? null : canonicalJson(one as unknown as JsonValue)));
  const distinct = new Map(seen.flatMap((one, i) => (one === null ? [] : [[keys[i], one] as const])));
  const named = [...documents, ...[...distinct.values()].map((one) => one.document)];
  const before = notInUse(state, ctx, named);
  if (before !== null) return before;
  const read = await Promise.all(
    [...distinct].map(async ([key, one]) => ({
      key,
      document: one.document as Id<string>,
      answer: await readPassage(
        state.record,
        ctx,
        { document: one.document as Id<string>, extent: one.extent as unknown as JsonValue },
        null,
      ),
    })),
  );
  const unchecked = new Map<string | null | undefined, UncheckedBound>();
  const judgedBy: (readonly [Id<string>, VersionKey])[] = [];
  for (const { key, document, answer } of read) {
    const items = [document];
    if (!answer.ok) {
      if (answer.code === "passage_unknown") continue;
      return refuse(answer.code, answer.heldFor === undefined ? { items } : { items, heldFor: answer.heldFor });
    }
    const { bounds, version } = answer.value;
    judgedBy.push([document, version]);
    if (!bounds.ok) return refuse("passage_outside", { items, outside: bounds });
    if (bounds.within === "undetermined") unchecked.set(key, uncheckedBound(bounds));
  }
  return (
    notInUse(state, ctx, named) ??
    accept({
      bounds: keys.map((key) => (key === null ? null : (unchecked.get(key) ?? null))),
      isOfNow: () => judgedBy.every(([document, version]) => state.versionOf(ctx, document) === version),
    })
  );
}
