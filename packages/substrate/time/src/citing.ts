// Whether what an act is about to cite may be cited: each document released for use, and each passage inside its
// document. It is asked before an act reads anything it decides on, so that from there to its transaction the act
// waits on nothing. What the call may not see is left to the act to refuse, as it refuses what is not held.
import { canonicalJson, type Id, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { readPassage } from "@civicsmith/kernel-passages";
import { heldAndVisible, type VersionKey } from "@civicsmith/kernel-record";
import { sql } from "@civicsmith/kernel-store";
import type { CitationRefused, CitedPassage, UncheckedBound } from "@civicsmith/substrate-entities";
import { isMember } from "./events.ts";
import { accept, refuse } from "./outcome.ts";
import { isObject, json, passage, text, uncheckedBound } from "./shapes.ts";
import type { TimeState } from "./state.ts";
import { ATTESTATION, DATED_FACT } from "./tables.ts";

/** Passages judged: for each the bound the record could not check, or `null`; and whether each was judged by the version
 *  its document has now, which an act asks in the turn in which it writes. A file may give way while a passage is read, and
 *  what is made of the old one after that would be taken for what the new one says. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export type Judged = { readonly bounds: readonly (UncheckedBound | null)[]; readonly isOfNow: () => boolean };

type Answer<T> = Promise<Outcome<T, CitationRefused, OffendingItems>>;

/** The refusal, saying why it is held where it is one alone, of the documents given that the call sees and that are not
 *  released for use, or `null`. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
export function notInUse(state: TimeState, ctx: CallContext, documents: readonly string[]) {
  const held = [...new Set(documents)].flatMap((document) => {
    const found = heldAndVisible(state.record, ctx, document as Id<string>);
    if (!found.ok || found.value.held !== "bundle" || found.value.inUse) return [];
    return [{ document: document as Id<string>, heldFor: found.value.heldFor }];
  });
  const [first] = held;
  if (first === undefined) return null;
  const why = held.length > 1 || first.heldFor === null ? {} : { heldFor: first.heldFor };
  return refuse<"document_not_in_use", OffendingItems>("document_not_in_use", {
    items: held.map((one) => one.document),
    ...why,
  });
}

/** Judges the passages an act is about to cite, `null` standing for none, and the documents it names without one, and
 *  answers for each passage the bound the record could not check, or `null`; or refuses. Each distinct passage is read
 *  once. Whether the documents are in use is asked again once every passage is read, since it may be withdrawn
 *  meanwhile. */
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
export async function mayCite(
  state: TimeState,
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

/** Judges what an attestation cites, given from outside or named by the id of one held, which the act then rests on
 *  anew: its dated fact's document, where the call may see it, and the passage stating the happening, or a relation.
 *  A caller who is no member, whose act is refused, has nothing judged. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export async function mayAttest(state: TimeState, ctx: CallContext, given: unknown): Answer<Judged> {
  const value = typeof given === "string" ? held(state, given) : given;
  if (!isMember(ctx) || !isObject(value)) return accept({ bounds: [], isOfNow: () => true });
  const fact = typeof value.datedFact === "string" ? value.datedFact : null;
  const documents = state
    .rows(sql`SELECT document FROM ${DATED_FACT} WHERE id = ${fact}`)
    .map((row) => text(row.document))
    .filter((document) => state.sees(ctx, document));
  return mayCite(state, ctx, [passage(value.passage)], documents);
}

/** What the attestation of that id cites, as it would be given from outside; `null` where none is held. */
function held(state: TimeState, id: string): { readonly datedFact: unknown; readonly passage: unknown } | null {
  const [row] = state.rows(sql`SELECT dated_fact, passage FROM ${ATTESTATION} WHERE id = ${id}`);
  if (row === undefined) return null;
  return { datedFact: row.dated_fact, passage: row.passage === null ? null : json(row.passage) };
}
